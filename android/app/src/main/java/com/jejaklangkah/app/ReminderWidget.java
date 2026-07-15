package com.jejaklangkah.app;

import android.app.PendingIntent;
import com.jejaklangkah.app.R;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class ReminderWidget extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId);
        }
    }

    static void updateAppWidget(Context context, AppWidgetManager appWidgetManager, int appWidgetId) {
        // Gunakan CapacitorStorage agar sinkron dengan Capacitor Preferences
        SharedPreferences prefs = context.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
        String jsonData = prefs.getString("widget_data_sync", null);

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.reminder_widget_layout);

        // Intent untuk membuka aplikasi saat widget diklik
        Intent intent = new Intent(context, MainActivity.class);
        PendingIntent pendingIntent = PendingIntent.getActivity(context, 0, intent, 
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setTextViewText(R.id.widget_title, "Jejak Langkah (Siap)");
        views.setOnClickPendingIntent(R.id.widget_title, pendingIntent);
        views.setOnClickPendingIntent(R.id.widget_content, pendingIntent);

        if (jsonData != null && !jsonData.isEmpty()) {
            try {
                JSONObject data = new JSONObject(jsonData);
                long updatedAt = data.optLong("updatedAt", System.currentTimeMillis());
                
                SimpleDateFormat sdf = new SimpleDateFormat("HH:mm", Locale.getDefault());
                String timeStr = sdf.format(new Date(updatedAt));
                views.setTextViewText(R.id.widget_update_time, "Update: " + timeStr);

                StringBuilder content = new StringBuilder();
                
                JSONArray schedules = data.optJSONArray("schedules");
                if (schedules != null && schedules.length() > 0) {
                    content.append("📅 JADWAL:\n");
                    for (int i = 0; i < Math.min(schedules.length(), 2); i++) {
                        JSONObject s = schedules.getJSONObject(i);
                        String t = s.optString("title", "Tanpa Judul");
                        String tm = s.optString("time", "--:--");
                        content.append("• ").append(tm).append(" - ").append(t).append("\n");
                    }
                    if (schedules.length() > 2) content.append("  ...dan lainnya\n");
                    content.append("\n");
                }

                JSONArray tasks = data.optJSONArray("tasks");
                if (tasks != null && tasks.length() > 0) {
                    content.append("🔔 TUGAS:\n");
                    for (int i = 0; i < Math.min(tasks.length(), 2); i++) {
                        JSONObject t = tasks.getJSONObject(i);
                        content.append("• ").append(t.optString("title", "Tugas")).append("\n");
                    }
                }

                if (content.length() == 0) {
                    views.setTextViewText(R.id.widget_content, "Hari ini kosong.\nWaktunya bersantai! ✨");
                } else {
                    views.setTextViewText(R.id.widget_content, content.toString().trim());
                }

            } catch (Exception e) {
                views.setTextViewText(R.id.widget_content, "Data belum siap.\nBuka aplikasi & klik Sinkronisasi.");
            }
        } else {
            views.setTextViewText(R.id.widget_content, "Belum ada data.\nBuka Pengaturan > Sinkronisasi.");
        }

        appWidgetManager.updateAppWidget(appWidgetId, views);
    }
}
