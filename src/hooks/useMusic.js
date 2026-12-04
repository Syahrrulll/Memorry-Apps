import { useState, useEffect, useRef } from 'react';
import { loadPlaylistFromDB, saveSongToDB, deleteSongFromDB, saveSongFileToAppStorage, isCapacitorAndroid } from '../lib/musicDb.js';
import { playSound } from '../lib/sound.js';

// Musik / playlist — dipindah dari App.jsx (fase 2).
// `bgAudioRef` dikembalikan agar <audio> di JSX App tetap bisa memakai ref
// yang sama. Perilaku upload/hapus/next verbatim dari kode asal.
export function useMusic({ showToast, isSoundOn }) {
  const [playlist, setPlaylist] = useState([]);
  const [isPlaylistReady, setIsPlaylistReady] = useState(false);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const bgAudioRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try { const songs = await loadPlaylistFromDB(); if (!cancelled) { setPlaylist(songs); setIsPlaylistReady(true); } }
      catch (e) { console.error("Gagal muat playlist dari IndexedDB:", e); if (!cancelled) setIsPlaylistReady(true); }
    };
    init(); return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (bgAudioRef.current && isPlaylistReady) {
      if (isMusicPlaying && playlist.length > 0) bgAudioRef.current.play().catch(e => { console.log("Auto-play diblokir browser:", e); setIsMusicPlaying(false); });
      else bgAudioRef.current.pause();
    }
  }, [isMusicPlaying, currentSongIndex, playlist, isPlaylistReady]);

  const handleNextSong = () => { if (playlist.length === 0) return; setCurrentSongIndex((prev) => (prev + 1) % playlist.length); };

  const handleMusicUpload = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    if (file.size > 50 * 1024 * 1024) { showToast("Ukuran lagu maksimal 50MB."); return; }
    try {
      const arrayBuffer = await file.arrayBuffer(); const id = Date.now().toString(); let filePath = null;
      if (isCapacitorAndroid()) { try { filePath = await saveSongFileToAppStorage(id, file); } catch (nativeErr) { console.warn('Gagal menyimpan audio ke storage native:', nativeErr); } }
      await saveSongToDB(id, file.name, arrayBuffer, filePath, file.type || 'audio/mpeg');
      const blob = new Blob([arrayBuffer], { type: file.type || 'audio/mpeg' }); const blobUrl = URL.createObjectURL(blob);
      setPlaylist(prev => { const updated = [...prev, { id, name: file.name, blobUrl }]; setCurrentSongIndex(updated.length - 1); return updated; });
      setIsMusicPlaying(true); showToast(filePath ? "Lagu berhasil disimpan di penyimpanan aplikasi." : "Lagu berhasil ditambahkan!");
    } catch (err) { console.error("Gagal upload lagu:", err); showToast("Gagal mengunggah lagu. Periksa kembali file."); }
  };

  const deleteSong = async (id) => {
    playSound('click', isSoundOn);
    try {
      await deleteSongFromDB(id);
      setPlaylist(prev => { const updated = prev.filter(s => s.id !== id); if (updated.length === 0) setIsMusicPlaying(false); return updated; });
      const song = playlist.find(s => s.id === id); if (song && song.blobUrl) URL.revokeObjectURL(song.blobUrl);
      showToast("Lagu dihapus.");
    } catch (e) { console.error("Gagal hapus lagu:", e); showToast("Gagal menghapus lagu."); }
  };

  return { playlist, isPlaylistReady, currentSongIndex, setCurrentSongIndex, isMusicPlaying, setIsMusicPlaying, bgAudioRef, handleNextSong, handleMusicUpload, deleteSong };
}
