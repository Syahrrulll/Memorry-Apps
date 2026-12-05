// Penyimpanan musik: IndexedDB + file audio di Capacitor Filesystem.
// Dipindah dari src/App.jsx tanpa perubahan logika, kecuali:
// `await tx.done` dihapus — IDBTransaction tidak punya properti .done
// (itu API library `idb`); await undefined adalah no-op, dan semua
// operasi put/get di dalamnya sudah di-await satu per satu.
import { DB_NAME, DB_VERSION, STORE_NAME, ORDER_KEY } from './constants.js';

export function openMusicDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      if (!db.objectStoreNames.contains('playlist_order')) db.createObjectStore('playlist_order', { keyPath: 'key' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function isCapacitorAndroid() {
  return window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && window.Capacitor.getPlatform && window.Capacitor.getPlatform() === 'android';
}

export const arrayBufferToBase64 = (buffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

export const base64ToBlob = (base64, type = 'audio/mpeg') => {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type });
};

export async function saveSongFileToAppStorage(id, file) {
  try {
    const { Filesystem, Directory } = await import('@capacitor/filesystem').catch(() => ({}));
    if (!Filesystem?.writeFile) return null;
    const arrayBuffer = await file.arrayBuffer();
    const base64Data = arrayBufferToBase64(arrayBuffer);
    const safeName = file.name.replace(/[\\/:"*?<>|]+/g, '_');
    const path = `music/${id}_${safeName}`;
    await Filesystem.writeFile({ path, data: base64Data, directory: Directory.Data });
    return path;
  } catch (err) {
    console.error('Gagal simpan file musik:', err);
    return null;
  }
}

export async function readSongFileFromAppStorage(filePath) {
  try {
    const { Filesystem, Directory } = await import('@capacitor/filesystem').catch(() => ({}));
    if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) {
      if (!Filesystem?.getUri) return null;
      const result = await Filesystem.getUri({ path: filePath, directory: Directory.Data });
      return window.Capacitor.convertFileSrc(result.uri);
    }
    if (!Filesystem?.readFile) return null;
    const result = await Filesystem.readFile({ path: filePath, directory: Directory.Data });
    return URL.createObjectURL(base64ToBlob(result.data, 'audio/mpeg'));
  } catch (err) {
    console.warn('Gagal baca file musik dari storage:', err);
    return null;
  }
}

export async function loadPlaylistFromDB() {
  const db = await openMusicDB();
  const tx = db.transaction(STORE_NAME, 'readonly');
  const store = tx.objectStore(STORE_NAME);
  const songs = await new Promise((resolve, reject) => {
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = reject;
  });

  const orderTx = db.transaction('playlist_order', 'readonly');
  const orderStore = orderTx.objectStore('playlist_order');
  const orderData = await new Promise((resolve) => {
    const req = orderStore.get(ORDER_KEY);
    req.onsuccess = () => resolve(req.result ? req.result.ids : []);
    req.onerror = () => resolve([]);
  });

  const playlist = [];
  for (const id of orderData) {
    const song = songs.find(s => s.id === id);
    if (song) {
      let blobUrl = null;
      if (song.data) blobUrl = URL.createObjectURL(new Blob([song.data], { type: song.mime || 'audio/mpeg' }));
      else if (song.filePath) blobUrl = await readSongFileFromAppStorage(song.filePath);
      if (blobUrl) playlist.push({ id: song.id, name: song.name, blobUrl });
    }
  }

  for (const song of songs) {
    if (!playlist.some(p => p.id === song.id)) {
      let blobUrl = null;
      if (song.data) blobUrl = URL.createObjectURL(new Blob([song.data], { type: song.mime || 'audio/mpeg' }));
      else if (song.filePath) blobUrl = await readSongFileFromAppStorage(song.filePath);
      if (blobUrl) playlist.push({ id: song.id, name: song.name, blobUrl });
    }
  }
  return playlist;
}

export async function saveSongToDB(id, name, arrayBuffer, filePath = null, mime = 'audio/mpeg') {
  const db = await openMusicDB();
  const tx = db.transaction([STORE_NAME, 'playlist_order'], 'readwrite');
  const store = tx.objectStore(STORE_NAME);
  const payload = { id, name, mime };
  if (filePath) payload.filePath = filePath; else payload.data = arrayBuffer;
  await new Promise((resolve, reject) => { const req = store.put(payload); req.onsuccess = resolve; req.onerror = reject; });

  const orderStore = tx.objectStore('playlist_order');
  let order = await new Promise((resolve) => { const req = orderStore.get(ORDER_KEY); req.onsuccess = () => resolve(req.result ? req.result.ids : []); req.onerror = () => resolve([]); });
  order.push(id);
  await new Promise((resolve) => { const req = orderStore.put({ key: ORDER_KEY, ids: order }); req.onsuccess = resolve; });
}

export async function deleteSongFromDB(id) {
  const db = await openMusicDB();
  const tx = db.transaction([STORE_NAME, 'playlist_order'], 'readwrite');
  const store = tx.objectStore(STORE_NAME);
  const song = await new Promise((resolve, reject) => { const req = store.get(id); req.onsuccess = () => resolve(req.result); req.onerror = reject; });

  if (song?.filePath) {
    try {
      const { Filesystem, Directory } = await import('@capacitor/filesystem').catch(() => ({}));
      if (Filesystem?.deleteFile) {
        await Filesystem.deleteFile({ path: song.filePath, directory: Directory.Data });
      }
    } catch (err) { console.warn('Gagal menghapus file musik native:', err); }
  }

  await new Promise((resolve, reject) => { const req = store.delete(id); req.onsuccess = resolve; req.onerror = reject; });
  const orderStore = tx.objectStore('playlist_order');
  let order = await new Promise((resolve) => { const req = orderStore.get(ORDER_KEY); req.onsuccess = () => resolve(req.result ? req.result.ids : []); req.onerror = () => resolve([]); });
  order = order.filter(i => i !== id);
  await new Promise((resolve) => { const req = orderStore.put({ key: ORDER_KEY, ids: order }); req.onsuccess = resolve; });
}
