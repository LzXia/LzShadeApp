package com.lzshade.panel;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(LzShadePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
