import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Preferences } from '@capacitor/preferences';
import { App as CapApp } from '@capacitor/app';
import { AndroidWidgetBridge } from '../lib/capacitor.js';
import { getLatestMood } from '../lib/theme.js';
import { advanceStreak } from '../lib/streak.js';

// Penyimpanan data, sinkronisasi widget Android & cadangan otomatis —
// dipindah dari App.jsx (fase 3). Mencakup: saveData (localStorage +
// sync widget + streak) dengan debounce 4 detik, syncWidgetDataImmediately,
// syncCompletedTasksFromWidget (polling 5 detik + saat resume), listener
// appStateChange, dan auto-backup harian ke Preferences.
// Perilaku verbatim; `latestMood` dihitung sendiri dari memories karena
// memo di App didefinisikan setelah posisi pemanggilan hook ini.
export function useWidgetSync({ memories, notes, bucketList, timeCapsules, reminders, timetable, anniversaryDate, accounts, activeAccountId, isOnboarding, isStorageReady, localProfile, setReminders, setWritingStreak, showToast }) {
  const daysOfWeek = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const latestMood = useMemo(() => getLatestMood(memories), [memories]);

// Auto Save
const saveData = useCallback(async () => {
  if (!activeAccountId || isOnboarding) return;
  try {
    localStorage.setItem(`life_memories_${activeAccountId}`, JSON.stringify(memories || []));
    localStorage.setItem(`life_notes_${activeAccountId}`, JSON.stringify(notes || []));
    localStorage.setItem(`life_bucket_${activeAccountId}`, JSON.stringify(bucketList || []));
    localStorage.setItem(`life_capsules_${activeAccountId}`, JSON.stringify(timeCapsules || []));
    localStorage.setItem(`life_reminders_${activeAccountId}`, JSON.stringify(reminders || []));
    localStorage.setItem(`life_timetable_${activeAccountId}`, JSON.stringify(timetable || []));
    // Hitung mundur sudah masuk ke reminders
    localStorage.setItem(`life_start_date_${activeAccountId}`, anniversaryDate || '');
    localStorage.setItem('local_accounts_v2', JSON.stringify(accounts || []));

    // Sinkronisasi data untuk Widget Android
    if (window.Capacitor && window.Capacitor.isNativePlatform()) {
      const today = daysOfWeek[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
      const todaySchedules = (timetable || []).filter(t => t.day === today).sort((a, b) => (a.timeStart || '').localeCompare(b.timeStart || '')).slice(0, 8);
      const urgentTasks = (reminders || []).filter(r => !r.completed).sort((a, b) => new Date(a.deadline) - new Date(b.deadline)).slice(0, 15);

      const allCountdowns = (reminders || [])
        .filter(r => !r.completed && r.deadline)
        .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
        .slice(0, 5);

      const widgetData = {
        updatedAt: Date.now(),
        latestMood: latestMood || '🌟',
        schedules: todaySchedules.map(s => ({ title: s.title, time: s.timeStart })),
        tasks: urgentTasks.map(t => ({ id: t.id, title: t.title, deadline: t.deadline })),
        countdowns: allCountdowns.map(c => ({ id: c.id, title: c.title, date: c.deadline }))
      };

      const dataStr = JSON.stringify(widgetData);
      await Preferences.set({ key: 'widget_data_sync', value: dataStr });

      // Trigger widget update via Bridge Plugin or Fallback
      try {
        if (window.AndroidBridge?.updateWidget) {
          window.AndroidBridge.updateWidget(dataStr);
        } else {
          await AndroidWidgetBridge.updateWidget({ data: dataStr });
        }
      } catch (err) {
        console.log("Widget bridge failed:", err);
      }
    }
    // === UPDATE STREAK HARIAN ===
    setWritingStreak(prev => {
      const newStreak = advanceStreak(prev);
      localStorage.setItem('writing_streak', JSON.stringify(newStreak));
      return newStreak;
    });

  } catch (e) { console.error("Error simpan data:", e); }
}, [memories, notes, bucketList, timeCapsules, reminders, timetable, anniversaryDate, accounts, activeAccountId, isOnboarding]);

// Simpan data dengan DEBOUNCE (Mencegah Lag saat mengetik/input data)
useEffect(() => {
  if (isOnboarding) return;
  const timer = setTimeout(() => {
    saveData();
  }, 4000); // Perpanjang masa tenang ke 4 detik
  return () => clearTimeout(timer);
}, [saveData, isOnboarding]);

// Gunakan ref untuk saveData agar listener tidak perlu diregistrasi ulang
const saveDataRef = useRef(saveData);
useEffect(() => {
  saveDataRef.current = saveData;
}, [saveData]);

// Fungsi sinkronisasi instan ke widget Native (Bypass Debounce 4 Detik)
const syncWidgetDataImmediately = useCallback(async (customReminders, customTimetable, customMemories) => {
  if (!window.Capacitor || !window.Capacitor.isNativePlatform()) return;
  try {
    const activeReminders = customReminders || reminders || [];
    const activeTimetable = customTimetable || timetable || [];
    const activeMemories = customMemories || memories || [];

    const currentLatestMood = (() => {
      if (!activeMemories || activeMemories.length === 0) return '😊';
      const sorted = [...activeMemories].sort((a, b) => b.createdAt - a.createdAt);
      return sorted[0].mood || '😊';
    })();

    const daysOfWeek = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
    const today = daysOfWeek[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
    const todaySchedules = activeTimetable.filter(t => t.day === today).sort((a, b) => (a.timeStart || '').localeCompare(b.timeStart || '')).slice(0, 8);
    const urgentTasks = activeReminders.filter(r => !r.completed).sort((a, b) => new Date(a.deadline) - new Date(b.deadline)).slice(0, 15);

    const allCountdowns = activeReminders
      .filter(r => !r.completed && r.deadline)
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
      .slice(0, 5);

    const widgetData = {
      updatedAt: Date.now(),
      latestMood: currentLatestMood || '🌟',
      schedules: todaySchedules.map(s => ({ title: s.title, time: s.timeStart })),
      tasks: urgentTasks.map(t => ({ id: t.id, title: t.title, deadline: t.deadline })),
      countdowns: allCountdowns.map(c => ({ id: c.id, title: c.title, date: c.deadline }))
    };

    const dataStr = JSON.stringify(widgetData);
    await Preferences.set({ key: 'widget_data_sync', value: dataStr });

    // Trigger update native widget
    try {
      if (window.AndroidBridge?.updateWidget) {
        window.AndroidBridge.updateWidget(dataStr);
      } else {
        await AndroidWidgetBridge.updateWidget({ data: dataStr });
      }
      console.log("Widget sync completed immediately!");
    } catch (err) {
      console.log("Widget bridge failed inside syncWidgetDataImmediately:", err);
    }
  } catch (err) {
    console.error("Gagal syncWidgetDataImmediately:", err);
  }
}, [reminders, timetable, memories]);

// Sinkronisasi tugas selesai dari Widget Android
const syncCompletedTasksFromWidget = useCallback(async () => {
  if (!window.Capacitor || !window.Capacitor.isNativePlatform()) return;
  try {
    // === JALUR UTAMA: Baca langsung via Capacitor Preferences (paling andal) ===
    // Widget Java menulis ke key "_cap_completed_tasks_from_widget" di SharedPreferences
    // Capacitor Preferences.get({ key: 'completed_tasks_from_widget' }) membaca dari key yang sama
    let taskIdList = [];
    try {
      const prefResult = await Preferences.get({ key: 'completed_tasks_from_widget' });
      console.log("syncWidget Preferences.get raw:", prefResult?.value);
      if (prefResult && prefResult.value && prefResult.value !== '[]') {
        const parsed = JSON.parse(prefResult.value);
        if (Array.isArray(parsed)) {
          taskIdList = parsed.map(id => String(id));
        }
      }
    } catch (prefErr) {
      console.warn("Preferences.get gagal:", prefErr);
    }

    // === JALUR CADANGAN: Coba plugin jika Preferences kosong ===
    if (taskIdList.length === 0) {
      try {
        const res = await AndroidWidgetBridge.getPendingCompletedTasks();
        if (res && res.taskIds) {
          let ids = [];
          if (Array.isArray(res.taskIds)) {
            ids = res.taskIds;
          } else if (typeof res.taskIds === 'object') {
            ids = Object.values(res.taskIds);
          }
          taskIdList = ids.map(id => String(id));
          console.log("syncWidget plugin fallback taskIds:", taskIdList);
        }
      } catch (pluginErr) {
        console.warn("Plugin fallback gagal:", pluginErr);
      }
    }

    if (taskIdList.length === 0) return; // Tidak ada tugas yang diselesaikan

    console.log("=== WIDGET SYNC: Ditemukan tugas selesai dari widget ===", taskIdList);

    // Helper perbandingan ID yang robust
    const isSameId = (a, b) => {
      if (a == null || b == null) return false;
      const sa = String(a).trim();
      const sb = String(b).trim();
      if (sa === sb) return true;
      try {
        const na = parseFloat(sa);
        const nb = parseFloat(sb);
        if (!isNaN(na) && !isNaN(nb)) return Math.abs(na - nb) < 1;
      } catch { /* perbandingan gagal: perlakukan sebagai tidak sama */ }
      return false;
    };

    // 1. Dapatkan activeAccountId
    const currentActiveAccountId = localStorage.getItem('active_account_id_v2') || activeAccountId || 'default';

    // 2. Baca reminders langsung dari localStorage (source of truth)
    const remindersKey = `life_reminders_${currentActiveAccountId}`;
    const currentRemindersStr = localStorage.getItem(remindersKey);
    let currentReminders = currentRemindersStr ? JSON.parse(currentRemindersStr) : [];

    let updatedAny = false;
    currentReminders = currentReminders.map(r => {
      const isCompletedInWidget = taskIdList.some(id => isSameId(id, r.id));
      if (isCompletedInWidget && !r.completed) {
        updatedAny = true;
        console.log(">>> Menandai tugas selesai dari widget:", r.id, r.title);
        return { ...r, completed: true, completedAt: Date.now() };
      }
      return r;
    });

    // 3. SELALU bersihkan antrean pending tasks (meskipun tidak ada update)
    // Ini mencegah data stuck yang terus-terusan dicek ulang
    try {
      await Preferences.set({ key: 'completed_tasks_from_widget', value: '[]' });
    } catch (e) { console.warn("Preferences.set clear gagal:", e); }
    try {
      await AndroidWidgetBridge.clearPendingCompletedTasks();
    } catch (e) { console.warn("Plugin clear gagal:", e); }

    if (updatedAny) {
      // 4. Simpan ke localStorage
      localStorage.setItem(remindersKey, JSON.stringify(currentReminders));

      // 5. Update React State
      setReminders(currentReminders);

      // 6. Rebuild widget data dan kirim langsung
      const timetableKey = `life_timetable_${currentActiveAccountId}`;
      const timetableStr = localStorage.getItem(timetableKey);
      const currentTimetable = timetableStr ? JSON.parse(timetableStr) : [];

      const memoriesKey = `life_memories_${currentActiveAccountId}`;
      const memoriesStr = localStorage.getItem(memoriesKey);
      const currentMemories = memoriesStr ? JSON.parse(memoriesStr) : [];
      const currentLatestMood = (() => {
        if (!currentMemories || currentMemories.length === 0) return '😊';
        const sorted = [...currentMemories].sort((a, b) => b.createdAt - a.createdAt);
        return sorted[0].mood || '😊';
      })();

      const daysOfWeek = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
      const today = daysOfWeek[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
      const todaySchedules = (currentTimetable || []).filter(t => t.day === today).sort((a, b) => (a.timeStart || '').localeCompare(b.timeStart || '')).slice(0, 8);
      const urgentTasks = currentReminders.filter(r => !r.completed).sort((a, b) => new Date(a.deadline) - new Date(b.deadline)).slice(0, 15);
      const allCountdowns = currentReminders
        .filter(r => !r.completed && r.deadline)
        .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
        .slice(0, 5);

      const widgetData = {
        updatedAt: Date.now(),
        latestMood: currentLatestMood || '🌟',
        schedules: todaySchedules.map(s => ({ title: s.title, time: s.timeStart })),
        tasks: urgentTasks.map(t => ({ id: t.id, title: t.title, deadline: t.deadline })),
        countdowns: allCountdowns.map(c => ({ id: c.id, title: c.title, date: c.deadline }))
      };

      const dataStr = JSON.stringify(widgetData);
      await Preferences.set({ key: 'widget_data_sync', value: dataStr });

      try {
        if (window.AndroidBridge?.updateWidget) {
          window.AndroidBridge.updateWidget(dataStr);
        } else {
          await AndroidWidgetBridge.updateWidget({ data: dataStr });
        }
      } catch (err) {
        console.log("Widget bridge failed:", err);
      }

      showToast("Tugas diselesaikan dari widget! 👏");
    }
  } catch (err) {
    console.warn("Gagal sinkronisasi tugas dari widget:", err);
  }
}, [activeAccountId]);

const syncCompletedTasksFromWidgetRef = useRef(syncCompletedTasksFromWidget);
useEffect(() => {
  syncCompletedTasksFromWidgetRef.current = syncCompletedTasksFromWidget;
}, [syncCompletedTasksFromWidget]);

useEffect(() => {
  if (isStorageReady) {
    syncCompletedTasksFromWidget();
  }
}, [isStorageReady, syncCompletedTasksFromWidget]);

// Polling periodik: jemput data tugas selesai dari widget setiap 5 detik
useEffect(() => {
  if (!window.Capacitor?.isNativePlatform() || !isStorageReady) return;
  const intervalId = setInterval(() => {
    if (typeof syncCompletedTasksFromWidgetRef.current === 'function') {
      syncCompletedTasksFromWidgetRef.current();
    }
  }, 5000);
  return () => clearInterval(intervalId);
}, [isStorageReady]);

// Paksa simpan saat aplikasi berpindah ke background/close, dan cek widget sync saat resume
useEffect(() => {
  let appStateListener = null;
  if (window.Capacitor?.isNativePlatform()) {
    CapApp.addListener('appStateChange', ({ isActive }) => {
      if (!isActive) {
        console.log("App backgrounded, forcing save...");
        saveDataRef.current();
      } else {
        console.log("App resumed, checking widget completed tasks...");
        if (typeof syncCompletedTasksFromWidgetRef.current === 'function') {
          syncCompletedTasksFromWidgetRef.current();
        }
      }
    }).then(l => {
      appStateListener = l;
    });
  }
  return () => {
    if (appStateListener) appStateListener.remove();
  };
}, []); // Kosong agar hanya sekali

// Efek Cadangan Otomatis (Hanya sekali sehari)
useEffect(() => {
  if (!activeAccountId || isOnboarding || !isStorageReady) return;
  const checkAutoBackup = async () => {
    const today = new Date().toDateString();
    const lastBackup = localStorage.getItem(`last_auto_backup_${activeAccountId}`);
    if (lastBackup !== today) {
      try {
        const { Preferences } = await import('@capacitor/preferences').catch(() => ({}));
        if (!Preferences?.set) return;
        const data = { memories, notes, bucketList, timeCapsules, reminders, timetable, anniversaryDate, localProfile };
        await Preferences.set({ key: `auto_backup_${activeAccountId}`, value: JSON.stringify(data) });
        localStorage.setItem(`last_auto_backup_${activeAccountId}`, today);
        console.log("Cadangan otomatis berhasil disimpan.");
      } catch (e) { console.warn("Gagal cadangan otomatis:", e); }
    }
  };
  const timer = setTimeout(checkAutoBackup, 5000);
  return () => clearTimeout(timer);
}, [activeAccountId, isOnboarding, isStorageReady, memories, notes, bucketList, timeCapsules, reminders, timetable, anniversaryDate, localProfile]);

  return { saveData, syncWidgetDataImmediately };
}
