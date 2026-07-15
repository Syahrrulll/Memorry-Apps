Rencana Penambahan Fitur baru:
- Fitur crop itu sudah bagus.. tapi alangkah baiknya cropnya jangan di paksa 1:1 harusnya lebih bebas . ✅
- Perubahan dark mode ✅
- Kalender visual
- Menghapus salah satu tombol di header (tombol mulai) ✅
- Perbaiki lagi bagian alarm
- Swipe Gesture ✅
- Quick Note dari Widget    — melengkapi fitur widget yang baru jadi
- Widget bisa mencentang fitur pengingat ✅
- Buat tombol untuk mengedit widget 
- Membuat tampilan lebih bagus berdasarkan performa yang dipilih
- Menambahkan mode untuk bisa mengunci diary ✅
- Font style (Pilih gaya font tulisan untuk tampilan catatan (serif, handwriting, mono)) ✅
- Bisa custom ukuran aplikasi (kecil, sedang, besar) ✅
- Share kenangan ke teman (entah gimana caranya tapi keknya share json biar masuk di datanya dia dengan menggunakan fitur share atau semacam enskripsi atau ID gitu)
- Mode Jurnal Guided
- Slideshow video highlight otomatis di setiap akhir tahun (seperti Facebook Memories)
- Timeline Mode	Tampilkan semua kenangan sebagai garis waktu kronologis yang bisa di-scroll
- Backup otomatis setiap hari/minggu ke penyimpanan lokal tanpa perlu manual
- ketika ditahap icon sudah terlalu banyak, kita akan menambahkan sedikit fitur yang dimana ketika menu humberger yang di tengah aplikasi di buka... kita bisa menarik ke atas untuk melihat menu yang lain dan bisa menggeser icon nya juga untuk mengubah tata letaknya
- Pengingat Menulis	Notifikasi rutin setiap malam: "Sudahkah kamu mencatat harimu hari ini?" ✅
- Streak harian ✅
- Countdown Acara	Widget/notifikasi countdown ke tanggal penting (ulang tahun, wisuda, dll)
- jadwal jadikan checkbox bagian hari agar lebih nyaman ✅
- tombol tambah data di catatan ketika di catatan belum ada datanya ✅
- tombol search/filter ketika di tab kapsul dan impian perlu di hilangkan ✅




Rencana update versi 2 nanti
1. Analisis Sentimen & Auto-Tagging (Kecerdasan Buatan)
Untuk membuat aplikasi terasa lebih "hidup", integrasi Natural Language Processing (NLP) skala ringan bisa diterapkan pada fitur Catatan. Saat sebuah jurnal panjang ditulis, sistem dapat memproses teks tersebut untuk merekomendasikan mood (😊, 😔, 😡) secara otomatis berdasarkan analisis sentimen. Selain itu, pemrosesan Computer Vision ringan dapat digunakan untuk mendeteksi objek di dalam foto (misal: "Pantai", "Makanan", "Teman") sehingga momen bisa otomatis masuk ke kategori yang tepat tanpa harus di-tag manual.
2. Select Map (jika perlu) - Bisa memilih lokasi secara manual ketika ingin menambahkan momen
3. Voice Diary??Auto transkip
4. Penambahan tema baru
5. Ubah structure code/file (membuat kode/file lebih terstruktur)



Respon AI


---

## 📊 Analisis List `PEMBARUAN.MD`

### ⚡ Quick Wins — Kerjakan Duluan (1-2 hari)

| # | Fitur | Kenapa Prioritas? |
|---|---|---|
| ✅ | **Hapus tombol "Mulai"** | Satu baris kode, langsung bersih |
| ✅ | **Crop bebas (bukan 1:1)** | UX pain point nyata, sudah ada fondasi |
| ✅ | **Streak harian** | Data sudah ada, tinggal hitung + tampilkan |
| ✅ | **Pengingat menulis malam** | LocalNotifications sudah terpasang |
| ✅ | **Custom ukuran teks** | CSS variable, efeknya besar |

---

### 🔨 Medium Effort — Antrian Berikutnya (3-7 hari per fitur)

| # | Fitur | Catatan |
|---|---|---|
| 🟡 | **Dark Mode** | Fundamental, harus selesai sebelum fitur lain |
| 🟡 | **Kunci Diary (PIN)** | Pakai biometrik Capacitor — ada pluginnya |
| 🟡 | **Font Style** | CSS + simpan preferensi |
| 🟡 | **Timeline Mode** | Data sudah ada, tinggal layout baru |
| 🟡 | **Kalender Visual** | Butuh library kalender |
| 🟡 | **Mode Jurnal Guided** | Form baru + sistem prompt |
| 🟡 | **Backup Otomatis** | Pakai `setInterval` + Filesystem |
| 🟡 | **Countdown Acara** | Extend fitur pengingat yang ada |

---

### 🚧 Perlu Desain Matang Dulu

| # | Fitur | Tantangan |
|---|---|---|
| 🔴 | **Share kenangan ke teman** | Ide kamu (share JSON terenkripsi) sangat feasible! Bisa pakai QR Code + kode 6 digit — tapi perlu desain alur yang jelas |
| 🔴 | **Widget centang pengingat** | Butuh `PendingIntent` di Java — technically risky |
| 🔴 | **Bottom sheet reorderable** | Perlu drag & drop library |
| 🔴 | **Slideshow video tahunan** | Butuh library video rendering di browser |
| 🔴 | **Quick Note dari Widget** | Butuh Activity baru di Android |

---

### 💡 Insight Khusus

> **Share kenangan ke teman via JSON terenkripsi** — idenya sangat orisinal! Implementasi paling elegan:
> 1. Encode data kenangan → Base64 → bisa di-share via teks/QR
> 2. Penerima buka app → scan/paste kode → kenangan muncul
> 3. Tambah "watermark" nama pengirim agar berasa personal

> **Bottom sheet + reorder icon** — ini mirip sistem iOS 18. Kalau dieksekusi dengan baik bisa jadi fitur paling viral dari aplikasimu.

---
