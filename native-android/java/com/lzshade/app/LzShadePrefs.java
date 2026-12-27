package com.lzshade.panel;

import android.content.Context;
import android.content.SharedPreferences;

public final class LzShadePrefs {
    public static final String PREFS_NAME = "lzshade_native_prefs";
    public static final String KEY_ENABLED = "enabled";
    public static final String KEY_PANEL_COLOR = "panel_color";
    public static final String KEY_ACTIVE_COLOR = "active_color";
    public static final String KEY_CLOCK_COLOR = "clock_color";
    public static final String KEY_PANEL_OPACITY = "panel_opacity";
    public static final String KEY_THEME_MODE = "theme_mode";
    public static final String KEY_TILE_SHAPE = "tile_shape";
    public static final String KEY_TRIGGER_POS = "trigger_pos";
    public static final String KEY_BG_PATH = "bg_path";
    public static final String DEFAULT_ASSET_BG =
            "public/assets/aistudio/WhatsApp_Image_2026-12-26_at_9.19.58_PM_d7847cbb.jpeg";

    private LzShadePrefs() {}

    public static SharedPreferences get(Context context) {
        return context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    public static boolean isEnabled(Context context) {
        return get(context).getBoolean(KEY_ENABLED, false);
    }

    public static void setEnabled(Context context, boolean enabled) {
        get(context).edit().putBoolean(KEY_ENABLED, enabled).apply();
    }

    public static String getActiveColor(Context context) {
        return get(context).getString(KEY_ACTIVE_COLOR, "#ef4444");
    }

    public static String getClockColor(Context context) {
        return get(context).getString(KEY_CLOCK_COLOR, "#ffffff");
    }

    public static String getThemeMode(Context context) {
        return get(context).getString(KEY_THEME_MODE, "dark");
    }

    public static String getTileShape(Context context) {
        return get(context).getString(KEY_TILE_SHAPE, "round");
    }

    public static String getTriggerPos(Context context) {
        return get(context).getString(KEY_TRIGGER_POS, "edge_right");
    }

    public static int getPanelOpacity(Context context) {
        return get(context).getInt(KEY_PANEL_OPACITY, 42);
    }

    public static String getBgPath(Context context) {
        return get(context).getString(KEY_BG_PATH, null);
    }
}
