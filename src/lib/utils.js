// Helper murni (tanpa state React) — dipindah dari src/App.jsx.

export const getGreetingData = () => {
  const h = new Date().getHours();
  if (h >= 4 && h < 6) return { text: 'Selamat Subuh', icon: '🕌', colors: 'from-indigo-900 to-slate-800' };
  if (h >= 6 && h < 11) return { text: 'Selamat Pagi', icon: '🌅', colors: 'from-sky-400 to-indigo-500' };
  if (h >= 11 && h < 15) return { text: 'Selamat Siang', icon: '☀️', colors: 'from-amber-400 to-orange-500' };
  if (h >= 15 && h < 18) return { text: 'Selamat Sore', icon: '🌇', colors: 'from-rose-400 to-orange-500' };
  if (h >= 18 && h < 19) return { text: 'Selamat Maghrib', icon: '🕌', colors: 'from-orange-700 to-slate-900' };
  return { text: 'Selamat Malam', icon: '🌙', colors: 'from-indigo-900 to-purple-800' };
};

export const lifeQuotes = [
  "Hidup bukan tentang menunggu badai berlalu, tapi tentang belajar menari di tengah hujan.",
  "Setiap pelajaran yang pahit adalah benih bagi kebijaksanaan di masa depan.",
  "Kenangan adalah cara kita memeluk apa yang kita cintai.",
  "Masa depan milik mereka yang percaya pada keindahan impian mereka.",
  "Kamu kuat bukan karena tidak pernah jatuh, tapi karena selalu bangkit kembali.",
  "Langkah kecil setiap hari adalah awal dari perjalanan yang luar biasa.",
  "Bahagia itu sederhana: bersyukur atas apa yang ada di depan mata."
];

export const compressImage = (file, maxWidth = 1000) => {
  return new Promise((resolve) => {
    const reader = new FileReader(); reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image(); img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas'); let width = img.width; let height = img.height;
        if (width > maxWidth) { height = height * (maxWidth / width); width = maxWidth; }
        canvas.width = width; canvas.height = height; const ctx = canvas.getContext('2d'); ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
    };
  });
};

export const generateVideoThumbnail = (file) => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas'); const video = document.createElement('video');
    video.autoplay = true; video.muted = true; video.playsInline = true;
    const source = URL.createObjectURL(file); video.src = source;
    video.onloadeddata = () => { video.currentTime = 0.1; };
    video.onseeked = () => {
      const maxWidth = 1000; let width = video.videoWidth; let height = video.videoHeight;
      if (width > maxWidth) { height = height * (maxWidth / width); width = maxWidth; }
      canvas.width = width || 640; canvas.height = height || 360; const ctx = canvas.getContext('2d'); ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.7)); URL.revokeObjectURL(source);
    };
    video.onerror = () => resolve(null);
  });
};
