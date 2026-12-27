package com.lzshade.panel;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.media.AudioManager;
import android.os.Build;
import android.os.IBinder;
import android.provider.Settings;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.GridLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.TextClock;
import android.widget.TextView;
import android.widget.Toast;

import java.io.InputStream;

public class LzShadeOverlayService extends Service {
    public static final String ACTION_START_TRIGGER = "com.lzshade.panel.START_TRIGGER";
    public static final String ACTION_OPEN_PANEL = "com.lzshade.panel.OPEN_PANEL";
    public static final String ACTION_REFRESH = "com.lzshade.panel.REFRESH";
    public static final String ACTION_STOP = "com.lzshade.panel.STOP";

    private static final String CHANNEL_ID = "lzshade_overlay_channel";
    private static final int NOTIFICATION_ID = 7021;

    private static volatile boolean running = false;

    private WindowManager windowManager;
    private View triggerView;
    private View panelView;
    private boolean torchOn = false;
    private String torchCameraId = null;

    public static boolean isRunning() {
        return running;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);
        running = true;
        initForegroundNotification();
        findTorchCamera();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : ACTION_START_TRIGGER;
        if (ACTION_STOP.equals(action)) {
            LzShadePrefs.setEnabled(this, false);
            removePanelOverlay();
            removeTriggerOverlay();
            stopForegroundCompat();
            stopSelf();
            return START_NOT_STICKY;
        }

        if (!Settings.canDrawOverlays(this)) {
            stopForegroundCompat();
            stopSelf();
            return START_NOT_STICKY;
        }

        LzShadePrefs.setEnabled(this, true);
        ensureTriggerOverlay();

        if (ACTION_OPEN_PANEL.equals(action)) {
            showPanelOverlay();
        } else if (ACTION_REFRESH.equals(action)) {
            removeTriggerOverlay();
            ensureTriggerOverlay();
            if (panelView != null) {
                removePanelOverlay();
                showPanelOverlay();
            }
        }

        return START_STICKY;
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        super.onTaskRemoved(rootIntent);
        // Keep trigger overlay alive when user closes LzShade from Recents
        if (LzShadePrefs.isEnabled(this) && Settings.canDrawOverlays(this)) {
            ensureTriggerOverlay();
        }
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        removePanelOverlay();
        removeTriggerOverlay();
        running = false;
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private void initForegroundNotification() {
        try {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && nm != null) {
                NotificationChannel ch = new NotificationChannel(
                        CHANNEL_ID,
                        "Panel rápido LzShade",
                        NotificationManager.IMPORTANCE_LOW
                );
                ch.setDescription("Mantiene activo el gesto superior de LzShade.");
                ch.setShowBadge(false);
                nm.createNotificationChannel(ch);
            }

            Intent openIntent = new Intent(this, MainActivity.class);
            int piFlags = Build.VERSION.SDK_INT >= Build.VERSION_CODES.M
                    ? PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT
                    : PendingIntent.FLAG_UPDATE_CURRENT;
            PendingIntent pendingOpen = PendingIntent.getActivity(this, 0, openIntent, piFlags);

            Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                    ? new Notification.Builder(this, CHANNEL_ID)
                    : new Notification.Builder(this);

            Notification notification = builder
                    .setContentTitle("LzShade activo")
                    .setContentText("Desliza desde la parte superior para abrir tu panel.")
                    .setSmallIcon(android.R.drawable.ic_menu_preferences)
                    .setContentIntent(pendingOpen)
                    .setOngoing(true)
                    .build();

            if (Build.VERSION.SDK_INT >= 34) {
                startForeground(
                        NOTIFICATION_ID,
                        notification,
                        ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
                );
            } else {
                startForeground(NOTIFICATION_ID, notification);
            }
        } catch (Exception ignored) {
            // Gracefully keep running if notification permission is restricted
        }
    }

    private void stopForegroundCompat() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                stopForeground(STOP_FOREGROUND_REMOVE);
            } else {
                stopForeground(true);
            }
        } catch (Exception ignored) {
        }
    }

    private int dp(int value) {
        return (int) TypedValue.applyDimension(
                TypedValue.COMPLEX_UNIT_DIP,
                value,
                getResources().getDisplayMetrics()
        );
    }

    private int parseColorSafe(String hex, int fallback) {
        try {
            if (hex == null || hex.isEmpty()) return fallback;
            return Color.parseColor(hex);
        } catch (Exception e) {
            return fallback;
        }
    }

    private int overlayWindowType() {
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
                : WindowManager.LayoutParams.TYPE_PHONE;
    }

    private void ensureTriggerOverlay() {
        if (triggerView != null || windowManager == null) return;

        String pos = LzShadePrefs.getTriggerPos(this);
        int activeColor = parseColorSafe(LzShadePrefs.getActiveColor(this), Color.parseColor("#ef4444"));

        FrameLayout strip = new FrameLayout(this);
        strip.setBackgroundColor(Color.TRANSPARENT);

        View bar = new View(this);
        GradientDrawable pill = new GradientDrawable();
        pill.setColor(Color.argb(190, Color.red(activeColor), Color.green(activeColor), Color.blue(activeColor)));
        pill.setCornerRadius(dp(6));
        pill.setStroke(dp(1), Color.argb(110, 255, 255, 255));
        bar.setBackground(pill);

        final boolean isSideEdge = "edge_right".equals(pos);
        final WindowManager.LayoutParams lp;

        if (isSideEdge) {
            FrameLayout.LayoutParams barLp = new FrameLayout.LayoutParams(dp(5), dp(78));
            barLp.gravity = Gravity.CENTER_VERTICAL | Gravity.END;
            barLp.rightMargin = dp(2);
            strip.addView(bar, barLp);

            lp = new WindowManager.LayoutParams(
                    dp(28),
                    dp(120),
                    overlayWindowType(),
                    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                            | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
                    PixelFormat.TRANSLUCENT
            );
            lp.gravity = Gravity.TOP | Gravity.END;
            lp.y = dp(180);
        } else if ("top_right".equals(pos)) {
            FrameLayout.LayoutParams barLp = new FrameLayout.LayoutParams(dp(68), dp(6));
            barLp.gravity = Gravity.BOTTOM | Gravity.END;
            barLp.rightMargin = dp(10);
            barLp.bottomMargin = dp(4);
            strip.addView(bar, barLp);

            lp = new WindowManager.LayoutParams(
                    dp(120),
                    dp(34),
                    overlayWindowType(),
                    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                            | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
                            | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
                    PixelFormat.TRANSLUCENT
            );
            lp.gravity = Gravity.TOP | Gravity.END;
        } else {
            FrameLayout.LayoutParams barLp = new FrameLayout.LayoutParams(dp(86), dp(5));
            barLp.gravity = Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL;
            barLp.bottomMargin = dp(4);
            strip.addView(bar, barLp);

            lp = new WindowManager.LayoutParams(
                    dp(210),
                    dp(34),
                    overlayWindowType(),
                    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                            | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
                            | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
                    PixelFormat.TRANSLUCENT
            );
            lp.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL;
        }

        strip.setOnTouchListener(new View.OnTouchListener() {
            private float startX = 0f;
            private float startY = 0f;
            private boolean triggered = false;

            @Override
            public boolean onTouch(View v, MotionEvent event) {
                if (event.getAction() == MotionEvent.ACTION_DOWN) {
                    startX = event.getRawX();
                    startY = event.getRawY();
                    triggered = false;
                    return true;
                } else if (event.getAction() == MotionEvent.ACTION_MOVE && !triggered) {
                    boolean swipeOpen = isSideEdge
                            ? (startX - event.getRawX() > dp(18) || event.getRawY() - startY > dp(22))
                            : (event.getRawY() - startY > dp(18));
                    if (swipeOpen) {
                        triggered = true;
                        showPanelOverlay();
                    }
                    return true;
                } else if (event.getAction() == MotionEvent.ACTION_UP && !triggered) {
                    showPanelOverlay();
                    return true;
                }
                return false;
            }
        });

        try {
            windowManager.addView(strip, lp);
            triggerView = strip;
        } catch (Exception e) {
            Toast.makeText(this, "Activa 'Mostrar sobre otras apps' para LzShade", Toast.LENGTH_SHORT).show();
        }
    }

    private void removeTriggerOverlay() {
        if (triggerView != null && windowManager != null) {
            try {
                windowManager.removeView(triggerView);
            } catch (Exception ignored) {
            }
            triggerView = null;
        }
    }

    private void removePanelOverlay() {
        if (panelView != null && windowManager != null) {
            try {
                windowManager.removeView(panelView);
            } catch (Exception ignored) {
            }
            panelView = null;
        }
    }

    private Bitmap loadPanelBitmap() {
        String customPath = LzShadePrefs.getBgPath(this);
        if (customPath != null) {
            try {
                Bitmap b = BitmapFactory.decodeFile(customPath);
                if (b != null) return b;
            } catch (Exception ignored) {
            }
        }
        try (InputStream is = getAssets().open(LzShadePrefs.DEFAULT_ASSET_BG)) {
            return BitmapFactory.decodeStream(is);
        } catch (Exception ignored) {
            return null;
        }
    }

    private void showPanelOverlay() {
        if (windowManager == null || !Settings.canDrawOverlays(this)) return;
        removePanelOverlay();

        String themeMode = LzShadePrefs.getThemeMode(this);
        boolean isLight = "light".equals(themeMode);
        boolean isAmoled = "amoled".equals(themeMode);
        int opacityPct = Math.max(0, Math.min(100, LzShadePrefs.getPanelOpacity(this)));
        int alpha = (int) (opacityPct * 2.55f);
        int activeColor = parseColorSafe(LzShadePrefs.getActiveColor(this), Color.parseColor("#ef4444"));
        int clockColor = parseColorSafe(LzShadePrefs.getClockColor(this), isLight ? Color.BLACK : Color.WHITE);
        int textColor = isLight ? Color.parseColor("#18181b") : Color.WHITE;
        int subTextColor = isLight ? Color.parseColor("#52525b") : Color.argb(210, 244, 244, 245);
        int inactiveBg = isLight
                ? Color.argb(180, 255, 255, 255)
                : isAmoled
                    ? Color.argb(210, 24, 24, 27)
                    : Color.argb(175, 39, 39, 42);
        String tileShape = LzShadePrefs.getTileShape(this);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(isLight ? Color.parseColor("#f4f4f5") : Color.parseColor("#09090b"));

        // Wallpaper layer
        Bitmap bgBitmap = loadPanelBitmap();
        if (bgBitmap != null) {
            ImageView iv = new ImageView(this);
            iv.setScaleType(ImageView.ScaleType.CENTER_CROP);
            iv.setImageBitmap(bgBitmap);
            root.addView(iv, new FrameLayout.LayoutParams(
                    FrameLayout.LayoutParams.MATCH_PARENT,
                    FrameLayout.LayoutParams.MATCH_PARENT
            ));
        }

        // Tint overlay matching theme & opacity
        View tint = new View(this);
        int tintColor = isLight
                ? Color.argb(alpha, 244, 244, 245)
                : isAmoled
                    ? Color.argb(alpha, 0, 0, 0)
                    : Color.argb(alpha, 9, 9, 11);
        tint.setBackgroundColor(tintColor);
        root.addView(tint, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));

        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        LinearLayout content = new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setPadding(dp(18), dp(46), dp(18), dp(28));

        // Top Clock + Close header
        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.HORIZONTAL);
        header.setGravity(Gravity.CENTER_VERTICAL);

        LinearLayout clockBox = new LinearLayout(this);
        clockBox.setOrientation(LinearLayout.VERTICAL);
        LinearLayout.LayoutParams clockBoxLp = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f);

        TextClock timeClock = new TextClock(this);
        timeClock.setFormat12Hour("h:mm");
        timeClock.setFormat24Hour("HH:mm");
        timeClock.setTextSize(TypedValue.COMPLEX_UNIT_SP, 44);
        timeClock.setTypeface(Typeface.DEFAULT_BOLD);
        timeClock.setTextColor(clockColor);

        TextClock dateClock = new TextClock(this);
        dateClock.setFormat12Hour("EEE, d MMM");
        dateClock.setFormat24Hour("EEE, d MMM");
        dateClock.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        dateClock.setTextColor(subTextColor);

        clockBox.addView(timeClock);
        clockBox.addView(dateClock);
        header.addView(clockBox, clockBoxLp);

        Button closeBtn = new Button(this);
        closeBtn.setText("Cerrar");
        closeBtn.setAllCaps(false);
        closeBtn.setTextColor(textColor);
        closeBtn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        GradientDrawable closeBg = new GradientDrawable();
        closeBg.setColor(inactiveBg);
        closeBg.setCornerRadius(dp(20));
        closeBtn.setBackground(closeBg);
        closeBtn.setPadding(dp(14), dp(6), dp(14), dp(6));
        closeBtn.setOnClickListener(v -> removePanelOverlay());
        header.addView(closeBtn);

        content.addView(header);

        // Quick Toggles card
        LinearLayout tilesCard = createCard(isLight, isAmoled);
        LinearLayout.LayoutParams cardLp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        cardLp.topMargin = dp(20);

        GridLayout grid = new GridLayout(this);
        grid.setColumnCount(3);
        grid.setAlignmentMode(GridLayout.ALIGN_BOUNDS);

        addTileButton(grid, "Wi-Fi", activeColor, inactiveBg, textColor, tileShape, () -> openSafeSettingsPanel(true));
        addTileButton(grid, "Bluetooth", activeColor, inactiveBg, textColor, tileShape, () -> openAction(Settings.ACTION_BLUETOOTH_SETTINGS));
        addTileButton(grid, "Datos", activeColor, inactiveBg, textColor, tileShape, () -> openSafeSettingsPanel(false));
        addTileButton(grid, "Avión", inactiveBg, inactiveBg, textColor, tileShape, () -> openAction(Settings.ACTION_AIRPLANE_MODE_SETTINGS));
        addTileButton(grid, torchOn ? "Linterna ON" : "Linterna", torchOn ? activeColor : inactiveBg, inactiveBg, textColor, tileShape, () -> {
            toggleTorch();
            showPanelOverlay();
        });
        addTileButton(grid, getRingerLabel(), getRingerColor(activeColor, inactiveBg), inactiveBg, textColor, tileShape, () -> {
            cycleRingerMode();
            showPanelOverlay();
        });
        addTileButton(grid, "No Molestar", inactiveBg, inactiveBg, textColor, tileShape, () -> openAction(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS));
        addTileButton(grid, isAutoRotateOn() ? "Rotar Auto" : "Rotar Fijo", isAutoRotateOn() ? activeColor : inactiveBg, inactiveBg, textColor, tileShape, () -> {
            toggleAutoRotate();
            showPanelOverlay();
        });
        addTileButton(grid, "Ubicación", inactiveBg, inactiveBg, textColor, tileShape, () -> openAction(Settings.ACTION_LOCATION_SOURCE_SETTINGS));
        addTileButton(grid, isAutoBrightnessOn() ? "Brillo Auto" : "Brillo Man", isAutoBrightnessOn() ? activeColor : inactiveBg, inactiveBg, textColor, tileShape, () -> {
            toggleAutoBrightness();
            showPanelOverlay();
        });
        addTileButton(grid, "Ahorro", inactiveBg, inactiveBg, textColor, tileShape, () -> openAction(Settings.ACTION_BATTERY_SAVER_SETTINGS));
        addTileButton(grid, "Ajustes", inactiveBg, inactiveBg, textColor, tileShape, () -> openAction(Settings.ACTION_SETTINGS));

        tilesCard.addView(grid);
        content.addView(tilesCard, cardLp);

        // Sliders card: Real Brightness & Volume
        LinearLayout slidersCard = createCard(isLight, isAmoled);
        LinearLayout.LayoutParams slidersLp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        slidersLp.topMargin = dp(14);

        TextView brightLabel = new TextView(this);
        brightLabel.setText("Brillo de pantalla");
        brightLabel.setTextColor(subTextColor);
        brightLabel.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        slidersCard.addView(brightLabel);

        SeekBar brightSeek = new SeekBar(this);
        brightSeek.setMax(255);
        brightSeek.setProgress(getCurrentBrightness());
        brightSeek.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override
            public void onProgressChanged(SeekBar seekBar, int progress, boolean fromUser) {
                if (!fromUser) return;
                applySystemBrightness(Math.max(15, progress));
            }
            @Override public void onStartTrackingTouch(SeekBar seekBar) {}
            @Override public void onStopTrackingTouch(SeekBar seekBar) {}
        });
        LinearLayout.LayoutParams seekLp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        seekLp.topMargin = dp(4);
        seekLp.bottomMargin = dp(12);
        slidersCard.addView(brightSeek, seekLp);

        AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
        int maxVol = am != null ? am.getStreamMaxVolume(AudioManager.STREAM_MUSIC) : 15;
        int curVol = am != null ? am.getStreamVolume(AudioManager.STREAM_MUSIC) : 7;

        TextView volLabel = new TextView(this);
        volLabel.setText("Volumen multimedia");
        volLabel.setTextColor(subTextColor);
        volLabel.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        slidersCard.addView(volLabel);

        SeekBar volSeek = new SeekBar(this);
        volSeek.setMax(maxVol);
        volSeek.setProgress(curVol);
        volSeek.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override
            public void onProgressChanged(SeekBar seekBar, int progress, boolean fromUser) {
                if (!fromUser || am == null) return;
                try {
                    am.setStreamVolume(AudioManager.STREAM_MUSIC, progress, 0);
                } catch (Exception ignored) {
                }
            }
            @Override public void onStartTrackingTouch(SeekBar seekBar) {}
            @Override public void onStopTrackingTouch(SeekBar seekBar) {}
        });
        slidersCard.addView(volSeek);

        content.addView(slidersCard, slidersLp);

        // Bottom actions: Open LzShade editor & close handle
        Button openEditorBtn = new Button(this);
        openEditorBtn.setText("Personalizar en LzShade");
        openEditorBtn.setAllCaps(false);
        openEditorBtn.setTextColor(Color.WHITE);
        GradientDrawable edBg = new GradientDrawable();
        edBg.setColor(activeColor);
        edBg.setCornerRadius(dp(16));
        openEditorBtn.setBackground(edBg);
        LinearLayout.LayoutParams edLp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(48)
        );
        edLp.topMargin = dp(18);
        openEditorBtn.setOnClickListener(v -> {
            removePanelOverlay();
            Intent intent = new Intent(this, MainActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            startActivity(intent);
        });
        content.addView(openEditorBtn, edLp);

        // Tap blank area to close
        View spacer = new View(this);
        spacer.setOnClickListener(v -> removePanelOverlay());
        content.addView(spacer, new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(80),
                1f
        ));

        // Handle bar to close
        View handle = new View(this);
        GradientDrawable hBg = new GradientDrawable();
        hBg.setColor(Color.argb(140, 255, 255, 255));
        hBg.setCornerRadius(dp(4));
        handle.setBackground(hBg);
        LinearLayout.LayoutParams hLp = new LinearLayout.LayoutParams(dp(64), dp(5));
        hLp.gravity = Gravity.CENTER_HORIZONTAL;
        hLp.topMargin = dp(10);
        handle.setOnClickListener(v -> removePanelOverlay());
        content.addView(handle, hLp);

        scroll.addView(content);
        root.addView(scroll, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));

        WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
                WindowManager.LayoutParams.MATCH_PARENT,
                WindowManager.LayoutParams.MATCH_PARENT,
                overlayWindowType(),
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
                        | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
                PixelFormat.TRANSLUCENT
        );

        try {
            windowManager.addView(root, lp);
            panelView = root;
        } catch (Exception e) {
            Toast.makeText(this, "Activa el permiso 'Mostrar sobre otras apps'", Toast.LENGTH_SHORT).show();
        }
    }

    private LinearLayout createCard(boolean isLight, boolean isAmoled) {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(dp(12), dp(12), dp(12), dp(12));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(isLight
                ? Color.argb(165, 255, 255, 255)
                : isAmoled
                    ? Color.argb(195, 0, 0, 0)
                    : Color.argb(150, 18, 18, 22));
        bg.setCornerRadius(dp(22));
        bg.setStroke(dp(1), isLight ? Color.argb(30, 0, 0, 0) : Color.argb(35, 255, 255, 255));
        card.setBackground(bg);
        return card;
    }

    private void addTileButton(
            GridLayout grid,
            String label,
            int bgColor,
            int unusedInactive,
            int textColor,
            String tileShape,
            Runnable onClick
    ) {
        Button btn = new Button(this);
        btn.setText(label);
        btn.setAllCaps(false);
        btn.setTextColor(textColor);
        btn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f);
        btn.setSingleLine(true);

        GradientDrawable drawable = new GradientDrawable();
        drawable.setColor(bgColor);
        int radius = "square".equals(tileShape) ? dp(10) : "pill".equals(tileShape) ? dp(28) : dp(22);
        drawable.setCornerRadius(radius);
        btn.setBackground(drawable);

        GridLayout.LayoutParams lp = new GridLayout.LayoutParams();
        lp.width = 0;
        lp.height = dp(52);
        lp.columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f);
        lp.setMargins(dp(4), dp(5), dp(4), dp(5));

        btn.setOnClickListener(v -> onClick.run());
        grid.addView(btn, lp);
    }

    private void openAction(String action) {
        removePanelOverlay();
        try {
            Intent i = new Intent(action);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (Exception ignored) {
            Toast.makeText(this, "No disponible en este dispositivo", Toast.LENGTH_SHORT).show();
        }
    }

    private void openSafeSettingsPanel(boolean wifi) {
        removePanelOverlay();
        try {
            Intent i;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                i = new Intent(wifi ? Settings.Panel.ACTION_WIFI : Settings.Panel.ACTION_INTERNET_CONNECTIVITY);
            } else {
                i = new Intent(wifi ? Settings.ACTION_WIFI_SETTINGS : Settings.ACTION_DATA_ROAMING_SETTINGS);
            }
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (Exception e) {
            openAction(Settings.ACTION_SETTINGS);
        }
    }

    private void findTorchCamera() {
        try {
            CameraManager cm = (CameraManager) getSystemService(Context.CAMERA_SERVICE);
            if (cm == null) return;
            for (String id : cm.getCameraIdList()) {
                CameraCharacteristics cc = cm.getCameraCharacteristics(id);
                Boolean flash = cc.get(CameraCharacteristics.FLASH_INFO_AVAILABLE);
                Integer lens = cc.get(CameraCharacteristics.LENS_FACING);
                if (Boolean.TRUE.equals(flash) && lens != null && lens == CameraCharacteristics.LENS_FACING_BACK) {
                    torchCameraId = id;
                    break;
                }
            }
        } catch (Exception ignored) {
        }
    }

    private void toggleTorch() {
        try {
            CameraManager cm = (CameraManager) getSystemService(Context.CAMERA_SERVICE);
            if (cm == null) return;
            if (torchCameraId == null) findTorchCamera();
            if (torchCameraId != null) {
                torchOn = !torchOn;
                cm.setTorchMode(torchCameraId, torchOn);
            } else {
                Toast.makeText(this, "Sin linterna disponible", Toast.LENGTH_SHORT).show();
            }
        } catch (Exception e) {
            Toast.makeText(this, "No se pudo cambiar la linterna", Toast.LENGTH_SHORT).show();
        }
    }

    private String getRingerLabel() {
        AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
        if (am == null) return "Sonido";
        int mode = am.getRingerMode();
        if (mode == AudioManager.RINGER_MODE_VIBRATE) return "Vibrar";
        if (mode == AudioManager.RINGER_MODE_SILENT) return "Silencio";
        return "Sonido";
    }

    private int getRingerColor(int activeColor, int inactiveColor) {
        AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
        if (am == null) return inactiveColor;
        return am.getRingerMode() == AudioManager.RINGER_MODE_SILENT ? inactiveColor : activeColor;
    }

    private void cycleRingerMode() {
        AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
        if (am == null) return;
        try {
            int mode = am.getRingerMode();
            int next = mode == AudioManager.RINGER_MODE_NORMAL
                    ? AudioManager.RINGER_MODE_VIBRATE
                    : mode == AudioManager.RINGER_MODE_VIBRATE
                        ? AudioManager.RINGER_MODE_SILENT
                        : AudioManager.RINGER_MODE_NORMAL;
            am.setRingerMode(next);
        } catch (SecurityException e) {
            openAction(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS);
        }
    }

    private boolean isAutoRotateOn() {
        try {
            return Settings.System.getInt(getContentResolver(), Settings.System.ACCELEROMETER_ROTATION, 0) == 1;
        } catch (Exception e) {
            return false;
        }
    }

    private void toggleAutoRotate() {
        if (!Settings.System.canWrite(this)) {
            openAction(Settings.ACTION_MANAGE_WRITE_SETTINGS);
            return;
        }
        try {
            Settings.System.putInt(
                    getContentResolver(),
                    Settings.System.ACCELEROMETER_ROTATION,
                    isAutoRotateOn() ? 0 : 1
            );
        } catch (Exception ignored) {
        }
    }

    private boolean isAutoBrightnessOn() {
        try {
            return Settings.System.getInt(getContentResolver(), Settings.System.SCREEN_BRIGHTNESS_MODE, 0)
                    == Settings.System.SCREEN_BRIGHTNESS_MODE_AUTOMATIC;
        } catch (Exception e) {
            return false;
        }
    }

    private void toggleAutoBrightness() {
        if (!Settings.System.canWrite(this)) {
            openAction(Settings.ACTION_MANAGE_WRITE_SETTINGS);
            return;
        }
        try {
            Settings.System.putInt(
                    getContentResolver(),
                    Settings.System.SCREEN_BRIGHTNESS_MODE,
                    isAutoBrightnessOn()
                            ? Settings.System.SCREEN_BRIGHTNESS_MODE_MANUAL
                            : Settings.System.SCREEN_BRIGHTNESS_MODE_AUTOMATIC
            );
        } catch (Exception ignored) {
        }
    }

    private int getCurrentBrightness() {
        try {
            return Settings.System.getInt(getContentResolver(), Settings.System.SCREEN_BRIGHTNESS, 140);
        } catch (Exception e) {
            return 140;
        }
    }

    private void applySystemBrightness(int value) {
        if (Settings.System.canWrite(this)) {
            try {
                Settings.System.putInt(
                        getContentResolver(),
                        Settings.System.SCREEN_BRIGHTNESS_MODE,
                        Settings.System.SCREEN_BRIGHTNESS_MODE_MANUAL
                );
                Settings.System.putInt(getContentResolver(), Settings.System.SCREEN_BRIGHTNESS, value);
                return;
            } catch (Exception ignored) {
            }
        }
        // Fallback: adjust overlay window brightness immediately
        if (panelView != null && windowManager != null) {
            try {
                WindowManager.LayoutParams lp = (WindowManager.LayoutParams) panelView.getLayoutParams();
                lp.screenBrightness = Math.max(0.08f, Math.min(1.0f, value / 255f));
                windowManager.updateViewLayout(panelView, lp);
            } catch (Exception ignored) {
            }
        }
    }
}
