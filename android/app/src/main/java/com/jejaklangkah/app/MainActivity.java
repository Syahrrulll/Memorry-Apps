package com.jejaklangkah.app;

import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.os.Build;
import android.content.Context;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Intent;
import android.app.PendingIntent;
import android.content.SharedPreferences;
import com.getcapacitor.BridgeActivity;
import com.jejaklangkah.app.AndroidWidgetBridgePlugin;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        android.util.Log.d("MainActivity", "Registering StoryBookBridge plugin and JavascriptInterface...");
        registerPlugin(AndroidWidgetBridgePlugin.class);

        // Fallback: JavascriptInterface jika Plugin Bridge bermasalah
        bridge.getWebView().addJavascriptInterface(new Object() {
            @android.webkit.JavascriptInterface
            public void updateWidget() {
                updateWidget(null);
            }

            @android.webkit.JavascriptInterface
            public void updateWidget(String data) {
                android.util.Log.d("AndroidBridge", "updateWidget called via JavascriptInterface with data: " + (data != null));
                Context context = MainActivity.this;
                if (data != null && !data.isEmpty()) {
                    SharedPreferences prefs = context.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
                    prefs.edit()
                         .putString("_cap_widget_data_sync", data)
                         .putString("widget_data_sync", data)
                         .commit();
                }
                AppWidgetManager appWidgetManager = AppWidgetManager.getInstance(context);
                ComponentName componentName = new ComponentName(context, MyStoryBookWidget.class);
                int[] appWidgetIds = appWidgetManager.getAppWidgetIds(componentName);
                for (int id : appWidgetIds) {
                    MyStoryBookWidget.updateAppWidget(context, appWidgetManager, id);
                }
            }

            @android.webkit.JavascriptInterface
            public void requestAddWidget() {
                android.util.Log.d("AndroidBridge", "requestAddWidget called via JavascriptInterface");
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    AppWidgetManager appWidgetManager = MainActivity.this.getSystemService(AppWidgetManager.class);
                    ComponentName myProvider = new ComponentName(MainActivity.this, MyStoryBookWidget.class);
                    if (appWidgetManager.isRequestPinAppWidgetSupported()) {
                        Intent intent = new Intent(MainActivity.this, MyStoryBookWidget.class);
                        PendingIntent successCallback = PendingIntent.getBroadcast(MainActivity.this, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                        appWidgetManager.requestPinAppWidget(myProvider, null, successCallback);
                    }
                }
            }
        }, "AndroidBridge");
        
        // Memaksa Tampilan Full Screen
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }
        hideSystemUI();
    }

    private void hideSystemUI() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            final WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_FULLSCREEN
            );
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            hideSystemUI();
        }
    }
}
