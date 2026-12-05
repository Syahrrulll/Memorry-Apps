# Keamanan data & `user_backup.jsx` — penjelasan

## 1. `src/user_backup.jsx` itu apa?

**Bukan data user.** File ini adalah snapshot **source code** `App.jsx`
versi lama (v1.0.2; `App.jsx` sekarang v1.0.5). Isinya kode, bukan
kenangan/catatan siapa pun. Buktinya:

- Tidak pernah di-import oleh file mana pun (`grep user_backup` di
  seluruh `src/` kosong).
- Diff terhadap `App.jsx` saat ini sangat besar (ribuan baris berubah) —
  ini memang salinan kode dari titik waktu yang lebih lama.

**Keputusan: file ini TIDAK dihapus dan TIDAK dipindah.** Alasannya
sesuai permintaan pemilik repo: jangan hapus. File ini tetap ada di
`src/user_backup.jsx` persis seperti sebelumnya, dan Vite tidak
ikut mem-bundle-nya karena tidak ada yang meng-import-nya (tidak
berpengaruh ke ukuran aplikasi).

## 2. Data user sebenarnya disimpan di mana?

Semua data bersifat **lokal di perangkat** (tidak ada server/cloud):

| Data | Tempat simpan |
|---|---|
| Momen, catatan, bucket list, kapsul, pengingat, jadwal, akun | `localStorage`, key per akun: `life_memories_<id>`, `life_notes_<id>`, `life_bucket_<id>`, `life_capsules_<id>`, `life_reminders_<id>`, `life_timetable_<id>`, `local_accounts_v2`, `active_account_id_v2` |
| Streak, dark mode, font, ukuran aplikasi, onboarding | `localStorage`: `writing_streak`, `dark_mode`, `app_font`, `app_size`, `story_book_onboarding` |
| Sinkronisasi widget & tugas selesai dari widget | Capacitor Preferences: `widget_data_sync`, `completed_tasks_from_widget` |
| Auto-backup harian | Capacitor Preferences: `auto_backup_<id>` + `last_auto_backup_<id>` |
| Playlist musik | IndexedDB `MyStoryBookMusic` (store `songs` + `playlist_order`) |
| File audio (Android) | Capacitor Filesystem, `Directory.Data/music/` |

## 3. Risiko: hapus aplikasi = data hilang

Benar — karena semuanya lokal, **menghapus aplikasi (uninstall)
menghapus `localStorage`, Preferences, IndexedDB, dan file aplikasi**.
Aplikasi sudah memperingatkan ini di dalam menu Pengaturan
("Semua data Anda disimpan LOKAL ... Jika aplikasi dihapus atau ganti
perangkat tanpa backup, data akan hilang").

## 4. Workaround yang sudah ada (jangan dihapus)

1. **Export JSON — "Buat Cadangan" (Pengaturan).**
   Fungsi `exportData` di `src/App.jsx` menulis satu file
   `backup-<nama>-<tanggal>.json` berisi momen, catatan, bucket list,
   kapsul, pengingat, jadwal, tanggal awal, dan profil. Di web file
   terunduh lewat browser; di Android tersimpan ke folder
   Download (fallback: Documents). **File inilah yang harus dipindah
   keluar HP** (Google Drive / email / laptop) — hanya file inilah yang
   selamat kalau aplikasi dihapus.
2. **Import JSON — "Pulihkan" (Pengaturan).** Fungsi `importData`
   membaca file cadangan tadi dan mengembalikan semua data ke state.
3. **Auto-backup harian.** Fungsi `checkAutoBackup` menyalin data ke
   Preferences setiap hari (sekali per hari per akun). Ini melindungi
   dari data rusak/hilang di dalam aplikasi, **tapi ikut hilang kalau
   aplikasi di-uninstall** — jadi bukan pengganti export file.
4. **Perintah rutin yang disarankan:** export JSON secara berkala
   (mis. mingguan) dan simpan di luar HP.

## 5. Yang belum ada (ide lanjutan, bukan bagian refactor ini)

- Export otomatis terjadwal + langsung share ke Drive/email
  (saat ini export masih manual dan file-nya tetap di HP).
- Restore yang juga memulihkan daftar akun (`localProfile` ikut
  ter-export tapi belum dipakai saat import).
- Cadangan cloud opsional (butuh backend / akun — di luar scope
  aplikasi lokal ini).
