package com.lzshade.app;

import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.text.TextUtils;
import android.util.Base64;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;

@CapacitorPlugin(name = "LzShadeNative")
public class LzShadePlugin extends Plugin {

    private boolean isAccessibilityServiceEnabled(Context context) {
        if (LzShadeAccessibilityService.isConnected()) return true;
        try {
            int enabled = Settings.Secure.getInt(
                    context.getContentResolver(),
                    Settings.Secure.ACCESSIBILITY_ENABLED,
                    0
            );
            if (enabled != 1) return false;
            String settingValue = Settings.Secure.getString(
                    context.getContentResolver(),
                    Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
            );
            if (settingValue == null) return false;
            String expected = context.getPackageName() + "/" + LzShadeAccessibilityService.class.getName();
            String expectedShort = context.getPackageName() + "/.LzShadeAccessibilityService";
            TextUtils.SimpleStringSplitter splitter = new TextUtils.SimpleStringSplitter(':');
            splitter.setString(settingValue);
            while (splitter.hasNext()) {
                String svc = splitter.next();
                if (svc.equalsIgnoreCase(expected) || svc.equalsIgnoreCase(expectedShort)) {
                    return true;
                }
            }
        } catch (Exception ignored) {
        }
        return false;
    }

    @PluginMethod
    public void getPermissionStatus(PluginCall call) {
        Context ctx = getContext();
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        boolean dnd = nm != null && nm.isNotificationPolicyAccessGranted();

        JSObject ret = new JSObject();
        ret.put("overlay", Settings.canDrawOverlays(ctx));
        ret.put("accessibility", isAccessibilityServiceEnabled(ctx));
        ret.put("writeSettings", Settings.System.canWrite(ctx));
        ret.put("dnd", dnd);
        ret.put("serviceRunning", LzShadeOverlayService.isRunning());
        call.resolve(ret);
    }

    @PluginMethod
    public void requestOverlayPermission(PluginCall call) {
        Context ctx = getContext();
        Intent intent = new Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:" + ctx.getPackageName())
        );
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        ctx.startActivity(intent);
        call.resolve();
    }

    @PluginMethod
    public void openAccessibilitySettings(PluginCall call) {
        Context ctx = getContext();
        Intent intent = new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        ctx.startActivity(intent);
        call.resolve();
    }

    @PluginMethod
    public void requestWriteSettingsPermission(PluginCall call) {
        Context ctx = getContext();
        Intent intent = new Intent(
                Settings.ACTION_MANAGE_WRITE_SETTINGS,
                Uri.parse("package:" + ctx.getPackageName())
        );
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        ctx.startActivity(intent);
        call.resolve();
    }

    @PluginMethod
    public void openDndSettings(PluginCall call) {
        Context ctx = getContext();
        Intent intent = new Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        ctx.startActivity(intent);
        call.resolve();
    }

    @PluginMethod
    public void syncConfig(PluginCall call) {
        Context ctx = getContext();
        String activeColor = call.getString("activeColorHex", "#ef4444");
        String clockColor = call.getString("clockColorHex", "#ffffff");
        String themeMode = call.getString("themeMode", "dark");
        String tileShape = call.getString("tileShape", "round");
        Integer opacity = call.getInt("panelOpacity", 42);
        String bgBase64 = call.getString("bgBase64", null);

        LzShadePrefs.get(ctx).edit()
                .putString(LzShadePrefs.KEY_ACTIVE_COLOR, activeColor)
                .putString(LzShadePrefs.KEY_CLOCK_COLOR, clockColor)
                .putString(LzShadePrefs.KEY_THEME_MODE, themeMode)
                .putString(LzShadePrefs.KEY_TILE_SHAPE, tileShape)
                .putInt(LzShadePrefs.KEY_PANEL_OPACITY, opacity != null ? opacity : 42)
                .apply();

        if (bgBase64 != null && !bgBase64.isEmpty()) {
            try {
                String clean = bgBase64.contains(",") ? bgBase64.substring(bgBase64.indexOf(',') + 1) : bgBase64;
                byte[] bytes = Base64.decode(clean, Base64.DEFAULT);
                File bgFile = new File(ctx.getFilesDir(), "panel_bg.jpg");
                try (FileOutputStream fos = new FileOutputStream(bgFile)) {
                    fos.write(bytes);
                }
                LzShadePrefs.get(ctx).edit().putString(LzShadePrefs.KEY_BG_PATH, bgFile.getAbsolutePath()).apply();
            } catch (Exception ignored) {
            }
        }

        if (LzShadeOverlayService.isRunning()) {
            Intent refresh = new Intent(ctx, LzShadeOverlayService.class);
            refresh.setAction(LzShadeOverlayService.ACTION_REFRESH);
            ctx.startService(refresh);
        }

        call.resolve();
    }

    @PluginMethod
    public void startOverlay(PluginCall call) {
        Context ctx = getContext();
        if (!Settings.canDrawOverlays(ctx)) {
            call.reject("Falta el permiso 'Mostrar sobre otras apps'");
            return;
        }
        Intent svc = new Intent(ctx, LzShadeOverlayService.class);
        svc.setAction(LzShadeOverlayService.ACTION_START_TRIGGER);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            ctx.startForegroundService(svc);
        } else {
            ctx.startService(svc);
        }
        call.resolve();
    }

    @PluginMethod
    public void stopOverlay(PluginCall call) {
        Context ctx = getContext();
        Intent svc = new Intent(ctx, LzShadeOverlayService.class);
        svc.setAction(LzShadeOverlayService.ACTION_STOP);
        ctx.startService(svc);
        call.resolve();
    }

    @PluginMethod
    public void openOverlayNow(PluginCall call) {
        Context ctx = getContext();
        if (!Settings.canDrawOverlays(ctx)) {
            call.reject("Falta el permiso 'Mostrar sobre otras apps'");
            return;
        }
        Intent svc = new Intent(ctx, LzShadeOverlayService.class);
        svc.setAction(LzShadeOverlayService.ACTION_OPEN_PANEL);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            ctx.startForegroundService(svc);
        } else {
            ctx.startService(svc);
        }
        call.resolve();
    }
}
