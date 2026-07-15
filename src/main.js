const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
    },
    icon: path.join(__dirname, 'build/icon.ico') // Opsional jika ada ikon
  });

  // Memuat file hasil build React
  win.loadFile(path.join(__dirname, 'build/index.html'));
  
  // Sembunyikan menu bar (opsional agar terlihat bersih)
  win.setMenuBarVisibility(false);
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
