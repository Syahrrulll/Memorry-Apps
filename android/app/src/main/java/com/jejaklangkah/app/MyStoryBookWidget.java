package com.jejaklangkah.app;

import com.jejaklangkah.app.R;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;
import android.util.Log;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class MyStoryBookWidget extends AppWidgetProvider {

    private static boolean isSameId(String idA, String idB) {
        if (idA == null || idB == null) return false;
        idA = idA.trim(); 
        idB = idB.trim();
        if (idA.equals(idB)) return true;
        try {
            double d1 = Double.parseDouble(idA);
            double d2 = Double.parseDouble(idB);
            return Math.abs(d1 - d2) < 0.01;
        } catch (Exception e) { 
            return false; 
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if ("com.jejaklangkah.app.ACTION_TOGGLE_TASK".equals(intent.getAction())) {
            String taskId = intent.getStringExtra("task_id");
            Log.d("MyStoryBookWidget", "ACTION_TOGGLE_TASK received for task ID: " + taskId);
            if (taskId != null) {
                // Update widget_data_sync di SharedPreferences agar visual berubah seketika
                SharedPreferences prefs = context.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
                
                // Gunakan pencarian defensif dengan/tanpa prefix Capacitor '_cap_'
                String jsonData = prefs.getString("_cap_widget_data_sync", "{}");
                if ("{}".equals(jsonData)) {
                    jsonData = prefs.getString("widget_data_sync", "{}");
                }
                
                try {
                    JSONObject data = new JSONObject(jsonData);
                    JSONArray tasks = data.optJSONArray("tasks");
                    if (tasks != null) {
                        JSONArray updatedTasks = new JSONArray();
                        for (int i = 0; i < tasks.length(); i++) {
                            JSONObject t = tasks.getJSONObject(i);
                            if (isSameId(taskId, t.optString("id"))) {
                                t.put("completed", true);
                            }
                            updatedTasks.put(t);
                        }
                        data.put("tasks", updatedTasks);
                        
                        // Tulis ke kedua key (dengan/tanpa prefix '_cap_') demi keandalan 100%
                        prefs.edit()
                             .putString("_cap_widget_data_sync", data.toString())
                             .putString("widget_data_sync", data.toString())
                             .apply();
                    }
                } catch (Exception e) {
                    Log.e("MyStoryBookWidget", "Error updating local widget JSON: " + e.getMessage());
                }

                // Tambahkan ke antrean tugas selesai agar diproses oleh React App saat aktif
                // Baca dari key _cap_ prefix (dipakai Capacitor Preferences.get) lebih dulu
                String pendingCompleted = prefs.getString("_cap_completed_tasks_from_widget", null);
                if (pendingCompleted == null || pendingCompleted.isEmpty()) {
                    pendingCompleted = prefs.getString("completed_tasks_from_widget", "[]");
                }
                try {
                    JSONArray arr = new JSONArray(pendingCompleted);
                    boolean exists = false;
                    for (int i = 0; i < arr.length(); i++) {
                        if (isSameId(arr.getString(i), taskId)) {
                            exists = true;
                            break;
                        }
                    }
                    if (!exists) {
                        arr.put(taskId);
                    }
                    // Tulis ke KEDUA key secara SINKRON (commit)
                    // _cap_ prefix = dibaca oleh Capacitor JS Preferences.get()
                    // tanpa prefix = dibaca oleh custom plugin getPendingCompletedTasks()
                    String arrStr = arr.toString();
                    Log.d("MyStoryBookWidget", "Writing pending completed tasks: " + arrStr);
                    prefs.edit()
                         .putString("_cap_completed_tasks_from_widget", arrStr)
                         .putString("completed_tasks_from_widget", arrStr)
                         .commit();
                } catch (Exception e) {
                    Log.e("MyStoryBookWidget", "Error queueing task ID: " + e.getMessage());
                }

                // Paksa update tampilan widget saat ini
                AppWidgetManager appWidgetManager = AppWidgetManager.getInstance(context);
                ComponentName thisAppWidget = new ComponentName(context, MyStoryBookWidget.class);
                int[] appWidgetIds = appWidgetManager.getAppWidgetIds(thisAppWidget);
                onUpdate(context, appWidgetManager, appWidgetIds);

                // CATATAN: startActivity Dihapus agar sinkronisasi berjalan hening di latar belakang
                // tanpa membuka aplikasi secara tiba-tiba/mengganggu pengguna.
            }
        }
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId);
        }
    }

    public static void updateAppWidget(Context context, AppWidgetManager appWidgetManager, int appWidgetId) {
        Log.d("MyStoryBookWidget", "updateAppWidget called for ID: " + appWidgetId);
        // Ambil data dari Preferences Capacitor (Default: CapacitorStorage)
        SharedPreferences prefs = context.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
        
        // Gunakan pencarian defensif dengan/tanpa prefix Capacitor '_cap_'
        String jsonData = prefs.getString("_cap_widget_data_sync", "{}");
        if ("{}".equals(jsonData)) {
            jsonData = prefs.getString("widget_data_sync", "{}");
        }
        Log.d("MyStoryBookWidget", "JSON Data found: " + jsonData);

        RemoteViews views = new RemoteViews("com.jejaklangkah.app", R.layout.widget_layout);

        // Intent untuk membuka aplikasi saat widget diklik
        Intent intent = new Intent(context, MainActivity.class);
        PendingIntent pendingIntent = PendingIntent.getActivity(context, 0, intent, 
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_title, pendingIntent);
        views.setOnClickPendingIntent(R.id.widget_root, pendingIntent);

        try {
            JSONObject data = new JSONObject(jsonData);
            long updatedAt = data.optLong("updatedAt", System.currentTimeMillis());
            String latestMood = data.optString("latestMood", "🌟");
            
            SimpleDateFormat sdf = new SimpleDateFormat("EEE, dd MMM  HH:mm", new Locale("id", "ID"));
            String timeStr = sdf.format(new Date(updatedAt));
            views.setTextViewText(R.id.widget_update_time, timeStr);

            // Update Header dengan Mood
            views.setTextViewText(R.id.widget_header_logo, latestMood + "  MY STORY BOOK");

            // Pemetaan Warna Mood (Seluruh Mood dari App.jsx)
            int bgColor = 0xFF0D1B2A; // Default Dark
            int accentColor = 0xFF818CF8; // Default Indigo (Purple/Blue)
            int contentColor = 0xFF94A3B8; // Slate 400
            int subTextColor = 0xFF334155; // Slate 700
            int panelColor = 0xFF1E293B; // Panel Dark
            
            // Cek Kategori Mood
            if (latestMood.contains("😊") || latestMood.contains("😂") || latestMood.contains("🥰") || latestMood.contains("🥳") || latestMood.contains("✨") || latestMood.contains("🌟")) {
                bgColor = 0xFFFFFBEB; // Amber light
                accentColor = 0xFFD97706; // Amber dark
                contentColor = 0xFF451A03; // Brown dark
                subTextColor = 0xFF92400E;
                panelColor = 0xFFFEF3C7; 
            } else if (latestMood.contains("😍")) {
                bgColor = 0xFFFFF1F2; // Pink/Rose light
                accentColor = 0xFFE11D48; // Rose dark
                contentColor = 0xFF4C0519; // Deep Rose
                subTextColor = 0xFF9F1239;
                panelColor = 0xFFFFE4E6;
            } else if (latestMood.contains("😎") || latestMood.contains("🌊")) {
                bgColor = 0xFFEEF2FF; // Indigo/Blue light
                accentColor = 0xFF4338CA;
                contentColor = 0xFF1E1B4B;
                subTextColor = 0xFF3730A3;
                panelColor = 0xFFE0E7FF;
            } else if (latestMood.contains("🤔") || latestMood.contains("🌿")) {
                bgColor = 0xFFF0FDF4; // Green/Teal light
                accentColor = 0xFF16A34A; // Green dark
                contentColor = 0xFF052E16;
                subTextColor = 0xFF15803D;
                panelColor = 0xFFDCFCE7;
            } else if (latestMood.contains("👻") || latestMood.contains("🧠") || latestMood.contains("📝") || latestMood.contains("🌈")) {
                bgColor = 0xFFF5F3FF; // Purple light
                accentColor = 0xFF6D28D9;
                contentColor = 0xFF2E1065;
                subTextColor = 0xFF5B21B6;
                panelColor = 0xFFEDE9FE;
            } else if (latestMood.contains("🍕")) {
                bgColor = 0xFFFFFAF2; // Orange/Peach light
                accentColor = 0xFFEA580C; // Orange dark
                contentColor = 0xFF431407;
                subTextColor = 0xFF9A3412;
                panelColor = 0xFFFFEDD5;
            } else if (latestMood.contains("😔") || latestMood.contains("😢") || latestMood.contains("😭")) {
                bgColor = 0xFFF0F9FF; // Sky light
                accentColor = 0xFF0369A1;
                contentColor = 0xFF082F49;
                subTextColor = 0xFF075985;
                panelColor = 0xFFE0F2FE;
            } else if (latestMood.contains("😡") || latestMood.contains("😤")) {
                bgColor = 0xFFFEF2F2; // Red light
                accentColor = 0xFFB91C1C;
                contentColor = 0xFF450A0A;
                subTextColor = 0xFF991B1B;
                panelColor = 0xFFFEE2E2;
            } else if (latestMood.contains("😴") || latestMood.contains("☁️")) {
                bgColor = 0xFFF8FAFC; // Slate light
                accentColor = 0xFF475569;
                contentColor = 0xFF0F172A;
                subTextColor = 0xFF334155;
                panelColor = 0xFFF1F5F9;
            }

            // Terapkan Warna ke Root
            views.setInt(R.id.widget_root, "setBackgroundColor", bgColor);
            
            // Terapkan Warna Header & Konten Utama
            views.setTextColor(R.id.widget_header_logo, accentColor);
            views.setTextColor(R.id.widget_update_time, subTextColor);

            // Garis Pemisah Header (widget_title) & Vertikal (widget_divider)
            views.setInt(R.id.widget_title, "setBackgroundColor", subTextColor);
            views.setInt(R.id.widget_divider, "setBackgroundColor", subTextColor);


            // Bersihkan kontainer sebelum mengisi (untuk mencegah duplikasi saat update)
            views.removeAllViews(R.id.widget_agenda_container);
            views.removeAllViews(R.id.widget_countdown_list_container);

            // 1. Render Agenda (Schedules & Tasks) Secara Dinamis
            JSONArray schedules = data.optJSONArray("schedules");
            if (schedules != null) {
                for (int i = 0; i < schedules.length(); i++) {
                    JSONObject s = schedules.optJSONObject(i);
                    RemoteViews itemView = new RemoteViews(context.getPackageName(), R.layout.item_task);
                    itemView.setImageViewResource(R.id.item_task_icon, R.drawable.widget_clock);
                    itemView.setInt(R.id.item_task_icon, "setColorFilter", accentColor);
                    itemView.setTextViewText(R.id.item_task_title, s.optString("time", "--") + "  " + s.optString("title"));
                    itemView.setTextColor(R.id.item_task_title, contentColor);
                    itemView.setOnClickPendingIntent(R.id.item_task_root, pendingIntent);
                    views.addView(R.id.widget_agenda_container, itemView);
                }
            }

            JSONArray tasks = data.optJSONArray("tasks");
            if (tasks != null) {
                for (int i = 0; i < tasks.length(); i++) {
                    JSONObject t = tasks.optJSONObject(i);
                    boolean isCompleted = t.optBoolean("completed", false);
                    if (isCompleted) {
                        continue; // Jangan tampilkan tugas yang sudah selesai/dicentang di widget
                    }
                    
                    RemoteViews itemView = new RemoteViews(context.getPackageName(), R.layout.item_task);
                    itemView.setImageViewResource(R.id.item_task_icon, R.drawable.widget_circle_border);
                    itemView.setInt(R.id.item_task_icon, "setColorFilter", accentColor);
                    itemView.setTextViewText(R.id.item_task_title, t.optString("title"));
                    itemView.setTextColor(R.id.item_task_title, contentColor);
                    
                    // Set click di root dan text agar membuka aplikasi
                    itemView.setOnClickPendingIntent(R.id.item_task_root, pendingIntent);
                    itemView.setOnClickPendingIntent(R.id.item_task_title, pendingIntent);
                    
                    // Set click di bulatan (icon)
                    String taskId = t.optString("id");
                    if (taskId != null && !taskId.isEmpty()) {
                        Intent toggleIntent = new Intent(context, MyStoryBookWidget.class);
                        toggleIntent.setAction("com.jejaklangkah.app.ACTION_TOGGLE_TASK");
                        toggleIntent.putExtra("task_id", taskId);
                        
                        // Gunakan request code unik (hashCode) agar OS tidak menimpa intent extra-nya
                        int requestCode = taskId.hashCode();
                        PendingIntent togglePendingIntent = PendingIntent.getBroadcast(
                            context,
                            requestCode,
                            toggleIntent,
                            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_MUTABLE
                        );
                        itemView.setOnClickPendingIntent(R.id.item_task_icon, togglePendingIntent);
                    } else {
                        itemView.setOnClickPendingIntent(R.id.item_task_icon, pendingIntent);
                    }
                    
                    views.addView(R.id.widget_agenda_container, itemView);
                }
            }


            // 2. Render Countdowns di Kolom KANAN — list vertikal biasa
            JSONArray countdowns = data.optJSONArray("countdowns");
            if (countdowns != null && countdowns.length() > 0) {
                for (int i = 0; i < countdowns.length(); i++) {
                    JSONObject c = countdowns.optJSONObject(i);
                    String title = c.optString("title", "Acara");
                    String dateStr = c.optString("date", "");
                    long days = -1;

                    try {
                        Date targetDate = null;
                        if (dateStr.contains("-")) {
                            targetDate = new SimpleDateFormat("yyyy-MM-dd", Locale.US).parse(dateStr);
                        } else if (dateStr.contains("/")) {
                            targetDate = new SimpleDateFormat("dd/MM/yyyy", Locale.US).parse(dateStr);
                        }
                        if (targetDate != null) {
                            SimpleDateFormat dayFormat = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
                            Date today = dayFormat.parse(dayFormat.format(new Date()));
                            long diff = targetDate.getTime() - today.getTime();
                            days = Math.max(0, diff / (24 * 60 * 60 * 1000));
                        }
                    } catch (Exception e) {}

                    String daysText = (days >= 0) ? String.valueOf(days) : "!";
                    String label = (days == 0) ? "HARI INI" : "HARI LAGI";

                    RemoteViews boxView = new RemoteViews(context.getPackageName(), R.layout.item_countdown);
                    boxView.setInt(R.id.item_countdown_root, "setBackgroundColor", panelColor);
                    boxView.setTextViewText(R.id.item_countdown_days, daysText);
                    boxView.setTextColor(R.id.item_countdown_days, accentColor);
                    boxView.setTextViewText(R.id.item_countdown_title, title);
                    boxView.setTextColor(R.id.item_countdown_title, contentColor);
                    boxView.setTextViewText(R.id.item_countdown_label, label);
                    boxView.setTextColor(R.id.item_countdown_label, subTextColor);
                    boxView.setOnClickPendingIntent(R.id.item_countdown_root, pendingIntent);
                    views.addView(R.id.widget_countdown_list_container, boxView);
                }
            }


            if ((schedules == null || schedules.length() == 0) && (tasks == null || tasks.length() == 0)) {
                // Gunakan kotak info jika kosong
                RemoteViews emptyView = new RemoteViews(context.getPackageName(), R.layout.item_task);
                emptyView.setViewVisibility(R.id.item_task_icon, android.view.View.GONE);
                emptyView.setTextViewText(R.id.item_task_title, "Semua beres! Agenda kosong.");
                emptyView.setTextColor(R.id.item_task_title, contentColor);
                views.addView(R.id.widget_agenda_container, emptyView);
            }
        } catch (Exception e) {
            Log.e("MyStoryBookWidget", "Widget render error: " + e.getMessage());
            views.removeAllViews(R.id.widget_agenda_container);
            RemoteViews errorView = new RemoteViews(context.getPackageName(), R.layout.item_task);
            errorView.setViewVisibility(R.id.item_task_icon, android.view.View.GONE);
            errorView.setTextViewText(R.id.item_task_title, "Gagal memuat data.");
            views.addView(R.id.widget_agenda_container, errorView);
        }

        Log.d("MyStoryBookWidget", "Attempting AppWidgetManager.updateAppWidget for ID: " + appWidgetId);
        appWidgetManager.updateAppWidget(appWidgetId, views);
        Log.d("MyStoryBookWidget", "AppWidgetManager.updateAppWidget completed");
    }
}
