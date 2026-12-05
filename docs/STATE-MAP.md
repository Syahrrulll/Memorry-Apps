# Peta state App.jsx (fase 2)

Dibuat saat refactor fase 2. `App()` awalnya 4.269 baris dengan ±101 `useState`
dan 33 `useEffect`. Peta ini mencegah pemotongan buta: setiap kelompok dicatat
dengan dependensi dan posisi pemanggilan hook-nya (urutan hook tidak boleh
berubah antar render; hook baru harus dipanggil tanpa syarat di posisi yang
sama dengan state yang digantikannya).

> Aturan TDZ: hook tidak boleh dipanggil sebelum state/argumen yang
> dibutuhkannya didefinisikan. Contoh: `useMusic` butuh `showToast`
> (didefinisikan di baris ~304) sehingga dipanggil setelahnya, bukan di
> posisi state playlist semula (baris ~102). `useSearchFilter` tidak butuh
> data sehingga boleh di posisi state pencarian semula; `useFilteredLists`
> butuh `memories`/`notes` sehingga dipanggil di posisi `processList` semula.

## Kelompok state

| Kelompok | State | Dependensi | Diekstrak ke |
|---|---|---|---|
| Navigasi/UI | `activeTab`, `slideDirection`, `isNavOpen`, `isModalOpen`, `isEditMode`, `editingId`, `isSettingsOpen`, `isFeedbackOpen`, `feedbackRating/Message`, `isDatePickerOpen`, `itemToDelete`, `isQuoteExpanded`, `isSharing`, `shareModal`, `selectedItem`, `isDetailOpen`, `currentImgIndex`, `isFullscreen`, `agendaSubTab` | dipakai di seluruh JSX | tetap di `App` (UI shell) |
| Onboarding | `isOnboarding`, `onboardingStep`, `onboardingData` | `accounts`, `showToast` | tetap di `App` (fase 3) |
| Akun & data | `activeAccountId`, `accounts`, `memories`, `notes`, `bucketList`, `timeCapsules`, `reminders`, `timetable`, `anniversaryDate`, `localProfile` (memo) | `localStorage`, `saveData` | tetap di `App` — inti aplikasi, saling terkait lewat `saveData` |
| Toast | `toastMsg` | — | `hooks/useToast.js` ✅ fase 2 |
| Pencarian/filter | `searchQuery`, `debouncedSearchQuery` (+efek debounce), `selectedMoodFilter`, `sortOrder`, `showFavoritesOnly` | — | `hooks/useSearchFilter.js` ✅ fase 2 |
| Daftar terfilter | `processList`, `galleryItems`, `filteredMemories/Notes/Gallery` (memo) | `memories`, `notes`, state pencarian | `hooks/useFilteredLists.js` ✅ fase 2 |
| Settings | `isDarkMode`, `appFont`, `appSize`, `isSoundOn` (+efek persistensi, auto-detect performa, `fontFamilyMap`, `displayScaleMap`) | `accounts`, `activeAccountId`, `setAccounts`, `localProfile` | `hooks/useSettings.js` ✅ fase 2 |
| Kunci PIN | `isLocked`, `pinInput`, `pinError`, `handleUnlock` (+2 efek init) | `localProfile.pin/pinEnabled`, `isSoundOn` | `hooks/useLock.js` ✅ fase 2 |
| Musik | `playlist`, `isPlaylistReady`, `currentSongIndex`, `isMusicPlaying`, `bgAudioRef` (+efek load & play/pause, upload/hapus) | `showToast`, `isSoundOn`, `musicDb` | `hooks/useMusic.js` ✅ fase 2 |
| Streak | `writingStreak` (+update di dalam `saveData`) | `saveData` | `lib/streak.js` (`loadStreak`, `advanceStreak` — murni) ✅ fase 2 |
| Tema mood | `moodThemes` (literal), `latestMood`, `theme`, `dm*` | `isDarkMode`, `selectedMoodFilter`, `memories` | `lib/theme.js` (`moodThemes`, `getThemeTokens`, `getLatestMood`) ✅ fase 2 |
| Form entri | `entryType`, `isSubmitting`, `memory*`, `note*`, `bucketTitle`, `capsule*`, `reminder*`, `schedule*`, `draw*`, refs (`fileInputRef`, `profileInputRef`, `modalRef`, `canvasRef`, `cropCanvasRef`), `resetForm` | `getTodayDate/TomorrowDate` | `hooks/useEntryForm.js` ✅ fase 2 |
| Crop | `cropModal`, `cropScale`, `cropPos`, `isDraggingCrop`, `dragStart`, `cropAspect` (`cropSize` mati — dihapus fase 2) | `handleCropImage`, JSX crop | tetap di `App` (fase 3) |
| Notifikasi | `notificationHistory`, `activeNotifications`, `activeAlarm`, `isInboxOpen`, `permStatus`, `showPermissionGuide`, `dontShowPermissionGuide`, `isStorageReady` | `saveData`, widget sync, `scheduleBackgroundNotifs` | tetap di `App` — paling terikat `saveData` (fase 3) |
| Update | `updateInfo`, `checkAppUpdateManual` | `showToast` | tetap di `App` (fase 3) |
| Rekap | `isRecapOpen`, `recapSlide`, `renderBirthdayRecap` | `memories`, `notes`, `localProfile`, `isSoundOn` | `components/BirthdayRecap.jsx` ✅ fase 2 |
| View | `dashboardView`, `timelineView` (memo JSX) | ±20 identifier App | tetap di `App` — ekstraksi butuh threading ~20 props, risiko > manfaat di fase 2 |

## Yang sengaja TIDAK disentuh

- `src/user_backup.jsx` — snapshot source v1.0.2, tidak di-import. Tetap utuh.
- `android/`, `dist_electron/`, `main.js`, `capacitor.config.json`, `vite.config.js`.
- Palet/tipografi dan override dark-mode `!important` di `src/styles/theme.css`
  dipertahankan verbatim agar tampilan identik. Migrasi ke varian Tailwind
  `dark:` dicatat sebagai pekerjaan lanjutan (butuh ubah class di seluruh JSX).
- `motion` di `App.jsx` dan `NavBtn.jsx` serta `Math.random` di
  `BackgroundElements.jsx`/`MoodParticles.jsx` dilaporkan ESLint sebagai
  error, tetapi itu false positive / pola yang sudah ada sejak awal
  (`<motion.div>` memang dipakai; partikel memang diacak tiap render).
  Tidak diubah.

## Fase 3 (2026-12-05, commit 0639274 + 098d141 + 71df216)

App.jsx 3.921 → 905 baris. Build lolos, preview HTTP 200 + title
"My Story Book". Lint scope: 53 error / 12 warning — semuanya kategori
lama yang sama (lihat catatan ESLint di bawah), tidak ada error baru
yang bermakna; 6 import tak terpakai di App dibersihkan.

### Hook baru (fase 3a, commit 0639274)
- `hooks/useNotifications.js` — riwayat/notifikasi aktif, alarm,
  inbox, status izin + panduan izin, kesiapan storage, penjadwalan
  notifikasi background, pengingat malam 21:00, cek notifikasi tiap
  30 detik. Param: `getDaysLeft` dioper dari App (dipakai juga di view).
- `hooks/useWidgetSync.js` — `saveData` (localStorage + sync widget +
  streak, debounce 4 detik), `syncWidgetDataImmediately`,
  `syncCompletedTasksFromWidget` (polling 5 detik + saat resume),
  listener `appStateChange`, auto-backup harian. `latestMood` dihitung
  sendiri dari `memories` karena memo di App didefinisikan setelah
  posisi pemanggilan hook.
- `hooks/useUpdateCheck.js` — `updateInfo` + `checkAppUpdateManual`.
- `hooks/useCrop.js` — state + `handleCropImage` (dipanggil setelah
  `useEntryForm` karena butuh `setMemoryMedia`).
- `hooks/useDraw.js` — kanvas catatan (ukuran kanvas, goresan, undo,
  bersihkan). `getCoordinates` internal, tidak dikembalikan.

### View baru (fase 3b, commit 098d141)
- `src/components/views/` — 29 komponen: `DashboardView`,
  `TimelineView` (dulu `useMemo`, kini komponen biasa — render ulang
  mengikuti render App karena `viewProps` objek baru tiap render),
  `TimetableView`, `MusicView`, `GalleryView`, `NotesView`,
  `BucketView`, `CapsuleView`, `StatsView`, `AppHeader`, `BottomNav`,
  `NavOverlay`, `OnboardingView`, `EntryFormModal`, `SettingsModal`,
  `FeedbackModal`, `DetailModal`, `ShareCard`, `ShareModal`,
  `InboxModal`, `RecapOverlay`, `AlarmModal`, `PermissionGuide`,
  `LockOverlay`, `ToastOverlay`, `InAppNotifications`, `CropModal`,
  `UpdateModal`, `DeleteConfirmModal`.
- Pola: tiap view menerima SATU prop `p` (= `viewProps` dari App,
  didefinisikan persis sebelum main `return`, berisi ±224 nama
  state/setter/handler/memo App) dan mendestruktur yang dipakainya.
  Daftar destruktur + import tiap view dihitung dari AST (Babel) saat
  ekstraksi, jadi tidak ada yang kurang/lebih. Wrapper tab
  (`motion.div` + `AnimatePresence mode="wait"`) tetap di App.
- `moods`/`categories` (konstanta modul di App.jsx) ikut lewat `p`.

### Dark-mode (fase 3c, commit 71df216)
- `theme.css`: 43 `!important` di blok `.dark-app` dicabut. Aman karena
  rule-rule itu unlayered di CSS hasil build sedangkan utility Tailwind
  ber-layer (`@layer utilities`); unlayered selalu menang. Sisa
  `!important` di file: 8 di blok `.low-perf` (sengaja dipertahankan)
  + 2 di dalam komentar dokumentasi.
- `index.css`: `@custom-variant dark (&:where(.dark-app, .dark-app *))`.
- 668 varian `dark:` ditambahkan ke class polos di App/hooks/components
  (19 utilitas unik), warna sama persis dengan nilai override. Dilewati:
  36 baris ternary `isDarkMode ?` (cabang gelap eksplisit), token tema
  di `lib/theme.js` (sudah ditangani logika `isDarkMode`), class
  ber-prefix (`hover:`/`sm:`/`group-...`).
- Override `.dark-app` (41 selector) DIPERTAHANKAN sebagai fallback
  untuk class ber-prefix, warna catatan dari data tersimpan
  (localStorage menyimpan string class lama), serta
  shadow/input/scrollbar yang tidak punya padanan `dark:` yang sama.
  Jadi migrasi selesai sebagian: `!important` 43/43 hilang,
  `dark:` menutupi semua class polos, override tersisa sebagai jaring
  pengaman — bukan karena belum dikerjakan, tapi karena menghapusnya
  akan mengubah tampilan tanpa visual regression test.

### Catatan ESLint (penting)
- Konfigurasi ESLint repo ini TIDAK menghitung pemakaian lewat JSX
  member expression (`<motion.div>`, `<motion.p>`) maupun prop
  `icon: Icon` yang dipakai sebagai `<Icon />` — diverifikasi dengan
  file uji minimal. Akibatnya setiap file yang hanya memakai
  `<motion.*>` mendapat 1 error `no-unused-vars` 'motion' (palsu),
  dan `NavBtn.jsx` mendapat 1 error 'Icon' (palsu — `Icon` dipakai di
  `<Icon size={16} />`, menghapusnya akan MERUSAK komponen).
  Jangan "perbaiki" keduanya. Setelah pemecahan view, error palsu
  ini muncul sekali per file (31× motion) — itu bukan regresi.
- `Math.random` di partikel/render (21×) juga pola asli, dibiarkan.
- Warning `exhaustive-deps` (12×) adalah penghilangan dependensi
  yang disengaja dan didokumentasi di komentar kode (mis. efek cek
  update tidak boleh jalan tiap render); menambahkannya akan mengubah
  perilaku, jadi dibiarkan.
