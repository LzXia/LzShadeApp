package com.lzshade.app;

import android.accessibilityservice.AccessibilityService;
import android.content.Intent;
import android.os.Build;
import android.view.accessibility.AccessibilityEvent;

public class LzShadeAccessibilityService extends AccessibilityService {
    private static volatile LzShadeAccessibilityService instance;

    public static boolean isConnected() {
        return instance != null;
    }

    @Override
    protected void onServiceConnected() {
        super.onServiceConnected();
        instance = this;
        if (LzShadePrefs.isEnabled(this)) {
            Intent svc = new Intent(this, LzShadeOverlayService.class);
            svc.setAction(LzShadeOverlayService.ACTION_START_TRIGGER);
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    startForegroundService(svc);
                } else {
                    startService(svc);
                }
            } catch (Exception ignored) {
                // Overlay permission may still be pending
            }
        }
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        // Lightweight service; gesture trigger is handled by LzShadeOverlayService
    }

    @Override
    public void onInterrupt() {
        // No continuous feedback active
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        if (instance == this) {
            instance = null;
        }
    }
}
