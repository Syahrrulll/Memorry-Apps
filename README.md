# My Story Book — Memorry-Apps

Aplikasi diary / jurnal kenangan pribadi: tulis momen, catatan, impian
(bucket list), kapsul waktu, pengingat & alarm, jadwal, musik, galeri,
dan statistik mood — semuanya tersimpan **lokal di perangkat**.

- Web: React 19 + Vite + Tailwind CSS 4
- Android: Capacitor 8 (widget, notifikasi lokal, filesystem, share)
- Desktop: Electron (`electron:build`, output `dist_electron`)

> Detail rencana fitur dan statusnya ada di [`PEMBARUAN.MD`](PEMBARUAN.MD).

## Fitur utama

- Momen / timeline dengan foto & video (compress + thumbnail otomatis)
- Catatan, termasuk mode gambar (draw) dan warna catatan
- Kapsul waktu, bucket list, pengingat + alarm, jadwal mingguan
- Musik latar (playlist dari IndexedDB + file audio)
- Streak menulis harian, statistik mood, recap
- Kunci diary (PIN), dark mode, pilihan font & ukuran aplikasi
- Mode performa (low / medium / high) untuk HP kentang
- Widget Android (sinkron via Capacitor Preferences)
- Export / import cadangan JSON dan auto-backup harian (lihat
  [`docs/data-safety.md`](docs/data-safety.md))
- Cek update otomatis dari Gist (`APP_VERSION` di `src/lib/constants.js`)

## Menjalankan

```bash
npm install
npm run dev      # web, hot reload
npm run build    # output web ke dist/
npm run preview  # sajikan hasil build
npm run lint     # eslint
npm run electron:build  # build web + paketkan Electron (Windows portable)
```

Android (Capacitor):

```bash
npx cap sync android
npx cap open android
```

Catatan: di VM Linux berbasis overlayfs, `npm install` standar bisa gagal
dengan `EPERM chown` saat membuat bin links. Workaround yang teruji:

```bash
npm install --no-bin-links --ignore-scripts
node node_modules/vite/bin/vite.js build
```

## Struktur kode

```
src/
  main.jsx            # entry Vite
  App.jsx             # shell aplikasi (state + layout + tab) — ~3.920 baris
  lib/
    constants.js      # APP_VERSION, URL update, email, konstanta DB musik
    capacitor.js      # bridge plugin Android (StoryBookBridge / widget)
    musicDb.js        # IndexedDB + file audio (playlist)
    utils.js          # sapaan, quotes, compress gambar, thumbnail video
    sound.js          # efek suara WebAudio
    animations.js     # varian Framer Motion + helper performa
    theme.js          # tema mood + token dark-mode (verbatim dari App.jsx)
    streak.js         # loadStreak / advanceStreak (murni)
  hooks/
    useToast.js           # toast
    useSearchFilter.js    # state pencarian + filter + debounce
    useFilteredLists.js   # processList + galeri + daftar terfilter
    useSettings.js        # dark mode, font, ukuran, suara, auto-detect performa
    useLock.js            # kunci PIN diary
    useMusic.js           # playlist, upload/hapus lagu, <audio>
    useEntryForm.js       # semua field form entri + resetForm
  components/
    ErrorBoundary.jsx
    BackgroundElements.jsx   # orbs, partikel, bintang, shimmer
    MoodParticles.jsx        # partikel emoji sesuai mood
    DailyQuote.jsx           # quote harian bergilir
    NavBtn.jsx               # tombol navigasi bawah
    BirthdayRecap.jsx        # tampilan rekap ulang tahun
  styles/
    theme.css         # tema + keyframe + override dark-mode / low-perf
  index.css           # Tailwind + import theme.css
  App.css             # (kosong — dulu sisa template Vite, sudah dibersihkan)
  user_backup.jsx     # ⚠️ JANGAN DIHAPUS — snapshot source v1.0.2, lihat docs/data-safety.md
```

> Fase 2 (2026-12-05) selesai: `useSettings`, `useLock`, `useMusic`,
> `useEntryForm`, `useSearchFilter`, `useFilteredLists`, `useToast`,
> `lib/theme.js`, `lib/streak.js`, dan `BirthdayRecap` sudah diekstrak;
> peta state lengkap ada di `docs/STATE-MAP.md`. Langkah refactor
> berikutnya yang disarankan: ekstrak `dashboardView`/`timelineView`
> menjadi komponen `src/features/` (butuh threading ~20 props — risiko
> paling besar), lalu hooks `useNotes`/`useReminders` untuk state yang
> paling terikat `saveData`, migrasi override dark-mode `!important`
> di `theme.css` (48 kemunculan) ke varian Tailwind `dark:` secara
> bertahap, dan verifikasi build Android/Electron.
> Lihat juga `PEMBARUAN.MD` poin rencana v2 no. 5.
> Lihat juga `PEMBARUAN.MD` poin rencana v2 no. 5.

## Data & backup — baca dulu

Semua data (momen, catatan, akun, streak, dsb.) disimpan **lokal**:
`localStorage` per akun, Capacitor Preferences, IndexedDB (musik), dan
file audio di penyimpanan aplikasi. **Kalau aplikasi dihapus tanpa
cadangan, data hilang.** Yang sudah ada di aplikasi:

- **Buat Cadangan (Pengaturan):** export semua data ke file JSON
  (`backup-nama-tanggal.json`) — di web terunduh, di Android tersimpan
  ke folder Download/Documents. Simpan file ini **di luar HP**
  (Drive / email / laptop) — itu satu-satunya cadangan yang selamat
  kalau aplikasi dihapus.
- **Pulihkan:** import file JSON tadi dari Pengaturan.
- **Auto-backup harian:** disalin ke Capacitor Preferences setiap hari —
  berguna kalau data rusak, tapi ikut hilang kalau aplikasi dihapus.
- Aplikasi juga menampilkan peringatan ini di dalam Pengaturan.

Penjelasan lengkap: [`docs/data-safety.md`](docs/data-safety.md).
