const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      // Mengizinkan integrasi Node.js jika diperlukan
      nodeIntegration: true,
      contextIsolation: false,
    },
    // Pastikan judul jendela sesuai
    title: "Jejak Langkah"
  });

  // PENTING: Vite menghasilkan output di folder 'dist'.
  // Kita mengarahkan Electron untuk memuat file index.html dari folder tersebut.
  const indexPath = path.join(__dirname, 'dist/index.html');
  
  win.loadFile(indexPath).catch((err) => {
    console.error("Gagal memuat aplikasi. Pastikan Anda sudah menjalankan 'npm run build' terlebih dahulu.", err);
  });

  // Sembunyikan menu bar bawaan agar tampilan seperti aplikasi modern
  win.setMenuBarVisibility(false);
}

// Jalankan jendela saat Electron siap
app.whenReady().then(createWindow);

// Menutup aplikasi saat semua jendela ditutup (Windows & Linux)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});