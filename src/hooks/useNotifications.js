import { useState, useEffect, useCallback } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { AndroidWidgetBridge } from '../lib/capacitor.js';
import { playSound } from '../lib/sound.js';

// Notifikasi, alarm & izin lanjutan — dipindah dari App.jsx (fase 3).
// Mencakup: riwayat notifikasi, notifikasi aktif, alarm, inbox, status izin,
// panduan izin, kesiapan storage, penjadwalan notifikasi background,
// pengingat malam 21:00, dan pengecekan notifikasi tiap 30 detik.
// Perilaku verbatim; `getDaysLeft` dioper dari App (dipakai juga di view).
export function useNotifications({ activeAccountId, isOnboarding, isSoundOn, reminders, setReminders, timeCapsules, localProfile, isBirthdayToday, userAge, getDaysLeft }) {
const [isInboxOpen, setIsInboxOpen] = useState(false);
const [notificationHistory, setNotificationHistory] = useState([]);
const [activeNotifications, setActiveNotifications] = useState([]);
const [activeAlarm, setActiveAlarm] = useState(null);
const [isStorageReady, setIsStorageReady] = useState(false);
const [showPermissionGuide, setShowPermissionGuide] = useState(false);
const [dontShowPermissionGuide, setDontShowPermissionGuide] = useState(() => localStorage.getItem('dont_show_perm_guide') === 'true');
const [permStatus, setPermStatus] = useState({ overlay: true, exactAlarm: true, notifications: 'granted' });

// Load riwayat notifikasi saat akun berubah
useEffect(() => {
  try {
    const saved = localStorage.getItem(`notif_history_${activeAccountId}`);
    setNotificationHistory(saved ? JSON.parse(saved) : []);
  } catch { setNotificationHistory([]); }
}, [activeAccountId]);

// Simpan riwayat notifikasi saat berubah
useEffect(() => {
  if (activeAccountId) {
    localStorage.setItem(`notif_history_${activeAccountId}`, JSON.stringify(notificationHistory.slice(0, 50))); // Simpan 50 terakhir
  }
}, [notificationHistory, activeAccountId]);

useEffect(() => {
  // Memberikan waktu sedikit untuk inisialisasi state dari localStorage
  const timer = setTimeout(() => setIsStorageReady(true), 1500);
  return () => clearTimeout(timer);
}, []);

const checkAdvancedPermissions = useCallback(async () => {
  if (!window.Capacitor || !window.Capacitor.isNativePlatform() || isOnboarding) return;
  try {
    const nPerm = await LocalNotifications.checkPermissions();

    let oPerm = true;
    let ePerm = true;
    if (window.Capacitor?.isNativePlatform()) {
      const res = await AndroidWidgetBridge.checkPermissions();
      oPerm = res.overlay;
      ePerm = res.exactAlarm;
    }

    setPermStatus({ overlay: oPerm, exactAlarm: ePerm, notifications: nPerm.display });
    if (!dontShowPermissionGuide && (!oPerm || !ePerm || nPerm.display !== 'granted')) {
      setShowPermissionGuide(true);
    }
  } catch (e) { console.error("Gagal cek izin:", e); }
}, [isOnboarding]);

useEffect(() => {
  if (isStorageReady && !isOnboarding) {
    const timer = setTimeout(() => {
      checkAdvancedPermissions();
    }, 3000); // Cukup sekali setelah 3 detik
    return () => clearTimeout(timer);
  }
}, [isStorageReady, isOnboarding]); // Hilangkan checkAdvancedPermissions dari deps

const handleRequestOverlay = async () => {
  if (window.Capacitor?.isNativePlatform()) {
    await AndroidWidgetBridge.openOverlaySettings();
    setTimeout(checkAdvancedPermissions, 2000);
  }
};
const handleRequestExactAlarm = async () => {
  if (window.Capacitor?.isNativePlatform()) {
    await AndroidWidgetBridge.openExactAlarmSettings();
    setTimeout(checkAdvancedPermissions, 2000);
  }
};
const handleRequestNotif = async () => {
  try {
    await LocalNotifications.requestPermissions();
    checkAdvancedPermissions();
  } catch (e) { console.error(e); }
};

const requestNotificationPermission = async () => {
  if ("Notification" in window && Notification.permission !== "granted" && Notification.permission !== "denied") { Notification.requestPermission(); }
  if (window.Capacitor && window.Capacitor.isNativePlatform()) {
    try {
      const { LocalNotifications } = await import(/* @vite-ignore */ '@capacitor/local-notifications');
      await LocalNotifications.requestPermissions();
      await LocalNotifications.createChannel({ id: 'mystorybook_alerts', name: 'Pemberitahuan Penting', description: 'Notifikasi untuk jadwal, tugas, dan kapsul waktu', importance: 5, visibility: 1, vibration: true });

      // Listener saat notifikasi ditekan (membuka aplikasi)
      LocalNotifications.addListener('localNotificationActionPerformed', (action) => {
        const data = action.notification.extra;
        if (data && data.isAlarm) {
          setActiveAlarm(data);
        }
      });

      // Listener saat notifikasi masuk (ketika aplikasi di background/foreground)
      LocalNotifications.addListener('localNotificationReceived', (notification) => {
        const data = notification.extra;
        if (data && data.isAlarm) {
          setActiveAlarm(data);
        }
      });
    } catch (e) { console.log("Notif plugin error", e); }
  }
};

useEffect(() => { requestNotificationPermission(); }, []);

// Efek Perulangan Suara Alarm
useEffect(() => {
  let alarmInterval;
  if (activeAlarm) {
    playSound('alarm', isSoundOn);
    alarmInterval = setInterval(() => {
      playSound('alarm', isSoundOn);
    }, 1000); // Ulangi setiap 1 detik agar suara terus menerus
  }
  return () => clearInterval(alarmInterval);
}, [activeAlarm, isSoundOn]);

const scheduleBackgroundNotifs = useCallback(async () => {
  if (!window.Capacitor || !window.Capacitor.isNativePlatform()) return;
  try {
    const { LocalNotifications } = await import(/* @vite-ignore */ '@capacitor/local-notifications');
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') return;

    // Pastikan Channel sudah ada
    await LocalNotifications.createChannel({
      id: 'mystorybook_alerts',
      name: 'Pemberitahuan Penting',
      description: 'Notifikasi untuk jadwal, tugas, dan kapsul waktu',
      importance: 5,
      visibility: 1,
      vibration: true,
      sound: 'alarm.mp3'
    });

    // Bersihkan jadwal lama sebelum menjadwalkan ulang
    const pending = await LocalNotifications.getPending();
    if (pending.notifications && pending.notifications.length > 0) {
      await LocalNotifications.cancel(pending);
    }

    const newSchedules = [];
    let notifIdCounter = 2000;

    // 1. Jadwalkan Pengingat Individu
    (reminders || []).forEach(rem => {
      if (!rem.completed && rem.deadline) {
        const [h, m] = (rem.time || '09:00').split(':').map(Number);
        const targetDate = new Date(rem.deadline);
        targetDate.setHours(h, m, 0, 0);

        if (targetDate.getTime() > Date.now()) {
          newSchedules.push({
            id: notifIdCounter++,
            title: rem.isAlarm ? '⏰ ALARM: ' + rem.title : 'Pengingat: ' + rem.title,
            body: `Waktunya mengerjakan tugas: ${rem.title}`,
            schedule: { at: targetDate },
            sound: rem.isAlarm ? 'alarm.mp3' : 'notification.mp3',
            channelId: 'mystorybook_alerts',
            importance: 5,
            visibility: 1,
            vibration: true,
            fullScreenIntent: rem.isAlarm,
            extra: { ...rem, isAlarm: rem.isAlarm }
          });
        }
      }
    });

    // 2. Jadwalkan Kapsul Waktu
    (timeCapsules || []).forEach(cap => {
      if (!cap.notified && cap.unlockDate) {
        const unlock = new Date(cap.unlockDate);
        unlock.setHours(9, 0, 0, 0);
        if (unlock.getTime() > Date.now()) {
          newSchedules.push({
            id: notifIdCounter++,
            title: '⏳ Kapsul Waktu Terbuka!',
            body: `Kapsul "${cap.title}" sudah bisa Anda baca sekarang.`,
            schedule: { at: unlock },
            sound: 'notification.mp3',
            channelId: 'mystorybook_alerts',
            importance: 4,
            extra: cap
          });
        }
      }
    });

    // 3. Daily Digest
    const [prefHour, prefMinute] = (localProfile.notificationTime || '17:00').split(':').map(Number);
    for (let i = 0; i <= 3; i++) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + i);
      targetDate.setHours(prefHour, prefMinute, 0, 0);
      if (targetDate.getTime() > Date.now()) {
        newSchedules.push({
          id: notifIdCounter++,
          title: "My Story Book",
          body: "Jangan lupa catat momen berhargamu hari ini! ✨",
          schedule: { at: targetDate },
          channelId: 'mystorybook_alerts',
          importance: 3
        });
      }
    }

    if (newSchedules.length > 0) {
      const finalSchedules = newSchedules
        .sort((a, b) => a.schedule.at.getTime() - b.schedule.at.getTime())
        .slice(0, 20); // Batasi 20 saja untuk stabilitas

      await LocalNotifications.schedule({ notifications: finalSchedules });
      console.log(`Berhasil menjadwalkan ${finalSchedules.length} notifikasi background.`);
    }
  } catch (e) {
    console.warn("Gagal menjadwalkan notifikasi background:", e);
  }
}, [timeCapsules, reminders, localProfile, activeAccountId]);

// Debounced Scheduling: Tunggu 5 detik tenang sebelum sinkronisasi notifikasi background
useEffect(() => {
  if (!window.Capacitor || !window.Capacitor.isNativePlatform()) return;
  const timer = setTimeout(() => {
    scheduleBackgroundNotifs();
  }, 5000);
  return () => clearTimeout(timer);
}, [scheduleBackgroundNotifs]);

// === PENGINGAT MENULIS MALAM (21:00 setiap hari) ===
useEffect(() => {
  if (!window.Capacitor || !window.Capacitor.isNativePlatform()) return;
  const scheduleNightlyReminder = async () => {
    try {
      const NIGHTLY_ID = 9001;
      await LocalNotifications.cancel({ notifications: [{ id: NIGHTLY_ID }] }).catch(() => {});
      const now = new Date();
      const target = new Date();
      target.setHours(21, 0, 0, 0);
      if (target <= now) target.setDate(target.getDate() + 1); // Besok jika sudah lewat
      await LocalNotifications.schedule({
        notifications: [{
          id: NIGHTLY_ID,
          title: '📖 My Story Book',
          body: `Sudahkah kamu mencatat harimu hari ini? 🌙`,
          schedule: { at: target, repeats: false },
          channelId: 'mystorybook_alerts',
        }]
      });
    } catch (e) { console.warn('Gagal jadwal pengingat malam:', e); }
  };
  scheduleNightlyReminder();
  // Reschedule setiap hari (setiap kali app dibuka)
}, [activeAccountId]);

useEffect(() => {
  const checkNotifications = () => {
    if (!activeAccountId) return;
    const now = new Date();
    const todayStr = now.toDateString();

    // 0. Auto-Cleanup Tugas Selesai (> 3 Hari)
    const threeDaysMins = 3 * 24 * 60 * 60 * 1000;
    setReminders(prev => {
      const toKeep = prev.filter(r => {
        if (!r.completed || !r.completedAt) return true;
        return (now.getTime() - r.completedAt) < threeDaysMins;
      });
      if (toKeep.length === prev.length) return prev;
      return toKeep;
    });

    // 1. Cek Daily Digest (Hanya sekali sehari pada jam yang ditentukan)
    const dailyKey = `daily_digest_${activeAccountId}_${todayStr}`;
    const hasDigestSent = localStorage.getItem(dailyKey);
    const [prefHour, prefMinute] = (localProfile.notificationTime || '17:00').split(':').map(Number);
    const isDigestTime = now.getHours() > prefHour || (now.getHours() === prefHour && now.getMinutes() >= prefMinute);

    const newNotifs = [];

    if (isDigestTime && !hasDigestSent) {
      localStorage.setItem(dailyKey, 'true');
      if (isBirthdayToday && userAge !== null && userAge > 0) {
        newNotifs.push({ id: 'birthday_notif', type: 'birthday', title: `Selamat Ulang Tahun ke-${userAge}! 🎉`, message: `Selamat ulang tahun yang ke-${userAge}, ${localProfile.name}! Semoga harimu penuh kebahagiaan.`, icon: '🎂' });
      }
    }

    // 2. Cek Event (Selalu dicek setiap menit: Kapsul & Deadline)
    (timeCapsules || []).forEach(cap => {
      const unlockKey = `cap_unlocked_${cap.id}`;
      if (now >= new Date(cap.unlockDate) && !localStorage.getItem(unlockKey)) {
        newNotifs.push({ id: cap.id, type: 'capsule', title: 'Kapsul Waktu Terbuka!', message: `Kapsul "${cap.title}" sudah bisa dibaca sekarang.`, data: cap, icon: '⏳' });
        localStorage.setItem(unlockKey, 'true');
      }
    });

    (reminders || []).forEach(rem => {
      if (!rem.completed) {
        const daysLeft = getDaysLeft(rem.deadline);

        if (daysLeft <= 7) {
          const [remHour, remMinute] = (rem.time || '09:00').split(':').map(Number);
          const isTimePassed = now.getHours() > remHour || (now.getHours() === remHour && now.getMinutes() >= remMinute);
          const isTodayNotifKey = `rem_daily_notif_${rem.id}_${todayStr}`;

          if (isTimePassed && !localStorage.getItem(isTodayNotifKey)) {
            if (daysLeft >= 0) {
              newNotifs.push({
                id: `${rem.id}_${todayStr}`,
                type: 'reminder',
                title: rem.isAlarm ? '⏰ ALARM TUGAS!' : 'Pengingat Tugas',
                message: `Tugas "${rem.title}" ${daysLeft === 0 ? 'jatuh tempo HARI INI!' : `tersisa ${daysLeft} hari lagi.`}`,
                data: rem,
                icon: rem.isAlarm ? '🚨' : '⏰',
                isAlarm: rem.isAlarm
              });
              if (rem.isAlarm) setActiveAlarm(rem);
            } else if (daysLeft < 0) {
              newNotifs.push({
                id: `${rem.id}_${todayStr}`,
                type: 'reminder',
                title: rem.isAlarm ? '🚨 TENGGAT TERLEWAT!' : 'Tenggat Terlewat!',
                message: `Tugas "${rem.title}" sudah melewati batas waktu.`,
                data: rem,
                icon: '🚨',
                isAlarm: rem.isAlarm
              });
            }
            localStorage.setItem(isTodayNotifKey, 'true');
          }
        }
      }
    });

    if (newNotifs.length > 0) {
      setActiveNotifications(prev => {
        const filtered = newNotifs.filter(n => !prev.some(p => p.id === n.id));
        if (filtered.length > 0) {
          if (filtered.some(n => n.isAlarm)) playSound('alarm', isSoundOn);
          else playSound('notification', isSoundOn);

          // Tambahkan ke riwayat
          const historyItems = filtered.map(n => ({ ...n, timestamp: Date.now(), read: false }));
          setNotificationHistory(prevH => [...historyItems, ...prevH]);

          filtered.forEach(async (notif) => {
            if (window.Capacitor && window.Capacitor.isNativePlatform()) {
              try {
                const { LocalNotifications } = await import(/* @vite-ignore */ '@capacitor/local-notifications');
                await LocalNotifications.schedule({
                  notifications: [{
                    title: notif.title,
                    body: notif.message,
                    id: Math.floor(Math.random() * 100000),
                    schedule: { at: new Date(Date.now() + 500) },
                    sound: notif.isAlarm ? 'alarm.mp3' : 'notification.mp3',
                    extra: { ...notif.data, isAlarm: notif.isAlarm },
                    channelId: 'mystorybook_alerts',
                    importance: 5,
                    fullScreenIntent: notif.isAlarm,
                    actionTypeId: 'OPEN_ALARM'
                  }]
                });
              } catch (e) { console.log("Native notif error", e); }
            } else if ("Notification" in window && Notification.permission === "granted") {
              new Notification(notif.title, { body: notif.message, icon: '/favicon.ico' });
            }
          });
        }
        return [...filtered, ...prev];
      });
    }
  };
  checkNotifications();
  const intervalId = setInterval(checkNotifications, 30000); // Cek setiap 30 detik agar lebih responsif
  return () => clearInterval(intervalId);
}, [timeCapsules, reminders, isBirthdayToday, userAge, activeAccountId, localProfile, isSoundOn]);

  return { notificationHistory, setNotificationHistory, activeNotifications, setActiveNotifications, activeAlarm, setActiveAlarm, isInboxOpen, setIsInboxOpen, permStatus, showPermissionGuide, setShowPermissionGuide, dontShowPermissionGuide, setDontShowPermissionGuide, isStorageReady, scheduleBackgroundNotifs, requestNotificationPermission, checkAdvancedPermissions, handleRequestOverlay, handleRequestExactAlarm, handleRequestNotif };
}
