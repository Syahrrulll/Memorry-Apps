import { useState, useEffect } from 'react';
import { APP_VERSION, UPDATE_JSON_URL } from '../lib/constants.js';

// Cek pembaruan aplikasi — dipindah dari App.jsx (fase 3).
// Perilaku verbatim: cek otomatis 3 detik setelah onboarding selesai,
// cek manual lewat pengaturan.
export function useUpdateCheck({ showToast, isOnboarding, setIsSettingsOpen }) {
const [updateInfo, setUpdateInfo] = useState({ available: false, version: '', url: '', changelog: [] });

const checkAppUpdateManual = async (isManual = false) => {
  if (isManual) showToast("Mengecek pembaruan...");
  try {
    const response = await fetch(UPDATE_JSON_URL + '?t=' + new Date().getTime()); if (!response.ok) throw new Error("Gagal mengambil data");
    const data = await response.json();
    if (data && data.version && data.version !== APP_VERSION) { setUpdateInfo({ available: true, version: data.version, url: data.url, changelog: data.changelog || [] }); if (isManual) setIsSettingsOpen(false); }
    else { if (isManual) showToast("Aplikasi Anda sudah versi terbaru!"); }
  } catch (e) { if (isManual) showToast("Gagal mengecek. Pastikan internet Anda aktif."); console.log("Cek update offline:", e); }
};

useEffect(() => { const timer = setTimeout(() => { if (!isOnboarding) checkAppUpdateManual(false); }, 3000); return () => clearTimeout(timer); }, [isOnboarding]);

  return { updateInfo, setUpdateInfo, checkAppUpdateManual };
}
