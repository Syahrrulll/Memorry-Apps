package com.jejaklangkah.app;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.app.PendingIntent;
import android.content.SharedPreferences;
import android.os.Build;
import android.util.Log;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONArray;

@CapacitorPlugin(name = "StoryBookBridge")
public class AndroidWidgetBridgePlugin extends Plugin {

    @Override
    public void load() {
        android.util.Log.d("StoryBookBridge", "Plugin loaded into Bridge successfully");
    }

    @PluginMethod
    public void updateWidget(PluginCall call) {
        Log.d("AndroidWidgetBridge", "updateWidget plugin method called");
        Context context = getContext();
        
        String data = call.getString("data");
        if (data != null && !data.isEmpty()) {
            SharedPreferences prefs = context.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
            prefs.edit()
                 .putString("_cap_widget_data_sync", data)
                 .putString("widget_data_sync", data)
                 .commit(); // commit() writes synchronously to disk immediately!
            Log.d("AndroidWidgetBridge", "Saved widget data synchronously from PluginCall");
        }
        
        AppWidgetManager appWidgetManager = AppWidgetManager.getInstance(context);
        
        // Update MyStoryBookWidget
        ComponentName componentName = new ComponentName(context, MyStoryBookWidget.class);
        int[] appWidgetIds = appWidgetManager.getAppWidgetIds(componentName);
        for (int id : appWidgetIds) {
            MyStoryBookWidget.updateAppWidget(context, appWidgetManager, id);
        }

        // Update old ReminderWidget if it exists
        ComponentName oldComponent = new ComponentName(context, ReminderWidget.class);
        int[] oldIds = appWidgetManager.getAppWidgetIds(oldComponent);
        for (int id : oldIds) {
            ReminderWidget.updateAppWidget(context, appWidgetManager, id);
        }

        call.resolve();
    }

    @PluginMethod
    public void requestAddWidget(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            AppWidgetManager appWidgetManager = getContext().getSystemService(AppWidgetManager.class);
            ComponentName myProvider = new ComponentName(getContext(), MyStoryBookWidget.class);

            if (appWidgetManager.isRequestPinAppWidgetSupported()) {
                Intent pinnedWidgetCallbackIntent = new Intent(getContext(), MyStoryBookWidget.class);
                PendingIntent successCallback = PendingIntent.getBroadcast(getContext(), 0,
                        pinnedWidgetCallbackIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

                appWidgetManager.requestPinAppWidget(myProvider, null, successCallback);
                call.resolve();
            } else {
                call.reject("Widget pinning not supported");
            }
        } else {
            call.reject("Android version too low for widget pinning");
        }
    }

    @PluginMethod
    public void checkPermissions(PluginCall call) {
        JSObject ret = new JSObject();
        boolean overlay = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            overlay = android.provider.Settings.canDrawOverlays(getContext());
        }
        boolean exactAlarm = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            android.app.AlarmManager alarmManager = (android.app.AlarmManager) getContext().getSystemService(Context.ALARM_SERVICE);
            exactAlarm = alarmManager.canScheduleExactAlarms();
        }
        ret.put("overlay", overlay);
        ret.put("exactAlarm", exactAlarm);
        call.resolve(ret);
    }

    @PluginMethod
    public void openOverlaySettings(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            Intent intent = new Intent(android.provider.Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    android.net.Uri.parse("package:" + getContext().getPackageName()));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
        }
        call.resolve();
    }

    @PluginMethod
    public void openExactAlarmSettings(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            Intent intent = new Intent(android.provider.Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                    android.net.Uri.parse("package:" + getContext().getPackageName()));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
        }
        call.resolve();
    }

    @PluginMethod
    public void getPendingCompletedTasks(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
        String pendingCompleted = prefs.getString("completed_tasks_from_widget", "[]");
        JSObject ret = new JSObject();
        try {
            ret.put("taskIds", new JSONArray(pendingCompleted));
        } catch (Exception e) {
            ret.put("taskIds", new JSONArray());
        }
        call.resolve(ret);
    }

    @PluginMethod
    public void clearPendingCompletedTasks(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
        prefs.edit()
             .putString("completed_tasks_from_widget", "[]")
             .putString("_cap_completed_tasks_from_widget", "[]")
             .commit();
        Log.d("AndroidWidgetBridge", "Cleared pending completed tasks from both keys");
        call.resolve();
    }
}
