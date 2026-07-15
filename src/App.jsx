import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Preferences } from '@capacitor/preferences';
import { registerPlugin } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share as CapShare } from '@capacitor/share';

const AndroidWidgetBridge = registerPlugin('StoryBookBridge');

class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error, info) { console.error("Global Error:", error, info); }
  render() {
    if (this.state.hasError) return (
      <div className="fixed inset-0 flex items-center justify-center bg-slate-950 text-white p-8 text-center z-[9999]">
        <div className="max-w-md space-y-4">
          <div className="text-4xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold font-serif">Aplikasi Terhenti Sejenak</h1>
          <p className="text-slate-400 text-sm">Terjadi kesalahan teknis yang tidak terduga. Jangan khawatir, data Anda tetap aman.</p>
          <button onClick={() => window.location.reload()} className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 rounded-2xl font-bold uppercase text-xs tracking-widest transition-all">Muat Ulang Aplikasi</button>
        </div>
      </div>
    );
    return this.props.children;
  }
}

import {
  Camera, Heart, Plus, Image as ImageIcon, X, Save,
  Calendar, Sparkles, Star, Search, Trash2,
  Smile, Share2, Filter, ArrowUpDown, Quote,
  Music, Volume2, VolumeX, Clock, Target, BarChart3,
  Lock, Unlock, Download, Upload, Settings, Info, UserCircle, Check,
  Users, Activity, Coffee, Bell, AlertTriangle,
  ChevronRight, ChevronLeft, ChevronDown, ChevronUp,
  Home, Menu, Play, Pause, SkipForward, Send, Mail, Edit, List,
  Maximize2, PlayCircle, Circle, Compass, CheckCircle2, CheckCircle, MapPin, Key, ShieldCheck,
  Type, Palette, Undo, RefreshCw, UserPlus, LayoutGrid, Music4,
  Film, Pin, AlertCircle, Share, Rocket, Crown, PartyPopper,
  Sun, Moon
} from 'lucide-react';

const APP_VERSION = "1.0.5";
const UPDATE_JSON_URL = "https://gist.githubusercontent.com/Syahrrulll/a8ef3449ce95472e6bb3a5300bee66f4/raw/my-story-book.json";
const CONTACT_EMAIL = "syahrulmubarak3225@gmail.com";

const customStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&family=JetBrains+Mono:wght@400;700&display=swap');
  * { -webkit-tap-highlight-color: transparent; -webkit-touch-callout: none; } 
  body { user-select: none; -webkit-user-select: none; background: #f8fafc; transition: background 0.4s ease; } 
  body.dark-mode { background: #0f172a; }
  input, textarea { user-select: auto; -webkit-user-select: auto; } 
  @keyframes float { 
    0% { transform: translateY(105vh) scale(0.5) rotate(0deg); opacity: 0; } 
    20% { opacity: 0.6; } 
    80% { opacity: 0.4; }
    100% { transform: translateY(-10vh) scale(1.2) rotate(360deg); opacity: 0; } 
  } 
  @keyframes floatSlow {
    0%, 100% { transform: translateY(0) translateX(0) scale(1); }
    25% { transform: translateY(-20px) translateX(10px) scale(1.02); }
    50% { transform: translateY(-8px) translateX(-15px) scale(0.98); }
    75% { transform: translateY(-25px) translateX(5px) scale(1.01); }
  }
  @keyframes shimmer {
    0% { transform: translateX(-100%) rotate(25deg); }
    100% { transform: translateX(200%) rotate(25deg); }
  }
  @keyframes twinkle {
    0%, 100% { opacity: 0.15; transform: scale(0.8); }
    50% { opacity: 0.6; transform: scale(1.2); }
  }
  @keyframes drift {
    0%, 100% { transform: translateY(0) rotate(0deg); }
    33% { transform: translateY(-30px) rotate(120deg); }
    66% { transform: translateY(-15px) rotate(240deg); }
  }
  .particle { position: absolute; animation: float linear infinite; pointer-events: none; will-change: transform; transform: translateZ(0); } 
  .particle-twinkle { position: absolute; animation: twinkle ease-in-out infinite; pointer-events: none; will-change: transform, opacity; }
  .particle-drift { position: absolute; animation: drift ease-in-out infinite; pointer-events: none; will-change: transform; }
  .glass-nav { backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); transform: translateZ(0); } 
  .hide-scrollbar::-webkit-scrollbar { display: none; } 
  .transition-all-1000 { transition: all 1000ms cubic-bezier(0.4, 0, 0.2, 1); } 
  .note-card-shadow { box-shadow: 0 10px 40px -10px rgba(0,0,0,0.08), 0 0 20px -5px rgba(0,0,0,0.05); } 
  .animate-spin-slow { animation: spin 8s linear infinite; } 
  .transform-gpu { transform: translateZ(0); will-change: transform, opacity; backface-visibility: hidden; perspective: 1000; }
  input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; height: 16px; width: 16px; border-radius: 50%; background: #6366f1; cursor: pointer; margin-top: -6px; } 
  input[type=range]::-webkit-slider-runnable-track { width: 100%; height: 4px; cursor: pointer; background: #e2e8f0; border-radius: 2px; }

  /* === DARK MODE OVERRIDES — Comprehensive === */
  .dark-app [class*="bg-white"] { background-color: #1e293b !important; }
  .dark-app .bg-slate-50, .dark-app [class*="bg-slate-50"] { background-color: #1e293b !important; }
  .dark-app [class*="bg-slate-100"] { background-color: #334155 !important; }
  .dark-app [class*="bg-slate-200"] { background-color: #3a4a5c !important; }
  .dark-app .bg-slate-800 { background-color: #0f172a !important; }
  .dark-app [class*="bg-slate-300"] { background-color: #475569 !important; }
  .dark-app .text-slate-900 { color: #f1f5f9 !important; }
  .dark-app .text-slate-800 { color: #e2e8f0 !important; }
  .dark-app .text-slate-700 { color: #cbd5e1 !important; }
  .dark-app .text-slate-600 { color: #94a3b8 !important; }
  .dark-app .text-slate-500 { color: #94a3b8 !important; }
  .dark-app .text-slate-400 { color: #94a3b8 !important; }
  .dark-app [class*="border-slate-1"], .dark-app [class*="border-slate-2"], .dark-app [class*="border-slate-3"] { border-color: #475569 !important; }
  .dark-app [class*="border-white"] { border-color: rgba(71,85,105,0.5) !important; }
  .dark-app [class*="border-indigo-4"] { border-color: #6366f1 !important; }
  .dark-app input, .dark-app textarea, .dark-app select { background-color: #1e293b !important; color: #e2e8f0 !important; border-color: #475569 !important; }
  .dark-app input:focus, .dark-app textarea:focus { border-color: #818cf8 !important; background-color: #0f172a !important; }
  .dark-app input::placeholder, .dark-app textarea::placeholder { color: #64748b !important; }
  .dark-app .shadow-sm { box-shadow: 0 1px 3px rgba(0,0,0,0.4) !important; }
  .dark-app .shadow-md { box-shadow: 0 4px 6px -1px rgba(0,0,0,0.4) !important; }
  .dark-app .shadow-lg { box-shadow: 0 10px 15px -3px rgba(0,0,0,0.4) !important; }
  .dark-app .shadow-xl { box-shadow: 0 20px 25px -5px rgba(0,0,0,0.5) !important; }
  .dark-app .shadow-2xl { box-shadow: 0 25px 50px -12px rgba(0,0,0,0.6) !important; }
  .dark-app .shadow-inner { box-shadow: inset 0 2px 4px rgba(0,0,0,0.3) !important; }
  .dark-app .note-card-shadow { box-shadow: 0 10px 40px -10px rgba(0,0,0,0.4) !important; }
  .dark-app input[type=range]::-webkit-slider-runnable-track { background: #475569 !important; }
  .dark-app .bg-indigo-50, .dark-app .bg-indigo-100, .dark-app [class*="bg-indigo-50"] { background-color: rgba(49,46,129,0.3) !important; }
  .dark-app .bg-amber-50, .dark-app .bg-amber-100 { background-color: rgba(120,53,15,0.25) !important; }
  .dark-app .bg-rose-50 { background-color: rgba(136,19,55,0.25) !important; }
  .dark-app .bg-purple-50, .dark-app .bg-purple-100 { background-color: rgba(88,28,135,0.25) !important; }
  .dark-app .bg-green-50 { background-color: rgba(20,83,45,0.25) !important; }
  .dark-app .bg-blue-50 { background-color: rgba(30,58,138,0.25) !important; }
  .dark-app .bg-red-50 { background-color: rgba(127,29,29,0.25) !important; }
  .dark-app .bg-teal-50 { background-color: rgba(19,78,74,0.25) !important; }
  .dark-app .bg-cyan-50 { background-color: rgba(22,78,99,0.25) !important; }
  .dark-app .bg-fuchsia-50 { background-color: rgba(112,26,117,0.25) !important; }
  .dark-app .bg-yellow-50 { background-color: rgba(113,63,18,0.25) !important; }
  .dark-app .bg-emerald-50 { background-color: rgba(6,78,59,0.25) !important; }
  .dark-app ::-webkit-scrollbar-track { background: #1e293b !important; }
  .dark-app ::-webkit-scrollbar-thumb { background: #475569 !important; }

  /* === LOW PERF OVERRIDES === */
  .low-perf * {
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }
  .low-perf .particle, .low-perf .particle-twinkle, .low-perf .particle-drift {
    display: none !important;
  }
  .low-perf .glass-nav {
    background-color: rgba(15, 23, 42, 0.95) !important;
  }
  .low-perf:not(.dark-mode) .glass-nav {
    background-color: rgba(255, 255, 255, 0.95) !important;
  }
  .low-perf .shadow-2xl, .low-perf .shadow-xl, .low-perf .note-card-shadow {
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06) !important;
  }
  .low-perf .transition-all-1000 { transition: none !important; }
`;


// --- DB & STORAGE CONSTANTS ---
const DB_NAME = 'MyStoryBookMusic';
const DB_VERSION = 1;
const STORE_NAME = 'songs';
const ORDER_KEY = 'playlist_order';
const CAP_APP = '@capacitor/app';
const CAP_NOTIF = '@capacitor/local-notifications';

// --- HELPER FUNCTIONS ---
function openMusicDB() {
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

function isCapacitorAndroid() {
  return window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && window.Capacitor.getPlatform && window.Capacitor.getPlatform() === 'android';
}

const arrayBufferToBase64 = (buffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

const base64ToBlob = (base64, type = 'audio/mpeg') => {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type });
};

async function saveSongFileToAppStorage(id, file) {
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

async function readSongFileFromAppStorage(filePath) {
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

async function loadPlaylistFromDB() {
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

async function saveSongToDB(id, name, arrayBuffer, filePath = null, mime = 'audio/mpeg') {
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
  await tx.done;
}

async function deleteSongFromDB(id) {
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
  await tx.done;
}

const getGreetingData = () => {
  const h = new Date().getHours();
  if (h >= 4 && h < 6) return { text: 'Selamat Subuh', icon: '🕌', colors: 'from-indigo-900 to-slate-800' };
  if (h >= 6 && h < 11) return { text: 'Selamat Pagi', icon: '🌅', colors: 'from-sky-400 to-indigo-500' };
  if (h >= 11 && h < 15) return { text: 'Selamat Siang', icon: '☀️', colors: 'from-amber-400 to-orange-500' };
  if (h >= 15 && h < 18) return { text: 'Selamat Sore', icon: '🌇', colors: 'from-rose-400 to-orange-500' };
  if (h >= 18 && h < 19) return { text: 'Selamat Maghrib', icon: '🕌', colors: 'from-orange-700 to-slate-900' };
  return { text: 'Selamat Malam', icon: '🌙', colors: 'from-indigo-900 to-purple-800' };
};

const lifeQuotes = [
  "Hidup bukan tentang menunggu badai berlalu, tapi tentang belajar menari di tengah hujan.",
  "Setiap pelajaran yang pahit adalah benih bagi kebijaksanaan di masa depan.",
  "Kenangan adalah cara kita memeluk apa yang kita cintai.",
  "Masa depan milik mereka yang percaya pada keindahan impian mereka.",
  "Kamu kuat bukan karena tidak pernah jatuh, tapi karena selalu bangkit kembali.",
  "Langkah kecil setiap hari adalah awal dari perjalanan yang luar biasa.",
  "Bahagia itu sederhana: bersyukur atas apa yang ada di depan mata."
];

let audioCtx = null;
const playSound = (type, isSoundEnabled, extraData = null) => {
  if (!isSoundEnabled) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const ctx = audioCtx;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    if (type === 'click') {
      osc.type = 'sine'; osc.frequency.setValueAtTime(500, ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.1); gainNode.gain.setValueAtTime(1.0, ctx.currentTime); gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1); osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.1);
    } else if (type === 'success' || type === 'notification') {
      osc.type = 'sine'; osc.frequency.setValueAtTime(400, ctx.currentTime); osc.frequency.linearRampToValueAtTime(600, ctx.currentTime + 0.1); osc.frequency.linearRampToValueAtTime(800, ctx.currentTime + 0.2); gainNode.gain.setValueAtTime(1.5, ctx.currentTime); gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3); osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'alarm') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.2);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.3);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.4);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.5);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.6);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.7);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.8);
      gainNode.gain.setValueAtTime(1.5, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(1.5, ctx.currentTime + 0.8);
      gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.9);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.9);
    } else if (type === 'open') {
      osc.type = 'triangle'; osc.frequency.setValueAtTime(300, ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(500, ctx.currentTime + 0.1); gainNode.gain.setValueAtTime(0.8, ctx.currentTime); gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.15); osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.15);
    } else if (type === 'dataAdded') {
      const osc2 = ctx.createOscillator(); osc2.connect(gainNode); const now = ctx.currentTime;
      if (['😔', '😢', '😭'].includes(extraData)) {
        osc.type = 'sine'; osc2.type = 'sine'; osc.frequency.setValueAtTime(261.63, now); osc2.frequency.setValueAtTime(311.13, now); gainNode.gain.setValueAtTime(0, now); gainNode.gain.linearRampToValueAtTime(1.0, now + 0.2); gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.2); osc.start(now); osc2.start(now); osc.stop(now + 1.2); osc2.stop(now + 1.2);
      } else if (['😤', '😡'].includes(extraData)) {
        osc.type = 'sawtooth'; osc2.type = 'square'; osc.frequency.setValueAtTime(150, now); osc2.frequency.setValueAtTime(155, now); gainNode.gain.setValueAtTime(1.0, now); gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.4); osc.start(now); osc2.start(now); osc.stop(now + 0.4); osc2.stop(now + 0.4);
      } else {
        osc.type = 'sine'; osc2.type = 'triangle'; osc.frequency.setValueAtTime(523.25, now); osc2.frequency.setValueAtTime(1046.50, now); osc.frequency.setValueAtTime(659.25, now + 0.1); osc2.frequency.setValueAtTime(1318.51, now + 0.1); osc.frequency.setValueAtTime(783.99, now + 0.2); osc2.frequency.setValueAtTime(1567.98, now + 0.2); osc.frequency.setValueAtTime(1046.50, now + 0.3); osc2.frequency.setValueAtTime(2093.00, now + 0.3); gainNode.gain.setValueAtTime(0, now); gainNode.gain.linearRampToValueAtTime(1.2, now + 0.05); gainNode.gain.setValueAtTime(1.2, now + 0.3); gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.8); osc.start(now); osc2.start(now); osc.stop(now + 0.8); osc2.stop(now + 0.8);
      }
    }
  } catch (e) {
    console.log('Audio tidak didukung');
  }
};

const BackgroundElements = React.memo(({ moodColors, perfMode }) => {
  const isLow = perfMode === 'low';
  const isMed = perfMode === 'medium';
  const isHigh = perfMode === 'high';

  // Floating particles (rising dots)
  const particlesMemo = useMemo(() => {
    const count = isLow ? 0 : (isMed ? 5 : 20);
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      duration: `${12 + Math.random() * 18}s`,
      delay: `${-Math.random() * 20}s`,
      size: isHigh ? (Math.random() > 0.7 ? 3 : Math.random() > 0.4 ? 2 : 1) : 1.5,
    }));
  }, [perfMode, isLow, isMed, isHigh]);

  // Twinkling stars (only HIGH)
  const starsMemo = useMemo(() => {
    if (!isHigh) return [];
    return Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      left: `${5 + Math.random() * 90}%`,
      top: `${5 + Math.random() * 90}%`,
      duration: `${3 + Math.random() * 4}s`,
      delay: `${-Math.random() * 5}s`,
      size: Math.random() > 0.5 ? 4 : 3,
    }));
  }, [isHigh]);

  // Drifting shapes (only HIGH)
  const shapesMemo = useMemo(() => {
    if (!isHigh) return [];
    return Array.from({ length: 6 }).map((_, i) => ({
      id: i,
      left: `${10 + Math.random() * 80}%`,
      top: `${10 + Math.random() * 80}%`,
      duration: `${20 + Math.random() * 15}s`,
      delay: `${-Math.random() * 15}s`,
      size: 8 + Math.random() * 16,
      type: i % 3, // 0=ring, 1=diamond, 2=cross
    }));
  }, [isHigh]);

  return (
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 transition-all duration-300 transform-gpu">
      {/* Gradient Orbs */}
      {!isLow && (
        <>
            <div className={`absolute top-[-10%] left-[-10%] w-[80%] h-[80%] rounded-full blur-[60px] transition-all duration-300 opacity-40 transform-gpu ${moodColors.orb1} will-change-[transform,opacity]`}
            style={isHigh ? { animation: 'floatSlow 25s ease-in-out infinite' } : {}}
          />
            <div className={`absolute bottom-[-10%] right-[-10%] w-[80%] h-[80%] rounded-full blur-[60px] transition-all duration-300 opacity-40 transform-gpu ${moodColors.orb2} will-change-[transform,opacity]`}
            style={isHigh ? { animation: 'floatSlow 30s ease-in-out infinite reverse' } : {}}
          />
            {!isMed && <div className={`absolute top-[20%] left-[10%] w-[60%] h-[60%] rounded-full blur-[80px] transition-all duration-300 opacity-20 transform-gpu ${moodColors.orb3} will-change-[transform,opacity]`}
            style={{ animation: 'floatSlow 35s ease-in-out infinite 5s' }}
          />}
          {/* Extra orb for HIGH — adds depth */}
            {isHigh && <div className={`absolute top-[50%] right-[20%] w-[40%] h-[40%] rounded-full blur-[100px] transition-all duration-300 opacity-15 transform-gpu ${moodColors.orb1} will-change-[transform,opacity]`}
            style={{ animation: 'floatSlow 28s ease-in-out infinite 10s' }}
          />}
        </>
      )}

      {/* Rising Particles */}
      {particlesMemo.map((p) => (
        <div key={p.id} className="particle opacity-20" style={{ left: p.left, animationDuration: p.duration, animationDelay: p.delay }}>
          <div className="rounded-full bg-white blur-[1px]" style={{ width: p.size * 1.5, height: p.size * 1.5 }} />
        </div>
      ))}

      {/* Twinkling Stars — HIGH only */}
      {starsMemo.map((s) => (
        <div key={`star-${s.id}`} className="particle-twinkle" style={{ left: s.left, top: s.top, animationDuration: s.duration, animationDelay: s.delay }}>
          <svg width={s.size * 2} height={s.size * 2} viewBox="0 0 24 24" fill="white" opacity="0.3">
            <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z" />
          </svg>
        </div>
      ))}

      {/* Drifting Geometric Shapes — HIGH only */}
      {shapesMemo.map((sh) => (
        <div key={`shape-${sh.id}`} className="particle-drift" style={{ left: sh.left, top: sh.top, animationDuration: sh.duration, animationDelay: sh.delay, opacity: 0.06 }}>
          {sh.type === 0 && <div style={{ width: sh.size, height: sh.size, borderRadius: '50%', border: '1.5px solid white' }} />}
          {sh.type === 1 && <div style={{ width: sh.size * 0.7, height: sh.size * 0.7, border: '1.5px solid white', transform: 'rotate(45deg)' }} />}
          {sh.type === 2 && <svg width={sh.size} height={sh.size} viewBox="0 0 24 24" stroke="white" strokeWidth="1.5" fill="none"><line x1="12" y1="4" x2="12" y2="20" /><line x1="4" y1="12" x2="20" y2="12" /></svg>}
        </div>
      ))}

      {/* Shimmer line — HIGH only */}
      {isHigh && (
        <div className="absolute inset-0 overflow-hidden opacity-[0.03]">
          <div className="absolute top-0 left-0 w-[200%] h-full" style={{ background: 'linear-gradient(25deg, transparent 40%, rgba(255,255,255,0.8) 50%, transparent 60%)', animation: 'shimmer 8s ease-in-out infinite' }} />
        </div>
      )}
    </div>
  );
});

const compressImage = (file, maxWidth = 1000) => {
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

const generateVideoThumbnail = (file) => {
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

const pageVariants = {
  initial: { opacity: 0, scale: 0.98, translateZ: 0 },
  animate: { opacity: 1, scale: 1, translateZ: 0, transition: { duration: 0.3, ease: "easeOut" } },
  exit: { opacity: 0, scale: 1.02, translateZ: 0, transition: { duration: 0.2 } }
};
const cardVariants = {
  initial: { opacity: 0, scale: 0.96, y: 15, translateZ: 0 },
  animate: { opacity: 1, scale: 1, y: 0, translateZ: 0, transition: { type: "spring", stiffness: 150, damping: 20 } },
  hover: { y: -6, scale: 1.01, translateZ: 0, transition: { type: "spring", stiffness: 400, damping: 15 } }
};

const tabSlideVariants = {
    initial: (dir) => ({ opacity: 0, x: dir > 0 ? 50 : (dir < 0 ? -50 : 0), y: dir === 0 ? 20 : 0 }),
    animate: { opacity: 1, x: 0, y: 0, scale: 1 },
    exit: (dir) => ({ opacity: 0, x: dir > 0 ? -50 : (dir < 0 ? 50 : 0), y: dir === 0 ? -20 : 0 })
  };

  const navLeftVariants = {
  closed: (i) => ({
    x: (3.5 - i) * 55,
    opacity: 0,
    scale: 0.2,
    transition: { type: "spring", stiffness: 300, damping: 30 }
  }),
  open: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 200, damping: 20 }
  }
};

const navRightVariants = {
  closed: (i) => ({
    x: -(i + 0.8) * 55,
    opacity: 0,
    scale: 0.2,
    transition: { type: "spring", stiffness: 300, damping: 30 }
  }),
  open: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 200, damping: 20 }
  }
};

const NavBtn = React.memo(({ activeTab, id, icon: Icon, label, onClick, variants, custom }) => (
  <motion.button
    custom={custom}
    variants={variants}
    onClick={() => onClick(id)}
    className={`flex-1 min-w-[32px] sm:min-w-[48px] max-w-[64px] shrink flex flex-col items-center px-0.5 sm:px-1 py-1.5 sm:p-2 transition-all ${activeTab === id ? 'text-indigo-600 scale-110 font-black' : 'text-slate-400 hover:text-indigo-400'}`}
  >
    <Icon size={16} className="sm:w-[18px] sm:h-[18px]" />
    <span className="text-[5px] sm:text-[7px] mt-1 font-bold tracking-widest">{label}</span>
  </motion.button>
));

// Performance-aware animation helper
const getAnimProps = (perfMode, initial, animate, transition) => {
  if (perfMode === 'low') return { initial: false, animate: false, transition: { duration: 0 } }; // No animations
  if (perfMode === 'medium') {
    // Very simplified animations: no delays, very fast
    const simplifiedTransition = { duration: 0.15, delay: 0 };
    return { initial, animate, transition: simplifiedTransition };
  }
  // Even on high perf, simplify: remove delays, cap duration at 0.3s
  const optimizedTransition = transition ? { 
    ...transition, 
    delay: 0, // Remove ALL delays even on high perf
    duration: Math.min(transition.duration || 0.3, 0.3) // Cap at 0.3s
  } : { duration: 0.2 };
  return { initial, animate, transition: optimizedTransition };
};

const DailyQuote = React.memo(({ isQuoteExpanded, lifeQuotes }) => {
  const [currentQuote, setCurrentQuote] = useState(lifeQuotes[0]);
  useEffect(() => { 
    const interval = setInterval(() => { 
      setCurrentQuote(prev => lifeQuotes[(lifeQuotes.indexOf(prev) + 1) % lifeQuotes.length]); 
    }, 8000); 
    return () => clearInterval(interval); 
  }, [lifeQuotes]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.p 
        key={currentQuote}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
        className={`${isQuoteExpanded ? '' : 'line-clamp-1'} leading-relaxed px-4`}
      >
        {String(currentQuote)}
      </motion.p>
    </AnimatePresence>
  );
});

export default function ErrorBoundedApp() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}

const MoodParticles = React.memo(({ mood, isLocal = false, perfMode = 'high' }) => {
  if (perfMode === 'low') return null;
  const [particles, setParticles] = useState([]);
  useEffect(() => {
    // Reduce particle count based on performance mode
    const baseCount = isLocal ? 8 : 12;
    const particleCount = perfMode === 'medium' ? Math.floor(baseCount * 0.5) : baseCount;
    const icons = {
      '🥰': ['❤️', '💖', '✨'], '😍': ['❤️', '💖', '✨'],
      '😢': ['💧', '☁️', '❄️'], '😭': ['💧', '☁️', '❄️'], '😔': ['💧', '☁️', '❄️'], '🥺': ['💧', '☁️', '❄️'],
      '😡': ['🔥', '💢', '⚡'], '😤': ['🔥', '💢', '⚡'],
      '🥳': ['🎉', '✨', '🎈'], '🤩': ['🌟', '✨', '💎'], '😂': ['🤣', '✨', '🎈'],
      '😊': ['✨', '🌸', '🌼'], '😁': ['✨', '🌸', '🌼'],
      '😴': ['💤', '☁️', '🌙'],
      '🧠': ['💡', '❓', '✨'], '🤔': ['❓', '💭', '✨'],
      '👻': ['👻', '💀', '🌫️'],
      '🍕': ['🍕', '🍪', '😋'],
      '🌈': ['🌈', '✨', '🎨'],
      '🌊': ['🌊', '🫧', '🐚'],
    };
    const currentIcons = icons[mood] || ['✨', '🌟'];
    setParticles(Array.from({ length: particleCount }).map((_, i) => ({
      id: i,
      icon: currentIcons[Math.floor(Math.random() * currentIcons.length)],
      x: Math.random() * 100,
      size: Math.random() * (isLocal ? 15 : 20) + 10,
      duration: Math.random() * (isLocal ? 5 : 15) + (isLocal ? 5 : 15),
      delay: Math.random() * 10
    })));
  }, [mood, isLocal, perfMode]);

  return (
    <div className={`${isLocal ? 'absolute' : 'fixed'} inset-0 pointer-events-none overflow-hidden z-0 opacity-40`}>
      {particles.map((p) => (
        <motion.div
          key={`${mood}-${p.id}`}
          initial={{ opacity: 0, y: isLocal ? '120%' : '110vh', x: `${p.x}%` }}
          animate={{ opacity: [0, 1, 1, 0], y: isLocal ? '-20%' : '-10vh', x: [`${p.x}%`, `${p.x + (Math.random() * 10 - 5)}%`], rotate: [0, 360] }}
          transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "linear" }}
          className="absolute select-none pointer-events-none"
          style={{ fontSize: p.size, left: `${p.x}%` }}
        >
          {p.icon}
        </motion.div>
      ))}
    </div>
  );
});

function App() {
  const [isOnboarding, setIsOnboarding] = useState(() => !localStorage.getItem('story_book_onboarding'));
  const [onboardingStep, setOnboardingStep] = useState(0);
  const [onboardingData, setOnboardingData] = useState({
    name: '',
    birthDate: '',
    avatar: '🌟',
    image: null,
    bio: 'Mengukir kenangan di setiap halamannya.',
    performanceMode: 'high',
    notificationTime: '17:00',
    showDashboard: true
  });
  const [slideDirection, setSlideDirection] = useState(0);
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const savedAccs = localStorage.getItem('local_accounts_v2');
      const activeId = localStorage.getItem('active_account_id_v2') || 'default';
      if (savedAccs) {
        const parsed = JSON.parse(savedAccs);
        if (Array.isArray(parsed)) {
          const current = parsed.find(a => a.id === activeId) || parsed[0];
          if (current && current.showDashboard === false) return 'timeline';
        }
      }
    } catch (e) {
      console.error("Tab initialization error:", e);
    }
    return 'dashboard';
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(true);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isQuoteExpanded, setIsQuoteExpanded] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [shareModal, setShareModal] = useState({ isOpen: false, dataUrl: null, title: '', fileName: '', rawItem: null });
  const [selectedItem, setSelectedItem] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [playlist, setPlaylist] = useState([]);
  const [isPlaylistReady, setIsPlaylistReady] = useState(false);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);


  const [cropModal, setCropModal] = useState({ isOpen: false, file: null, src: null });
  const [cropScale, setCropScale] = useState(1);
  const [cropPos, setCropPos] = useState({ x: 0, y: 0 });
  const [isDraggingCrop, setIsDraggingCrop] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [cropAspect, setCropAspect] = useState('1:1'); // '1:1' | '4:3' | '16:9' | 'bebas'
  const [cropSize, setCropSize] = useState({ w: 1, h: 1 }); // relatif untuk bebas

  // === STREAK HARIAN ===
  const [writingStreak, setWritingStreak] = useState(() => {
    const s = localStorage.getItem('writing_streak');
    return s ? JSON.parse(s) : { count: 0, lastDate: null };
  });

  const [updateInfo, setUpdateInfo] = useState({ available: false, version: '', url: '', changelog: [] });
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);
  const [selectedMoodFilter, setSelectedMoodFilter] = useState('Semua');
  const [sortOrder, setSortOrder] = useState('newest');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [isInboxOpen, setIsInboxOpen] = useState(false);
  const [notificationHistory, setNotificationHistory] = useState([]);
  const [activeNotifications, setActiveNotifications] = useState([]);
  const [activeAlarm, setActiveAlarm] = useState(null);
  const [isRecapOpen, setIsRecapOpen] = useState(false);
  const [recapSlide, setRecapSlide] = useState(0);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const [isStorageReady, setIsStorageReady] = useState(false);
  const [showPermissionGuide, setShowPermissionGuide] = useState(false);
  const [dontShowPermissionGuide, setDontShowPermissionGuide] = useState(() => localStorage.getItem('dont_show_perm_guide') === 'true');
  const [permStatus, setPermStatus] = useState({ overlay: true, exactAlarm: true, notifications: 'granted' });
  
  // === PIN LOCK SYSTEM ===
  const [isLocked, setIsLocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const [activeAccountId, setActiveAccountId] = useState(() => localStorage.getItem('active_account_id_v2') || 'default');
  const [accounts, setAccounts] = useState(() => {
    let saved = localStorage.getItem('local_accounts_v2');
    if (!saved) saved = localStorage.getItem('local_accounts'); // Coba legacy v1

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) && parsed.length > 0 ? parsed.map(a => ({
          ...a,
          performanceMode: a.performanceMode || 'high',
          showDashboard: a.showDashboard !== undefined ? a.showDashboard : true,
          notificationsEnabled: a.notificationsEnabled !== undefined ? a.notificationsEnabled : true,
          birthdayReminders: a.birthdayReminders !== undefined ? a.birthdayReminders : true
        })) : [{ id: 'default', name: 'Pemilik Cerita', bio: 'Mengukir kenangan di setiap halamannya.', avatar: '📖', image: null, birthDate: '', notificationTime: '17:00', performanceMode: 'high', showDashboard: true, notificationsEnabled: true, birthdayReminders: true, pin: '', pinEnabled: false }];
      } catch (e) {
        return [{ id: 'default', name: 'Pemilik Cerita', bio: 'Mengukir kenangan di setiap halamannya.', avatar: '📖', image: null, birthDate: '', notificationTime: '17:00', performanceMode: 'high', showDashboard: true, notificationsEnabled: true, birthdayReminders: true, pin: '', pinEnabled: false }];
      }
    }
    return [{ id: 'default', name: 'Pemilik Cerita', bio: 'Mengukir kenangan di setiap halamannya.', avatar: '📖', image: null, birthDate: '', notificationTime: '17:00', performanceMode: 'high', showDashboard: true, notificationsEnabled: true, birthdayReminders: true, pin: '', pinEnabled: false }];
  });

  const getInitialData = (key) => {
    try {
      const item = localStorage.getItem(key);
      if (item) {
        const parsed = JSON.parse(item);
        return Array.isArray(parsed) ? parsed : [];
      }

      // Jika kosong dan ini adalah akun default, coba cari di kunci legacy (format lama tanpa ID)
      if (key && typeof key === 'string' && key.endsWith('_default')) {
        const legacyKey = key.replace('_default', '');
        const legacyItem = localStorage.getItem(legacyKey);
        if (legacyItem) {
          const parsedLegacy = JSON.parse(legacyItem);
          return Array.isArray(parsedLegacy) ? parsedLegacy : [];
        }
      }
      return [];
    } catch (e) {
      console.error(`Error loading ${key}:`, e);
      return [];
    }
  };

  const [memories, setMemories] = useState(() => getInitialData(`life_memories_${activeAccountId}`));
  const [notes, setNotes] = useState(() => getInitialData(`life_notes_${activeAccountId}`));
  const [bucketList, setBucketList] = useState(() => getInitialData(`life_bucket_${activeAccountId}`));
  const [timeCapsules, setTimeCapsules] = useState(() => getInitialData(`life_capsules_${activeAccountId}`));
  const [reminders, setReminders] = useState(() => getInitialData(`life_reminders_${activeAccountId}`));
  const [timetable, setTimetable] = useState(() => getInitialData(`life_timetable_${activeAccountId}`));
  // State countdowns dihapus karena digabung ke reminders
  const [anniversaryDate, setAnniversaryDate] = useState(() => {
    const key = `life_start_date_${activeAccountId}`;
    const val = localStorage.getItem(key);
    if (val) return val;
    if (key.endsWith('_default')) return localStorage.getItem('life_start_date') || '';
    return '';
  });

  const localProfile = useMemo(() => accounts.find(a => a.id === activeAccountId) || accounts[0] || { name: 'Tamu', avatar: '👤', birthDate: '', notificationTime: '17:00', performanceMode: 'high', showDashboard: true }, [accounts, activeAccountId]);
  const perfMode = localProfile?.performanceMode || 'high';
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('dark_mode') === 'true');
  const [appFont, setAppFont] = useState(() => localStorage.getItem('app_font') || 'sans');
  const [appSize, setAppSize] = useState(() => localStorage.getItem('app_size') || 'sedang');

    // === AUTO-DETECT DEVICE PERFORMANCE (First Load Only) ===
    useEffect(() => {
      const hasAutoDetected = localStorage.getItem('perf_auto_detected');
      if (hasAutoDetected) return; // Skip if already detected

      // Detect device capabilities
      const cores = navigator.hardwareConcurrency || 2;
        const memory = navigator.deviceMemory || 4; // GB (Chrome only)
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
      let detectedMode = 'high';
    
      // Low-spec detection: mobile with <=2 cores OR <=2GB RAM
      if ((isMobile && cores <= 2) || memory <= 2) {
        detectedMode = 'low';
      }
      // Medium-spec: mobile with 3-4 cores OR 3-4GB RAM OR desktop with <=4 cores
      else if ((isMobile && cores <= 4) || memory <= 4 || (!isMobile && cores <= 4)) {
        detectedMode = 'medium';
      }
      // High-spec: everything else
    
      // Apply detected mode if current mode is default 'high'
      if (localProfile?.performanceMode === 'high' && detectedMode !== 'high') {
        setAccounts(prev => prev.map(a => 
          a.id === activeAccountId ? { ...a, performanceMode: detectedMode } : a
        ));
        console.log(`🎯 Auto-detected device performance: ${detectedMode} (cores: ${cores}, memory: ${memory}GB, mobile: ${isMobile})`);
      }
    
      localStorage.setItem('perf_auto_detected', 'true');
    }, [activeAccountId]);

  // === PIN LOCK LOGIC ===
  const hasInitLock = useRef(false);
  useEffect(() => {
    // Lock saat startup pertama kali jika PIN aktif
    if (!hasInitLock.current) {
      hasInitLock.current = true;
      if (localProfile?.pinEnabled && localProfile?.pin) {
        setIsLocked(true);
      }
    }
  }, []);

  // Lock juga saat pindah ke akun lain yang punya PIN
  const prevAccountId = useRef(activeAccountId);
  useEffect(() => {
    if (prevAccountId.current !== activeAccountId) {
      prevAccountId.current = activeAccountId;
      if (localProfile?.pinEnabled && localProfile?.pin) {
        setIsLocked(true);
      }
    }
  }, [activeAccountId]);

  const handleUnlock = (input) => {
    if (input === localProfile.pin) {
      setIsLocked(false);
      setPinInput('');
      setPinError(false);
      playSound('success', isSoundOn);
    } else {
      setPinError(true);
      setPinInput('');
      playSound('click', isSoundOn);
      setTimeout(() => setPinError(false), 1000);
    }
  };

  // Sync dark mode to body class
  useEffect(() => {
    document.body.classList.toggle('dark-mode', isDarkMode);
    document.body.classList.toggle('low-perf', perfMode === 'low');
    localStorage.setItem('dark_mode', isDarkMode);
  }, [isDarkMode, perfMode]);

  // Sync font & size preferences
  useEffect(() => { localStorage.setItem('app_font', appFont); }, [appFont]);
  useEffect(() => { localStorage.setItem('app_size', appSize); }, [appSize]);

  const fontFamilyMap = { sans: 'ui-sans-serif, system-ui, sans-serif', serif: 'Georgia, Cambria, serif', mono: "'JetBrains Mono', monospace", handwriting: "'Caveat', cursive" };
  const displayScaleMap = { kecil: '0.9', sedang: '1', besar: '1.1' };

  const showToast = (message) => { setToastMsg(String(message)); setTimeout(() => setToastMsg(null), 3500); };

  // Load riwayat notifikasi saat akun berubah
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`notif_history_${activeAccountId}`);
      setNotificationHistory(saved ? JSON.parse(saved) : []);
    } catch (e) { setNotificationHistory([]); }
  }, [activeAccountId]);

  // Simpan riwayat notifikasi saat berubah
  useEffect(() => {
    if (activeAccountId) {
      localStorage.setItem(`notif_history_${activeAccountId}`, JSON.stringify(notificationHistory.slice(0, 50))); // Simpan 50 terakhir
    }
  }, [notificationHistory, activeAccountId]);

  // Onboarding dipicu oleh state inisial
  useEffect(() => {
    if (isOnboarding) {
      playSound('open', isSoundOn);
    }
  }, [isOnboarding]);

  // Menyimpan data saat Onboarding selesai
  const completeOnboarding = () => {
    requestNotificationPermission();
    playSound('success', isSoundOn);
    const updatedAccounts = accounts.map(a => a.id === activeAccountId ? {
      ...a,
      name: onboardingData.name || 'Pemilik Cerita',
      birthDate: onboardingData.birthDate,
      avatar: onboardingData.avatar,
      image: onboardingData.image,
      bio: onboardingData.bio,
      performanceMode: onboardingData.performanceMode,
      notificationTime: onboardingData.notificationTime,
      showDashboard: onboardingData.showDashboard
    } : a);
    setAccounts(updatedAccounts);
    localStorage.setItem('local_accounts_v2', JSON.stringify(updatedAccounts));
    localStorage.setItem('story_book_onboarding', 'true');
    setIsOnboarding(false);
    if (onboardingData.showDashboard === false) setActiveTab('timeline');
    showToast("Selamat datang di My Story Book!");
  };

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

  useEffect(() => {
    // Memberikan waktu sedikit untuk inisialisasi state dari localStorage
    const timer = setTimeout(() => setIsStorageReady(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const checkAdvancedPermissions = useCallback(async () => {
    if (!window.Capacitor || !window.Capacitor.isNativePlatform() || isOnboarding) return;
    try {
      const nPerm = await LocalNotifications.checkPermissions();

      let oPerm = true;
      let ePerm = true;
      if (window.Capacitor?.isNativePlatform()) {
        const res = await AndroidWidgetBridge.checkPermissions();
        oPerm = res.overlay;
        ePerm = res.exactAlarm;
      }

      setPermStatus({ overlay: oPerm, exactAlarm: ePerm, notifications: nPerm.display });
      if (!dontShowPermissionGuide && (!oPerm || !ePerm || nPerm.display !== 'granted')) {
        setShowPermissionGuide(true);
      }
    } catch (e) { console.error("Gagal cek izin:", e); }
  }, [isOnboarding]);

  useEffect(() => {
    if (isStorageReady && !isOnboarding) {
      const timer = setTimeout(() => {
        checkAdvancedPermissions();
      }, 3000); // Cukup sekali setelah 3 detik
      return () => clearTimeout(timer);
    }
  }, [isStorageReady, isOnboarding]); // Hilangkan checkAdvancedPermissions dari deps

  const handleRequestOverlay = async () => {
    if (window.Capacitor?.isNativePlatform()) {
      await AndroidWidgetBridge.openOverlaySettings();
      setTimeout(checkAdvancedPermissions, 2000);
    }
  };
  const handleRequestExactAlarm = async () => {
    if (window.Capacitor?.isNativePlatform()) {
      await AndroidWidgetBridge.openExactAlarmSettings();
      setTimeout(checkAdvancedPermissions, 2000);
    }
  };
  const handleRequestNotif = async () => {
    try {
      await LocalNotifications.requestPermissions();
      checkAdvancedPermissions();
    } catch (e) { console.error(e); }
  };

  // Quote logic extracted to DailyQuote

  const requestNotificationPermission = async () => {
    if ("Notification" in window && Notification.permission !== "granted" && Notification.permission !== "denied") { Notification.requestPermission(); }
    if (window.Capacitor && window.Capacitor.isNativePlatform()) {
      try {
        const { LocalNotifications } = await import(/* @vite-ignore */ '@capacitor/local-notifications');
        await LocalNotifications.requestPermissions();
        await LocalNotifications.createChannel({ id: 'mystorybook_alerts', name: 'Pemberitahuan Penting', description: 'Notifikasi untuk jadwal, tugas, dan kapsul waktu', importance: 5, visibility: 1, vibration: true });

        // Listener saat notifikasi ditekan (membuka aplikasi)
        LocalNotifications.addListener('localNotificationActionPerformed', (action) => {
          const data = action.notification.extra;
          if (data && data.isAlarm) {
            setActiveAlarm(data);
          }
        });

        // Listener saat notifikasi masuk (ketika aplikasi di background/foreground)
        LocalNotifications.addListener('localNotificationReceived', (notification) => {
          const data = notification.extra;
          if (data && data.isAlarm) {
            setActiveAlarm(data);
          }
        });
      } catch (e) { console.log("Notif plugin error", e); }
    }
  };

  useEffect(() => { requestNotificationPermission(); }, []);
  // Interval extracted to DailyQuote

  // Efek Perulangan Suara Alarm
  useEffect(() => {
    let alarmInterval;
    if (activeAlarm) {
      playSound('alarm', isSoundOn);
      alarmInterval = setInterval(() => {
        playSound('alarm', isSoundOn);
      }, 1000); // Ulangi setiap 1 detik agar suara terus menerus
    }
    return () => clearInterval(alarmInterval);
  }, [activeAlarm, isSoundOn]);

  useEffect(() => {
    let listenerPromise = null;
    if (window.Capacitor && window.Capacitor.isNativePlatform()) {
      import(CAP_APP).then(({ App }) => {
        listenerPromise = App.addListener('backButton', () => {
          if (isOnboarding) { if (onboardingStep > 0) setOnboardingStep(prev => prev - 1); return; }
          if (updateInfo.available) { setUpdateInfo({ ...updateInfo, available: false }); return; }
          if (cropModal.isOpen) { setCropModal({ isOpen: false, file: null, src: null }); return; }
          if (itemToDelete) { setItemToDelete(null); return; }
          if (shareModal.isOpen) { setShareModal({ ...shareModal, isOpen: false }); return; }
          if (isFullscreen) { setIsFullscreen(false); return; }
          if (isDetailOpen) { setIsDetailOpen(false); return; }
          if (isModalOpen) { setIsModalOpen(false); return; }
          if (isSettingsOpen) { setIsSettingsOpen(false); return; }
          if (isFeedbackOpen) { setIsFeedbackOpen(false); return; }
          if (isRecapOpen) { setIsRecapOpen(false); return; }
          if (isDatePickerOpen) { setIsDatePickerOpen(false); return; }

          const defaultTab = localProfile?.showDashboard === false ? 'timeline' : 'dashboard';
          if (activeTab !== defaultTab) setActiveTab(defaultTab); else App.exitApp();
        });
      }).catch((e) => console.log("Plugin app error:", e));
    }
    return () => { if (listenerPromise) listenerPromise.then(handle => handle.remove()); };
  }, [isFullscreen, isDetailOpen, isModalOpen, isSettingsOpen, isFeedbackOpen, isRecapOpen, isDatePickerOpen, activeTab, isOnboarding, onboardingStep, shareModal.isOpen, itemToDelete, updateInfo.available, cropModal.isOpen, localProfile]);

  // Sinkronisasi data saat akun aktif berubah
  useEffect(() => {
    setMemories(getInitialData(`life_memories_${activeAccountId}`));
    setNotes(getInitialData(`life_notes_${activeAccountId}`));
    setBucketList(getInitialData(`life_bucket_${activeAccountId}`));
    setTimeCapsules(getInitialData(`life_capsules_${activeAccountId}`));
    setReminders(getInitialData(`life_reminders_${activeAccountId}`));
    setTimetable(getInitialData(`life_timetable_${activeAccountId}`));

    const anniversaryKey = `life_start_date_${activeAccountId}`;
    const savedAnniversary = localStorage.getItem(anniversaryKey);
    if (savedAnniversary) {
      setAnniversaryDate(savedAnniversary);
    } else if (anniversaryKey.endsWith('_default')) {
      setAnniversaryDate(localStorage.getItem('life_start_date') || '');
    } else {
      setAnniversaryDate('');
    }

    localStorage.setItem('active_account_id_v2', activeAccountId);
  }, [activeAccountId]);

  const daysOfWeek = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

  // Auto Save
  const saveData = useCallback(async () => {
    if (!activeAccountId || isOnboarding) return;
    setIsAutoSaving(true);
    try {
      localStorage.setItem(`life_memories_${activeAccountId}`, JSON.stringify(memories || []));
      localStorage.setItem(`life_notes_${activeAccountId}`, JSON.stringify(notes || []));
      localStorage.setItem(`life_bucket_${activeAccountId}`, JSON.stringify(bucketList || []));
      localStorage.setItem(`life_capsules_${activeAccountId}`, JSON.stringify(timeCapsules || []));
      localStorage.setItem(`life_reminders_${activeAccountId}`, JSON.stringify(reminders || []));
      localStorage.setItem(`life_timetable_${activeAccountId}`, JSON.stringify(timetable || []));
      // Hitung mundur sudah masuk ke reminders
      localStorage.setItem(`life_start_date_${activeAccountId}`, anniversaryDate || '');
      localStorage.setItem('local_accounts_v2', JSON.stringify(accounts || []));

      // Sinkronisasi data untuk Widget Android
      if (window.Capacitor && window.Capacitor.isNativePlatform()) {
        const today = daysOfWeek[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
        const todaySchedules = (timetable || []).filter(t => t.day === today).sort((a, b) => (a.timeStart || '').localeCompare(b.timeStart || '')).slice(0, 8);
        const urgentTasks = (reminders || []).filter(r => !r.completed).sort((a, b) => new Date(a.deadline) - new Date(b.deadline)).slice(0, 15);

        const allCountdowns = (reminders || [])
          .filter(r => !r.completed && r.deadline)
          .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
          .slice(0, 5);

        const widgetData = {
          updatedAt: Date.now(),
          latestMood: latestMood || '🌟',
          schedules: todaySchedules.map(s => ({ title: s.title, time: s.timeStart })),
          tasks: urgentTasks.map(t => ({ id: t.id, title: t.title, deadline: t.deadline })),
          countdowns: allCountdowns.map(c => ({ id: c.id, title: c.title, date: c.deadline }))
        };

        const dataStr = JSON.stringify(widgetData);
        await Preferences.set({ key: 'widget_data_sync', value: dataStr });

        // Trigger widget update via Bridge Plugin or Fallback
        try {
          if (window.AndroidBridge?.updateWidget) {
            window.AndroidBridge.updateWidget(dataStr);
          } else {
            await AndroidWidgetBridge.updateWidget({ data: dataStr });
          }
        } catch (err) {
          console.log("Widget bridge failed:", err);
        }
      }
      // === UPDATE STREAK HARIAN ===
      const todayStr = new Date().toDateString();
      setWritingStreak(prev => {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toDateString();
        let newStreak;
        if (prev.lastDate === todayStr) {
          newStreak = prev; // Sudah nulis hari ini
        } else if (prev.lastDate === yesterdayStr) {
          newStreak = { count: prev.count + 1, lastDate: todayStr }; // Lanjut streak
        } else {
          newStreak = { count: 1, lastDate: todayStr }; // Reset
        }
        localStorage.setItem('writing_streak', JSON.stringify(newStreak));
        return newStreak;
      });

    } catch (e) { console.error("Error simpan data:", e); }
    setTimeout(() => setIsAutoSaving(false), 500);
  }, [memories, notes, bucketList, timeCapsules, reminders, timetable, anniversaryDate, accounts, activeAccountId, isOnboarding]);

  // Simpan data dengan DEBOUNCE (Mencegah Lag saat mengetik/input data)
  useEffect(() => {
    if (isOnboarding) return;
    const timer = setTimeout(() => {
      saveData();
    }, 4000); // Perpanjang masa tenang ke 4 detik
    return () => clearTimeout(timer);
  }, [saveData, isOnboarding]);

  // Gunakan ref untuk saveData agar listener tidak perlu diregistrasi ulang
  const saveDataRef = useRef(saveData);
  useEffect(() => {
    saveDataRef.current = saveData;
  }, [saveData]);

  // Fungsi sinkronisasi instan ke widget Native (Bypass Debounce 4 Detik)
  const syncWidgetDataImmediately = useCallback(async (customReminders, customTimetable, customMemories) => {
    if (!window.Capacitor || !window.Capacitor.isNativePlatform()) return;
    try {
      const activeReminders = customReminders || reminders || [];
      const activeTimetable = customTimetable || timetable || [];
      const activeMemories = customMemories || memories || [];

      const currentLatestMood = (() => {
        if (!activeMemories || activeMemories.length === 0) return '😊';
        const sorted = [...activeMemories].sort((a, b) => b.createdAt - a.createdAt);
        return sorted[0].mood || '😊';
      })();

      const daysOfWeek = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
      const today = daysOfWeek[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
      const todaySchedules = activeTimetable.filter(t => t.day === today).sort((a, b) => (a.timeStart || '').localeCompare(b.timeStart || '')).slice(0, 8);
      const urgentTasks = activeReminders.filter(r => !r.completed).sort((a, b) => new Date(a.deadline) - new Date(b.deadline)).slice(0, 15);

      const allCountdowns = activeReminders
        .filter(r => !r.completed && r.deadline)
        .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
        .slice(0, 5);

      const widgetData = {
        updatedAt: Date.now(),
        latestMood: currentLatestMood || '🌟',
        schedules: todaySchedules.map(s => ({ title: s.title, time: s.timeStart })),
        tasks: urgentTasks.map(t => ({ id: t.id, title: t.title, deadline: t.deadline })),
        countdowns: allCountdowns.map(c => ({ id: c.id, title: c.title, date: c.deadline }))
      };

      const dataStr = JSON.stringify(widgetData);
      await Preferences.set({ key: 'widget_data_sync', value: dataStr });

      // Trigger update native widget
      try {
        if (window.AndroidBridge?.updateWidget) {
          window.AndroidBridge.updateWidget(dataStr);
        } else {
          await AndroidWidgetBridge.updateWidget({ data: dataStr });
        }
        console.log("Widget sync completed immediately!");
      } catch (err) {
        console.log("Widget bridge failed inside syncWidgetDataImmediately:", err);
      }
    } catch (err) {
      console.error("Gagal syncWidgetDataImmediately:", err);
    }
  }, [reminders, timetable, memories]);

  // Sinkronisasi tugas selesai dari Widget Android
  const syncCompletedTasksFromWidget = useCallback(async () => {
    if (!window.Capacitor || !window.Capacitor.isNativePlatform()) return;
    try {
      // === JALUR UTAMA: Baca langsung via Capacitor Preferences (paling andal) ===
      // Widget Java menulis ke key "_cap_completed_tasks_from_widget" di SharedPreferences
      // Capacitor Preferences.get({ key: 'completed_tasks_from_widget' }) membaca dari key yang sama
      let taskIdList = [];
      try {
        const prefResult = await Preferences.get({ key: 'completed_tasks_from_widget' });
        console.log("syncWidget Preferences.get raw:", prefResult?.value);
        if (prefResult && prefResult.value && prefResult.value !== '[]') {
          const parsed = JSON.parse(prefResult.value);
          if (Array.isArray(parsed)) {
            taskIdList = parsed.map(id => String(id));
          }
        }
      } catch (prefErr) {
        console.warn("Preferences.get gagal:", prefErr);
      }

      // === JALUR CADANGAN: Coba plugin jika Preferences kosong ===
      if (taskIdList.length === 0) {
        try {
          const res = await AndroidWidgetBridge.getPendingCompletedTasks();
          if (res && res.taskIds) {
            let ids = [];
            if (Array.isArray(res.taskIds)) {
              ids = res.taskIds;
            } else if (typeof res.taskIds === 'object') {
              ids = Object.values(res.taskIds);
            }
            taskIdList = ids.map(id => String(id));
            console.log("syncWidget plugin fallback taskIds:", taskIdList);
          }
        } catch (pluginErr) {
          console.warn("Plugin fallback gagal:", pluginErr);
        }
      }

      if (taskIdList.length === 0) return; // Tidak ada tugas yang diselesaikan

      console.log("=== WIDGET SYNC: Ditemukan tugas selesai dari widget ===", taskIdList);

      // Helper perbandingan ID yang robust
      const isSameId = (a, b) => {
        if (a == null || b == null) return false;
        const sa = String(a).trim();
        const sb = String(b).trim();
        if (sa === sb) return true;
        try {
          const na = parseFloat(sa);
          const nb = parseFloat(sb);
          if (!isNaN(na) && !isNaN(nb)) return Math.abs(na - nb) < 1;
        } catch (e) {}
        return false;
      };

      // 1. Dapatkan activeAccountId
      const currentActiveAccountId = localStorage.getItem('active_account_id_v2') || activeAccountId || 'default';

      // 2. Baca reminders langsung dari localStorage (source of truth)
      const remindersKey = `life_reminders_${currentActiveAccountId}`;
      const currentRemindersStr = localStorage.getItem(remindersKey);
      let currentReminders = currentRemindersStr ? JSON.parse(currentRemindersStr) : [];

      let updatedAny = false;
      currentReminders = currentReminders.map(r => {
        const isCompletedInWidget = taskIdList.some(id => isSameId(id, r.id));
        if (isCompletedInWidget && !r.completed) {
          updatedAny = true;
          console.log(">>> Menandai tugas selesai dari widget:", r.id, r.title);
          return { ...r, completed: true, completedAt: Date.now() };
        }
        return r;
      });

      // 3. SELALU bersihkan antrean pending tasks (meskipun tidak ada update)
      // Ini mencegah data stuck yang terus-terusan dicek ulang
      try {
        await Preferences.set({ key: 'completed_tasks_from_widget', value: '[]' });
      } catch (e) { console.warn("Preferences.set clear gagal:", e); }
      try {
        await AndroidWidgetBridge.clearPendingCompletedTasks();
      } catch (e) { console.warn("Plugin clear gagal:", e); }

      if (updatedAny) {
        // 4. Simpan ke localStorage
        localStorage.setItem(remindersKey, JSON.stringify(currentReminders));

        // 5. Update React State
        setReminders(currentReminders);

        // 6. Rebuild widget data dan kirim langsung
        const timetableKey = `life_timetable_${currentActiveAccountId}`;
        const timetableStr = localStorage.getItem(timetableKey);
        const currentTimetable = timetableStr ? JSON.parse(timetableStr) : [];

        const memoriesKey = `life_memories_${currentActiveAccountId}`;
        const memoriesStr = localStorage.getItem(memoriesKey);
        const currentMemories = memoriesStr ? JSON.parse(memoriesStr) : [];
        const currentLatestMood = (() => {
          if (!currentMemories || currentMemories.length === 0) return '😊';
          const sorted = [...currentMemories].sort((a, b) => b.createdAt - a.createdAt);
          return sorted[0].mood || '😊';
        })();

        const daysOfWeek = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
        const today = daysOfWeek[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
        const todaySchedules = (currentTimetable || []).filter(t => t.day === today).sort((a, b) => (a.timeStart || '').localeCompare(b.timeStart || '')).slice(0, 8);
        const urgentTasks = currentReminders.filter(r => !r.completed).sort((a, b) => new Date(a.deadline) - new Date(b.deadline)).slice(0, 15);
        const allCountdowns = currentReminders
          .filter(r => !r.completed && r.deadline)
          .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
          .slice(0, 5);

        const widgetData = {
          updatedAt: Date.now(),
          latestMood: currentLatestMood || '🌟',
          schedules: todaySchedules.map(s => ({ title: s.title, time: s.timeStart })),
          tasks: urgentTasks.map(t => ({ id: t.id, title: t.title, deadline: t.deadline })),
          countdowns: allCountdowns.map(c => ({ id: c.id, title: c.title, date: c.deadline }))
        };

        const dataStr = JSON.stringify(widgetData);
        await Preferences.set({ key: 'widget_data_sync', value: dataStr });

        try {
          if (window.AndroidBridge?.updateWidget) {
            window.AndroidBridge.updateWidget(dataStr);
          } else {
            await AndroidWidgetBridge.updateWidget({ data: dataStr });
          }
        } catch (err) {
          console.log("Widget bridge failed:", err);
        }

        showToast("Tugas diselesaikan dari widget! 👏");
      }
    } catch (err) {
      console.warn("Gagal sinkronisasi tugas dari widget:", err);
    }
  }, [activeAccountId]);

  const syncCompletedTasksFromWidgetRef = useRef(syncCompletedTasksFromWidget);
  useEffect(() => {
    syncCompletedTasksFromWidgetRef.current = syncCompletedTasksFromWidget;
  }, [syncCompletedTasksFromWidget]);

  useEffect(() => {
    if (isStorageReady) {
      syncCompletedTasksFromWidget();
    }
  }, [isStorageReady, syncCompletedTasksFromWidget]);

  // Polling periodik: jemput data tugas selesai dari widget setiap 5 detik
  useEffect(() => {
    if (!window.Capacitor?.isNativePlatform() || !isStorageReady) return;
    const intervalId = setInterval(() => {
      if (typeof syncCompletedTasksFromWidgetRef.current === 'function') {
        syncCompletedTasksFromWidgetRef.current();
      }
    }, 5000);
    return () => clearInterval(intervalId);
  }, [isStorageReady]);

  // Paksa simpan saat aplikasi berpindah ke background/close, dan cek widget sync saat resume
  useEffect(() => {
    let appStateListener = null;
    if (window.Capacitor?.isNativePlatform()) {
      CapApp.addListener('appStateChange', ({ isActive }) => {
        if (!isActive) {
          console.log("App backgrounded, forcing save...");
          saveDataRef.current();
        } else {
          console.log("App resumed, checking widget completed tasks...");
          if (typeof syncCompletedTasksFromWidgetRef.current === 'function') {
            syncCompletedTasksFromWidgetRef.current();
          }
        }
      }).then(l => {
        appStateListener = l;
      });
    }
    return () => {
      if (appStateListener) appStateListener.remove();
    };
  }, []); // Kosong agar hanya sekali

  const userAge = useMemo(() => {
    if (!localProfile?.birthDate) return null;
    const today = new Date(); const birthDate = new Date(localProfile.birthDate);
    let age = today.getFullYear() - birthDate.getFullYear(); const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return age;
  }, [localProfile?.birthDate]);

  const isBirthdayToday = useMemo(() => {
    if (!localProfile?.birthDate) return false;
    const today = new Date(); const bday = new Date(localProfile.birthDate);
    return today.getMonth() === bday.getMonth() && today.getDate() === bday.getDate();
  }, [localProfile?.birthDate]);

  const recapMemories = useMemo(() => {
    return [...memories].sort(() => 0.5 - Math.random()).slice(0, 5);
  }, [memories]);

  useEffect(() => {
    if (isBirthdayToday && !isOnboarding && memories.length > 0) {
      const today = new Date();
      const year = today.getFullYear();
      const yearKey = `birthday_recap_${year}_${activeAccountId}`;

      const hasSeenYear = localStorage.getItem(yearKey);
      if (!hasSeenYear) {
        setIsRecapOpen(true);
        localStorage.setItem(yearKey, 'true');
      }
    }
  }, [isBirthdayToday, isOnboarding, activeAccountId, memories.length]);

  const getDaysLeft = (deadlineStr) => {
    if (!deadlineStr) return 0;
    const todayDateOnly = new Date(); todayDateOnly.setHours(0, 0, 0, 0); const deadlineDate = new Date(deadlineStr); deadlineDate.setHours(0, 0, 0, 0);
    return Math.round((deadlineDate - todayDateOnly) / (1000 * 60 * 60 * 24));
  };

  const scheduleBackgroundNotifs = useCallback(async () => {
    if (!window.Capacitor || !window.Capacitor.isNativePlatform()) return;
    try {
      const { LocalNotifications } = await import(/* @vite-ignore */ '@capacitor/local-notifications');
      const perm = await LocalNotifications.checkPermissions();
      if (perm.display !== 'granted') return;

      // Pastikan Channel sudah ada
      await LocalNotifications.createChannel({
        id: 'mystorybook_alerts',
        name: 'Pemberitahuan Penting',
        description: 'Notifikasi untuk jadwal, tugas, dan kapsul waktu',
        importance: 5,
        visibility: 1,
        vibration: true,
        sound: 'alarm.mp3'
      });

      // Bersihkan jadwal lama sebelum menjadwalkan ulang
      const pending = await LocalNotifications.getPending();
      if (pending.notifications && pending.notifications.length > 0) {
        await LocalNotifications.cancel(pending);
      }

      const newSchedules = [];
      let notifIdCounter = 2000;

      // 1. Jadwalkan Pengingat Individu
      (reminders || []).forEach(rem => {
        if (!rem.completed && rem.deadline) {
          const [h, m] = (rem.time || '09:00').split(':').map(Number);
          const targetDate = new Date(rem.deadline);
          targetDate.setHours(h, m, 0, 0);

          if (targetDate.getTime() > Date.now()) {
            newSchedules.push({
              id: notifIdCounter++,
              title: rem.isAlarm ? '⏰ ALARM: ' + rem.title : 'Pengingat: ' + rem.title,
              body: `Waktunya mengerjakan tugas: ${rem.title}`,
              schedule: { at: targetDate },
              sound: rem.isAlarm ? 'alarm.mp3' : 'notification.mp3',
              channelId: 'mystorybook_alerts',
              importance: 5,
              visibility: 1,
              vibration: true,
              fullScreenIntent: rem.isAlarm,
              extra: { ...rem, isAlarm: rem.isAlarm }
            });
          }
        }
      });

      // 2. Jadwalkan Kapsul Waktu
      (timeCapsules || []).forEach(cap => {
        if (!cap.notified && cap.unlockDate) {
          const unlock = new Date(cap.unlockDate);
          unlock.setHours(9, 0, 0, 0);
          if (unlock.getTime() > Date.now()) {
            newSchedules.push({
              id: notifIdCounter++,
              title: '⏳ Kapsul Waktu Terbuka!',
              body: `Kapsul "${cap.title}" sudah bisa Anda baca sekarang.`,
              schedule: { at: unlock },
              sound: 'notification.mp3',
              channelId: 'mystorybook_alerts',
              importance: 4,
              extra: cap
            });
          }
        }
      });

      // 3. Daily Digest
      const [prefHour, prefMinute] = (localProfile.notificationTime || '17:00').split(':').map(Number);
      for (let i = 0; i <= 3; i++) {
        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + i);
        targetDate.setHours(prefHour, prefMinute, 0, 0);
        if (targetDate.getTime() > Date.now()) {
          newSchedules.push({
            id: notifIdCounter++,
            title: "My Story Book",
            body: "Jangan lupa catat momen berhargamu hari ini! ✨",
            schedule: { at: targetDate },
            channelId: 'mystorybook_alerts',
            importance: 3
          });
        }
      }

      if (newSchedules.length > 0) {
        const finalSchedules = newSchedules
          .sort((a, b) => a.schedule.at.getTime() - b.schedule.at.getTime())
          .slice(0, 20); // Batasi 20 saja untuk stabilitas

        await LocalNotifications.schedule({ notifications: finalSchedules });
        console.log(`Berhasil menjadwalkan ${finalSchedules.length} notifikasi background.`);
      }
    } catch (e) {
      console.warn("Gagal menjadwalkan notifikasi background:", e);
    }
  }, [timeCapsules, reminders, localProfile, activeAccountId]);

  // Debounced Scheduling: Tunggu 5 detik tenang sebelum sinkronisasi notifikasi background
  useEffect(() => {
    if (!window.Capacitor || !window.Capacitor.isNativePlatform()) return;
    const timer = setTimeout(() => {
      scheduleBackgroundNotifs();
    }, 5000);
    return () => clearTimeout(timer);
  }, [scheduleBackgroundNotifs]);

  // === PENGINGAT MENULIS MALAM (21:00 setiap hari) ===
  useEffect(() => {
    if (!window.Capacitor || !window.Capacitor.isNativePlatform()) return;
    const scheduleNightlyReminder = async () => {
      try {
        const NIGHTLY_ID = 9001;
        await LocalNotifications.cancel({ notifications: [{ id: NIGHTLY_ID }] }).catch(() => {});
        const now = new Date();
        const target = new Date();
        target.setHours(21, 0, 0, 0);
        if (target <= now) target.setDate(target.getDate() + 1); // Besok jika sudah lewat
        await LocalNotifications.schedule({
          notifications: [{
            id: NIGHTLY_ID,
            title: '📖 My Story Book',
            body: `Sudahkah kamu mencatat harimu hari ini? 🌙`,
            schedule: { at: target, repeats: false },
            channelId: 'mystorybook_alerts',
          }]
        });
      } catch (e) { console.warn('Gagal jadwal pengingat malam:', e); }
    };
    scheduleNightlyReminder();
    // Reschedule setiap hari (setiap kali app dibuka)
  }, [activeAccountId]);

  // Efek Cadangan Otomatis (Hanya sekali sehari)
  useEffect(() => {
    if (!activeAccountId || isOnboarding || !isStorageReady) return;
    const checkAutoBackup = async () => {
      const today = new Date().toDateString();
      const lastBackup = localStorage.getItem(`last_auto_backup_${activeAccountId}`);
      if (lastBackup !== today) {
        try {
          const { Preferences } = await import('@capacitor/preferences').catch(() => ({}));
          if (!Preferences?.set) return;
          const data = { memories, notes, bucketList, timeCapsules, reminders, timetable, anniversaryDate, localProfile };
          await Preferences.set({ key: `auto_backup_${activeAccountId}`, value: JSON.stringify(data) });
          localStorage.setItem(`last_auto_backup_${activeAccountId}`, today);
          console.log("Cadangan otomatis berhasil disimpan.");
        } catch (e) { console.warn("Gagal cadangan otomatis:", e); }
      }
    };
    const timer = setTimeout(checkAutoBackup, 5000);
    return () => clearTimeout(timer);
  }, [activeAccountId, isOnboarding, isStorageReady, memories, notes, bucketList, timeCapsules, reminders, timetable, anniversaryDate, localProfile]);

  useEffect(() => {
    const checkNotifications = () => {
      if (!activeAccountId) return;
      const now = new Date();
      const todayStr = now.toDateString();

      // 0. Auto-Cleanup Tugas Selesai (> 3 Hari)
      const threeDaysMins = 3 * 24 * 60 * 60 * 1000;
      setReminders(prev => {
        const toKeep = prev.filter(r => {
          if (!r.completed || !r.completedAt) return true;
          return (now.getTime() - r.completedAt) < threeDaysMins;
        });
        if (toKeep.length === prev.length) return prev;
        return toKeep;
      });

      // 1. Cek Daily Digest (Hanya sekali sehari pada jam yang ditentukan)
      const dailyKey = `daily_digest_${activeAccountId}_${todayStr}`;
      const hasDigestSent = localStorage.getItem(dailyKey);
      const [prefHour, prefMinute] = (localProfile.notificationTime || '17:00').split(':').map(Number);
      const isDigestTime = now.getHours() > prefHour || (now.getHours() === prefHour && now.getMinutes() >= prefMinute);

      const newNotifs = [];

      if (isDigestTime && !hasDigestSent) {
        localStorage.setItem(dailyKey, 'true');
        if (isBirthdayToday && userAge !== null && userAge > 0) {
          newNotifs.push({ id: 'birthday_notif', type: 'birthday', title: `Selamat Ulang Tahun ke-${userAge}! 🎉`, message: `Selamat ulang tahun yang ke-${userAge}, ${localProfile.name}! Semoga harimu penuh kebahagiaan.`, icon: '🎂' });
        }
      }

      // 2. Cek Event (Selalu dicek setiap menit: Kapsul & Deadline)
      (timeCapsules || []).forEach(cap => {
        const unlockKey = `cap_unlocked_${cap.id}`;
        if (now >= new Date(cap.unlockDate) && !localStorage.getItem(unlockKey)) {
          newNotifs.push({ id: cap.id, type: 'capsule', title: 'Kapsul Waktu Terbuka!', message: `Kapsul "${cap.title}" sudah bisa dibaca sekarang.`, data: cap, icon: '⏳' });
          localStorage.setItem(unlockKey, 'true');
        }
      });

      (reminders || []).forEach(rem => {
        if (!rem.completed) {
          const daysLeft = getDaysLeft(rem.deadline);

          if (daysLeft <= 7) {
            const [remHour, remMinute] = (rem.time || '09:00').split(':').map(Number);
            const isTimePassed = now.getHours() > remHour || (now.getHours() === remHour && now.getMinutes() >= remMinute);
            const isTodayNotifKey = `rem_daily_notif_${rem.id}_${todayStr}`;

            if (isTimePassed && !localStorage.getItem(isTodayNotifKey)) {
              if (daysLeft >= 0) {
                newNotifs.push({
                  id: `${rem.id}_${todayStr}`,
                  type: 'reminder',
                  title: rem.isAlarm ? '⏰ ALARM TUGAS!' : 'Pengingat Tugas',
                  message: `Tugas "${rem.title}" ${daysLeft === 0 ? 'jatuh tempo HARI INI!' : `tersisa ${daysLeft} hari lagi.`}`,
                  data: rem,
                  icon: rem.isAlarm ? '🚨' : '⏰',
                  isAlarm: rem.isAlarm
                });
                if (rem.isAlarm) setActiveAlarm(rem);
              } else if (daysLeft < 0) {
                newNotifs.push({
                  id: `${rem.id}_${todayStr}`,
                  type: 'reminder',
                  title: rem.isAlarm ? '🚨 TENGGAT TERLEWAT!' : 'Tenggat Terlewat!',
                  message: `Tugas "${rem.title}" sudah melewati batas waktu.`,
                  data: rem,
                  icon: '🚨',
                  isAlarm: rem.isAlarm
                });
              }
              localStorage.setItem(isTodayNotifKey, 'true');
            }
          }
        }
      });

      if (newNotifs.length > 0) {
        setActiveNotifications(prev => {
          const filtered = newNotifs.filter(n => !prev.some(p => p.id === n.id));
          if (filtered.length > 0) {
            if (filtered.some(n => n.isAlarm)) playSound('alarm', isSoundOn);
            else playSound('notification', isSoundOn);

            // Tambahkan ke riwayat
            const historyItems = filtered.map(n => ({ ...n, timestamp: Date.now(), read: false }));
            setNotificationHistory(prevH => [...historyItems, ...prevH]);

            filtered.forEach(async (notif) => {
              if (window.Capacitor && window.Capacitor.isNativePlatform()) {
                try {
                  const { LocalNotifications } = await import(/* @vite-ignore */ '@capacitor/local-notifications');
                  await LocalNotifications.schedule({
                    notifications: [{
                      title: notif.title,
                      body: notif.message,
                      id: Math.floor(Math.random() * 100000),
                      schedule: { at: new Date(Date.now() + 500) },
                      sound: notif.isAlarm ? 'alarm.mp3' : 'notification.mp3',
                      extra: { ...notif.data, isAlarm: notif.isAlarm },
                      channelId: 'mystorybook_alerts',
                      importance: 5,
                      fullScreenIntent: notif.isAlarm,
                      actionTypeId: 'OPEN_ALARM'
                    }]
                  });
                } catch (e) { console.log("Native notif error", e); }
              } else if ("Notification" in window && Notification.permission === "granted") {
                new Notification(notif.title, { body: notif.message, icon: '/favicon.ico' });
              }
            });
          }
          return [...filtered, ...prev];
        });
      }
    };
    checkNotifications();
    const intervalId = setInterval(checkNotifications, 30000); // Cek setiap 30 detik agar lebih responsif
    return () => clearInterval(intervalId);
  }, [timeCapsules, reminders, isBirthdayToday, userAge, activeAccountId, localProfile, isSoundOn]);

  const dismissNotification = (notif) => { playSound('click', isSoundOn); setActiveNotifications(prev => prev.filter(n => n.id !== notif.id)); if (notif.type === 'capsule') { setTimeCapsules(prev => prev.map(c => c.id === notif.id ? { ...c, notified: true } : c)); } };

  const handleNavClick = (id) => {
    const tabOrder = ['dashboard', 'timeline', 'notes', 'gallery', 'timetable', 'capsule', 'bucket'];
    const currentIndex = tabOrder.indexOf(activeTab);
    const newIndex = tabOrder.indexOf(id);
    if (currentIndex !== -1 && newIndex !== -1) {
      setSlideDirection(newIndex > currentIndex ? 1 : -1);
    } else {
      setSlideDirection(0);
    }
    setActiveTab(id);
    playSound('click', isSoundOn);
  };

  const latestMood = useMemo(() => { if (!memories || memories.length === 0) return '😊'; const sorted = [...memories].sort((a, b) => b.createdAt - a.createdAt); return sorted[0].mood || '😊'; }, [memories]);

  const moodThemes = {
    'Semua': {},
    '😊': { bg: 'bg-amber-100/40', darkBg: 'bg-amber-950/30', orb1: 'bg-yellow-400/40', orb2: 'bg-orange-300/30', orb3: 'bg-teal-200/20', accent: 'bg-amber-500', text: 'text-amber-700', darkText: 'text-amber-300', ring: 'ring-amber-200', border: 'border-amber-300/50', btnHover: 'hover:bg-amber-600' },
    '😂': { bg: 'bg-yellow-100/40', darkBg: 'bg-yellow-950/30', orb1: 'bg-yellow-500/40', orb2: 'bg-amber-400/30', orb3: 'bg-orange-300/20', accent: 'bg-yellow-500', text: 'text-yellow-700', darkText: 'text-yellow-300', ring: 'ring-yellow-200', border: 'border-yellow-300/50', btnHover: 'hover:bg-yellow-600' },
    '😁': { bg: 'bg-yellow-50/50', darkBg: 'bg-yellow-900/20', orb1: 'bg-yellow-400/30', orb2: 'bg-orange-200/20', orb3: 'bg-white/10', accent: 'bg-yellow-400', text: 'text-yellow-600', darkText: 'text-yellow-200', ring: 'ring-yellow-100', border: 'border-yellow-200/50', btnHover: 'hover:bg-yellow-500' },
    '🥰': { bg: 'bg-rose-100/40', darkBg: 'bg-rose-950/30', orb1: 'bg-pink-400/40', orb2: 'bg-rose-300/40', orb3: 'bg-purple-300/20', accent: 'bg-rose-500', text: 'text-rose-700', darkText: 'text-rose-300', ring: 'ring-rose-200', border: 'border-rose-300/50', btnHover: 'hover:bg-rose-600' },
    '😍': { bg: 'bg-rose-100/50', darkBg: 'bg-rose-900/30', orb1: 'bg-pink-500/30', orb2: 'bg-rose-400/20', orb3: 'bg-red-300/10', accent: 'bg-rose-500', text: 'text-rose-600', darkText: 'text-rose-300', ring: 'ring-rose-200', border: 'border-rose-300/50', btnHover: 'hover:bg-rose-600' },
    '🤩': { bg: 'bg-violet-100/40', darkBg: 'bg-violet-950/30', orb1: 'bg-yellow-400/30', orb2: 'bg-violet-400/30', orb3: 'bg-amber-300/20', accent: 'bg-violet-500', text: 'text-violet-700', darkText: 'text-violet-300', ring: 'ring-violet-200', border: 'border-violet-300/50', btnHover: 'hover:bg-violet-600' },
    '🥳': { bg: 'bg-fuchsia-100/40', darkBg: 'bg-fuchsia-950/30', orb1: 'bg-fuchsia-400/40', orb2: 'bg-pink-400/30', orb3: 'bg-purple-300/20', accent: 'bg-fuchsia-500', text: 'text-fuchsia-700', darkText: 'text-fuchsia-300', ring: 'ring-fuchsia-200', border: 'border-fuchsia-300/50', btnHover: 'hover:bg-fuchsia-600' },
    '😎': { bg: 'bg-slate-200/40', darkBg: 'bg-slate-900/40', orb1: 'bg-slate-400/40', orb2: 'bg-gray-400/30', orb3: 'bg-zinc-300/20', accent: 'bg-slate-700', text: 'text-slate-800', darkText: 'text-slate-300', ring: 'ring-slate-300', border: 'border-slate-400/50', btnHover: 'hover:bg-slate-800' },
    '😔': { bg: 'bg-slate-300/40', darkBg: 'bg-slate-900/40', orb1: 'bg-slate-500/40', orb2: 'bg-blue-400/20', orb3: 'bg-indigo-300/20', accent: 'bg-slate-600', text: 'text-slate-800', darkText: 'text-slate-300', ring: 'ring-slate-400', border: 'border-slate-400/50', btnHover: 'hover:bg-slate-700' },
    '😢': { bg: 'bg-blue-200/40', darkBg: 'bg-blue-950/30', orb1: 'bg-blue-500/30', orb2: 'bg-slate-400/30', orb3: 'bg-indigo-300/20', accent: 'bg-blue-600', text: 'text-blue-800', darkText: 'text-blue-300', ring: 'ring-blue-300', border: 'border-blue-400/50', btnHover: 'hover:bg-blue-700' },
    '😭': { bg: 'bg-indigo-200/40', darkBg: 'bg-indigo-950/30', orb1: 'bg-indigo-500/30', orb2: 'bg-blue-400/30', orb3: 'bg-sky-300/20', accent: 'bg-indigo-600', text: 'text-indigo-800', darkText: 'text-indigo-300', ring: 'ring-indigo-300', border: 'border-indigo-400/50', btnHover: 'hover:bg-indigo-700' },
    '🥺': { bg: 'bg-sky-100/50', darkBg: 'bg-sky-950/30', orb1: 'bg-sky-400/30', orb2: 'bg-indigo-200/20', orb3: 'bg-white/10', accent: 'bg-sky-400', text: 'text-sky-700', darkText: 'text-sky-300', ring: 'ring-sky-200', border: 'border-sky-300/50', btnHover: 'hover:bg-sky-500' },
    '😡': { bg: 'bg-red-200/40', darkBg: 'bg-red-950/30', orb1: 'bg-red-600/30', orb2: 'bg-rose-500/30', orb3: 'bg-orange-400/20', accent: 'bg-red-700', text: 'text-red-900', darkText: 'text-red-300', ring: 'ring-red-400', border: 'border-red-500/50', btnHover: 'hover:bg-red-800' },
    '😤': { bg: 'bg-red-100/40', darkBg: 'bg-red-950/25', orb1: 'bg-red-500/30', orb2: 'bg-orange-400/20', orb3: 'bg-amber-300/20', accent: 'bg-red-600', text: 'text-red-800', darkText: 'text-red-300', ring: 'ring-red-300', border: 'border-red-400/50', btnHover: 'hover:bg-red-700' },
    '😴': { bg: 'bg-indigo-950/20', darkBg: 'bg-indigo-950/40', orb1: 'bg-purple-600/30', orb2: 'bg-indigo-600/30', orb3: 'bg-slate-500/20', accent: 'bg-indigo-700', text: 'text-indigo-900', darkText: 'text-indigo-300', ring: 'ring-indigo-400', border: 'border-indigo-500/50', btnHover: 'hover:bg-indigo-800' },
    '✨': { bg: 'bg-yellow-100/50', darkBg: 'bg-yellow-950/30', orb1: 'bg-yellow-400/40', orb2: 'bg-amber-400/30', orb3: 'bg-white/40', accent: 'bg-amber-400', text: 'text-amber-700', darkText: 'text-amber-300', ring: 'ring-amber-200', border: 'border-amber-400/50', btnHover: 'hover:bg-amber-500' },
    '🤔': { bg: 'bg-emerald-100/40', darkBg: 'bg-emerald-950/30', orb1: 'bg-emerald-500/30', orb2: 'bg-teal-400/20', orb3: 'bg-cyan-300/10', accent: 'bg-emerald-500', text: 'text-emerald-800', darkText: 'text-emerald-300', ring: 'ring-emerald-200', border: 'border-emerald-300/50', btnHover: 'hover:bg-emerald-600' },
    '🧠': { bg: 'bg-teal-100/40', darkBg: 'bg-teal-950/30', orb1: 'bg-teal-500/30', orb2: 'bg-cyan-400/20', orb3: 'bg-indigo-300/20', accent: 'bg-teal-600', text: 'text-teal-800', darkText: 'text-teal-300', ring: 'ring-teal-300', border: 'border-teal-400/50', btnHover: 'hover:bg-teal-700' },
    '🌊': { bg: 'bg-cyan-100/40', darkBg: 'bg-cyan-950/30', orb1: 'bg-cyan-500/30', orb2: 'bg-teal-400/20', orb3: 'bg-blue-300/20', accent: 'bg-cyan-600', text: 'text-cyan-800', darkText: 'text-cyan-300', ring: 'ring-cyan-300', border: 'border-cyan-400/50', btnHover: 'hover:bg-cyan-700' },
    '🍕': { bg: 'bg-orange-100/40', darkBg: 'bg-orange-950/30', orb1: 'bg-orange-500/30', orb2: 'bg-red-400/20', orb3: 'bg-amber-300/10', accent: 'bg-orange-500', text: 'text-orange-800', darkText: 'text-orange-300', ring: 'ring-orange-200', border: 'border-orange-300/50', btnHover: 'hover:bg-orange-600' },
    '🌈': { bg: 'bg-violet-100/50', darkBg: 'bg-violet-950/30', orb1: 'bg-indigo-400/30', orb2: 'bg-purple-400/30', orb3: 'bg-pink-300/20', accent: 'bg-violet-500', text: 'text-violet-700', darkText: 'text-violet-200', ring: 'ring-violet-200', border: 'border-violet-300/50', btnHover: 'hover:bg-violet-600' },
    '👻': { bg: 'bg-slate-800/20', darkBg: 'bg-slate-950/60', orb1: 'bg-indigo-900/40', orb2: 'bg-slate-700/30', orb3: 'bg-white/10', accent: 'bg-slate-700', text: 'text-slate-900', darkText: 'text-slate-200', ring: 'ring-slate-600', border: 'border-slate-700/50', btnHover: 'hover:bg-slate-900' },
    '📝': { bg: 'bg-slate-100/40', darkBg: 'bg-slate-900/30', orb1: 'bg-slate-400/40', orb2: 'bg-indigo-300/30', orb3: 'bg-white/20', accent: 'bg-indigo-500', text: 'text-indigo-700', darkText: 'text-indigo-300', ring: 'ring-indigo-200', border: 'border-indigo-300/50', btnHover: 'hover:bg-indigo-600' }
  };

  const activeMoodKey = selectedMoodFilter === 'Semua' ? latestMood : selectedMoodFilter;
  const theme = moodThemes[activeMoodKey] || moodThemes['😊'];
  const themeGradientFrom = theme.accent ? theme.accent.replace('bg-', 'from-') : 'from-slate-500';
  // Dark mode helpers — use mood-tinted dark backgrounds
  const dm = isDarkMode; // shorthand
  const dmBg = dm ? (theme.darkBg || 'bg-slate-950/30') : theme.bg;
  const dmCard = dm ? 'bg-slate-800/80 border-slate-700/50' : 'bg-white border-slate-100';
  const dmCard2 = dm ? 'bg-slate-800/60' : 'bg-slate-50';
  const dmText = dm ? 'text-slate-200' : 'text-slate-800';
  const dmText2 = dm ? 'text-slate-300' : 'text-slate-600';
  const dmText3 = dm ? 'text-slate-400' : 'text-slate-500';
  const dmBorder = dm ? 'border-slate-700' : 'border-slate-200';
  const dmInput = dm ? 'bg-slate-700/50 border-slate-600 text-slate-200 focus:bg-slate-700 focus:border-indigo-400' : 'bg-slate-50 border-slate-100 focus:bg-white focus:border-indigo-400';
  const dmBtn = dm ? 'bg-slate-700/60 border-slate-600 text-slate-300 hover:bg-slate-600' : 'bg-white/80 border-white/50 text-slate-600';

  const personalSuggestion = useMemo(() => {
    if (['😔', '😢', '😭'].includes(activeMoodKey)) return { icon: <Coffee className="text-blue-600" />, text: `Hai ${localProfile.name}, hatimu sedang mendung ya? Coba tuliskan satu hal kecil yang bikin kamu tersenyum hari ini.`, action: "Catat Hal Manis" };
    if (['😤', '😡'].includes(activeMoodKey)) return { icon: <Sparkles className="text-red-600" />, text: "Tarik napas dalam-dalam... Lepaskan kemarahanmu di sini agar hatimu lebih ringan.", action: "Lepaskan Emosi" };
    if (activeMoodKey === '🥰') return { icon: <Heart className="text-rose-600" />, text: `Wah, hari yang penuh cinta! Abadikan momen indah ini sekarang, ${localProfile.name}!`, action: "Abadikan Momen" };
    if (['😂', '🥳'].includes(activeMoodKey)) return { icon: <Sparkles className="text-fuchsia-600" />, text: `Sepertinya harimu sangat menyenangkan! Simpan tawa ini agar bisa kau kenang nanti.`, action: "Simpan Tawa" };
    return { icon: <Sparkles className="text-amber-600" />, text: `Halo ${localProfile.name}! Apa jejak langkah yang ingin kamu tinggalkan hari ini?`, action: "Buat Kenangan" };
  }, [activeMoodKey, localProfile.name]);

  const getTodayDate = () => new Date().toISOString().split('T')[0];
  const getTomorrowDate = () => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().split('T')[0]; };

  const [entryType, setEntryType] = useState('memory');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [memoryTitle, setMemoryTitle] = useState('');
  const [memoryDate, setMemoryDate] = useState(getTodayDate());
  const [memoryMedia, setMemoryMedia] = useState([]);
  const [memoryMood, setMemoryMood] = useState('😊');
  const [memoryCategory, setMemoryCategory] = useState('Momen Biasa');
  const [memoryContent, setMemoryContent] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);

  const fileInputRef = useRef(null);
  const profileInputRef = useRef(null);
  const modalRef = useRef(null);

  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteColor, setNoteColor] = useState('bg-slate-50');
  const [noteMood, setNoteMood] = useState('📝');
  const [noteMode, setNoteMode] = useState('text');
  const [drawColor, setDrawColor] = useState('#1e293b');
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawHistory, setDrawHistory] = useState([]);

  const canvasRef = useRef(null);
  const cropCanvasRef = useRef(null);

  const [bucketTitle, setBucketTitle] = useState('');
  const [capsuleTitle, setCapsuleTitle] = useState('');
  const [capsuleContent, setCapsuleContent] = useState('');
  const [capsuleUnlockDate, setCapsuleUnlockDate] = useState(getTomorrowDate());
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderContent, setReminderContent] = useState('');
  const [reminderDeadline, setReminderDeadline] = useState(getTomorrowDate());
  const [reminderTime, setReminderTime] = useState('09:00');
  const [isAlarm, setIsAlarm] = useState(false);
  const [scheduleTitle, setScheduleTitle] = useState('');
  const [scheduleDay, setScheduleDay] = useState(['Senin']); // Diubah menjadi array untuk multi-select hari
  const [scheduleStart, setScheduleStart] = useState('08:00');
  const [scheduleEnd, setScheduleEnd] = useState('10:00');
  const [scheduleLocation, setScheduleLocation] = useState('');
  const [activeTimetableDay, setActiveTimetableDay] = useState('Senin');
  const [agendaSubTab, setAgendaSubTab] = useState('tasks');
  // State countdown lama sudah dihapus

  const bgAudioRef = useRef(null);
  const musicInputRef = useRef(null);
  const shareCardRef = useRef(null);
  const onboardingProfileInputRef = useRef(null);

  // === SWIPE GESTURE ===
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const handleTouchStart = useCallback((e) => {
    touchStartX.current = e.targetTouches[0].clientX;
    touchStartY.current = e.targetTouches[0].clientY;
  }, []);
  const handleTouchEnd = useCallback((e) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const diffX = touchStartX.current - touchEndX;
    const diffY = touchStartY.current - touchEndY;
    const SWIPE_THRESHOLD = 50;

    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > SWIPE_THRESHOLD) {
      if (isModalOpen || isDetailOpen || isSettingsOpen || isInboxOpen || isOnboarding || isLocked) return;
      const targetTag = e.target.tagName.toLowerCase();
      if (targetTag === 'input' || targetTag === 'textarea' || targetTag === 'select' || e.target.closest('.no-swipe')) return;

      const tabOrder = ['dashboard', 'timeline', 'notes', 'gallery', 'timetable', 'capsule', 'bucket'];
      const currentIndex = tabOrder.indexOf(activeTab);
      
      if (currentIndex !== -1) {
        if (diffX > 0 && currentIndex < tabOrder.length - 1) {
          setSlideDirection(1);
          setActiveTab(tabOrder[currentIndex + 1]);
          playSound('click', isSoundOn);
        } else if (diffX < 0 && currentIndex > 0) {
          setSlideDirection(-1);
          setActiveTab(tabOrder[currentIndex - 1]);
          playSound('click', isSoundOn);
        }
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  }, [activeTab, isModalOpen, isDetailOpen, isSettingsOpen, isInboxOpen, isOnboarding, isLocked, isSoundOn]);

  const moods = ['😊', '😂', '😁', '🥰', '😍', '🥳', '🤩', '😎', '😔', '😢', '😭', '🥺', '😡', '😤', '😴', '✨', '🤔', '👻', '🍕', '🌈', '🧠', '🌊', '📝'];
  const categories = [{ label: 'Romantis', icon: <Heart size={12} /> }, { label: 'Keluarga', icon: <Users size={12} /> }, { label: 'Pertemanan', icon: <Users size={12} /> }, { label: 'Petualangan', icon: <ImageIcon size={12} /> }, { label: 'Pencapaian', icon: <Sparkles size={12} /> }, { label: 'Pelajaran', icon: <Heart size={12} /> }, { label: 'Pekerjaan', icon: <Star size={12} /> }, { label: 'Pendidikan', icon: <Star size={12} /> }, { label: 'Kesehatan', icon: <Activity size={12} /> }, { label: 'Hobi', icon: <Star size={12} /> }, { label: 'Hiburan', icon: <Star size={12} /> }, { label: 'Makanan & Minuman', icon: <Coffee size={12} /> }, { label: 'Perayaan', icon: <Sparkles size={12} /> }, { label: 'Melepaskan', icon: <Sparkles size={12} /> }, { label: 'Momen Biasa', icon: <Smile size={12} /> }];
  const pastelColors = [{ bg: 'bg-indigo-50', border: 'border-indigo-200' }, { bg: 'bg-rose-50', border: 'border-rose-200' }, { bg: 'bg-amber-50', border: 'border-amber-200' }, { bg: 'bg-teal-50', border: 'border-teal-200' }, { bg: 'bg-slate-100', border: 'border-slate-300' }, { bg: 'bg-purple-50', border: 'border-purple-200' }];
  const brushColors = ['#1e293b', '#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

  useEffect(() => {
    if (isModalOpen && entryType === 'note' && noteMode === 'draw' && canvasRef.current) {
      const canvas = canvasRef.current;
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = 300;
      const ctx = canvas.getContext('2d');
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3;
      setDrawHistory([]);
    }
  }, [isModalOpen, entryType, noteMode]);

  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (e.touches && e.touches.length > 0) return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    return { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY };
  };

  const handleDrawStart = (e) => { if (e.type === 'touchstart') e.preventDefault(); const coords = getCoordinates(e); if (!coords) return; const ctx = canvasRef.current.getContext('2d'); ctx.beginPath(); ctx.moveTo(coords.x, coords.y); setIsDrawing(true); };
  const handleDrawMove = (e) => { if (!isDrawing) return; if (e.type === 'touchmove') e.preventDefault(); const coords = getCoordinates(e); if (!coords) return; const ctx = canvasRef.current.getContext('2d'); ctx.strokeStyle = drawColor; ctx.lineWidth = 4; ctx.lineTo(coords.x, coords.y); ctx.stroke(); };
  const handleDrawEnd = () => { if (!isDrawing) return; const canvas = canvasRef.current; const ctx = canvas.getContext('2d'); ctx.closePath(); setIsDrawing(false); setDrawHistory(prev => [...prev, canvas.toDataURL()]); };
  const handleUndo = () => { if (drawHistory.length === 0) return; playSound('click', isSoundOn); setDrawHistory(prev => { const newHistory = [...prev]; newHistory.pop(); const canvas = canvasRef.current; const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, canvas.width, canvas.height); if (newHistory.length > 0) { const img = new Image(); img.src = newHistory[newHistory.length - 1]; img.onload = () => ctx.drawImage(img, 0, 0); } return newHistory; }); };
  const clearCanvas = () => { playSound('click', isSoundOn); const canvas = canvasRef.current; const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, canvas.width, canvas.height); setDrawHistory([]); };

  const handleCropImage = () => {
    if (!cropModal.src) return;
    playSound('click', isSoundOn);
    const img = new Image();
    img.src = cropModal.src;
    img.onload = () => {
      // Tentukan rasio output berdasarkan pilihan
      let outW = 1000, outH = 1000;
      if (cropAspect === '4:3')  { outW = 1000; outH = 750; }
      else if (cropAspect === '16:9') { outW = 1000; outH = 563; }
      else if (cropAspect === '3:4') { outW = 750; outH = 1000; }
      else if (cropAspect === '9:16') { outW = 563; outH = 1000; }
      else if (cropAspect === 'bebas') { outW = 1000; outH = 1000; } // bebas tetap kotak preview

      const canvas = document.createElement('canvas');
      canvas.width = outW; canvas.height = outH;
      const ctx = canvas.getContext('2d');

      const containerW = 300, containerH = outH / outW * 300;
      const imgRatio = img.width / img.height;
      let drawW = containerW, drawH = containerW;
      if (imgRatio > 1) drawW = containerW * imgRatio; else drawH = containerW / imgRatio;

      const scaleX = outW / containerW;
      const scaleY = outH / containerH;

      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, outW, outH);
      ctx.translate(outW / 2, outH / 2);
      ctx.scale(cropScale, cropScale);
      ctx.translate(cropPos.x * scaleX, cropPos.y * scaleY);
      ctx.drawImage(img, -(drawW * scaleX) / 2, -(drawH * scaleY) / 2, drawW * scaleX, drawH * scaleY);

      const finalBase64 = canvas.toDataURL('image/jpeg', 0.85);
      setMemoryMedia(prev => [...prev, { type: 'image', src: finalBase64, thumbnail: finalBase64 }]);
      setCropModal({ isOpen: false, file: null, src: null });
      setCropScale(1); setCropPos({ x: 0, y: 0 }); setCropAspect('1:1');
    };
  };

  const handleMediaChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      if (files.length === 1 && files[0].type.startsWith('image/')) { const reader = new FileReader(); reader.onload = (ev) => { setCropModal({ isOpen: true, file: files[0], src: ev.target.result }); setCropScale(1); setCropPos({ x: 0, y: 0 }); }; reader.readAsDataURL(files[0]); return; }
      setIsSubmitting(true);
      try {
        const newMedia = [];
        for (const file of files) {
          if (file.type.startsWith('video/')) {
            if (file.size > 5 * 1024 * 1024) { showToast(`Ukuran video ${file.name} terlalu besar (Maks 5MB). Browser membatasi penyimpanan.`); continue; }
            const thumb = await generateVideoThumbnail(file) || ''; const reader = new FileReader(); const videoData = await new Promise((res) => { reader.onload = (ev) => res(ev.target.result); reader.readAsDataURL(file); }); newMedia.push({ type: 'video', src: videoData, thumbnail: thumb });
          } else if (file.type.startsWith('image/')) { const base64 = await compressImage(file); newMedia.push({ type: 'image', src: base64, thumbnail: base64 }); }
        }
        setMemoryMedia(prev => [...prev, ...newMedia]);
      } catch (err) { showToast("Gagal memproses media."); } setIsSubmitting(false);
    }
  };

  const handleProfilePicChange = async (e) => { const file = e.target.files[0]; if (file) { try { const base64 = await compressImage(file, 400); setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, image: base64 } : a)); } catch (err) { showToast("Gagal mengunggah foto."); } } };

  const handleCreateAccount = () => { playSound('click', isSoundOn); const name = prompt("Masukkan nama akun baru:"); if (!name) return; const newId = `acc_${Date.now()}`; const newAcc = { id: newId, name, bio: 'Karakter baru dalam cerita.', avatar: '🌱', image: null, birthDate: '', notificationTime: '17:00', performanceMode: 'high', showDashboard: true }; setAccounts(prev => [...prev, newAcc]); setActiveAccountId(newId); };

  const handleDeleteAccount = (id) => {
    playSound('click', isSoundOn);
    if (accounts.length === 1) { showToast("Anda harus memiliki setidaknya satu akun."); return; }
    if (window.confirm("Hapus akun ini beserta seluruh datanya?")) {
      setAccounts(prev => prev.filter(a => a.id !== id));
      localStorage.removeItem(`life_memories_${id}`);
      localStorage.removeItem(`life_notes_${id}`);
      localStorage.removeItem(`life_bucket_${id}`);
      localStorage.removeItem(`life_capsules_${id}`);
      localStorage.removeItem(`life_reminders_${id}`);
      localStorage.removeItem(`life_timetable_${id}`);
      localStorage.removeItem(`life_start_date_${id}`);
      if (activeAccountId === id) setActiveAccountId(accounts[0].id);
    }
  };

  const resetForm = () => { setMemoryTitle(''); setMemoryDate(getTodayDate()); setMemoryMedia([]); setMemoryMood('😊'); setMemoryCategory('Momen Biasa'); setMemoryContent(''); setIsFavorite(false); setNoteTitle(''); setNoteContent(''); setNoteColor('bg-slate-50'); setNoteMood('📝'); setNoteMode('text'); setBucketTitle(''); setCapsuleTitle(''); setCapsuleContent(''); setCapsuleUnlockDate(getTomorrowDate()); setReminderTitle(''); setReminderContent(''); setReminderDeadline(getTomorrowDate()); setScheduleTitle(''); setScheduleLocation(''); setScheduleStart('08:00'); setScheduleEnd('10:00'); setIsEditMode(false); setEditingId(null); };

  const handleSubmit = (e) => {
    e.preventDefault(); setIsSubmitting(true);
    if (entryType === 'schedule') {
      const [newH, newM] = scheduleStart.split(':').map(Number); const [endH, endM] = scheduleEnd.split(':').map(Number); const newStartMins = newH * 60 + newM; const newEndMins = endH * 60 + endM;
      if (newStartMins >= newEndMins) { showToast("Gagal! Waktu mulai harus lebih awal dari waktu selesai."); setIsSubmitting(false); return; }
      const hasConflict = timetable.some(t => { 
        const dayMatch = Array.isArray(scheduleDay) ? scheduleDay.includes(t.day) : t.day === scheduleDay;
        if (!dayMatch) return false; 
        if (isEditMode && t.id === editingId) return false; 
        const [tSH, tSM] = t.timeStart.split(':').map(Number); 
        const [tEH, tEM] = t.timeEnd.split(':').map(Number); 
        const tStartMins = tSH * 60 + tSM; 
        const tEndMins = tEH * 60 + tEM; 
        return (newStartMins >= tStartMins && newStartMins < tEndMins) || (newEndMins > tStartMins && newEndMins <= tEndMins) || (newStartMins <= tStartMins && newEndMins >= tEndMins); 
      });
      if (hasConflict) { showToast("Gagal disimpan! Jadwal ini bentrok dengan kegiatan lain di hari yang sama."); setIsSubmitting(false); return; }
    }
    setTimeout(() => {
      try {
        if (entryType === 'memory') {
          const data = { id: editingId || Date.now().toString(), title: memoryTitle, date: memoryDate || new Date().toLocaleDateString(), media: memoryMedia, image: memoryMedia.length > 0 ? memoryMedia[0].thumbnail : null, mood: memoryMood, category: memoryCategory, content: memoryContent, isFavorite, createdAt: Date.now(), type: 'memory' };
          const updated = isEditMode
            ? memories.map(m => m.id === editingId ? data : m)
            : [data, ...memories];
          setMemories(updated);
          playSound('dataAdded', isSoundOn, memoryMood);
          
          // Sync instan ke widget!
          syncWidgetDataImmediately(reminders, timetable, updated);
        } else if (entryType === 'note') {
          let drawImageStr = null; if (noteMode === 'draw' && canvasRef.current) drawImageStr = canvasRef.current.toDataURL();
          const data = { id: editingId || Date.now().toString(), title: noteTitle, content: noteContent, color: noteColor, mood: noteMood, drawImage: drawImageStr, createdAt: Date.now(), type: 'note' };
          if (isEditMode) setNotes(prev => prev.map(n => n.id === editingId ? data : n)); else setNotes(prev => [data, ...prev]); playSound('dataAdded', isSoundOn, noteMood);
        } else if (entryType === 'bucket') {
          const data = { id: Date.now().toString(), title: bucketTitle, completed: false, createdAt: Date.now() }; setBucketList(prev => [data, ...prev]); playSound('dataAdded', isSoundOn, '✨');
        } else if (entryType === 'capsule') {
          const data = { id: Date.now().toString(), title: capsuleTitle, content: capsuleContent, unlockDate: capsuleUnlockDate, notified: false, createdAt: Date.now() }; setTimeCapsules(prev => [data, ...prev]); playSound('dataAdded', isSoundOn, '✨');
            // Schedule background notification for capsule
            setTimeout(() => scheduleBackgroundNotifs(), 500);
        } else if (entryType === 'reminder') {
          const data = {
            id: isEditMode ? editingId : Date.now().toString(),
            title: reminderTitle,
            content: reminderContent,
            deadline: reminderDeadline,
            time: reminderTime,
            isAlarm: isAlarm,
            completed: isEditMode ? (reminders.find(r => r.id === editingId)?.completed || false) : false,
            notifiedSession: false,
            createdAt: Date.now(),
            type: 'reminder'
          };
          const updated = isEditMode
            ? reminders.map(r => r.id === editingId ? data : r)
            : [data, ...reminders];
          setReminders(updated);
          playSound('dataAdded', isSoundOn, '✨');
          
          // Sync instan ke widget!
          syncWidgetDataImmediately(updated);

            // Schedule background notification for reminder
            setTimeout(() => scheduleBackgroundNotifs(), 500);

          if (window.Capacitor && window.Capacitor.isNativePlatform()) {
            import(/* @vite-ignore */ '@capacitor/local-notifications')
              .then(({ LocalNotifications }) => LocalNotifications.requestPermissions())
              .catch(e => console.log(e));
          }
        } else if (entryType === 'schedule') {
          const daysToSave = Array.isArray(scheduleDay) ? scheduleDay : [scheduleDay];
          const newEntries = daysToSave.map(day => ({
            id: (isEditMode && daysToSave.length === 1) ? editingId : Date.now().toString() + Math.random().toString(36).substr(2, 5),
            title: scheduleTitle,
            day: day,
            timeStart: scheduleStart,
            timeEnd: scheduleEnd,
            location: scheduleLocation,
            createdAt: Date.now(),
            type: 'schedule'
          }));

          let updated;
          if (isEditMode && daysToSave.length === 1) {
            updated = timetable.map(t => t.id === editingId ? newEntries[0] : t);
          } else {
            updated = [...timetable, ...newEntries];
          }
          setTimetable(updated);
          playSound('dataAdded', isSoundOn, '✨');
          setActiveTimetableDay(daysToSave[0]);
          
          // Sync instan ke widget!
          syncWidgetDataImmediately(reminders, updated);
        }
        resetForm(); setIsModalOpen(false);
      } catch (err) { console.error("Submit error:", err); showToast("Gagal menyimpan data."); } setIsSubmitting(false);
    }, 400);
  };

  const handleEdit = (item) => {
    playSound('click', isSoundOn); setIsEditMode(true); setEditingId(item.id); setEntryType(item.type);
    if (item.type === 'memory') { setMemoryTitle(item.title); setMemoryDate(item.date); if (item.media) setMemoryMedia(item.media); else if (item.images) setMemoryMedia(item.images.map(img => ({ type: 'image', src: img, thumbnail: img }))); else if (item.image) setMemoryMedia([{ type: 'image', src: item.image, thumbnail: item.image }]); else setMemoryMedia([]); setMemoryMood(item.mood); setMemoryCategory(item.category); setMemoryContent(item.content || ''); setIsFavorite(item.isFavorite || false); }
    else if (item.type === 'note') { setNoteTitle(item.title); setNoteContent(item.content); setNoteColor(item.color); setNoteMood(item.mood || '📝'); setNoteMode(item.drawImage ? 'draw' : 'text'); }
    else if (item.type === 'reminder') { setReminderTitle(item.title); setReminderContent(item.content); setReminderDeadline(item.deadline); setReminderTime(item.time || '09:00'); setIsAlarm(item.isAlarm || false); }
    else if (item.type === 'schedule') { setScheduleTitle(item.title); setScheduleDay(item.day); setScheduleStart(item.timeStart); setScheduleEnd(item.timeEnd); setScheduleLocation(item.location); }
    setIsModalOpen(true); setIsDetailOpen(false);
  };

  const requestDelete = (e, id, type) => { e.stopPropagation(); playSound('click', isSoundOn); setItemToDelete({ id, type }); };
  const confirmDelete = () => {
    if (!itemToDelete) return; const { id, type } = itemToDelete; playSound('click', isSoundOn);
    if (type === 'memory') {
      const updated = memories.filter(m => m.id !== id);
      setMemories(updated);
      syncWidgetDataImmediately(reminders, timetable, updated);
    } else if (type === 'note') {
      setNotes(prev => prev.filter(n => n.id !== id));
    } else if (type === 'bucket') {
      setBucketList(prev => prev.filter(b => b.id !== id));
    } else if (type === 'capsule') {
      setTimeCapsules(prev => prev.filter(c => c.id !== id));
    } else if (type === 'reminder') {
      const updated = reminders.filter(r => r.id !== id);
      setReminders(updated);
      syncWidgetDataImmediately(updated);
    } else if (type === 'schedule') {
      const updated = timetable.filter(s => s.id !== id);
      setTimetable(updated);
      syncWidgetDataImmediately(reminders, updated);
    }
    if (selectedItem?.id === id) setIsDetailOpen(false); setItemToDelete(null); showToast("Jejak berhasil dihapus.");
      // Reschedule notifications after deletion
      if (type === 'capsule' || type === 'reminder') setTimeout(() => scheduleBackgroundNotifs(), 500);
  };

  const toggleBucket = (id) => { playSound('click', isSoundOn); setBucketList(prev => prev.map(b => b.id === id ? { ...b, completed: !b.completed } : b)); };
  const toggleReminder = (id) => {
    playSound('click', isSoundOn);
    const updated = reminders.map(r =>
      r.id === id ? {
        ...r,
        completed: !r.completed,
        completedAt: !r.completed ? Date.now() : null
      } : r
    );
    setReminders(updated);
    if (isSoundOn) playSound(!reminders.find(r => r.id === id)?.completed ? 'success' : 'click', isSoundOn);
    
    // Sinkronisasi instan ke widget!
    syncWidgetDataImmediately(updated);

    // Reschedule notifications after completion toggle
    setTimeout(() => scheduleBackgroundNotifs(), 500);
  };

  const handlePrepareShare = async (item) => {
    if (isSharing) return; setIsSharing(true); playSound('click', isSoundOn); showToast("Sedang menyiapkan pratinjau gambar...");
    try {
      let htmlToImage = window.htmlToImage;
      if (!htmlToImage) { try { await new Promise((resolve, reject) => { const script = document.createElement('script'); script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html-to-image/1.11.11/html-to-image.min.js'; script.onload = resolve; script.onerror = reject; document.head.appendChild(script); }); htmlToImage = window.htmlToImage; } catch (e) { console.log("Offline mode, HTML-to-image CDN diblokir."); } }
      let dataUrl = null; let fileName = `MyStoryBook_${(item.title || 'Jejak').replace(/[^a-zA-Z0-9]/g, '_')}.png`;
      if (htmlToImage && shareCardRef.current) { await new Promise(r => setTimeout(r, 600)); try { dataUrl = await htmlToImage.toPng(shareCardRef.current, { quality: 1, pixelRatio: 2, backgroundColor: '#f8fafc', style: { transform: 'none', left: '0', top: '0', position: 'relative' } }); } catch (err) { console.log("Render gagal, menggunakan fallback gambar asli."); } }
      if (!dataUrl) { if (item.media && item.media.length > 0 && item.media[0].type === 'image') { dataUrl = item.media[0].src; fileName = `MyStoryBook_Momen_${item.id}.png`; } else if (item.drawImage) { dataUrl = item.drawImage; fileName = `MyStoryBook_Catatan_${item.id}.png`; } }
      setShareModal({ isOpen: true, dataUrl: dataUrl, title: item.title, fileName: fileName, rawItem: item });
    } catch (error) { console.error("Gagal menyiapkan gambar:", error); showToast("Gagal menyiapkan gambar. Coba lagi."); }
    setIsSharing(false);
  };

  const executeDownload = async () => {
    playSound('click', isSoundOn); setShareModal({ ...shareModal, isOpen: false });
    if (shareModal.dataUrl) {
      if (window.Capacitor && window.Capacitor.isNativePlatform()) {
        try {
          const base64Data = shareModal.dataUrl.split(',')[1];
          try {
            await Filesystem.writeFile({ path: `Download/${shareModal.fileName}`, data: base64Data, directory: Directory.ExternalStorage });
            showToast("Tersimpan di folder Download!");
          } catch(e) {
            await Filesystem.writeFile({ path: shareModal.fileName, data: base64Data, directory: Directory.Documents });
            showToast("Tersimpan di File Manager > Documents!");
          }
        } catch (e) { console.error("Download Native error:", e); showToast("Gagal mengunduh. Gunakan tombol Bagikan."); }
      } else {
        try { const link = document.createElement('a'); link.href = shareModal.dataUrl; link.download = shareModal.fileName; document.body.appendChild(link); link.click(); document.body.removeChild(link); showToast("Gambar berhasil diunduh!"); }
        catch (e) { showToast("Gagal mengunduh gambar."); }
      }
    } else { navigator.clipboard.writeText(`Judul: ${shareModal.title}\n\nDari My Story Book`); showToast("Teks berhasil disalin!"); }
  };

  const executeShareNative = async () => {
    playSound('click', isSoundOn); setShareModal({ ...shareModal, isOpen: false });
    const shareText = `Lihat kenangan ini di My Story Book!\n\nJudul: ${shareModal.title}\n\n"${shareModal.rawItem?.content || shareModal.rawItem?.category || ''}"`;
    if (window.Capacitor && window.Capacitor.isNativePlatform()) {
      try {
        let fileUri = null;
        if (shareModal.dataUrl) {
          const base64Data = shareModal.dataUrl.split(',')[1];
          const savedFile = await Filesystem.writeFile({ path: shareModal.fileName, data: base64Data, directory: Directory.Cache });
          fileUri = savedFile.uri;
        }
        await CapShare.share({ title: shareModal.title, text: shareText, url: fileUri || undefined, dialogTitle: 'Bagikan Jejak' });
      } catch (e) { console.error('Share Native error:', e); navigator.clipboard.writeText(shareText); showToast("Gagal membagikan gambar native. Teks telah disalin!"); }
    } else {
      if (navigator.share && navigator.canShare) {
        try {
          const shareData = { title: shareModal.title, text: shareText };
          if (shareModal.dataUrl) { const arr = shareModal.dataUrl.split(','); const mime = arr[0].match(/:(.*?);/)[1]; const bstr = atob(arr[1]); let n = bstr.length; const u8arr = new Uint8Array(n); while (n--) { u8arr[n] = bstr.charCodeAt(n); } const blob = new Blob([u8arr], { type: mime }); const file = new File([blob], shareModal.fileName, { type: mime }); if (navigator.canShare({ files: [file] })) { shareData.files = [file]; } }
          await navigator.share(shareData);
        } catch (e) { console.log('Batal share web', e); }
      } else { navigator.clipboard.writeText(shareText); showToast("Teks berhasil disalin!"); }
    }
  };

  const processList = (list, type) => {
    if (!list || !Array.isArray(list)) return [];
    let filtered = list.filter(item => { const matchTitle = item.title ? String(item.title).toLowerCase().includes(debouncedSearchQuery.toLowerCase()) : false; const matchContent = item.content ? String(item.content).toLowerCase().includes(debouncedSearchQuery.toLowerCase()) : false; const matchMood = selectedMoodFilter === 'Semua' || item.mood === selectedMoodFilter; return (matchTitle || matchContent || debouncedSearchQuery === '') && matchMood; });
    if (showFavoritesOnly) filtered = filtered.filter(item => item.isFavorite);
    return filtered.sort((a, b) => sortOrder === 'newest' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt);
  };

  const galleryItems = useMemo(() => {
    const memoryImages = (memories || []).filter(m => { const ml = m.media || (m.images ? m.images.map(img => ({ type: 'image', src: img, thumbnail: img })) : (m.image ? [{ type: 'image', src: m.image, thumbnail: m.image }] : [])); return ml.length > 0; }).map(m => ({ ...m, galleryType: 'memory', displayMedia: m.media?.[0] || { type: 'image', src: m.image, thumbnail: m.image } }));
    const noteImages = (notes || []).filter(n => n.drawImage).map(n => ({ ...n, galleryType: 'note', displayMedia: { type: 'image', src: n.drawImage, thumbnail: n.drawImage } }));
    return [...memoryImages, ...noteImages];
  }, [memories, notes]);

  const filteredMemories = useMemo(() => processList(memories, 'timeline'), [memories, debouncedSearchQuery, selectedMoodFilter, showFavoritesOnly, sortOrder]);
  const filteredNotes = useMemo(() => processList(notes, 'notes'), [notes, debouncedSearchQuery, selectedMoodFilter, showFavoritesOnly, sortOrder]);
  const filteredGallery = useMemo(() => processList(galleryItems, 'gallery'), [galleryItems, debouncedSearchQuery, selectedMoodFilter, showFavoritesOnly, sortOrder]);

  const exportData = async () => {
    playSound('click', isSoundOn);
    const data = { memories, notes, bucketList, timeCapsules, reminders, timetable, anniversaryDate, localProfile };
    const jsonString = JSON.stringify(data, null, 2);
    const fileName = `backup-${localProfile.name.replace(/[^a-zA-Z0-9]/g, '_')}-${new Date().toISOString().split('T')[0]}.json`;
    if (window.Capacitor && window.Capacitor.isNativePlatform()) {
      try {
        try {
          await Filesystem.writeFile({ path: `Download/${fileName}`, data: jsonString, directory: Directory.ExternalStorage, encoding: Encoding.UTF8 });
          showToast("Data dicadangkan ke folder Download HP Anda!");
        } catch(e) {
          await Filesystem.writeFile({ path: fileName, data: jsonString, directory: Directory.Documents, encoding: Encoding.UTF8 });
          showToast("Data dicadangkan ke folder Documents HP Anda!");
        }
      } catch (e) { console.error("Backup Native error:", e); showToast("Gagal mencadangkan data. Pastikan plugin Filesystem terinstal."); }
    } else {
      const blob = new Blob([jsonString], { type: 'application/json' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = fileName; link.click(); URL.revokeObjectURL(url); showToast("Data berhasil dicadangkan!");
    }
  };

  const importData = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (data.memories) setMemories(data.memories); if (data.notes) setNotes(data.notes); if (data.bucketList) setBucketList(data.bucketList); if (data.timeCapsules) setTimeCapsules(data.timeCapsules); if (data.reminders) setReminders(data.reminders); if (data.timetable) setTimetable(data.timetable); if (data.anniversaryDate) setAnniversaryDate(data.anniversaryDate);
        playSound('success', isSoundOn); showToast("Data berhasil dipulihkan!"); setIsSettingsOpen(false);
      } catch (err) { showToast("Format file salah."); }
    };
    reader.readAsText(file);
  };

  const moodStats = useMemo(() => {
    if (!memories || memories.length === 0) return [];
    const counted = moods.map(m => { return { emoji: m, count: memories.filter(item => item.mood === m).length }; }).filter(m => m.count > 0).sort((a, b) => b.count - a.count);
    return counted;
  }, [memories, moods]);

  const stats = useMemo(() => {
    if (!memories || memories.length === 0) return [];
    const total = memories.length;
    return categories.map(cat => ({ label: cat.label, count: memories.filter(m => m.category === cat.label).length, percentage: Math.round((memories.filter(m => m.category === cat.label).length / total) * 100) })).filter(s => s.count > 0).sort((a, b) => b.count - a.count);
  }, [memories]);

  const getDynamicFallbackDescription = (item) => {
    const year = new Date(item.createdAt).getFullYear();
    const age = userAge ? `saat kamu berusia ${userAge} tahun` : '';
    return `Momen ini tertulis pada lembaran cerita tahun ${year} ${age}. Sebuah jejak yang layak untuk terus dikenang.`;
  };

  const renderBirthdayRecap = () => {
    if (!isRecapOpen) return null;
    const photoMemories = memories.filter(m => m.image || m.media?.[0]?.src).slice(0, 4);
    const slides = [
      {
        title: "Perjalanan Spesialmu",
        content: `Hari ini sangat spesial, ${localProfile.name}. Mari lihat kembali kepingan jejak indah yang telah kamu ukir.`,
        icon: <Sparkles size={80} className="text-amber-400 animate-bounce drop-shadow-[0_0_15px_rgba(251,191,36,0.8)]" />
      },
      {
        title: "Kepingan Kenangan",
        content: "Beberapa potret indah yang telah mewarnai hari-harimu di My Story Book.",
        customVisual: (
          <div className="relative w-full h-56 sm:h-72 my-6 flex justify-center items-center">
            {photoMemories.length > 0 ? photoMemories.map((m, i) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, scale: 0.5, rotate: 0 }}
                animate={{ opacity: 1, scale: 1, rotate: (i === 0 ? -15 : i === 1 ? 15 : i === 2 ? -5 : 10) }}
                transition={{ delay: i * 0.3, type: 'spring' }}
                className="absolute w-36 h-36 sm:w-44 sm:h-44 rounded-2xl overflow-hidden border-4 border-white shadow-2xl"
                style={{ left: i === 0 ? '5%' : i === 1 ? '55%' : i === 2 ? '25%' : '40%', top: i === 0 ? '5%' : i === 1 ? '20%' : i === 2 ? '40%' : '10%', zIndex: i }}
              >
                <img src={m.image || m.media?.[0]?.src} alt="kenangan" className="w-full h-full object-cover" />
              </motion.div>
            )) : <div className="text-white/20"><ImageIcon size={100} /></div>}
          </div>
        )
      },
      {
        title: "Kolektor Jejak",
        content: `Kamu telah mengabadikan ${memories.length} momen berharga dan menulis ${notes.length} catatan pikiran. Teruslah melangkah!`,
        icon: <Crown size={80} className="text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.8)] animate-pulse" />
      },
      {
        title: "Harapan Baru",
        content: "Semoga tahun ini membawa lebih banyak tawa, cerita manis, dan pencahaian yang luar biasa. Selamat Ulang Tahun!",
        icon: <PartyPopper size={80} className="text-rose-400 animate-bounce drop-shadow-[0_0_15px_rgba(244,114,182,0.8)]" />
      }
    ];

    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6 bg-slate-950/95 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ y: -20, x: Math.random() * window.innerWidth, opacity: 1 }}
              animate={{ y: window.innerHeight + 20, rotate: 360 }}
              transition={{ duration: 3 + Math.random() * 4, repeat: Infinity, ease: "linear" }}
              className="absolute text-xl"
            >
              {['✨', '🎈', '🎉', '🎁', '⭐'][Math.floor(Math.random() * 5)]}
            </motion.div>
          ))}
        </div>

        <motion.div
          key={recapSlide}
          initial={{ opacity: 0, scale: 0.9, x: 50 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={{ opacity: 0, scale: 0.9, x: -50 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[3.5rem] p-8 sm:p-14 w-full max-w-lg text-center shadow-[0_0_80px_rgba(251,191,36,0.2)] relative overflow-hidden flex flex-col items-center z-10"
        >
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-white/10 flex">
            {slides.map((_, i) => (
              <div key={i} className="h-full flex-1 border-r border-slate-900/50">
                <div className={`h-full bg-gradient-to-r from-amber-400 to-yellow-600 transition-all duration-500 ${i <= recapSlide ? 'w-full' : 'w-0'}`}></div>
              </div>
            ))}
          </div>

          <div className="flex-1 flex flex-col items-center justify-center py-6">
            {slides[recapSlide].customVisual ? slides[recapSlide].customVisual : slides[recapSlide].icon}
            <h2 className="text-3xl sm:text-4xl font-black font-serif text-white mt-8 mb-4 leading-tight drop-shadow-md">{slides[recapSlide].title}</h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed italic drop-shadow-sm font-medium px-4">"{slides[recapSlide].content}"</p>
          </div>

          <div className="mt-10 flex items-center gap-4 w-full relative z-10">
            {recapSlide > 0 && (
              <button onClick={() => { setRecapSlide(prev => prev - 1); playSound('click', isSoundOn); }} className="p-4 rounded-2xl bg-white/10 text-white hover:bg-white/20 transition-all border border-white/20 backdrop-blur-md">
                <ChevronLeft size={24} />
              </button>
            )}
            {recapSlide < slides.length - 1 ? (
              <button onClick={() => { setRecapSlide(prev => prev + 1); playSound('click', isSoundOn); }} className="flex-1 py-4 sm:py-5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-600 text-white font-black uppercase tracking-widest text-xs shadow-[0_0_25px_rgba(251,191,36,0.5)] hover:scale-[1.02] active:scale-95 transition-all border border-amber-400/50">Selanjutnya</button>
            ) : (
              <button onClick={() => { setIsRecapOpen(false); playSound('success', isSoundOn); }} className="flex-1 py-4 sm:py-5 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 text-white font-black uppercase tracking-widest text-xs shadow-[0_0_25px_rgba(52,211,153,0.5)] hover:scale-[1.02] active:scale-95 transition-all border border-emerald-400/50">Mulai Tahun Baru!</button>
            )}
          </div>
        </motion.div>
      </motion.div>
    );
  };
  const dashboardView = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const todaysSchedule = (timetable || []).filter(t => t.day === new Date().toLocaleDateString('id-ID', { weekday: 'long' }));
    const activeReminders = (reminders || []).filter(r => !r.completed);
    const todayReminders = activeReminders.filter(r => r.deadline === today);
    const recentMemories = (memories || []).slice(0, 3);

    return (
      <div className="max-w-6xl mx-auto space-y-8 pb-10">
        {/* Banner Utama */}
          <motion.div {...getAnimProps(perfMode, { opacity: 0, y: 20 }, { opacity: 1, y: 0 }, {})} className={`bg-gradient-to-br ${themeGradientFrom} to-slate-900 p-6 sm:p-12 rounded-[2rem] sm:rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden group border border-white/20`}>
            <div className={`absolute -top-20 -right-20 w-64 h-64 rounded-full blur-[80px] opacity-40 mix-blend-screen transition-all duration-300 ${theme.orb1}`}></div>
            <div className={`absolute -bottom-20 -left-20 w-64 h-64 rounded-full blur-[80px] opacity-30 mix-blend-screen transition-all duration-300 ${theme.orb2}`}></div>
            <div className="absolute right-8 top-1/2 -translate-y-1/2 text-[12rem] opacity-[0.05] select-none pointer-events-none group-hover:scale-110 group-hover:rotate-12 transition-all duration-300">{String(latestMood)}</div>

          <div className="relative z-10 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
                <motion.div {...getAnimProps(perfMode, { scale: 0.8 }, { scale: 1 }, {})} className="w-24 h-24 rounded-[2rem] overflow-hidden border-4 border-white/30 shadow-xl shrink-0">
                {localProfile?.image ? <img src={localProfile.image} className="w-full h-full object-cover" alt="profile" /> : <div className="w-full h-full bg-white/20 flex items-center justify-center text-4xl">{String(localProfile?.avatar || '🌟')}</div>}
              </motion.div>
              <div className="text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                  <span className="text-3xl drop-shadow-lg animate-bounce-slow">{getGreetingData().icon}</span>
                  <h2 className="text-3xl sm:text-4xl font-serif font-black drop-shadow-md">{getGreetingData().text}, {String(localProfile.name)}!</h2>
                </div>
                <p className="text-white/80 text-sm sm:text-lg italic font-medium leading-relaxed max-w-2xl">"{String(personalSuggestion.text)}"</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button onClick={() => { setEntryType('memory'); setIsModalOpen(true); playSound('open', isSoundOn); }} className="px-6 py-3.5 bg-white text-slate-900 hover:bg-slate-50 rounded-2xl text-[10px] sm:text-xs font-black tracking-widest uppercase transition-all shadow-xl active:scale-95 flex items-center gap-2 group/btn"><Plus size={16} /> <span>Momen Baru</span></button>
              <button onClick={() => { setEntryType('note'); setIsModalOpen(true); playSound('open', isSoundOn); }} className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white rounded-2xl text-[10px] sm:text-xs font-black tracking-widest uppercase transition-all border border-white/20 backdrop-blur-md active:scale-95 flex items-center gap-2"><Edit size={16} /> <span>Tulis Catatan</span></button>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Ringkasan Hari Ini */}
          <div className="lg:col-span-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Widget Agenda */}
                <motion.div {...getAnimProps(perfMode, { opacity: 0, x: -20 }, { opacity: 1, x: 0 }, { delay: 0.1 })} className="bg-white/60 backdrop-blur-md rounded-[2.5rem] p-6 sm:p-8 border border-white/50 shadow-sm space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2"><Calendar size={14} /> Agenda Hari Ini</h3>
                  <button onClick={() => setActiveTab('timetable')} className="text-[10px] font-black text-indigo-500 hover:underline">LIHAT SEMUA</button>
                </div>
                <div className="space-y-4">
                  {todaysSchedule.length === 0 ? (
                    <div className="py-10 text-center opacity-40">
                      <Coffee size={32} className="mx-auto mb-2 text-slate-300" />
                      <p className="text-[10px] font-bold text-slate-400 italic">Tidak ada jadwal rutin hari ini.</p>
                    </div>
                  ) : (
                    todaysSchedule.slice(0, 3).map((t, idx) => (
                        <motion.div {...getAnimProps(perfMode, { opacity: 0, y: 10 }, { opacity: 1, y: 0 }, { delay: 0.2 + idx * 0.1 })} key={t.id} className="flex items-center gap-4 p-3 bg-white/50 rounded-2xl border border-white/50 hover:bg-white transition-colors">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-[10px] ${idx % 2 === 0 ? 'bg-indigo-50 text-indigo-600' : 'bg-rose-50 text-rose-600'}`}>{t.timeStart}</div>
                        <div className="flex-1 min-w-0">
                          <p className="font-black text-slate-800 text-xs truncate uppercase tracking-tight">{t.title}</p>
                          <p className="text-[9px] text-slate-400 font-bold flex items-center gap-1 mt-0.5"><MapPin size={8} /> {t.location || 'Tanpa Lokasi'}</p>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </motion.div>

              {/* Widget Tugas */}
                <motion.div {...getAnimProps(perfMode, { opacity: 0, x: 20 }, { opacity: 1, x: 0 }, { delay: 0.2 })} className="bg-white/60 backdrop-blur-md rounded-[2.5rem] p-6 sm:p-8 border border-white/50 shadow-sm space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2"><Bell size={14} /> Tugas Prioritas</h3>
                  <button onClick={() => { setActiveTab('timetable'); setAgendaSubTab('tasks'); }} className="text-[10px] font-black text-indigo-500 hover:underline">KELOLA</button>
                </div>
                <div className="space-y-4">
                  {activeReminders.length === 0 ? (
                    <div className="py-10 text-center opacity-40">
                      <CheckCircle size={32} className="mx-auto mb-2 text-emerald-400" />
                      <p className="text-[10px] font-bold text-slate-400 italic">Semua tugas sudah beres!</p>
                    </div>
                  ) : (
                    activeReminders.slice(0, 3).map((r, idx) => (
                        <motion.div {...getAnimProps(perfMode, { opacity: 0, y: 10 }, { opacity: 1, y: 0 }, { delay: 0.3 + idx * 0.1 })} key={r.id} className="flex items-center gap-4 p-3 bg-white/50 rounded-2xl border border-white/50 hover:bg-white transition-colors">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-lg">{r.isAlarm ? '🚨' : '⏰'}</div>
                        <div className="flex-1 min-w-0">
                          <p className="font-black text-slate-800 text-xs truncate uppercase tracking-tight">{r.title}</p>
                          <p className={`text-[9px] font-black uppercase tracking-widest mt-0.5 ${getDaysLeft(r.deadline) <= 1 ? 'text-rose-500' : 'text-indigo-500'}`}>
                            {getDaysLeft(r.deadline) === 0 ? 'HARI INI' : getDaysLeft(r.deadline) < 0 ? 'TERLEWAT' : `${getDaysLeft(r.deadline)} HARI LAGI`}
                          </p>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </motion.div>
            </div>

            {/* Statistik Cepat */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Momen', value: memories.length, icon: Heart, color: 'text-rose-500' },
                { label: 'Catatan', value: notes.length, icon: Edit, color: 'text-indigo-500' },
                { label: 'Kapsul', value: timeCapsules.length, icon: Lock, color: 'text-amber-500' },
                { label: 'Impian', value: bucketList.length, icon: Target, color: 'text-teal-500' }
              ].map((stat, idx) => (
                  <motion.div {...getAnimProps(perfMode, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1 }, { delay: 0.4 + idx * 0.05 })} key={stat.label} className="bg-white/40 hover:bg-white/60 p-4 rounded-3xl border border-white/30 text-center transition-all cursor-default">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                  <p className="text-2xl font-serif font-black text-slate-800">{stat.value}</p>
                </motion.div>
              ))}
            </div>

            {/* Widget Countdown Acara */}
              <motion.div {...getAnimProps(perfMode, { opacity: 0, y: 20 }, { opacity: 1, y: 0 }, { delay: 0.5 })} className="bg-white/60 backdrop-blur-md rounded-[2.5rem] p-6 sm:p-8 border border-white/50 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center"><Target size={18} /></div>
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Hitung Mundur Acara</h3>
                </div>
                <button onClick={() => { setEntryType('reminder'); setIsModalOpen(true); playSound('open', isSoundOn); }} className="p-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-all flex items-center gap-2">
                  <Plus size={14} /> <span className="text-[9px] font-black uppercase">TAMBAH ACARA</span>
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reminders.filter(r => !r.completed && r.deadline).length === 0 ? (
                  <div className="col-span-full py-10 text-center bg-white/30 rounded-3xl border border-dashed border-slate-200">
                    <p className="text-[10px] font-bold text-slate-400 italic">Belum ada tugas/acara dengan deadline? Yuk tambah!</p>
                  </div>
                ) : (
                  reminders
                    .filter(r => !r.completed && r.deadline)
                    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
                    .slice(0, 4)
                    .map((r, idx) => {
                      const days = getDaysLeft(r.deadline);
                      return (
                        <motion.div 
                          key={r.id} 
                            {...getAnimProps(perfMode, { opacity: 0, x: -10 }, { opacity: 1, x: 0 }, { delay: 0.6 + idx * 0.1 })}
                          className="p-4 bg-white/50 rounded-2xl border border-white/50 flex items-center justify-between group hover:bg-white transition-all shadow-sm"
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <div className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-black ${days <= 0 ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                              <span className="text-sm">{days <= 0 ? '🎉' : days}</span>
                              <span className="text-[7px] uppercase -mt-1">{days === 1 ? 'Hari' : days <= 0 ? 'Hari Ini' : 'Hari'}</span>
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-black text-slate-800 uppercase tracking-tight truncate">{r.title}</p>
                              <p className="text-[9px] text-slate-400 font-bold">{new Date(r.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            </div>
                          </div>
                            <div className="flex items-center gap-1">
                               <button 
                                 onClick={() => { 
                                  const updated = reminders.map(item => item.id === r.id ? {...item, completed: true, completedAt: Date.now()} : item);
                                  setReminders(updated); 
                                  playSound('success', isSoundOn); 
                                  showToast('Tugas selesai! 🎉');
                                  
                                  // Sinkronisasi instan ke widget!
                                  syncWidgetDataImmediately(updated);
                                }} 
                                 className="p-2 bg-emerald-50 text-emerald-500 hover:bg-emerald-500 hover:text-white rounded-xl transition-all hover:scale-110 active:scale-95 border border-emerald-200 shadow-sm"
                                 title="Tandai Selesai"
                               >
                                 <CheckCircle size={16} />
                               </button>
                          </div>
                        </motion.div>
                      );
                    })
                )}
              </div>
            </motion.div>
          </div>

          {/* Sisi Kanan: Momen Terbaru */}
          <div className="lg:col-span-4 space-y-6">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] px-2 flex items-center gap-2"><Sparkles size={14} /> Baru Saja Terjadi</h3>
            <div className="space-y-4">
              {recentMemories.length === 0 ? (
                <div className="bg-white/40 rounded-[2rem] p-10 text-center border border-dashed border-white/60">
                  <p className="text-[10px] font-bold text-slate-400 italic">Belum ada momen tercatat.</p>
                </div>
              ) : (
                recentMemories.map((m, idx) => (
                      <motion.div {...getAnimProps(perfMode, { opacity: 0, x: 20 }, { opacity: 1, x: 0 }, { delay: 0.5 + idx * 0.1 })} key={m.id} onClick={() => { setSelectedItem(m); setIsDetailOpen(true); playSound('open', isSoundOn); }} className="group relative rounded-[2rem] overflow-hidden bg-slate-900 aspect-[4/3] cursor-pointer shadow-lg hover:shadow-2xl transition-all duration-200">
                      <img src={m.image || m.media?.[0]?.thumbnail} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300" alt={m.title} />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-90"></div>
                    <div className="absolute bottom-5 left-5 right-5">
                      <p className="text-[8px] font-black text-indigo-400 uppercase tracking-widest mb-1">{m.category}</p>
                      <h4 className="text-white font-black text-sm uppercase tracking-tight line-clamp-1">{m.title}</h4>
                    </div>
                    <div className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-md rounded-xl flex items-center justify-center text-xl shadow-lg border border-white/40 group-hover:scale-110 group-hover:rotate-6 transition-all">{m.mood}</div>
                  </motion.div>
                ))
              )}
              <button onClick={() => setActiveTab('timeline')} className="w-full py-4 bg-slate-100/50 hover:bg-slate-200 text-slate-600 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all border border-white/40">Lihat Arsip Lengkap</button>
            </div>
          </div>
        </div>
      </div>
    );
  }, [timetable, reminders, memories, notes, timeCapsules, bucketList, themeGradientFrom, latestMood, localProfile, personalSuggestion, isSoundOn, theme]);

  const timelineView = useMemo(() => {
    const list = filteredMemories;
    return (
      <div className="space-y-8 sm:space-y-12 pb-10">
        {list.length === 0 ? (
          <div className="py-20 sm:py-32 text-center relative">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              className="w-24 h-24 sm:w-32 sm:h-32 bg-white rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-2xl border border-white/50 relative overflow-hidden group"
            >
              <div className={`absolute inset-0 opacity-20 blur-2xl group-hover:opacity-40 transition-opacity ${theme.orb1}`} />
              <ImageIcon size={64} className="text-slate-300 relative z-10" />
            </motion.div>
            <h3 className="text-xl sm:text-2xl font-serif font-black text-slate-800/40 mb-2 uppercase tracking-widest">Belum ada jejak...</h3>
            <p className="text-sm font-serif italic text-slate-400 max-w-xs mx-auto mb-10">"Setiap langkah adalah cerita. Mulailah menulis bab pertamamu hari ini."</p>
            <button onClick={() => { setEntryType('memory'); setIsModalOpen(true); playSound('open', isSoundOn); }} className={`px-10 py-4 ${theme.accent} ${theme.btnHover} text-white font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3 mx-auto`}>
              <Plus size={18} /> BUAT MOMEN PERTAMA
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
            {list.map((m, idx) => (
              <motion.div 
                key={m.id} 
                  {...getAnimProps(perfMode, { opacity: 0, y: 20 }, { opacity: 1, y: 0 }, { duration: 0.2 })}
              >
                <div 
                  onClick={() => { setSelectedItem(m); setIsDetailOpen(true); playSound('open', isSoundOn); }} 
                    className={`group relative rounded-[2.5rem] overflow-hidden bg-white shadow-lg hover:shadow-2xl transition-all duration-200 cursor-pointer border-2 flex flex-col h-full hover:-translate-y-2 ${m.mood === 'Bahagia' ? 'border-amber-100' : m.mood === 'Sedih' ? 'border-blue-100' : m.mood === 'Marah' ? 'border-red-100' : m.mood === 'Semangat' ? 'border-orange-100' : m.mood === 'Haru' ? 'border-purple-100' : 'border-slate-100'}`}
                >
                  {/* Media Section */}
                  <div className="aspect-[4/3] overflow-hidden bg-slate-900 relative shrink-0">
                    {m.image || m.media?.[0]?.thumbnail ? (
                      <img 
                        src={m.image || m.media?.[0]?.thumbnail} 
                          className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300" 
                        alt={m.title} 
                      />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-950 flex items-center justify-center text-6xl opacity-40 group-hover:scale-110 transition-transform duration-300">
                        {m.mood}
                      </div>
                    )}
                    
                    {/* Floating Elements on Image */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    
                    {/* Mood Badge */}
                      <div className="absolute top-4 right-4 px-3 py-2 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-white/50 text-2xl flex items-center justify-center z-20 group-hover:scale-110 group-hover:rotate-6 transition-all duration-200">
                      <span className="drop-shadow-sm">{m.mood}</span>
                    </div>

                    {/* Category Label Over Image */}
                      <div className="absolute bottom-4 left-4 z-20 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200">
                       <span className="text-[9px] font-black text-white bg-indigo-500/80 backdrop-blur-md px-3 py-1.5 rounded-xl uppercase tracking-widest border border-white/20">
                         {m.category}
                       </span>
                    </div>

                    {m.media?.some(med => med.type === 'video') && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <PlayCircle size={48} className="text-white/70 drop-shadow-2xl group-hover:scale-110 transition-transform" />
                      </div>
                    )}
                  </div>

                  {/* Content Section */}
                  <div className="p-6 sm:p-7 flex flex-col flex-1">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Calendar size={12} className="text-indigo-400" />
                        {new Date(m.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      {m.isFavorite && <Heart size={14} className="text-rose-500 fill-rose-500" />}
                    </div>
                    
                    <div className="flex-1 flex flex-col">
                      <h3 className="text-xl font-serif font-black text-slate-800 leading-tight mb-4 line-clamp-2 uppercase tracking-tight group-hover:text-indigo-600 transition-colors">
                        {m.title}
                      </h3>
                      
                        <div className="relative p-5 bg-slate-50/80 rounded-2xl border border-slate-100/50 mb-6 flex-1 group-hover:bg-white group-hover:border-indigo-100/50 transition-all duration-200 shadow-inner">
                        <Quote size={20} className="absolute -top-2 -left-2 text-indigo-200/50 group-hover:text-indigo-400/30 transition-colors" />
                        <p className="text-slate-600 text-xs sm:text-sm italic font-medium leading-relaxed line-clamp-4 relative z-10">
                          "{m.content || 'Momen indah yang tersimpan abadi dalam ingatan...'}"
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                       <div className="flex -space-x-2">
                          {/* Mini avatars or stats could go here */}
                          <div className="w-6 h-6 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[8px] font-black text-slate-400">
                            {m.media?.length || 1}
                          </div>
                       </div>
                       <div className="text-indigo-500 font-black text-[9px] uppercase tracking-widest flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                         Lihat Detail <ChevronRight size={12} />
                       </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    );
  }, [memories, debouncedSearchQuery, selectedMoodFilter, sortOrder, showFavoritesOnly, isSoundOn, cardVariants]);

  if (!isStorageReady) {
    return (
      <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center z-[1000]">
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} className="flex flex-col items-center">
          <div className="w-20 h-20 bg-indigo-600 rounded-[2rem] flex items-center justify-center shadow-[0_0_40px_rgba(79,70,229,0.4)] mb-6">
            <Heart size={40} className="text-white animate-pulse" />
          </div>
          <h1 className="text-2xl font-serif font-black text-white tracking-widest uppercase">My Story Book</h1>
          <div className="mt-8 flex gap-1.5">
            {[0, 1, 2].map(i => (
              <motion.div key={i} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }} className="w-2 h-2 rounded-full bg-indigo-400" />
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      <style>{customStyles}</style>

      {/* --- HIDDEN AUDIO PLAYER --- */}
      <audio ref={bgAudioRef} src={playlist[currentSongIndex]?.blobUrl || ""} onEnded={handleNextSong} />

      {/* --- KOMPONEN TOAST NOTIFICATION --- */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div initial={{ opacity: 0, y: 50, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 50, x: '-50%' }} className="fixed bottom-24 sm:bottom-10 left-1/2 z-[400] bg-slate-800 text-white px-6 py-3 rounded-full shadow-2xl font-bold text-xs tracking-wide whitespace-nowrap flex items-center gap-2 pointer-events-none">
            <Info size={14} className="text-amber-400" /> {String(toastMsg)}
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- IN-APP NOTIFICATIONS OVERLAY --- */}
      <div className="fixed top-8 left-0 right-0 z-[600] flex flex-col items-center pointer-events-none px-6 gap-4">
        <AnimatePresence>
          {activeNotifications.map((notif) => (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, y: -40, scale: 0.8, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.8, y: -20, filter: 'blur(10px)' }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
              className="w-full max-w-sm bg-white/80 backdrop-blur-2xl border border-white/50 rounded-[2rem] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.15)] pointer-events-auto flex items-center gap-5 cursor-pointer active:scale-95 transition-all group relative overflow-hidden"
              onClick={() => {
                if (notif.type === 'birthday') { setIsRecapOpen(true); setRecapSlide(0); }
                else if (notif.type === 'capsule' || notif.type === 'reminder') { setSelectedItem(notif.data); setIsDetailOpen(true); }
                setActiveNotifications(prev => prev.filter(n => n.id !== notif.id));
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 shadow-inner border border-white/40 ${notif.type === 'reminder' ? 'bg-indigo-50' : 'bg-rose-50'}`}>
                {notif.icon || '🔔'}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-black text-slate-800 text-xs uppercase tracking-widest mb-1">{notif.title}</h4>
                <p className="text-[10px] text-slate-500 font-bold leading-relaxed line-clamp-2">{notif.message}</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setActiveNotifications(prev => prev.filter(n => n.id !== notif.id)); }}
                className="p-2.5 text-slate-300 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
              >
                <X size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* --- MODAL PANGKAS / CROP FOTO --- */}
      <AnimatePresence>
        {cropModal.isOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-950/90 z-[350] flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white rounded-[2rem] p-6 shadow-2xl flex flex-col relative overflow-hidden">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-black text-slate-800 flex items-center gap-2"><Maximize2 size={18} className="text-indigo-500" /> Sesuaikan Foto</h3>
                <button onClick={() => { setCropModal({ isOpen: false, file: null, src: null }); setCropAspect('1:1'); }} className="p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-red-100 hover:text-red-500"><X size={16} /></button>
              </div>

              {/* Pilih Rasio Aspek */}
              <div className="flex gap-1.5 mb-4">
                {['1:1','4:3','3:4','16:9','9:16'].map(r => (
                  <button key={r} onClick={() => { setCropAspect(r); setCropPos({ x: 0, y: 0 }); }}
                    className={`flex-1 py-1.5 text-[9px] font-black rounded-lg border transition-all ${
                      cropAspect === r
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-indigo-300'
                    }`}>
                    {r}
                  </button>
                ))}
              </div>

              {/* Area Preview Crop — Dinamis sesuai rasio */}
              <div
                className="relative bg-slate-100 rounded-2xl overflow-hidden mb-4 border border-slate-200 cursor-move w-full"
                style={{
                  aspectRatio: cropAspect === '4:3' ? '4/3' : cropAspect === '16:9' ? '16/9' : cropAspect === '3:4' ? '3/4' : cropAspect === '9:16' ? '9/16' : '1/1',
                  touchAction: 'none'
                }}
                onPointerDown={(e) => { e.target.setPointerCapture(e.pointerId); setIsDraggingCrop(true); setDragStart({ x: e.clientX - cropPos.x, y: e.clientY - cropPos.y }); }}
                onPointerMove={(e) => { if (isDraggingCrop) { setCropPos({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y }); } }}
                onPointerUp={(e) => { setIsDraggingCrop(false); e.target.releasePointerCapture(e.pointerId); }}
              >
                <img src={cropModal.src} alt="Crop" draggable={false} className="absolute max-w-none origin-center pointer-events-none" style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `translate(${cropPos.x}px, ${cropPos.y}px) scale(${cropScale})` }} />
                {/* Grid 3x3 */}
                <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.25) 1px, transparent 1px)', backgroundSize: '33.33% 33.33%' }} />
              </div>
              <div className="flex items-center gap-4 mb-4 px-2"><span className="text-slate-400 text-xs font-black">ZOOM</span><input type="range" min="1" max="3" step="0.05" value={cropScale} onChange={(e) => setCropScale(parseFloat(e.target.value))} className="flex-1" /></div>
              <button onClick={handleCropImage} className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-lg active:scale-95 transition-all">Potong & Simpan</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal Player Musik dihapus karena diganti halaman khusus */}

      {/* --- FITUR AUTO UPDATE MODAL TAMPILAN BARU --- */}
      <AnimatePresence>
        {updateInfo.available && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[500] flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-white rounded-[2rem] shadow-2xl w-full max-w-sm flex flex-col relative overflow-hidden max-h-[88vh]">
              <div className="absolute top-[-20%] left-[-20%] w-[140%] h-[140%] bg-indigo-500/10 blur-[50px] rounded-full pointer-events-none" />

              {/* Header — fixed */}
              <div className="flex flex-col items-center text-center px-8 pt-8 pb-4 shrink-0 relative z-10">
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-3xl flex items-center justify-center mb-4 shadow-[0_10px_20px_-10px_rgba(99,102,241,0.8)]"><Rocket size={36} className="animate-bounce sm:w-10 sm:h-10" /></div>
                <h3 className="font-black font-serif text-slate-800 text-xl sm:text-2xl mb-1">Update Tersedia!</h3>
                <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">Versi baru <span className="font-bold text-indigo-600">v{String(updateInfo.version)}</span> telah dirilis.</p>
              </div>

              {/* Changelog — scrollable */}
              {updateInfo.changelog && updateInfo.changelog.length > 0 && (
                <div className="flex-1 overflow-y-auto px-8 pb-2 relative z-10">
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 shadow-inner">
                    <h4 className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Yang Baru di Versi Ini:</h4>
                    <ul className="space-y-3">
                      {updateInfo.changelog.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-[10px] sm:text-xs text-slate-600 font-medium"><Sparkles size={14} className="text-amber-500 shrink-0 mt-0.5" /><span className="leading-relaxed">{String(item)}</span></li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Actions — fixed at bottom */}
              <div className="flex flex-col w-full gap-2.5 px-8 py-6 shrink-0 relative z-10">
                <button onClick={() => { playSound('success', isSoundOn); if (window.Capacitor && window.Capacitor.isNativePlatform()) { window.open(updateInfo.url, '_system'); } else { window.open(updateInfo.url, '_blank'); } }} className="w-full py-3.5 sm:py-4 bg-slate-800 hover:bg-slate-900 text-white font-black text-[10px] sm:text-xs uppercase tracking-widest rounded-xl transition-all shadow-xl active:scale-95">Download Update</button>
                <button onClick={() => { playSound('click', isSoundOn); setUpdateInfo({ ...updateInfo, available: false }); }} className="w-full py-3 text-slate-400 hover:text-slate-600 font-bold text-[10px] sm:text-xs uppercase tracking-widest transition-all">Nanti Saja</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {itemToDelete && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[300] flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-white rounded-[2rem] p-6 sm:p-8 shadow-2xl w-full max-w-sm flex flex-col items-center text-center border border-slate-100">
              <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-4"><Trash2 size={32} /></div>
              <h3 className="font-black text-slate-800 text-lg mb-2">Hapus Selamanya?</h3>
              <p className="text-slate-500 text-xs sm:text-sm mb-8 leading-relaxed px-4">Jejak yang dihapus tidak dapat dikembalikan. Pastikan Anda benar-benar ingin membuangnya.</p>
              <div className="flex w-full gap-3">
                <button onClick={() => setItemToDelete(null)} className="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-black text-[11px] uppercase tracking-widest rounded-xl transition-all">Batal</button>
                <button onClick={confirmDelete} className="flex-1 py-3.5 bg-red-500 hover:bg-red-600 text-white font-black text-[11px] uppercase tracking-widest rounded-xl transition-all shadow-md">Ya, Hapus</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {shareModal.isOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className={`rounded-[2rem] p-6 shadow-2xl w-full max-w-sm flex flex-col items-center border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}`}>
              <div className="w-full flex justify-between items-center mb-4"><h3 className={`font-black flex items-center gap-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}><Sparkles size={16} className="text-amber-500" /> Bagikan Jejak</h3><button onClick={() => setShareModal({ ...shareModal, isOpen: false })} className={`p-2 rounded-full transition-all ${isDarkMode ? 'bg-slate-700 text-slate-400 hover:bg-red-900/50 hover:text-red-400' : 'bg-slate-100 text-slate-500 hover:bg-red-100 hover:text-red-500'}`}><X size={16} /></button></div>
              <div className={`w-full h-40 sm:h-64 rounded-2xl overflow-hidden mb-6 border shadow-inner flex items-center justify-center relative ${isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                {shareModal.dataUrl ? (<img src={shareModal.dataUrl} className="w-full h-full object-contain rounded-xl" alt="Pratinjau" />) : (<div className={`flex flex-col items-center gap-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}><Quote size={32} className="opacity-30" /><span className="text-[10px] font-black uppercase tracking-widest">Teks Saja</span></div>)}
              </div>
              <div className="flex w-full gap-3">
                {shareModal.dataUrl && (<button onClick={executeDownload} className={`flex-1 py-3.5 font-black text-[10px] sm:text-[11px] uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 transition-all ${isDarkMode ? 'bg-slate-700 hover:bg-slate-600 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}><Download size={14} /> Unduh</button>)}
                <button onClick={executeShareNative} className={`flex-1 py-3.5 ${theme.accent} ${theme.btnHover} text-white font-black text-[10px] sm:text-[11px] uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 transition-all shadow-md`}><Share size={14} /> Bagikan</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd} className={`min-h-screen transition-all-1000 ${isDarkMode ? `dark-app ${dmBg}` : theme.bg} ${dmText} font-sans pb-32 relative overflow-x-hidden`} style={{ fontFamily: fontFamilyMap[appFont], zoom: displayScaleMap[appSize] }}>
        <BackgroundElements moodColors={theme} perfMode={perfMode} />
        <MoodParticles mood={activeMoodKey} perfMode={perfMode} />

        {/* --- ONBOARDING / CONFIGURASI AWAL --- */}
        <AnimatePresence>
          {isOnboarding && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0, scale: 1.05 }} 
              className="fixed inset-0 z-[2000] bg-slate-950 flex items-center justify-center p-0 sm:p-8 overflow-hidden"
            >
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-indigo-500/10 blur-[100px] rounded-full"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-rose-500/10 blur-[100px] rounded-full"></div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div 
                  key={onboardingStep}
                  initial={{ opacity: 0, x: 20, scale: 0.95 }} 
                  animate={{ opacity: 1, x: 0, scale: 1 }} 
                  exit={{ opacity: 0, x: -20, scale: 0.95 }} 
                  transition={{ type: 'spring', stiffness: 200, damping: 25 }} 
                  className="bg-white/5 backdrop-blur-3xl border border-white/10 p-8 sm:p-10 rounded-[3rem] shadow-2xl max-w-lg w-full relative z-10 overflow-y-auto max-h-[90vh] hide-scrollbar flex flex-col"
                >
                  {onboardingStep === 0 && (
                    <div className="flex flex-col items-center py-4">
                      <motion.div initial={{ rotate: -10, scale: 0.8 }} animate={{ rotate: 3, scale: 1 }} transition={{ type: 'spring', damping: 10 }} className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[2.5rem] mb-8 flex items-center justify-center shadow-[0_10px_40px_rgba(99,102,241,0.3)]"><Heart size={44} className="text-white" /></motion.div>
                      <h2 className="text-3xl sm:text-4xl font-black font-serif text-white mb-4 leading-tight text-center">Selamat Datang</h2>
                      <p className="text-slate-400 mb-10 italic text-sm sm:text-base leading-relaxed px-4 text-center">Mari luangkan waktu sejenak untuk mengenal rumah baru bagi kenanganmu.</p>
                      <button onClick={() => { setOnboardingStep(1); playSound('click', isSoundOn); }} className="w-full py-5 bg-white text-indigo-600 rounded-2xl font-black uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-xl">Mulai Perkenalan</button>
                    </div>
                  )}

                  {onboardingStep === 1 && (
                    <div className="text-left py-2">
                      <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-6 text-indigo-400"><Sparkles size={32} /></div>
                      <h2 className="text-2xl font-black font-serif text-white mb-4 leading-tight">Apa itu My Story Book?</h2>
                      <div className="space-y-4 text-slate-300 text-sm leading-relaxed">
                        <p>Aplikasi ini dirancang sebagai <span className="text-white font-bold text-indigo-400">Arsip Digital Hidupmu</span>. Bukan sekadar catatan, tapi tempat di mana setiap perasaan, foto, dan momen berharga tersimpan abadi.</p>
                        <p>Anda bisa mencatat agenda harian, menanam kapsul waktu untuk masa depan, hingga melihat statistik perjalanan hidupmu sendiri.</p>
                      </div>
                      <div className="mt-10 flex gap-4">
                        <button onClick={() => setOnboardingStep(0)} className="py-4 px-6 bg-white/5 text-white rounded-2xl font-black hover:bg-white/10 transition-all"><ChevronLeft size={20} /></button>
                        <button onClick={() => { setOnboardingStep(2); playSound('click', isSoundOn); }} className="flex-1 py-4 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 transition-all">Lanjut</button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 2 && (
                    <div className="text-left py-2">
                      <div className="w-16 h-16 bg-red-500/20 rounded-2xl flex items-center justify-center mb-6 text-red-400"><Lock size={32} /></div>
                      <h2 className="text-2xl font-black font-serif text-white mb-4 leading-tight">Privasi & Keamanan</h2>
                      <div className="space-y-4 text-slate-300 text-sm leading-relaxed">
                        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
                          <p className="text-red-400 font-black uppercase tracking-widest text-[10px] mb-2 flex items-center gap-2"><AlertCircle size={12} /> Penting: Backup Data</p>
                          <p className="text-slate-300 text-xs italic">Semua data Anda disimpan <span className="text-white font-bold">LOKAL</span> di perangkat ini. Jika aplikasi dihapus atau ganti perangkat tanpa backup, data akan hilang.</p>
                        </div>
                        <p>Jangan lupa untuk melakukan <span className="text-white font-bold">Backup Rutin</span> melalui menu Pengaturan agar kenanganmu tetap aman selamanya.</p>
                      </div>
                      <div className="mt-10 flex gap-4">
                        <button onClick={() => setOnboardingStep(1)} className="py-4 px-6 bg-white/5 text-white rounded-2xl font-black hover:bg-white/10 transition-all"><ChevronLeft size={20} /></button>
                        <button onClick={() => { setOnboardingStep(3); playSound('click', isSoundOn); }} className="flex-1 py-4 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 transition-all">Saya Mengerti</button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 3 && (
                    <div className="text-left py-2">
                      <h2 className="text-2xl font-black font-serif text-white mb-2">Identitas Dasar</h2>
                      <p className="text-slate-400 text-[10px] mb-8 uppercase tracking-widest font-bold">Langkah 1 dari 5</p>
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Nama Panggilan</label>
                          <input type="text" value={onboardingData.name} onChange={(e) => setOnboardingData(prev => ({ ...prev, name: e.target.value }))} placeholder="Contoh: Syahrul..." className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold focus:outline-none focus:border-indigo-500 transition-all" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Tanggal Lahir</label>
                          <input type="date" style={{ colorScheme: 'dark' }} value={onboardingData.birthDate} onChange={(e) => setOnboardingData(prev => ({ ...prev, birthDate: e.target.value }))} className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold focus:outline-none focus:border-indigo-500 transition-all" />
                        </div>
                      </div>
                      <div className="mt-10 flex gap-4">
                        <button onClick={() => setOnboardingStep(2)} className="py-4 px-6 bg-white/5 text-white rounded-2xl font-black hover:bg-white/10 transition-all"><ChevronLeft size={20} /></button>
                        <button onClick={() => { if (!onboardingData.name || !onboardingData.birthDate) { showToast("Lengkapi datamu dulu ya!"); return; } setOnboardingStep(4); playSound('click', isSoundOn); }} className="flex-1 py-4 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 transition-all">Lanjut</button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 4 && (
                    <div className="text-left py-2">
                      <div className="w-16 h-16 bg-amber-500/20 rounded-2xl flex items-center justify-center mb-6 text-amber-400"><Bell size={32} /></div>
                      <h2 className="text-2xl font-black font-serif text-white mb-4 leading-tight">Jangan Lewatkan Momen</h2>
                      <div className="space-y-4 text-slate-300 text-sm leading-relaxed">
                        <p>Agar aplikasi dapat mengingatkanmu tentang <span className="text-white font-bold">Agenda</span>, <span className="text-white font-bold">Deadline</span>, dan <span className="text-white font-bold">Kapsul Waktu</span>, kami membutuhkan izin notifikasi.</p>
                        <button onClick={async () => { await requestNotificationPermission(); showToast("Izin diminta!"); playSound('success', isSoundOn); }} className="w-full py-4 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all"><Bell size={16} /> Aktifkan Notifikasi</button>
                      </div>
                      <div className="mt-10 flex gap-4">
                        <button onClick={() => setOnboardingStep(3)} className="py-4 px-6 bg-white/5 text-white rounded-2xl font-black hover:bg-white/10 transition-all"><ChevronLeft size={20} /></button>
                        <button onClick={() => { setOnboardingStep(5); playSound('click', isSoundOn); }} className="flex-1 py-4 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 transition-all">Lanjut</button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 5 && (
                    <div className="text-left py-2">
                      <h2 className="text-2xl font-black font-serif text-white mb-2">Personalisasi Profil</h2>
                      <p className="text-slate-400 text-[10px] mb-8 uppercase tracking-widest font-bold">Langkah 3 dari 5</p>
                      <div className="space-y-6">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="relative group">
                            <div className="w-20 h-20 bg-white/10 rounded-2xl flex items-center justify-center text-4xl border border-white/10 overflow-hidden">{onboardingData.image ? <img src={onboardingData.image} className="w-full h-full object-cover" /> : onboardingData.avatar}</div>
                            <button onClick={() => onboardingProfileInputRef.current?.click()} className="absolute -bottom-2 -right-2 p-2 bg-indigo-500 text-white rounded-xl shadow-lg border border-white/20 hover:scale-110 transition-all"><Camera size={14} /></button>
                            <input type="file" ref={onboardingProfileInputRef} accept="image/*" className="hidden" onChange={async (e) => { const file = e.target.files[0]; if (file) { const base64 = await compressImage(file); setOnboardingData(prev => ({ ...prev, image: base64 })); } }} />
                          </div>
                          <div className="flex-1">
                            <p className="text-white font-bold text-sm mb-1">Pilih Ikon Cepat:</p>
                            <div className="flex gap-2">
                              {['🌟', '🦊', '🦋', '🌙', '🍃'].map(e => (
                                <button key={e} onClick={() => setOnboardingData(prev => ({ ...prev, avatar: e, image: null }))} className={`text-xl p-2 rounded-lg transition-all ${onboardingData.avatar === e && !onboardingData.image ? 'bg-white/20' : 'hover:bg-white/5'}`}>{e}</button>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Biografi Singkat</label>
                          <textarea value={onboardingData.bio} onChange={(e) => setOnboardingData(prev => ({ ...prev, bio: e.target.value }))} placeholder="Tuliskan sedikit tentang dirimu..." rows={3} className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white text-sm font-medium focus:outline-none focus:border-indigo-500 transition-all hide-scrollbar resize-none" />
                        </div>
                      </div>
                      <div className="mt-10 flex gap-4">
                        <button onClick={() => setOnboardingStep(4)} className="py-4 px-6 bg-white/5 text-white rounded-2xl font-black hover:bg-white/10 transition-all"><ChevronLeft size={20} /></button>
                        <button onClick={() => { setOnboardingStep(6); playSound('click', isSoundOn); }} className="flex-1 py-4 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 transition-all">Lanjut</button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 6 && (
                    <div className="text-left py-2">
                      <h2 className="text-2xl font-black font-serif text-white mb-2">Preferensi Aplikasi</h2>
                      <p className="text-slate-400 text-[10px] mb-8 uppercase tracking-widest font-bold">Langkah 4 dari 5</p>
                      <div className="space-y-6">
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Kualitas Visual & Animasi</label>
                          <div className="grid grid-cols-3 gap-2">
                            {['high', 'medium', 'low'].map(mode => (
                              <button key={mode} onClick={() => setOnboardingData(prev => ({ ...prev, performanceMode: mode }))} className={`py-4 rounded-2xl border transition-all text-center ${onboardingData.performanceMode === mode ? 'bg-indigo-500 border-indigo-400 text-white shadow-lg' : 'bg-white/5 border-white/10 text-slate-400'}`}>
                                <p className="text-[9px] font-black uppercase tracking-widest">{mode === 'high' ? 'High' : mode === 'medium' ? 'Med' : 'Low'}</p>
                                <p className="text-[7px] mt-1 opacity-60 leading-none">{mode === 'high' ? 'Efek Mewah' : mode === 'medium' ? 'Standard' : 'Lite'}</p>
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Waktu Notifikasi Harian</label>
                          <div className="flex items-center gap-3">
                            <div className="bg-white/10 p-3 rounded-xl"><Clock size={18} className="text-indigo-400" /></div>
                            <input type="time" value={onboardingData.notificationTime} onChange={(e) => setOnboardingData(prev => ({ ...prev, notificationTime: e.target.value }))} className="flex-1 p-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold focus:outline-none focus:border-indigo-500 transition-all" />
                          </div>
                        </div>
                      </div>
                      <div className="mt-10 flex gap-4">
                        <button onClick={() => setOnboardingStep(5)} className="py-4 px-6 bg-white/5 text-white rounded-2xl font-black hover:bg-white/10 transition-all"><ChevronLeft size={20} /></button>
                        <button onClick={() => { setOnboardingStep(7); playSound('click', isSoundOn); }} className="flex-1 py-4 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 transition-all">Lanjut</button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 7 && (
                    <div className="text-left py-2">
                      <h2 className="text-2xl font-black font-serif text-white mb-2">Tampilan Beranda</h2>
                      <p className="text-slate-400 text-[10px] mb-8 uppercase tracking-widest font-bold">Langkah 5 dari 5</p>
                      <div className="p-6 bg-white/5 border border-white/10 rounded-[2rem] mb-6">
                        <div className="flex items-center gap-4 mb-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white ${onboardingData.showDashboard ? 'bg-indigo-500 shadow-lg shadow-indigo-500/20' : 'bg-slate-700'}`}><LayoutGrid size={24} /></div>
                          <div className="flex-1">
                            <p className="text-white font-bold text-sm">Dashboard</p>
                            <p className="text-slate-500 text-[10px]">Tampilkan ringkasan momen.</p>
                          </div>
                          <button onClick={() => setOnboardingData(prev => ({ ...prev, showDashboard: !prev.showDashboard }))} className={`w-12 h-6 rounded-full relative transition-all ${onboardingData.showDashboard ? 'bg-indigo-500' : 'bg-slate-700'}`}><div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${onboardingData.showDashboard ? 'right-1' : 'left-1'}`}></div></button>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed italic">Jika dinonaktifkan, aplikasi akan langsung menampilkan <span className="text-indigo-400 font-bold">Arsip (Timeline)</span>.</p>
                      </div>
                      <div className="mt-10 flex gap-4">
                        <button onClick={() => setOnboardingStep(6)} className="py-4 px-6 bg-white/5 text-white rounded-2xl font-black hover:bg-white/10 transition-all"><ChevronLeft size={20} /></button>
                        <button onClick={() => { setOnboardingStep(8); playSound('success', isSoundOn); }} className="flex-1 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20 transition-all">Selesaikan</button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 8 && (
                    <div className="flex flex-col items-center py-6">
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }} className="w-28 h-28 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full mb-8 flex items-center justify-center shadow-[0_15px_45px_rgba(245,158,11,0.4)] relative"><Sparkles size={50} className="text-white animate-pulse" /><div className="absolute inset-0 rounded-full border-4 border-white/20 animate-ping"></div></motion.div>
                      <h2 className="text-3xl font-black font-serif text-white mb-3 text-center">Siap Menulis Cerita?</h2>
                      <p className="text-slate-400 text-sm mb-10 px-6 leading-relaxed text-center">Selamat datang, <span className="text-white font-bold">{onboardingData.name}</span>. Mari buat hari ini layak untuk dikenang.</p>
                      <button onClick={completeOnboarding} className="w-full py-5 bg-white text-slate-900 rounded-2xl font-black uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-xl">Buka Buku Ceritaku</button>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- HEADER --- */}
        {/* --- HEADER MINIMALIS --- */}
        <motion.header
          layout
          initial={perfMode === 'low' ? false : { opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, layout: { duration: 0.4, ease: 'easeInOut' } }}
          className={`pt-6 sm:pt-8 pb-4 px-4 sticky top-0 ${isDarkMode ? 'bg-slate-900/80' : 'bg-white/70'} backdrop-blur-2xl z-30 border-b ${isDarkMode ? 'border-slate-700/40' : 'border-white/40'} shadow-sm`}
        >
          <div className="max-w-6xl mx-auto flex flex-col gap-4">
            <motion.div layout="position" className="flex justify-between items-center gap-4">
              <div className="flex items-center gap-4">
                <h1 onClick={() => { setActiveTab('dashboard'); playSound('click', isSoundOn); }} className={`text-xl sm:text-2xl font-serif font-black tracking-tight uppercase bg-gradient-to-r ${isDarkMode ? 'from-indigo-400 to-purple-400' : 'from-slate-800 to-slate-500'} bg-clip-text text-transparent cursor-pointer`}>My Story Book</h1>
                
                {/* Music Player Bar (Desktop/Tablet) */}
                {playlist.length > 0 && (
                    <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-slate-100/50 rounded-2xl border border-slate-200 shadow-inner">
                    <Music size={14} className={isMusicPlaying ? 'animate-pulse text-indigo-600' : 'text-slate-400'} />
                    <span className="text-[10px] font-black uppercase text-slate-500 truncate max-w-[150px]">{playlist[currentSongIndex]?.name.replace(/\.[^/.]+$/, "")}</span>
                    <div className="flex gap-1 ml-2">
                      <button onClick={() => { playSound('click', isSoundOn); setIsMusicPlaying(!isMusicPlaying); }} className="p-1.5 hover:bg-white rounded-lg transition-all text-indigo-50">{isMusicPlaying ? <Pause size={14} /> : <Play size={14} />}</button>
                    </div>
                  </div>
                )}
              </div>

                <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2">
                {/* Status & Quick Actions */}
                  <div className="hidden sm:flex items-center gap-1.5 bg-slate-100/50 p-1 rounded-2xl border border-slate-200">
                  <button onClick={() => { setActiveTab('stats'); playSound('click', isSoundOn); }} className={`p-2 bg-white/80 text-slate-600 rounded-xl border border-white/50 flex items-center gap-2 text-[10px] font-black uppercase tracking-wider shadow-sm transition-all hover:scale-105 active:scale-95`}><BarChart3 size={14} className="text-indigo-500" /><span className="hidden md:block">Tren</span></button>
                  {/* Streak Harian */}
                  {writingStreak.count > 0 && (
                    <div className="p-2 bg-amber-50 text-amber-600 rounded-xl border border-amber-200 flex items-center gap-1.5 text-[10px] font-black">
                      <span>🔥</span>
                      <span>{writingStreak.count}d</span>
                    </div>
                  )}
                </div>

                  <div className="flex items-center gap-0.5 sm:gap-1 md:gap-1.5">
                    <button onClick={() => { setIsSoundOn(!isSoundOn); playSound('click', true); }} className={`p-2 sm:p-2.5 rounded-xl border ${isDarkMode ? 'bg-slate-800/60 border-slate-600 text-slate-400 hover:bg-slate-700' : 'bg-white/40 border-white/30 text-slate-500 hover:bg-white'} transition-all`}>
                      {isSoundOn ? <Volume2 size={14} className="sm:w-4 sm:h-4" /> : <VolumeX size={14} className="text-rose-400 sm:w-4 sm:h-4" />}
                  </button>
                    <button onClick={() => { setActiveTab('music'); playSound('click', isSoundOn); }} className={`p-2 sm:p-2.5 rounded-xl border transition-all ${isMusicPlaying ? 'text-indigo-500 border-indigo-200 bg-indigo-50' : isDarkMode ? 'bg-slate-800/60 border-slate-600 text-slate-400 hover:bg-slate-700' : 'bg-white/40 border-white/30 text-slate-500'} hover:bg-indigo-50 hover:border-indigo-200`}>
                      <Music size={14} className={`${isMusicPlaying ? 'animate-pulse' : ''} sm:w-4 sm:h-4`} />
                  </button>
                    <button onClick={() => { setIsDarkMode(!isDarkMode); playSound('click', isSoundOn); }} className={`p-2 sm:p-2.5 rounded-xl border transition-all ${isDarkMode ? 'bg-indigo-500/20 border-indigo-400/40 text-indigo-300 hover:bg-indigo-500/30' : 'bg-white/40 border-white/30 text-slate-500 hover:bg-amber-50 hover:border-amber-200'}`}>
                      {isDarkMode ? <Moon size={14} className="sm:w-4 sm:h-4" /> : <Sun size={14} className="sm:w-4 sm:h-4" />}
                  </button>
                    <button onClick={() => { setIsInboxOpen(true); playSound('click', isSoundOn); setNotificationHistory(prev => prev.map(n => ({ ...n, read: true }))); }} className="p-2 sm:p-2.5 rounded-xl border bg-white/40 border-white/30 text-slate-500 relative hover:bg-white transition-all">
                      <Bell size={14} className={`${notificationHistory.some(n => !n.read) ? 'animate-bounce text-indigo-600' : ''} sm:w-4 sm:h-4`} />
                    {notificationHistory.some(n => !n.read) && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[8px] font-black rounded-full flex items-center justify-center border-2 border-white">{notificationHistory.filter(n => !n.read).length}</span>}
                  </button>
                    <button onClick={() => { setIsSettingsOpen(true); playSound('open', isSoundOn); }} className="p-1 rounded-xl bg-white/40 border border-white/30 hover:border-white/60 transition-all flex items-center overflow-hidden h-9 sm:h-10 shadow-sm">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg overflow-hidden flex items-center justify-center bg-white/50 text-sm sm:text-base shadow-sm border border-white/40">{localProfile?.image ? <img src={localProfile.image} className="w-full h-full object-cover" alt="avatar" /> : String(localProfile?.avatar || '🌟')}</div>
                      <Settings size={12} className="mx-1.5 sm:mx-2 text-slate-500 hidden sm:block sm:w-3.5 sm:h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
            
            {/* Mobile Music Controls — Selalu Tampil */}
              <motion.div layout="position" className="md:hidden flex items-center justify-between px-3 py-2 bg-indigo-50/50 rounded-xl border border-indigo-100/50">
               <div className="flex items-center gap-2 min-w-0">
                  {playlist.length > 0
                    ? <Music size={12} className={isMusicPlaying ? 'animate-pulse text-indigo-500' : 'text-slate-400'} />
                    : <Music4 size={12} className="text-slate-300" />
                  }
                  <span className="text-[9px] font-black uppercase truncate text-indigo-600">
                    {playlist.length > 0 ? playlist[currentSongIndex]?.name.replace(/\.[^/.]+$/, "") : 'Tambah Musik'}
                  </span>
               </div>
               <div className="flex items-center gap-2">
                  {playlist.length > 0 && (
                    <button onClick={() => setIsMusicPlaying(!isMusicPlaying)} className="text-indigo-500">
                      {isMusicPlaying ? <Pause size={14} /> : <Play size={14} />}
                    </button>
                  )}
                  <button onClick={() => { setActiveTab('music'); playSound('click', isSoundOn); }} className="text-indigo-400 hover:text-indigo-600 transition-all">
                    <Music4 size={14} />
                  </button>
               </div>
            </motion.div>

            {/* Additional Header Content (Quotes & Search) - Shown for all tabs EXCEPT Dashboard */}
            <AnimatePresence>
              {activeTab !== 'dashboard' && (
                <motion.div 
                  initial={{ height: 0, opacity: 0, marginTop: 0 }} 
                  animate={{ height: 'auto', opacity: 1, marginTop: 16 }} 
                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                  transition={{ duration: 0.4, ease: 'easeInOut' }}
                  className="overflow-hidden space-y-4"
                >
                  {/* Banner Sapaan - Khusus di ARSIP */}
                  {activeTab === 'timeline' && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className={`bg-gradient-to-br ${themeGradientFrom} to-slate-900 p-6 sm:p-10 rounded-[2.5rem] sm:rounded-[3rem] text-white shadow-xl relative overflow-hidden group border border-white/20 mb-6`}>
                      <div className={`absolute -top-10 -right-10 w-48 h-48 rounded-full blur-[60px] opacity-30 mix-blend-screen transition-all duration-1000 ${theme.orb1}`}></div>
                      <div className="absolute right-6 top-1/2 -translate-y-1/2 text-[8rem] opacity-[0.05] select-none pointer-events-none group-hover:scale-110 transition-all duration-1000">{String(latestMood)}</div>
                      <MoodParticles mood={latestMood} isLocal={true} perfMode={perfMode} />

                      <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-5">
                        <div className="w-16 h-16 rounded-[1.5rem] overflow-hidden border-4 border-white/30 shadow-xl shrink-0 mx-auto md:mx-0">
                          {localProfile?.image ? <img src={localProfile.image} className="w-full h-full object-cover" alt="profile" /> : <div className="w-full h-full bg-white/20 flex items-center justify-center text-2xl">{String(localProfile?.avatar || '🌟')}</div>}
                        </div>
                        <div className="text-center md:text-left flex-1 min-w-0">
                          <div className="flex items-center justify-center md:justify-start gap-2 mb-0.5">
                            <span className="text-xl drop-shadow-lg animate-bounce-slow">{getGreetingData().icon}</span>
                            <h2 className="text-xl sm:text-2xl font-serif font-black drop-shadow-md truncate">{getGreetingData().text}, {String(localProfile.name)}!</h2>
                          </div>
                          <p className="text-white/80 text-[10px] sm:text-sm italic font-medium leading-relaxed max-w-xl line-clamp-2">"{String(personalSuggestion.text)}"</p>
                        </div>
                        <div className="flex justify-center gap-2 pt-1 md:pt-0">
                          <button onClick={() => { setEntryType('memory'); setIsModalOpen(true); playSound('open', isSoundOn); }} className="px-4 py-2.5 bg-white text-slate-900 hover:bg-slate-50 rounded-xl text-[8px] font-black tracking-widest uppercase transition-all shadow-lg active:scale-95 flex items-center gap-2 whitespace-nowrap"><Plus size={12} /> <span>Momen</span></button>
                          <button onClick={() => { setEntryType('note'); setIsModalOpen(true); playSound('open', isSoundOn); }} className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-[8px] font-black tracking-widest uppercase transition-all border border-white/20 backdrop-blur-md active:scale-95 flex items-center gap-2 whitespace-nowrap"><Edit size={12} /> <span>Catatan</span></button>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  <motion.div 
                    layout
                    transition={{ layout: { duration: 0.4, ease: 'easeInOut' } }}
                    onClick={() => setIsQuoteExpanded(!isQuoteExpanded)} 
                    className={`flex items-start justify-center gap-3 px-8 py-5 bg-white/70 backdrop-blur-xl rounded-[2rem] sm:rounded-full text-[10px] sm:text-xs font-black ${theme.text} uppercase tracking-[0.15em] border border-white/60 max-w-2xl mx-auto shadow-lg cursor-pointer hover:bg-white/90 transition-colors group relative overflow-hidden`}
                  >
                    <div className="shrink-0">
                      <Quote size={18} className="opacity-80" />
                    </div>
                    <div className="flex-1 text-center min-w-0">
                      <DailyQuote isQuoteExpanded={isQuoteExpanded} lifeQuotes={lifeQuotes} />
                    </div>
                  </motion.div>

                  {activeTab !== 'timetable' && activeTab !== 'music' && activeTab !== 'stats' && activeTab !== 'capsule' && activeTab !== 'bucket' && (
                    <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-3">
                      <div className="relative flex-1 group">
                        <Search className={`absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:${theme.text} transition-colors`} size={18} />
                        <input type="text" placeholder="Cari memori, catatan, atau impian..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className={`w-full pl-11 pr-4 py-3.5 bg-white/60 border border-white/50 rounded-2xl focus:outline-none focus:ring-2 ${theme.ring} transition-all text-sm font-medium shadow-sm`} />
                      </div>
                      <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
                        <button onClick={() => { setShowFavoritesOnly(!showFavoritesOnly); playSound('click', isSoundOn); }} className={`px-4 py-3 border rounded-2xl flex items-center gap-2 text-[10px] font-black uppercase transition-all whitespace-nowrap shadow-sm ${showFavoritesOnly ? 'bg-amber-100/80 border-amber-300 text-amber-600' : 'bg-white/60 border-white/40 text-slate-600'}`}><Star size={14} fill={showFavoritesOnly ? "currentColor" : "none"} /> Favorit</button>
                        <select value={selectedMoodFilter} onChange={(e) => { setSelectedMoodFilter(e.target.value); playSound('click', isSoundOn); }} className="px-4 py-3 bg-white/60 border border-white/40 rounded-2xl text-[10px] font-black uppercase outline-none cursor-pointer hover:bg-white/80 transition-all min-w-[120px]"><option value="Semua">Semua Mood</option>{moods.map(m => <option key={m} value={m}>{m} Mood</option>)}</select>
                        <button onClick={() => { setSortOrder(prev => prev === 'newest' ? 'oldest' : 'newest'); playSound('click', isSoundOn); }} className={`px-4 py-3 bg-white/60 border border-white/40 rounded-2xl flex items-center gap-2 text-[10px] font-black uppercase hover:bg-white/80 transition-all whitespace-nowrap`}><ArrowUpDown size={14} /> {sortOrder === 'newest' ? 'Terbaru' : 'Terlama'}</button>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.header>

        <main className="max-w-6xl mx-auto px-4 pt-6 pb-24">

          <AnimatePresence mode="wait" custom={slideDirection}>
            {activeTab === 'dashboard' && (
              <motion.div key="dashboard" custom={slideDirection} variants={tabSlideVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.35, ease: "easeInOut" }}>
                {dashboardView}
              </motion.div>
            )}

            {activeTab === 'timetable' && (
              <motion.div key="timetable" custom={slideDirection} variants={tabSlideVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.35, ease: "easeInOut" }} className="max-w-6xl mx-auto space-y-8 sm:space-y-12">
              <motion.div variants={cardVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-2">
                <div className="space-y-4 flex-1">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 sm:p-3 rounded-2xl ${theme.accent} text-white shadow-lg`}>
                      <Calendar size={20} className="sm:w-6 sm:h-6" />
                    </div>
                    <h2 className="text-xl sm:text-3xl font-black font-serif text-slate-800 uppercase tracking-tight">Agenda & Rencana</h2>
                  </div>
                  <div className="flex bg-slate-100/80 p-1.5 rounded-2xl w-full sm:max-w-xs border border-slate-200">
                    <button onClick={() => setAgendaSubTab('tasks')} className={`flex-1 py-3 sm:py-2 rounded-xl text-[11px] sm:text-[10px] font-black uppercase tracking-widest transition-all ${agendaSubTab === 'tasks' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400'}`}>Tugas</button>
                    <button onClick={() => setAgendaSubTab('schedule')} className={`flex-1 py-3 sm:py-2 rounded-xl text-[11px] sm:text-[10px] font-black uppercase tracking-widest transition-all ${agendaSubTab === 'schedule' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400'}`}>Jadwal</button>
                  </div>
                </div>
                <div className="flex w-full md:w-auto">
                  <button onClick={() => { setEntryType(agendaSubTab === 'tasks' ? 'reminder' : 'schedule'); setIsModalOpen(true); playSound('open', isSoundOn); }} className={`w-full md:w-auto px-8 py-4 ${theme.accent} text-white rounded-[1.8rem] font-black text-xs uppercase tracking-widest shadow-xl flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-95`}>
                    <Plus size={18} /> {agendaSubTab === 'tasks' ? 'Tambah Tugas' : 'Tambah Jadwal'}
                  </button>
                </div>
              </motion.div>

              <AnimatePresence mode="wait">
                {agendaSubTab === 'tasks' ? (
                  <motion.div key="tasks-view" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6">
                    <div className="flex items-center justify-between px-2">
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2"><Bell size={14} /> Daftar Tugas Pengingat</h3>
                      <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full border border-indigo-100">{(reminders || []).filter(r => !r.completed).length} AKTIF</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {(reminders || []).length === 0 ? (
                        <div className="col-span-full bg-white/40 border border-dashed border-white/60 rounded-[3rem] p-16 text-center">
                          <CheckCircle2 size={64} className="mx-auto mb-4 text-emerald-400 opacity-40" />
                          <h4 className="text-xl font-serif font-black text-slate-400">Semua Tugas Selesai!</h4>
                          <p className="text-xs text-slate-400 italic mt-2">"Waktunya bersantai dan menikmati momen."</p>
                        </div>
                      ) : (
                        (reminders || []).sort((a, b) => (a.completed === b.completed) ? new Date(a.deadline) - new Date(b.deadline) : (a.completed ? 1 : -1)).map((r) => {
                          const daysLeft = getDaysLeft(r.deadline);
                          const isOverdue = daysLeft < 0 && !r.completed;
                          const isUrgent = daysLeft >= 0 && daysLeft <= 3 && !r.completed;
                          return (
                            <motion.div layout key={r.id} onClick={() => toggleReminder(r.id)} className={`group p-6 rounded-[2.5rem] border transition-all cursor-pointer shadow-sm relative overflow-hidden ${r.completed ? 'bg-slate-50 border-slate-100 opacity-60' : 'bg-white border-white hover:shadow-xl hover:-translate-y-1'}`}>
                              <div className="flex items-start gap-4 mb-4">
                                <div className={`mt-1 w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all ${r.completed ? `bg-indigo-500 border-indigo-500 text-white` : isOverdue ? 'border-red-400 bg-red-50' : 'border-slate-200'}`}>
                                  {r.completed && <Check size={14} strokeWidth={4} />}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h4 className={`font-black text-sm uppercase tracking-tight ${r.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>{String(r.title)}</h4>
                                  <p className="text-[10px] text-slate-400 font-bold flex items-center gap-1 mt-1"><Clock size={10} /> {r.time || '09:00'} - {new Date(r.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</p>
                                </div>
                                {r.isAlarm && !r.completed && <div className="animate-pulse"><Bell size={16} className="text-amber-500" /></div>}
                              </div>
                              <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                                <span className={`text-[9px] font-black px-2 py-0.5 rounded-lg uppercase tracking-widest ${isOverdue ? 'text-red-500' : isUrgent ? 'text-amber-500' : 'text-indigo-500'}`}>
                                  {r.completed ? (
                                    <span className="text-[7px] text-slate-300 flex items-center gap-1"><Trash2 size={8} /> Auto-hapus 3 hari</span>
                                  ) : (
                                    isOverdue ? 'TERLEWAT' : daysLeft === 0 ? 'HARI INI' : `${daysLeft} HARI LAGI`
                                  )}
                                </span>
                                <div className="flex gap-1">
                                  <button onClick={(e) => { e.stopPropagation(); handleEdit(r); }} className="p-2 text-slate-300 hover:text-indigo-500"><Edit size={14} /></button>
                                  <button onClick={(e) => requestDelete(e, r.id, 'reminder')} className="p-2 text-slate-300 hover:text-red-500"><Trash2 size={14} /></button>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div key="schedule-view" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-2">
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2"><Clock size={14} /> Jadwal Rutin Mingguan</h3>
                      <div className="flex bg-slate-100 p-1 rounded-xl overflow-x-auto hide-scrollbar border border-slate-200">
                        {daysOfWeek.map(day => (
                          <button key={day} onClick={() => setActiveTimetableDay(day)} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTimetableDay === day ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>{day.substring(0, 3)}</button>
                        ))}
                      </div>
                    </div>
                    <div className="bg-white/60 backdrop-blur-md rounded-[3rem] p-8 border border-white/50 shadow-sm min-h-[400px]">
                      <div className="relative pl-8 border-l-4 border-slate-100 space-y-8 py-4">
                        {(!timetable || timetable.filter(t => t.day === activeTimetableDay).length === 0) ? (
                          <div className="py-20 text-center opacity-40">
                            <Coffee size={48} className="mx-auto mb-4 text-slate-300" />
                            <p className="text-lg font-serif italic text-slate-400">Hari {activeTimetableDay} yang tenang...<br />Belum ada jadwal rutin.</p>
                          </div>
                        ) : (
                          (timetable || []).filter(t => t.day === activeTimetableDay).sort((a, b) => a.timeStart.localeCompare(b.timeStart)).map((t, idx) => (
                            <div key={t.id} className="relative">
                              <div className={`absolute -left-[38px] top-4 w-5 h-5 rounded-full border-4 border-white shadow-md cursor-pointer transition-all flex items-center justify-center ${t.completed ? 'bg-emerald-500' : idx % 2 === 0 ? 'bg-indigo-500' : 'bg-rose-500'}`}
                                onClick={() => { 
                                  const updated = timetable.map(s => s.id === t.id ? { ...s, completed: !s.completed } : s);
                                  setTimetable(updated); 
                                  playSound('click', isSoundOn); 
                                  
                                  // Sinkronisasi instan ke widget!
                                  syncWidgetDataImmediately(reminders, updated);
                                }}
                              >
                                {t.completed && <Check size={10} className="text-white" strokeWidth={5} />}
                              </div>
                              <div className={`rounded-[2rem] p-6 border border-slate-100 shadow-sm hover:shadow-xl transition-all group flex items-center justify-between gap-6 ${t.completed ? 'bg-slate-50/80 opacity-60' : 'bg-white'}`}>
                                <div className="flex items-center gap-6 flex-1 min-w-0">
                                  <div className={`w-20 h-20 rounded-[1.5rem] flex flex-col items-center justify-center border shadow-inner shrink-0 ${t.completed ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : idx % 2 === 0 ? 'bg-indigo-50 border-indigo-100 text-indigo-600' : 'bg-rose-50 border-rose-100 text-rose-600'}`}>
                                    <span className="text-xs font-black">{t.timeStart}</span>
                                    <div className="w-6 h-[2px] bg-current opacity-20 my-1" />
                                    <span className="text-[10px] font-bold opacity-60">{t.timeEnd}</span>
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h4 className={`font-black text-slate-800 text-xl uppercase tracking-tight truncate ${t.completed ? 'line-through opacity-50' : ''}`}>{t.title}</h4>
                                    <p className="text-xs font-bold text-slate-400 flex items-center gap-2 mt-2"><MapPin size={14} className="text-slate-300" /> {t.location || 'Tanpa Lokasi'}</p>
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <button onClick={() => handleEdit(t)} className="p-3 text-slate-300 hover:text-indigo-500 transition-all"><Edit size={18} /></button>
                                  <button onClick={(e) => requestDelete(e, t.id, 'schedule')} className="p-3 text-slate-300 hover:text-red-500 transition-all"><Trash2 size={18} /></button>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
                </AnimatePresence>
              </motion.div>
            )}

            {activeTab === 'music' && (
              <motion.div key="music" custom={slideDirection} variants={tabSlideVariants} initial="initial" animate="animate" exit="exit" className="max-w-xl mx-auto space-y-8 py-4 sm:py-10">
              <motion.div variants={cardVariants} className="bg-white/10 backdrop-blur-2xl rounded-[2.5rem] sm:rounded-[3rem] p-6 sm:p-10 shadow-2xl flex flex-col relative overflow-hidden text-center border border-white/20">
                <div className="absolute top-[-20%] left-[-20%] w-[140%] h-[140%] bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-pink-500/20 blur-[50px] pointer-events-none"></div>
                <h2 className="text-slate-800 font-black text-[10px] tracking-[0.3em] uppercase mb-8 z-10"><Music4 size={14} className="inline mr-2 mb-1" /> Soundtrack Jejakmu</h2>

                <div className="relative w-40 h-40 sm:w-48 sm:h-48 mx-auto mb-8 sm:mb-10 z-10">
                  <div className={`absolute inset-0 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-full opacity-40 blur-2xl ${isMusicPlaying ? 'animate-pulse' : ''}`}></div>
                  <div className={`relative w-full h-full bg-slate-900 rounded-full flex items-center justify-center border-4 border-slate-800 shadow-2xl ${isMusicPlaying ? 'animate-[spin_6s_linear_infinite]' : ''}`}>
                    <div className="absolute inset-2 border border-slate-700/50 rounded-full"></div>
                    <div className="absolute inset-4 border border-slate-700/50 rounded-full"></div>
                    <div className="absolute inset-6 border border-slate-700/50 rounded-full"></div>
                    <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center border-2 border-slate-900 z-10 shadow-inner">
                      <div className="w-4 h-4 bg-slate-900 rounded-full"></div>
                    </div>
                  </div>
                </div>

                <div className="z-10 mb-8 sm:mb-10">
                  <h3 className="font-black text-slate-800 text-lg sm:text-2xl mb-2 line-clamp-1">{playlist.length > 0 ? String(playlist[currentSongIndex]?.name).replace(/\.[^/.]+$/, "") : 'Belum Ada Lagu'}</h3>
                  <p className="text-slate-500 text-[10px] sm:text-xs font-bold bg-slate-100 inline-block px-4 py-1.5 rounded-full border border-slate-200">{playlist.length > 0 ? `Lagu ${currentSongIndex + 1} dari ${playlist.length}` : 'Mulai hari dengan musik'}</p>
                </div>

                {isMusicPlaying && (
                  <div className="flex items-center justify-center gap-1 sm:gap-1.5 mb-8 h-8 sm:h-10 z-10">
                    {[...Array(7)].map((_, i) => (
                      <motion.div key={i} animate={{ height: ["30%", "100%", "50%", "90%", "30%"] }} transition={{ repeat: Infinity, duration: 0.8 + Math.random(), ease: "easeInOut" }} className={`w-1.5 sm:w-2 ${i % 2 === 0 ? 'bg-indigo-500' : 'bg-purple-500'} rounded-full`} />
                    ))}
                  </div>
                )}
                {!isMusicPlaying && <div className="h-8 sm:h-10 mb-8 z-10"></div>}

                <div className="flex justify-center items-center gap-4 sm:gap-6 w-full z-10">
                  {!playlist.length ? (
                    <button onClick={() => musicInputRef.current?.click()} className="w-full py-4 sm:py-5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs sm:text-sm uppercase tracking-widest rounded-2xl shadow-xl active:scale-95 transition-all">
                      <Plus size={20} className="inline mr-2 -mt-1" /> Tambah Lagu
                    </button>
                  ) : (
                    <>
                      <button onClick={() => deleteSong(playlist[currentSongIndex]?.id)} className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center bg-slate-100 text-slate-400 hover:bg-red-50 hover:text-red-500 rounded-full transition-all border border-slate-200"><Trash2 size={18} /></button>
                      <button onClick={() => { playSound('click', isSoundOn); setIsMusicPlaying(!isMusicPlaying); }} className={`w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center ${theme.accent} text-white rounded-full shadow-2xl active:scale-95 transition-all hover:brightness-110`}>{isMusicPlaying ? <Pause size={28} className="fill-current" /> : <Play size={28} className="fill-current ml-1" />}</button>
                      <button onClick={() => { playSound('click', isSoundOn); handleNextSong(); }} className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-full transition-all border border-slate-200"><SkipForward size={18} className="fill-current" /></button>
                    </>
                  )}
                </div>

                {playlist.length > 0 && (
                  <button onClick={() => musicInputRef.current?.click()} className="mt-6 sm:mt-8 z-10 text-slate-400 hover:text-indigo-600 text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"><Plus size={14} /> Tambah Koleksi Musik</button>
                )}
                <input type="file" accept="audio/*" className="hidden" ref={musicInputRef} onChange={handleMusicUpload} />
              </motion.div>

              {/* Playlist List */}
              {playlist.length > 0 && (
                <div className="space-y-3 px-2">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 flex items-center gap-2"><List size={14} /> Daftar Putar</h4>
                  {playlist.map((song, idx) => (
                    <div key={song.id} onClick={() => { setCurrentSongIndex(idx); setIsMusicPlaying(true); playSound('click', isSoundOn); }} className={`p-4 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${currentSongIndex === idx ? 'bg-white border-indigo-200 shadow-md translate-x-1' : 'bg-white/50 border-white/40 hover:bg-white'}`}>
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${currentSongIndex === idx ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                          {currentSongIndex === idx && isMusicPlaying ? <div className="flex gap-0.5 h-3 items-end"><div className="w-0.5 bg-white animate-[bounce_0.6s_infinite]" /><div className="w-0.5 bg-white animate-[bounce_0.8s_infinite]" /><div className="w-0.5 bg-white animate-[bounce_0.5s_infinite]" /></div> : <Music size={16} />}
                        </div>
                        <p className={`text-xs font-bold ${currentSongIndex === idx ? 'text-indigo-600' : 'text-slate-600'}`}>{String(song.name).replace(/\.[^/.]+$/, "")}</p>
                      </div>
                      {currentSongIndex !== idx && <button onClick={(e) => { e.stopPropagation(); deleteSong(song.id); }} className="p-2 text-slate-300 hover:text-red-500"><Trash2 size={14} /></button>}
                    </div>
                  ))}
                </div>
              )}
              </motion.div>
            )}

            {activeTab === 'timeline' && (
              <motion.div key="timeline" custom={slideDirection} variants={tabSlideVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.35, ease: "easeInOut" }}>
                {timelineView}
              </motion.div>
            )}

          {activeTab === 'gallery' && (
            <motion.div key="gallery" custom={slideDirection} variants={tabSlideVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.35, ease: "easeInOut" }} className="max-w-5xl mx-auto space-y-6">
              <motion.div variants={cardVariants} className={`bg-gradient-to-br ${themeGradientFrom} to-slate-800 p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] text-white shadow-xl mb-8 sm:mb-10 transition-all-1000`}>
                <div className="flex items-center gap-3 mb-2"><LayoutGrid size={24} className="text-white/80" /><h2 className="text-xl sm:text-2xl font-serif font-bold">Galeri Kenangan</h2></div>
                <div className="relative"><p className={`text-white/80 text-xs sm:text-sm italic transition-all duration-300 ease-in-out`}>Kumpulan potret, video, dan coretan jejak langkahmu. Sebuah gambar bernilai ribuan makna.</p></div>
              </motion.div>
              <div className="columns-2 sm:columns-3 lg:columns-4 gap-4 space-y-4">
                {filteredGallery.length === 0 ? (
                  <div className="col-span-full py-20 text-center opacity-40"><ImageIcon size={64} className="mx-auto mb-4 text-slate-300" /><p className="font-serif italic text-base sm:text-lg">"Belum ada foto, video, atau coretan yang dibuat..."</p></div>
                ) : (
                  filteredGallery.map(item => {
                    const isNote = item.galleryType === 'note'; const displayMedia = item.displayMedia;
                    if (!displayMedia) return null;
                    return (
                      <motion.div variants={cardVariants} whileHover={{ scale: 1.02 }} key={item.id} onClick={() => { setSelectedItem(item); setCurrentImgIndex(0); setIsDetailOpen(true); playSound('open', isSoundOn); }} className={`break-inside-avoid relative group rounded-2xl sm:rounded-3xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all ${isNote ? 'bg-white border border-slate-200 p-2' : 'bg-slate-900'}`}>
                        <img src={displayMedia.thumbnail} alt={String(item.title)} className={`w-full h-auto opacity-90 ${isNote ? 'object-contain rounded-xl' : 'object-cover'}`} />
                        {displayMedia.type === 'video' && <div className="absolute inset-0 flex items-center justify-center"><PlayCircle size={32} className="text-white/70 drop-shadow-md" /></div>}
                        <div className={`absolute inset-0 bg-gradient-to-t opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 ${isNote ? 'from-white/90 via-white/40 to-transparent' : 'from-slate-900/80 via-slate-900/20 to-transparent'}`}>
                          <span className={`${isNote ? 'text-slate-800' : 'text-white'} font-bold text-sm truncate`}>{String(item.title)}</span><span className={`${isNote ? 'text-slate-500' : 'text-white/70'} text-[10px]`}>{isNote ? 'Coretan' : String(item.date)}</span>
                        </div>
                        {item.isFavorite && <div className="absolute top-3 left-3 bg-amber-400 p-1.5 rounded-full text-white shadow-md"><Star size={10} fill="currentColor" /></div>}
                        {!isNote && item.media?.length > 1 && <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-md text-white p-1.5 rounded-lg shadow-sm"><ImageIcon size={12} /></div>}
                      </motion.div>
                    )
                  })
                )}
              </div>
            </motion.div>
          )}

            {activeTab === 'notes' && (
              <motion.div key="notes" custom={slideDirection} variants={tabSlideVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.35, ease: "easeInOut" }} className="columns-1 sm:columns-2 lg:columns-3 gap-5 sm:gap-6">
              {filteredNotes.length === 0 ? (
                <motion.div variants={cardVariants} className="col-span-full py-24 text-center">
                  <div className="w-32 h-32 bg-white rounded-[3rem] flex items-center justify-center mx-auto mb-8 shadow-2xl border border-white/50 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-indigo-100 opacity-20 blur-2xl group-hover:opacity-40 transition-opacity" />
                    <Edit size={64} className="text-slate-300 relative z-10" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-serif font-black text-slate-800/40 mb-4 uppercase tracking-[0.2em]">Pikiranmu Kosong...</h3>
                  <p className="font-serif italic text-base text-slate-400 mb-10 max-w-xs mx-auto">"Jangan biarkan ide menguap begitu saja. Segera abadikan pemikiranmu!"</p>
                  <button onClick={() => { setEntryType('note'); setIsModalOpen(true); playSound('click', isSoundOn); }} className={`px-10 py-4 ${theme.accent} ${theme.btnHover} text-white font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3 mx-auto`}>
                    <Plus size={18} /> MULAI MENULIS
                  </button>
                </motion.div>
              ) : (
                filteredNotes.map((note, idx) => {
                  const rotateValues = [-2, 1, -1, 2, 0]; const rotate = rotateValues[idx % rotateValues.length];
                  return (
                    <motion.div variants={cardVariants} whileHover={{ scale: 1.02, y: -5, rotate: 0 }} layoutId={note.id} key={note.id} style={{ rotate: rotate }} onClick={() => { setSelectedItem(note); setIsDetailOpen(true); playSound('open', isSoundOn); }} className={`break-inside-avoid p-6 sm:p-8 mb-5 sm:mb-8 rounded-3xl border border-white/60 note-card-shadow ${note.color} cursor-pointer group relative overflow-hidden`}>
                      <div className="absolute top-0 right-0 w-16 h-16 bg-white/30 rounded-bl-full blur-[8px] pointer-events-none"></div><Quote className="absolute -bottom-4 -right-4 w-24 h-24 text-black/5 rotate-12 pointer-events-none" /><div className="absolute -top-3 left-1/2 -translate-x-1/2 text-slate-300 opacity-60 pointer-events-none"><Pin size={24} className="drop-shadow-sm" /></div>
                      <div className="flex justify-between items-center mb-5 mt-2 relative z-10"><div className="flex items-center gap-2">{note.mood && <span className="text-sm bg-white/70 shadow-sm px-2 py-1 rounded-lg border border-white/50">{String(note.mood)}</span>}</div><Share2 size={14} className="text-slate-400 hover:text-slate-700 transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100" onClick={(e) => { e.stopPropagation(); handlePrepareShare(note); }} /></div>
                      <h3 className="text-lg sm:text-xl font-bold text-slate-800 mb-3 line-clamp-2 relative z-10 leading-tight">{String(note.title)}</h3>
                      {note.drawImage ? (<div className="w-full h-32 bg-white/50 rounded-xl overflow-hidden mb-3 border border-slate-200"><img src={note.drawImage} alt="Coretan" className="w-full h-full object-contain" /></div>) : (<p className="text-slate-700/80 text-sm sm:text-base leading-relaxed font-serif italic line-clamp-6 relative z-10">"{String(note.content)}"</p>)}
                      <div className={`mt-6 pt-4 border-t border-black/10 flex justify-between items-center text-[8px] sm:text-[9px] font-black uppercase text-slate-400 tracking-widest relative z-10`}><span>Catatan Pribadi</span><span>{new Date(note.createdAt).toLocaleDateString('id-ID')}</span></div>
                    </motion.div>
                  )
                })
              )}
              </motion.div>
            )}

            {activeTab === 'bucket' && (
              <motion.div key="bucket" custom={slideDirection} variants={tabSlideVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.35, ease: "easeInOut" }} className="max-w-2xl mx-auto space-y-4">
              <motion.div variants={cardVariants} className={`bg-gradient-to-br ${theme.accent} to-slate-800 p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] text-white shadow-xl mb-8 sm:mb-10 transition-all-1000`}><div className="flex items-center gap-3 mb-2"><Target size={24} className="text-amber-300 animate-pulse" /><h2 className="text-xl sm:text-2xl font-serif font-bold">Daftar Impian</h2></div><p className="text-white/80 text-xs sm:text-sm italic">Rencanakan jejak langkahmu di masa depan. Setiap impian adalah janji untuk diri sendiri.</p></motion.div>
              <AnimatePresence>
                {(bucketList || []).map((b) => (
                  <motion.div layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} key={b.id} onClick={() => toggleBucket(b.id)} className={`flex items-center justify-between p-4 sm:p-5 bg-white/40 backdrop-blur-md border border-white/30 rounded-[1.5rem] sm:rounded-[1.8rem] transition-all cursor-pointer group shadow-sm ${b.completed ? 'border-teal-200 bg-teal-50/30 opacity-70' : `hover:${theme.border}`}`}>
                    <div className="flex items-center gap-3 sm:gap-4">{b.completed ? <CheckCircle className={`${theme.text}`} size={20} /> : <Circle className={`text-slate-300 group-hover:${theme.text}`} size={20} />}<span className={`font-bold text-sm sm:text-base transition-all ${b.completed ? 'line-through text-slate-400' : 'text-slate-700'}`}>{String(b.title)}</span></div>
                    <Trash2 size={16} className="text-slate-400 hover:text-red-500 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity" onClick={(e) => requestDelete(e, b.id, 'bucket')} />
                  </motion.div>
                ))}
              </AnimatePresence>
              <motion.button variants={cardVariants} onClick={() => { setEntryType('bucket'); setIsModalOpen(true); playSound('open', isSoundOn); }} className={`w-full p-4 sm:p-5 border-2 border-dashed ${theme.border} bg-white/20 rounded-[1.5rem] sm:rounded-[1.8rem] text-slate-400 font-bold hover:bg-white/40 transition-all flex items-center justify-center gap-2 sm:gap-3 shadow-sm text-sm`}><Plus size={18} className={`${theme.text}`} /> TAMBAH IMPIAN BARU</motion.button>
            </motion.div>
            )}



          {activeTab === 'capsule' && (
            <motion.div key="capsule" custom={slideDirection} variants={tabSlideVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.35, ease: "easeInOut" }} className="max-w-4xl mx-auto">
              <motion.div variants={cardVariants} className={`p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-white/40 bg-white/30 backdrop-blur-md mb-6 sm:mb-8 flex flex-col md:flex-row items-center gap-4 sm:gap-6 shadow-sm`}><div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-[1.5rem] sm:rounded-[2rem] ${theme.accent} flex items-center justify-center text-white shadow-lg`}><Lock size={28} /></div><div className="flex-1 text-center md:text-left"><h2 className="text-xl sm:text-2xl font-serif font-black text-slate-800">Kapsul Waktu</h2><p className="text-xs sm:text-sm text-slate-500 italic mt-1">Tulis pesan untuk dirimu di masa depan. Pesan ini akan terkunci hingga waktu yang kamu tentukan.</p></div><button onClick={() => { setEntryType('capsule'); setIsModalOpen(true); playSound('open', isSoundOn); }} className={`px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-white shadow-xl transition-all-1000 ${theme.accent} ${theme.btnHover}`}>Buat Kapsul</button></motion.div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                <AnimatePresence>
                  {(timeCapsules || []).map((cap) => {
                    const isLocked = new Date() < new Date(cap.unlockDate);
                    return (
                      <motion.div layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} key={cap.id} onClick={() => { if (!isLocked) { setSelectedItem({ ...cap, type: 'note' }); setIsDetailOpen(true); playSound('open', isSoundOn); } }} className={`p-5 sm:p-7 rounded-[2rem] sm:rounded-[2.5rem] bg-white/60 border border-white/30 transition-all flex flex-col group ${isLocked ? 'cursor-not-allowed grayscale' : 'cursor-pointer hover:shadow-xl hover:-translate-y-1'}`}>
                        <div className="flex justify-between items-start mb-4"><div className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-white shadow-sm ${isLocked ? 'text-slate-400' : theme.text}`}>{isLocked ? <Lock size={20} /> : <Unlock size={20} />}</div><button onClick={(e) => requestDelete(e, cap.id, 'capsule')} className="p-2 text-slate-400 hover:text-red-500 transition-all opacity-100 sm:opacity-0 sm:group-hover:opacity-100"><Trash2 size={16} /></button></div>
                        <h3 className="text-lg sm:text-xl font-black text-slate-800 mb-2">{String(cap.title)}</h3>
                        <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">{isLocked ? `Buka Pada: ${new Date(cap.unlockDate).toLocaleDateString('id-ID', { dateStyle: 'long' })}` : 'Sudah bisa dibaca!'}</p>
                        {isLocked ? (<div className="h-1.5 sm:h-2 w-full bg-slate-100 rounded-full overflow-hidden"><div className={`h-full ${theme.accent} opacity-50`} style={{ width: `${Math.min(100, Math.max(0, (Date.now() - cap.createdAt) / (new Date(cap.unlockDate) - cap.createdAt) * 100))}%` }}></div></div>) : (<p className="text-xs sm:text-sm italic text-slate-500 line-clamp-2">"{String(cap.content)}"</p>)}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

            {activeTab === 'stats' && (
              <motion.div key="stats" custom={slideDirection} variants={tabSlideVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.35, ease: "easeInOut" }} className="max-w-4xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                  <motion.div variants={cardVariants} className="p-8 sm:p-10 rounded-[2.5rem] sm:rounded-[3rem] bg-white/70 backdrop-blur-md border border-white/40 shadow-sm flex flex-col items-center justify-center text-center">
                    <div className={`w-20 h-20 sm:w-28 sm:h-28 rounded-[2rem] sm:rounded-[2.5rem] bg-indigo-50 text-indigo-600 flex items-center justify-center mb-6 shadow-inner border border-indigo-100`}>
                      <Activity size={40} />
                    </div>
                    <h2 className="text-4xl sm:text-5xl font-serif font-black text-slate-800">{(memories || []).length + (notes || []).length}</h2>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Total Jejak Kenangan</p>
                  </motion.div>

                  <motion.div variants={cardVariants} className="p-8 rounded-[2.5rem] sm:rounded-[3rem] bg-white/70 backdrop-blur-md border border-white/40 shadow-sm">
                    <h3 className="text-xs font-black text-slate-700 uppercase tracking-[0.2em] mb-8 flex items-center gap-3"><BarChart3 size={18} className="text-indigo-500" /> Analisis Kehidupan</h3>
                    <div className="space-y-6">
                      {stats.length === 0 ? (<p className="text-xs italic text-slate-400">Belum ada data untuk dianalisis.</p>) : (
                        stats.map((s, idx) => (
                          <div key={s.label}>
                            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-2 text-slate-500">
                              <span>{String(s.label)}</span>
                              <span className="text-indigo-600">{s.count} Jejak</span>
                            </div>
                            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                              <motion.div initial={{ width: 0 }} animate={{ width: `${s.percentage}%` }} transition={{ duration: 1.5, delay: idx * 0.1 }} className={`h-full bg-gradient-to-r ${themeGradientFrom} to-indigo-500`} />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                </div>

                <motion.div variants={cardVariants} className="mt-8 sm:mt-10 p-8 sm:p-10 rounded-[2.5rem] sm:rounded-[3rem] bg-white/70 backdrop-blur-md border border-white/40 shadow-sm overflow-hidden">
                  <h3 className="text-xs font-black text-slate-700 uppercase tracking-[0.2em] mb-10 flex items-center justify-center gap-3"><Smile size={18} className="text-indigo-500" /> Mood Board & Vibrasi</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                     <div className="space-y-5">
                       {moodStats.slice(0, 4).map((item, idx) => {
                         const max = Math.max(...moodStats.map(m => m.count)); 
                         const percentage = (item.count / max) * 100;
                         return (
                           <div key={item.emoji} className="flex items-center gap-4 group">
                             <div className="text-3xl w-10 text-center transform transition-transform group-hover:scale-125">{String(item.emoji)}</div>
                             <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                               <motion.div initial={{ width: 0 }} animate={{ width: `${percentage}%` }} transition={{ duration: 1, delay: idx * 0.1 }} className={`h-full ${idx === 0 ? 'bg-amber-400' : 'bg-slate-300 group-hover:bg-indigo-400'}`} />
                             </div>
                             <span className="text-xs font-black w-8 text-right text-slate-400">{item.count}</span>
                           </div>
                         );
                       })}
                     </div>
                     <div className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                        <div className="text-5xl mb-4">{moodStats[0]?.emoji || '🌟'}</div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mood Dominan</p>
                        <h4 className="text-xl font-serif font-black text-slate-800 mt-1 uppercase">{moodStats[0]?.label || 'Penuh Harapan'}</h4>
                     </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {isNavOpen && (
          <div
            className="fixed inset-0 z-30"
            onClick={() => setIsNavOpen(false)}
          />
        )}

        <motion.div initial={{ y: 100 }} animate={{ y: 0 }} transition={{ type: 'spring', delay: 0.2 }} className="fixed bottom-4 sm:bottom-6 left-0 right-0 z-40 px-2 sm:px-6 pointer-events-none flex justify-center">
            <div className="relative w-full max-w-2xl mx-auto flex justify-center items-center">
            <motion.nav
              initial="closed"
              animate={isNavOpen ? "open" : "closed"}
              variants={{
                closed: {
                  clipPath: "inset(0% 50% 0% 50% round 999px)",
                  transition: { type: "spring", stiffness: 300, damping: 35, delay: 0.2 }
                },
                open: {
                  clipPath: "inset(0% 0% 0% 0% round 999px)",
                  transition: { type: "spring", stiffness: 300, damping: 25 }
                }
              }}
                className={`w-full rounded-full flex justify-between items-center px-0.5 sm:px-4 md:px-8 py-2.5 sm:py-3 overflow-visible ${isDarkMode ? (perfMode === 'low' ? 'bg-slate-900/95 shadow-xl border border-slate-700' : 'glass-nav bg-slate-900/60 shadow-2xl border border-slate-700/40') : (perfMode === 'low' ? 'bg-white/95 shadow-xl border border-slate-200' : 'glass-nav bg-white/40 shadow-2xl border border-white/40')} ${!isNavOpen ? 'pointer-events-none' : 'pointer-events-auto'}`}
            >
              <motion.div
                className="flex-1 flex justify-start sm:justify-around items-center"
                variants={{
                  open: { transition: { staggerChildren: 0.08, staggerDirection: -1 } },
                  closed: { transition: { staggerChildren: 0.05, staggerDirection: 1 } }
                }}
              >
                {localProfile?.showDashboard !== false ? (
                  <>
                    <NavBtn custom={0} id="dashboard" icon={Home} label="BERANDA" activeTab={activeTab} onClick={handleNavClick} variants={navLeftVariants} />
                    <NavBtn custom={1} id="timeline" icon={ImageIcon} label="ARSIP" activeTab={activeTab} onClick={handleNavClick} variants={navLeftVariants} />
                    <NavBtn custom={2} id="notes" icon={Edit} label="CATATAN" activeTab={activeTab} onClick={handleNavClick} variants={navLeftVariants} />
                    <NavBtn custom={3} id="gallery" icon={LayoutGrid} label="GALERI" activeTab={activeTab} onClick={handleNavClick} variants={navLeftVariants} />
                  </>
                ) : (
                  <>
                    <NavBtn custom={1} id="timeline" icon={ImageIcon} label="ARSIP" activeTab={activeTab} onClick={handleNavClick} variants={navLeftVariants} />
                    <NavBtn custom={2} id="notes" icon={Edit} label="CATATAN" activeTab={activeTab} onClick={handleNavClick} variants={navLeftVariants} />
                    <NavBtn custom={3} id="gallery" icon={LayoutGrid} label="GALERI" activeTab={activeTab} onClick={handleNavClick} variants={navLeftVariants} />
                  </>
                )}
              </motion.div>

                <div className="w-8 sm:w-12 md:w-[60px] shrink-0 pointer-events-none"></div>

              <motion.div
                className="flex-1 flex justify-end sm:justify-around items-center"
                variants={{
                  open: { transition: { staggerChildren: 0.08 } },
                  closed: { transition: { staggerChildren: 0.05, staggerDirection: -1 } }
                }}
              >
                <NavBtn custom={0} id="timetable" icon={Calendar} label="AGENDA" activeTab={activeTab} onClick={handleNavClick} variants={navRightVariants} />
                <NavBtn custom={1} id="capsule" icon={Lock} label="KAPSUL" activeTab={activeTab} onClick={handleNavClick} variants={navRightVariants} />
                <NavBtn custom={2} id="bucket" icon={Target} label="IMPIAN" activeTab={activeTab} onClick={handleNavClick} variants={navRightVariants} />
              </motion.div>
            </motion.nav>
            <button
              onClick={() => {
                if (!isNavOpen) {
                  setIsNavOpen(true);
                  playSound('click', isSoundOn);
                } else {
                  setIsNavOpen(false);
                  resetForm();
                  setIsModalOpen(true);
                  playSound('open', isSoundOn);
                }
              }}
              className={`absolute bottom-3 sm:bottom-4 z-[60] pointer-events-auto shrink-0 ${theme.accent} ${theme.btnHover} text-white p-3 sm:p-4 rounded-full shadow-lg transition-all duration-500 hover:scale-110 active:scale-95 border-4 border-white group shadow-indigo-200`}
            >
              <div className="relative w-5 h-5 sm:w-[26px] sm:h-[26px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={isNavOpen ? 'plus' : 'menu'}
                    initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    {isNavOpen ? <Plus size={20} strokeWidth={3} className="sm:w-[26px] sm:h-[26px] group-hover:rotate-90 transition-transform" /> : <Menu size={20} strokeWidth={3} className="sm:w-[26px] sm:h-[26px]" />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </button>
          </div>
        </motion.div>

        <AnimatePresence>
          {isModalOpen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-900/60 z-[50] flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-hidden">
              <motion.div initial={{ scale: 0.95, y: 50, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.95, y: 50, opacity: 0 }} transition={{ type: "spring", damping: 25, stiffness: 300 }} className="bg-white/95 backdrop-blur-2xl w-full sm:max-w-lg max-w-full rounded-t-[2.5rem] sm:rounded-[2.5rem] p-5 sm:p-8 shadow-2xl max-h-[92vh] sm:max-h-[85vh] overflow-y-auto border-t-8 border-indigo-400 hide-scrollbar relative">
                <div className="flex justify-between items-center mb-5 sm:mb-6 relative z-10 pt-1 sm:pt-0">
                  <h2 className={`text-base sm:text-xl font-serif font-black text-slate-800 flex items-center bg-slate-50 px-4 py-2 sm:px-5 sm:py-2.5 rounded-2xl border border-slate-200 shadow-sm`}>
                    <Sparkles size={18} className="text-amber-500 mr-2 sm:mr-3 sm:w-5 sm:h-5" />
                    {entryType === 'memory' ? 'Abadikan Momen' : entryType === 'note' ? 'Tulis Catatan' : entryType === 'schedule' ? 'Buat Jadwal' : entryType === 'bucket' ? 'Tambah Impian' : entryType === 'capsule' ? 'Kunci Kapsul' : 'Buat Pengingat'}
                  </h2>
                  <button onClick={() => setIsModalOpen(false)} className="p-2 sm:p-2.5 bg-slate-50 rounded-2xl text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all shadow-sm border border-slate-200"><X size={16} className="sm:w-[18px] sm:h-[18px]" /></button>
                </div>

                {!isEditMode && (
                  <div className="flex bg-slate-100/60 p-1 rounded-xl sm:rounded-2xl mb-5 sm:mb-6 shadow-inner overflow-x-auto hide-scrollbar">
                    {['memory', 'note', 'schedule', 'reminder', 'capsule', 'bucket'].map(type => (
                      <button key={type} type="button" className={`shrink-0 flex-1 px-3 py-2.5 sm:py-3 text-[8px] sm:text-[9px] font-black uppercase rounded-lg sm:rounded-xl transition-all ${entryType === type ? 'bg-white shadow-md text-slate-800' : 'text-slate-500'}`} onClick={() => { setEntryType(type); playSound('click', isSoundOn); }}>
                        {type === 'memory' ? 'Momen' : type === 'note' ? 'Catatan' : type === 'schedule' ? 'Jadwal' : type === 'reminder' ? 'Tugas' : type === 'capsule' ? 'Kapsul' : 'Impian'}
                      </button>
                    ))}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 pb-6 sm:pb-0">
                  {entryType === 'memory' && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4 sm:space-y-5">
                      {memoryMedia.length > 0 ? (
                        <div className="p-3 sm:p-4 border-2 border-dashed border-slate-200 rounded-[1.5rem] bg-slate-50/50">
                          <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2 hide-scrollbar">
                            {memoryMedia.map((med, i) => (
                              <div key={i} className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl overflow-hidden shadow-sm border border-slate-200 bg-black">
                                <img src={med.thumbnail} className="w-full h-full object-cover opacity-80" alt={`preview ${i}`} />
                                {med.type === 'video' && <PlayCircle size={20} className="absolute inset-0 m-auto text-white" />}
                                <button type="button" onClick={() => setMemoryMedia(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 bg-red-500/80 text-white rounded-full p-1 backdrop-blur-sm z-10"><X size={12} /></button>
                              </div>
                            ))}
                            <div onClick={() => fileInputRef.current?.click()} className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-white transition-all bg-slate-50 text-slate-400">
                              <Plus size={20} className="mb-1" /><span className="text-[8px] font-black uppercase">Tambah</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div onClick={() => fileInputRef.current?.click()} className={`border-2 border-dashed ${theme.border} rounded-[1.5rem] sm:rounded-[2rem] p-6 sm:p-8 text-center cursor-pointer hover:bg-slate-50 transition-all relative overflow-hidden bg-white min-h-[120px] sm:min-h-[140px] flex items-center justify-center shadow-inner`}>
                          <div className="flex flex-col items-center text-slate-300"><Film size={28} className="mb-2 sm:w-8 sm:h-8" /><p className="text-[9px] sm:text-[10px] font-black tracking-widest uppercase">PILIH FOTO / VIDEO</p></div>
                        </div>
                      )}
                      <input type="file" accept="image/*,video/*" multiple className="hidden" ref={fileInputRef} onChange={handleMediaChange} />

                      <div className="flex flex-wrap sm:flex-nowrap gap-3 sm:gap-4">
                        <div className="w-full sm:flex-1 space-y-1 sm:space-y-1.5">
                          <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Mood</label>
                          <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 hide-scrollbar">
                            {moods.map(m => <button key={m} type="button" onClick={() => { setMemoryMood(m); playSound('click', isSoundOn); }} className={`text-lg sm:text-xl p-2 sm:p-2.5 rounded-lg sm:rounded-xl transition-all shrink-0 ${memoryMood === m ? 'bg-slate-100 border-2 border-slate-500 shadow-sm' : 'bg-slate-50 border border-slate-100'}`}>{m}</button>)}
                          </div>
                        </div>
                        <div className="w-full sm:w-1/3 space-y-1 sm:space-y-1.5">
                          <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Tanggal</label>
                          <input type="date" required value={memoryDate} onChange={(e) => setMemoryDate(e.target.value)} className="w-full p-2.5 sm:p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:border-indigo-400 outline-none shadow-sm" />
                        </div>
                      </div>

                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Judul Momen</label>
                        <input type="text" required value={memoryTitle} onChange={(e) => setMemoryTitle(e.target.value)} placeholder="Berikan judul momen ini..." className="w-full p-3 sm:p-4 bg-white border border-slate-200 rounded-xl text-sm font-bold focus:border-indigo-400 outline-none shadow-sm" />
                      </div>

                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Deskripsi Singkat</label>
                        <textarea value={memoryContent} onChange={(e) => setMemoryContent(e.target.value)} placeholder="Ceritakan kisah di balik momen ini..." className="w-full p-3 sm:p-4 bg-white border border-slate-200 rounded-xl sm:rounded-2xl text-xs sm:text-sm italic font-serif focus:border-indigo-400 shadow-sm" rows="3"></textarea>
                      </div>

                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase block text-center">Kategori</label>
                        <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
                          {categories.map(c => <button key={c.label} type="button" onClick={() => { setMemoryCategory(c.label); playSound('click', isSoundOn); }} className={`flex items-center justify-center gap-1 px-2 py-1.5 sm:py-2 rounded-lg text-[7px] sm:text-[8px] font-black uppercase border transition-all ${memoryCategory === c.label ? theme.accent + ' border-white/20 text-white shadow-md' : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'}`}>{c.label}</button>)}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {entryType === 'note' && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-3 sm:space-y-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex bg-slate-100 p-1 rounded-xl shadow-inner">
                          <button type="button" onClick={() => { setNoteMode('text'); playSound('click', isSoundOn); }} className={`px-4 py-2 text-[10px] font-black uppercase rounded-lg transition-all flex items-center gap-2 ${noteMode === 'text' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}><Type size={14} /> Teks</button>
                          <button type="button" onClick={() => { setNoteMode('draw'); playSound('click', isSoundOn); }} className={`px-4 py-2 text-[10px] font-black uppercase rounded-lg transition-all flex items-center gap-2 ${noteMode === 'draw' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}><Palette size={14} /> Gambar</button>
                        </div>
                      </div>

                      <div className="w-full space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Mood Catatan</label>
                        <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 hide-scrollbar">
                          {moods.map(m => <button key={m} type="button" onClick={() => { setNoteMood(m); playSound('click', isSoundOn); }} className={`text-lg sm:text-xl p-2 sm:p-2.5 rounded-lg sm:rounded-xl transition-all shrink-0 ${noteMood === m ? 'bg-slate-100 border-2 border-slate-500 shadow-sm' : 'bg-slate-50 border border-slate-100'}`}>{m}</button>)}
                        </div>
                      </div>

                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Judul Catatan</label>
                        <input type="text" required value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} placeholder="Apa yang sedang kau pikirkan?" className="w-full p-3 sm:p-4 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none focus:border-indigo-400 shadow-sm" />
                      </div>

                      {noteMode === 'text' ? (
                        <div className="space-y-1 sm:space-y-1.5">
                          <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Isi Catatan</label>
                          <textarea required rows="5" value={noteContent} onChange={(e) => setNoteContent(e.target.value)} placeholder="Tumpahkan segala ide dan rasa di sini..." className="w-full p-3 sm:p-4 bg-white border border-slate-200 rounded-xl sm:rounded-2xl text-xs sm:text-sm italic font-serif focus:border-indigo-400 shadow-sm"></textarea>
                        </div>
                      ) : (
                        <div className="space-y-1 sm:space-y-1.5">
                          <div className="flex justify-between items-center px-1">
                            <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase">Kanvas Coretan</label>
                            <div className="flex gap-3">
                              <button type="button" onClick={handleUndo} className="text-[9px] text-slate-500 font-bold hover:text-slate-800 flex items-center gap-1"><Undo size={12} /> Undo</button>
                              <button type="button" onClick={clearCanvas} className="text-[9px] text-red-500 font-bold hover:underline">Hapus Semua</button>
                            </div>
                          </div>
                          <div className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl overflow-hidden shadow-inner relative" style={{ touchAction: 'none' }}>
                            <canvas ref={canvasRef} onMouseDown={handleDrawStart} onMouseMove={handleDrawMove} onMouseUp={handleDrawEnd} onMouseLeave={handleDrawEnd} onTouchStart={handleDrawStart} onTouchMove={handleDrawMove} onTouchEnd={handleDrawEnd} className="w-full cursor-crosshair" />
                          </div>
                          <div className="flex items-center gap-2 pt-2">
                            {brushColors.map(color => (
                              <button key={color} type="button" onClick={() => setDrawColor(color)} className={`w-6 h-6 rounded-full border-2 transition-all ${drawColor === color ? 'border-slate-800 scale-125' : 'border-transparent'}`} style={{ backgroundColor: color }} />
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Pilihan Warna Kertas</label>
                        <div className="flex gap-3 overflow-x-auto pb-2 px-1 hide-scrollbar">
                          {pastelColors.map(c => <button key={c.bg} type="button" onClick={() => { setNoteColor(c.bg); playSound('click', isSoundOn); }} className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl shrink-0 ${c.bg} border-2 ${noteColor === c.bg ? 'border-slate-800 shadow-md scale-110' : 'border-slate-100 shadow-sm'}`} />)}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {entryType === 'schedule' && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-3 sm:space-y-4">
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Kegiatan / Mata Kuliah</label>
                        <input type="text" required value={scheduleTitle} onChange={(e) => setScheduleTitle(e.target.value)} placeholder="Misal: Rapat Tim atau Matematika..." className="w-full p-3 sm:p-4 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none focus:border-indigo-400 shadow-sm" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Hari (Bisa Pilih Banyak)</label>
                        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-50 rounded-xl border border-slate-100">
                          {daysOfWeek.map(d => {
                            const isSelected = Array.isArray(scheduleDay) ? scheduleDay.includes(d) : scheduleDay === d;
                            return (
                              <button
                                key={d}
                                type="button"
                                onClick={() => {
                                  let newDays = Array.isArray(scheduleDay) ? [...scheduleDay] : [scheduleDay];
                                  if (newDays.includes(d)) {
                                    if (newDays.length > 1) newDays = newDays.filter(day => day !== d);
                                  } else {
                                    newDays.push(d);
                                  }
                                  setScheduleDay(newDays);
                                  playSound('click', isSoundOn);
                                }}
                                className={`flex-1 min-w-[60px] py-2 px-1 rounded-lg text-[9px] font-black uppercase tracking-tighter transition-all flex items-center justify-center gap-1 ${isSelected ? 'bg-indigo-500 text-white shadow-md scale-105' : 'bg-white text-slate-400 hover:bg-slate-100'}`}
                              >
                                {isSelected && <Check size={10} strokeWidth={4} />}
                                {d.substring(0, 3)}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div className="flex gap-3 sm:gap-4">
                        <div className="flex-1 space-y-1 sm:space-y-1.5">
                          <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Mulai</label>
                          <input type="time" required value={scheduleStart} onChange={(e) => setScheduleStart(e.target.value)} className="w-full p-2.5 sm:p-3 bg-white border border-slate-200 rounded-xl outline-none text-xs font-bold focus:border-indigo-400 shadow-sm" />
                        </div>
                        <div className="flex-1 space-y-1 sm:space-y-1.5">
                          <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Selesai</label>
                          <input type="time" required value={scheduleEnd} onChange={(e) => setScheduleEnd(e.target.value)} className="w-full p-2.5 sm:p-3 bg-white border border-slate-200 rounded-xl outline-none text-xs font-bold focus:border-indigo-400 shadow-sm" />
                        </div>
                      </div>
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Lokasi / Ruangan</label>
                        <input type="text" value={scheduleLocation} onChange={(e) => setScheduleLocation(e.target.value)} placeholder="Opsional..." className="w-full p-3 sm:p-4 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-400 shadow-sm" />
                      </div>
                    </motion.div>
                  )}

                  {entryType === 'reminder' && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-3 sm:space-y-4">
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Tugas / Jadwal</label>
                        <input type="text" required value={reminderTitle} onChange={(e) => setReminderTitle(e.target.value)} placeholder="Misal: Beli kado untuk ibu..." className="w-full p-3 sm:p-4 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none focus:border-indigo-400 shadow-sm" />
                      </div>
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Detail (Opsional)</label>
                        <textarea rows="3" value={reminderContent} onChange={(e) => setReminderContent(e.target.value)} placeholder="Informasi tambahan..." className="w-full p-3 sm:p-4 bg-white border border-slate-200 rounded-xl sm:rounded-2xl text-xs sm:text-sm focus:border-indigo-400 shadow-sm"></textarea>
                      </div>
                      <div className="flex gap-3">
                        <div className="space-y-1 sm:space-y-1.5 flex-1">
                          <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Tenggat Hari</label>
                          <input type="date" required value={reminderDeadline} onChange={(e) => setReminderDeadline(e.target.value)} min={new Date().toISOString().split('T')[0]} className="w-full p-2.5 sm:p-3 bg-white border border-slate-200 rounded-xl outline-none text-xs font-bold focus:border-indigo-400 shadow-sm" />
                        </div>
                        <div className="space-y-1 sm:space-y-1.5 w-32">
                          <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Jam Peringatan</label>
                          <input type="time" required value={reminderTime} onChange={(e) => setReminderTime(e.target.value)} className="w-full p-2.5 sm:p-3 bg-white border border-slate-200 rounded-xl outline-none text-xs font-bold focus:border-indigo-400 shadow-sm" />
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-white/50 border border-slate-200 rounded-xl">
                        <div className={`w-10 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${isAlarm ? 'bg-indigo-500' : 'bg-slate-300'}`} onClick={() => setIsAlarm(!isAlarm)}>
                          <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${isAlarm ? 'translate-x-4' : 'translate-x-0'}`}></div>
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-bold text-slate-700">Jadikan Sebagai Alarm</p>
                          <p className="text-[9px] text-slate-500">Bunyi keras terus-menerus saat waktu tiba</p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {entryType === 'capsule' && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-3 sm:space-y-4">
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Judul Kapsul</label>
                        <input type="text" required value={capsuleTitle} onChange={(e) => setCapsuleTitle(e.target.value)} placeholder="Misal: Pesan untuk diriku setahun lagi..." className="w-full p-3 sm:p-4 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none focus:border-indigo-400 shadow-sm" />
                      </div>
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Pesan Rahasia</label>
                        <textarea required rows="4" value={capsuleContent} onChange={(e) => setCapsuleContent(e.target.value)} placeholder="Tuliskan harapanmu..." className="w-full p-3 sm:p-4 bg-white border border-slate-200 rounded-xl sm:rounded-2xl text-xs sm:text-sm focus:border-indigo-400 shadow-sm"></textarea>
                      </div>
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Buka Pada Tanggal</label>
                        <input type="date" required value={capsuleUnlockDate} onChange={(e) => setCapsuleUnlockDate(e.target.value)} min={new Date().toISOString().split('T')[0]} className="w-full p-2.5 sm:p-3 bg-white border border-slate-200 rounded-xl outline-none text-xs font-bold focus:border-indigo-400 shadow-sm" />
                      </div>
                    </motion.div>
                  )}

                  {entryType === 'bucket' && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-1 sm:space-y-1.5">
                      <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Apa yang ingin kamu capai?</label>
                      <input type="text" required value={bucketTitle} onChange={(e) => setBucketTitle(e.target.value)} placeholder="Contoh: Pergi ke Islandia..." className="w-full p-3 sm:p-4 bg-white border border-slate-200 rounded-xl text-sm font-bold focus:border-indigo-400 outline-none shadow-sm" />
                    </motion.div>
                  )}

                  {entryType === 'countdown' && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-3 sm:space-y-4">
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Judul Acara</label>
                        <input type="text" required value={countdownTitle} onChange={(e) => setCountdownTitle(e.target.value)} placeholder="Misal: Hari Pernikahan, Wisuda..." className="w-full p-3 sm:p-4 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none focus:border-indigo-400 shadow-sm" />
                      </div>
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Tanggal Acara</label>
                        <input type="date" required value={countdownDate} onChange={(e) => setCountdownDate(e.target.value)} min={new Date().toISOString().split('T')[0]} className="w-full p-2.5 sm:p-3 bg-white border border-slate-200 rounded-xl outline-none text-xs font-bold focus:border-indigo-400 shadow-sm" />
                      </div>
                    </motion.div>
                  )}

                  <button type="submit" disabled={isSubmitting || (entryType === 'memory' && memoryMedia.length === 0)} className={`w-full py-4 ${theme.accent} ${theme.btnHover} text-white rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm shadow-xl flex justify-center items-center gap-2 sm:gap-3 uppercase disabled:opacity-50 mt-3 sm:mt-4 h-12 sm:h-14 transition-all shadow-indigo-200`}>
                    <Save size={16} className="sm:w-[18px] sm:h-[18px]" /> {isSubmitting ? 'MENYIMPAN...' : 'SIMPAN'}
                  </button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isSettingsOpen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-900/60 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-hidden">
              <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 200 }} className="bg-slate-50 w-full sm:max-w-2xl max-w-full rounded-t-[3rem] sm:rounded-[3rem] shadow-2xl max-h-[92vh] overflow-hidden relative flex flex-col">

                {/* Header Pengaturan */}
                <div className="p-6 sm:p-8 bg-white border-b border-slate-100 flex justify-between items-center shrink-0">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 uppercase tracking-tighter">Pengaturan</h2>
                    <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">Personalisasi Rumah Digitalmu</p>
                  </div>
                  <button onClick={() => setIsSettingsOpen(false)} className="p-2.5 bg-slate-100 rounded-2xl text-slate-500 hover:bg-red-50 hover:text-red-500 transition-all"><X size={20} /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-8 hide-scrollbar">
                  <input type="file" ref={profileInputRef} onChange={handleProfilePicChange} accept="image/*" className="hidden" />

                  {/* --- KATEGORI 1: PROFIL --- */}
                  <section className="space-y-4">
                    <div className="flex items-center gap-3 px-2">
                      <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center"><UserCircle size={18} /></div>
                      <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Profil & Identitas</h3>
                    </div>

                    <div className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-slate-100 space-y-6">
                      <div className="flex flex-col sm:flex-row items-center gap-6">
                        <div onClick={() => profileInputRef.current?.click()} className="w-24 h-24 rounded-[2.5rem] overflow-hidden flex items-center justify-center bg-slate-100 shadow-inner group relative cursor-pointer hover:scale-105 transition-all border-4 border-white">
                          {localProfile?.image ? <img src={localProfile.image} className="w-full h-full object-cover" alt="profile" /> : <span className="text-4xl">{String(localProfile?.avatar || '🌟')}</span>}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-black text-[8px] uppercase tracking-widest">Ganti</div>
                        </div>
                        <div className="flex-1 space-y-4 w-full">
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-black text-slate-400 uppercase px-1">Nama Panggilan</label>
                            <input type="text" value={localProfile?.name || ''} onChange={(e) => setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, name: e.target.value } : a))} className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:bg-white focus:border-indigo-400 outline-none transition-all" />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-black text-slate-400 uppercase px-1">Biografi Singkat</label>
                            <textarea value={localProfile?.bio || ''} onChange={(e) => setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, bio: e.target.value } : a))} rows="2" className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs resize-none focus:bg-white focus:border-indigo-400 outline-none font-serif italic text-slate-600"></textarea>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-black text-slate-400 uppercase px-1">Tanggal Lahir</label>
                          <input type="date" value={localProfile?.birthDate || ''} onChange={(e) => setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, birthDate: e.target.value } : a))} className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:bg-white focus:border-indigo-400 outline-none" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-black text-slate-400 uppercase px-1">Waktu Notifikasi</label>
                          <input type="time" value={localProfile?.notificationTime || '17:00'} onChange={(e) => setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, notificationTime: e.target.value } : a))} className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:bg-white focus:border-indigo-400 outline-none" />
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* --- KATEGORI 2: PERSONALISASI --- */}
                  <section className="space-y-4">
                    <div className="flex items-center gap-3 px-2">
                      <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center"><Palette size={18} /></div>
                      <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Tampilan & Performa</h3>
                    </div>

                    <div className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-slate-100 space-y-6">

                      {/* Toggle Dark Mode */}
                      <div onClick={() => { setIsDarkMode(!isDarkMode); playSound('click', isSoundOn); }} className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${isDarkMode ? 'bg-indigo-950/50 border-indigo-500/30 hover:bg-indigo-950/70' : 'bg-slate-50 border-slate-100 hover:bg-slate-100'}`}>
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDarkMode ? 'bg-indigo-500 text-white' : 'bg-slate-200 text-slate-400'}`}>{isDarkMode ? <Moon size={18} /> : <Sun size={18} />}</div>
                          <div>
                            <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest">Mode Gelap</h4>
                            <p className="text-[9px] text-slate-400 italic">{isDarkMode ? 'Aktif — hemat mata di malam hari' : 'Nonaktif — tampilan cerah'}</p>
                          </div>
                        </div>
                        <div className={`w-10 h-5 rounded-full relative transition-all ${isDarkMode ? 'bg-indigo-500' : 'bg-slate-300'}`}><div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${isDarkMode ? 'right-1' : 'left-1'}`} /></div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-[9px] font-black text-slate-400 uppercase px-1 flex justify-between">
                          <span>Mode Performa</span>
                          <span className="text-indigo-500 font-black">{perfMode === 'high' ? 'Visual Maksimal' : perfMode === 'medium' ? 'Seimbang' : 'Hemat Baterai'}</span>
                        </label>
                          <p className="text-[9px] text-slate-500 italic px-1 leading-relaxed">
                            {perfMode === 'high' && '✨ Semua animasi & efek visual aktif. Cocok untuk device spek tinggi.'}
                            {perfMode === 'medium' && '⚡ Animasi dikurangi 50%. Seimbang antara visual & performa.'}
                            {perfMode === 'low' && '🔋 Animasi minimal, hemat baterai. Cocok untuk device spek rendah.'}
                          </p>
                        <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
                          {['high', 'medium', 'low'].map(mode => (
                            <button key={mode} onClick={() => { setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, performanceMode: mode } : a)); playSound('click', isSoundOn); }} className={`flex-1 py-2.5 text-[10px] font-black uppercase rounded-xl transition-all ${perfMode === mode ? 'bg-indigo-600 text-white shadow-lg scale-[1.02]' : 'text-slate-400 hover:text-slate-600'}`}>
                              {mode === 'high' ? 'Tinggi' : mode === 'medium' ? 'Sedang' : 'Rendah'}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div onClick={() => { setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, showDashboard: !a.showDashboard } : a)); playSound('click', isSoundOn); }} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 cursor-pointer hover:bg-slate-100 transition-all">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${localProfile?.showDashboard !== false ? 'bg-indigo-500 text-white' : 'bg-slate-200 text-slate-400'}`}><Home size={18} /></div>
                          <div>
                            <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest">Layar Beranda</h4>
                            <p className="text-[9px] text-slate-400 italic">Tampilkan ringkasan hari ini</p>
                          </div>
                        </div>
                        <div className={`w-10 h-5 rounded-full relative transition-all ${localProfile?.showDashboard !== false ? 'bg-indigo-500' : 'bg-slate-300'}`}><div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${localProfile?.showDashboard !== false ? 'right-1' : 'left-1'}`} /></div>
                      </div>

                      {/* Font Style */}
                      <div className="space-y-3">
                        <label className="text-[9px] font-black text-slate-400 uppercase px-1 flex justify-between">
                          <span>Gaya Font</span>
                          <span className="text-indigo-500">{appFont === 'sans' ? 'Sans' : appFont === 'serif' ? 'Serif' : appFont === 'mono' ? 'Mono' : 'Tulis Tangan'}</span>
                        </label>
                        <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
                          {[{k:'sans',l:'Sans'},{k:'serif',l:'Serif'},{k:'mono',l:'Mono'},{k:'handwriting',l:'Tulis'}].map(f => (
                            <button key={f.k} onClick={() => { setAppFont(f.k); playSound('click', isSoundOn); }} className={`flex-1 py-2.5 text-[10px] font-black uppercase rounded-xl transition-all ${appFont === f.k ? 'bg-indigo-600 text-white shadow-lg scale-[1.02]' : 'text-slate-400 hover:text-slate-600'}`} style={{ fontFamily: fontFamilyMap[f.k] }}>
                              {f.l}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Ukuran Tampilan */}
                      <div className="space-y-3">
                        <label className="text-[9px] font-black text-slate-400 uppercase px-1 flex justify-between">
                          <span>Ukuran Tampilan</span>
                          <span className="text-indigo-500">{appSize === 'kecil' ? '90%' : appSize === 'sedang' ? 'Normal' : '110%'}</span>
                        </label>
                        <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
                          {['kecil','sedang','besar'].map(s => (
                            <button key={s} onClick={() => { setAppSize(s); playSound('click', isSoundOn); }} className={`flex-1 py-2.5 text-[10px] font-black uppercase rounded-xl transition-all ${appSize === s ? 'bg-indigo-600 text-white shadow-lg scale-[1.02]' : 'text-slate-400 hover:text-slate-600'}`}>
                              {s === 'kecil' ? 'Kecil' : s === 'sedang' ? 'Sedang' : 'Besar'}
                            </button>
                          ))}
                        </div>
                      </div>

                    </div>
                  </section>
                  
                  {/* --- KATEGORI 2.1: KEAMANAN --- */}
                  <section className="space-y-4">
                    <div className="flex items-center gap-3 px-2">
                      <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center"><Lock size={18} /></div>
                      <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Privasi & Keamanan</h3>
                    </div>

                    <div className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-slate-100 space-y-6">
                      <div onClick={() => { 
                        const isEnabled = !localProfile?.pinEnabled;
                        setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, pinEnabled: isEnabled } : a));
                        playSound('click', isSoundOn);
                      }} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 cursor-pointer hover:bg-slate-100 transition-all">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${localProfile?.pinEnabled ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-400'}`}><ShieldCheck size={18} /></div>
                          <div>
                            <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest">Kunci Diary (PIN)</h4>
                            <p className="text-[9px] text-slate-400 italic">Gunakan PIN untuk membuka aplikasi</p>
                          </div>
                        </div>
                        <div className={`w-10 h-5 rounded-full relative transition-all ${localProfile?.pinEnabled ? 'bg-amber-500' : 'bg-slate-300'}`}><div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${localProfile?.pinEnabled ? 'right-1' : 'left-1'}`} /></div>
                      </div>

                      {localProfile?.pinEnabled && (
                        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3 p-4 bg-amber-50/50 rounded-2xl border border-amber-100">
                          <label className="text-[9px] font-black text-slate-400 uppercase px-1">Atur PIN (4 Digit)</label>
                          <div className="flex gap-3">
                            <input 
                              type="password" 
                              maxLength="4" 
                              placeholder="----"
                              value={localProfile?.pin || ''} 
                              onChange={(e) => {
                                const val = e.target.value.replace(/[^0-9]/g, '');
                                setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, pin: val } : a));
                              }} 
                              className="flex-1 p-3 bg-white border border-amber-200 rounded-xl text-center text-lg font-black tracking-[0.5em] outline-none focus:border-amber-500" 
                            />
                            <div className="w-12 h-12 bg-white border border-amber-200 rounded-xl flex items-center justify-center text-amber-500">
                              <Key size={20} />
                            </div>
                          </div>
                          <p className="text-[8px] text-amber-600 font-bold uppercase text-center tracking-tighter italic">*Pastikan kamu mengingat PIN ini!</p>
                        </motion.div>
                      )}
                    </div>
                  </section>


                  {/* --- KATEGORI 2.5: PEMBERITAHUAN --- */}
                  <section className="space-y-4">
                    <div className="flex items-center gap-3 px-2">
                      <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center"><Bell size={18} /></div>
                      <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Pemberitahuan & Kabar</h3>
                    </div>

                    <div className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-slate-100 space-y-4">
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${localProfile?.notificationsEnabled !== false ? 'bg-rose-500 text-white' : 'bg-slate-200 text-slate-400'}`}><Bell size={18} /></div>
                          <div>
                            <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest">Aktifkan Notifikasi</h4>
                            <p className="text-[9px] text-slate-400 italic">Terima pengingat tugas & kabar</p>
                          </div>
                        </div>
                        <div onClick={() => { setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, notificationsEnabled: !a.notificationsEnabled } : a)); playSound('click', isSoundOn); }} className={`w-10 h-5 rounded-full relative transition-all cursor-pointer ${localProfile?.notificationsEnabled !== false ? 'bg-rose-500' : 'bg-slate-300'}`}><div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${localProfile?.notificationsEnabled !== false ? 'right-1' : 'left-1'}`} /></div>
                      </div>

                      <button
                        onClick={async () => {
                          if (window.Capacitor && window.Capacitor.isNativePlatform()) {
                            const { LocalNotifications } = await import(/* @vite-ignore */ '@capacitor/local-notifications');
                            await LocalNotifications.schedule({
                              notifications: [{
                                id: 999,
                                title: "My Story Book 🔔",
                                body: "Sistem notifikasi Anda berfungsi dengan baik! ✨",
                                schedule: { at: new Date(Date.now() + 1000) },
                                sound: 'notification.mp3',
                                channelId: 'mystorybook_alerts'
                              }]
                            });
                          } else {
                            setActiveNotifications(prev => [{ id: 'test-' + Date.now(), title: "Notifikasi Aktif!", message: "Sistem notifikasi aplikasi sudah berjalan.", icon: "✅" }, ...prev]);
                          }
                          playSound('success', isSoundOn);
                          showToast("Notifikasi tes terkirim!");
                        }}
                        className="w-full py-4 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-2xl text-[9px] font-black uppercase tracking-widest hover:bg-indigo-100 transition-all flex items-center justify-center gap-2 shadow-sm"
                      >
                        <Bell size={14} /> Tes Notifikasi Mobile
                      </button>
                    </div>
                  </section>

                  {/* --- KATEGORI 3: WIDGET (BARU) --- */}
                  <section className="space-y-4">
                    <div className="flex items-center gap-3 px-2">
                      <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center"><LayoutGrid size={18} /></div>
                      <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Pusat Kontrol Widget</h3>
                    </div>

                    <div className="bg-gradient-to-br from-indigo-600 to-slate-800 rounded-[2.5rem] p-6 shadow-xl text-white space-y-6 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-bl-full -mr-10 -mt-10"></div>

                      <div className="relative z-10">
                        <h4 className="text-sm font-black uppercase tracking-widest mb-1 flex items-center gap-2">Widget Beranda HP <span className="bg-amber-400 text-slate-900 text-[8px] px-2 py-0.5 rounded-full">INSTAN</span></h4>
                        <p className="text-[10px] text-white/70 italic leading-relaxed">Pasang widget secara otomatis tanpa ribet.</p>
                      </div>

                      <div className="grid grid-cols-1 gap-3 relative z-10">
                        <button
                          onClick={async () => {
                            playSound('success', isSoundOn);
                            try {
                              if (window.AndroidBridge?.requestAddWidget) {
                                window.AndroidBridge.requestAddWidget();
                              } else if (window.Capacitor?.isNativePlatform()) {
                                await AndroidWidgetBridge.requestAddWidget();
                              } else {
                                showToast("Fitur instan hanya tersedia di Android.");
                              }
                            } catch (err) {
                              console.error("Widget request failed:", err);
                              showToast("Fitur instan tidak didukung di perangkat ini.");
                            }
                          }}
                          className="w-full py-4 bg-white text-indigo-600 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
                        >
                          <Rocket size={16} /> Pasang Widget Sekarang
                        </button>

                        <details className="p-4 bg-black/20 rounded-2xl border border-white/10 group">
                          <summary className="text-[9px] font-black uppercase flex items-center justify-between cursor-pointer list-none">
                            <span className="flex items-center gap-2"><Info size={12} /> Bantuan Pasang Manual</span>
                            <ChevronDown size={12} className="group-open:rotate-180 transition-transform" />
                          </summary>
                          <ol className="text-[10px] text-white/80 space-y-1.5 list-decimal pl-4 mt-4">
                            <li>Tekan lama area kosong di Beranda HP.</li>
                            <li>Pilih menu <span className="font-bold text-white">Widget</span>.</li>
                            <li>Cari <span className="font-bold text-white">My Story Book</span>.</li>
                            <li>Pilih <span className="font-bold text-amber-300">Jejak Hari Ini</span>.</li>
                          </ol>
                        </details>
                      </div>
                    </div>
                  </section>

                  {/* --- KATEGORI 4: DATA & KEAMANAN --- */}
                  <section className="space-y-4">
                    <div className="flex items-center gap-3 px-2">
                      <div className="w-8 h-8 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center"><Lock size={18} /></div>
                      <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Keamanan & Data</h3>
                    </div>

                    <div className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-slate-100 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button onClick={exportData} className="py-4 bg-slate-800 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 shadow-md"><Download size={14} /> Buat Cadangan</button>
                        <label className="py-4 bg-white border-2 border-slate-200 text-slate-600 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer active:scale-95"><Upload size={14} /> Pulihkan Data Cadangan <input type="file" accept=".json" onChange={importData} className="hidden" /></label>
                      </div>

                      {window.Capacitor && window.Capacitor.isNativePlatform() && (
                        <div className="space-y-3">
                          <button
                            onClick={async () => {
                              showToast("Mencoba pemulihan...");
                              try {
                                const { Preferences } = await import('@capacitor/preferences');
                                const keysToTry = ['local_accounts_v2', 'local_accounts', 'active_account_id_v2', 'life_memories_default', 'life_notes_default', 'life_reminders_default', 'life_timetable_default'];
                                let found = 0;
                                for (const k of keysToTry) {
                                  const { value } = await Preferences.get({ key: k });
                                  if (value) { localStorage.setItem(k, value); found++; }
                                }
                                if (found > 0) { showToast("Data dipulihkan. Memuat ulang..."); setTimeout(() => window.location.reload(), 1000); }
                                else { showToast("Data native tidak ditemukan."); }
                              } catch (e) { showToast("Gagal akses storage."); }
                            }}
                            className="w-full py-4 bg-amber-50 text-amber-600 border border-amber-200 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2"
                          >
                            <RefreshCw size={14} /> Pemulihan Darurat (Native)
                          </button>

                          <button
                            onClick={() => {
                              playSound('success', isSoundOn, '🔔');
                              setActiveNotifications(prev => [{
                                id: 'test-' + Date.now(),
                                type: 'info',
                                title: 'Uji Coba Notifikasi',
                                message: 'Ini adalah pratinjau sistem notifikasi My Story Book. Semuanya berfungsi!',
                                icon: '✨'
                              }, ...prev]);
                              showToast("Notifikasi tes terkirim!");
                            }}
                            className="w-full py-4 bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2"
                          >
                            <Bell size={14} /> Tes Notifikasi In-App
                          </button>
                        </div>
                      )}

                      <div className="pt-4 border-t border-slate-50 space-y-4">
                        <div className="flex justify-between items-center">
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Manajemen Akun Lokal</h4>
                          <button onClick={handleCreateAccount} className="text-indigo-600 text-[10px] font-black uppercase flex items-center gap-1 hover:underline"><UserPlus size={12} /> Tambah</button>
                        </div>
                        <div className="space-y-2">
                          {accounts.map(acc => (
                            <div key={acc.id} className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${acc.id === activeAccountId ? 'bg-indigo-50 border-indigo-100' : 'bg-slate-50 border-transparent hover:border-slate-200'}`}>
                              <div onClick={() => { setActiveAccountId(acc.id); playSound('click', isSoundOn); }} className="flex items-center gap-3 cursor-pointer flex-1">
                                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-xl shadow-sm border border-slate-100">{acc.image ? <img src={acc.image} className="w-full h-full object-cover" /> : acc.avatar}</div>
                                <div className="truncate text-left"><p className="text-xs font-black text-slate-700 truncate">{acc.name}</p><p className="text-[8px] text-slate-400 uppercase tracking-widest">Akun {acc.id === activeAccountId ? 'Aktif' : 'Lokal'}</p></div>
                              </div>
                              {acc.id !== activeAccountId && <button onClick={() => handleDeleteAccount(acc.id)} className="p-2 text-slate-300 hover:text-red-500"><Trash2 size={14} /></button>}
                            </div>
                          ))}
                        </div>

                        <button 
                          onClick={() => {
                            if (confirm("Apakah Anda yakin ingin mengulang perkenalan aplikasi? Data Anda akan tetap aman.")) {
                              localStorage.removeItem('story_book_onboarding');
                              window.location.reload();
                            }
                          }}
                          className="w-full py-3 bg-slate-50 text-slate-400 rounded-xl text-[8px] font-black uppercase tracking-widest border border-dashed border-slate-200 hover:bg-slate-100 hover:text-slate-600 transition-all"
                        >
                          Mulai Ulang Konfigurasi Perkenalan
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* --- KATEGORI 5: SISTEM & PEMBARUAN --- */}
                  <section className="space-y-4">
                    <div className="flex items-center gap-3 px-2">
                      <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center"><Info size={18} /></div>
                      <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Sistem & Aplikasi</h3>
                    </div>

                    <div className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-slate-100 space-y-4">
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-indigo-500 text-white flex items-center justify-center shadow-md shadow-indigo-100"><Rocket size={18} /></div>
                          <div>
                            <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest">Versi Aplikasi</h4>
                            <p className="text-[10px] text-slate-400 font-bold">Build v{APP_VERSION}</p>
                          </div>
                        </div>
                        <button 
                          onClick={() => { checkAppUpdateManual(true); playSound('click', isSoundOn); }}
                          className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-[9px] font-black text-slate-600 uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center gap-2"
                        >
                          <RefreshCw size={12} className="text-indigo-500" /> Cek Update
                        </button>
                      </div>
                      
                      <p className="text-[9px] text-center text-slate-300 font-black uppercase tracking-[0.3em] pt-2">My Story Book • Dibuat dengan ❤️</p>
                    </div>
                  </section>

                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- MODAL FEEDBACK --- */}
        <AnimatePresence>
          {isFeedbackOpen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[80] flex items-end sm:items-center justify-center p-4">
              <motion.div initial={{ scale: 0.95, y: 50 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 50 }} className="bg-white rounded-[2rem] p-6 sm:p-8 w-full max-w-md shadow-2xl border border-white/40">
                <div className="flex justify-between items-center mb-6"><h3 className="font-black text-slate-800 text-lg flex items-center gap-2"><Sparkles size={20} className="text-amber-500" /> Kirim Umpan Balik</h3><button onClick={() => setIsFeedbackOpen(false)} className="p-2 bg-slate-100 rounded-full text-slate-400 hover:bg-red-100 hover:text-red-500 transition-all"><X size={16} /></button></div>

                <div className="mb-5">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Seberapa puas Anda?</p>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map(star => (<button key={star} type="button" onClick={() => { setFeedbackRating(star); playSound('click', isSoundOn); }} className={`text-3xl transition-all ${star <= feedbackRating ? 'text-amber-400 scale-110 drop-shadow-sm' : 'text-slate-300 hover:text-amber-300'}`}>★</button>))}
                    {feedbackRating > 0 && (<span className="text-xs font-black text-slate-500 ml-2">{feedbackRating === 5 ? 'Sempurna!' : feedbackRating === 4 ? 'Bagus' : feedbackRating === 3 ? 'Cukup' : feedbackRating === 2 ? 'Biasa' : 'Buruk'}</span>)}
                  </div>
                </div>

                <div className="mb-6"><textarea value={feedbackMessage} onChange={(e) => setFeedbackMessage(e.target.value)} placeholder="Tulis saran, kritik, atau bug yang Anda temui..." rows={4} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs outline-none focus:border-indigo-400 resize-none" /></div>

                <a href={`mailto:${CONTACT_EMAIL}?subject=Umpan%20Balik%20My%20Story%20Book%20v${APP_VERSION}&body=${encodeURIComponent(`Halo,\n\nSaya ingin memberikan masukan untuk aplikasi My Story Book.\n\nRating: ${feedbackRating > 0 ? '★'.repeat(feedbackRating) + '☆'.repeat(5 - feedbackRating) : 'Belum dirating'}\n\nPesan:\n${feedbackMessage || '-'}\n\nTerima kasih telah membuat aplikasi yang hebat!`)}`} onClick={(e) => { if (feedbackMessage.trim() === '') { e.preventDefault(); showToast('Silakan tulis pesan terlebih dahulu.'); return; } playSound('success', isSoundOn); setIsFeedbackOpen(false); setFeedbackRating(0); setFeedbackMessage(''); }} className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-xl ${feedbackMessage.trim() === '' ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white active:scale-95'}`}><Send size={16} /> Kirim via Email</a>
                <p className="text-[8px] text-slate-400 mt-3 text-center">* Aplikasi email bawaan perangkat akan terbuka</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isDetailOpen && selectedItem && !isFullscreen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-900/80 z-[60] flex items-center justify-center p-0 sm:p-6 overflow-hidden">
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 25 }} ref={modalRef} className="bg-white/90 backdrop-blur-md w-full sm:max-w-4xl max-w-full h-full sm:h-auto sm:max-h-[85vh] sm:rounded-[3rem] overflow-hidden shadow-2xl flex flex-col md:flex-row relative border border-white/40">
                <button onClick={() => setIsDetailOpen(false)} className="absolute top-4 sm:top-6 right-4 sm:right-6 z-[70] bg-white/20 backdrop-blur-md hover:bg-red-500 p-2 sm:p-2.5 rounded-full text-white transition-all shadow-lg border border-white/40"><X size={18} className="sm:w-5 sm:h-5" /></button>

                {(() => {
                  const mediaList = selectedItem.media || (selectedItem.images ? selectedItem.images.map(img => ({ type: 'image', src: img, thumbnail: img })) : (selectedItem.image ? [{ type: 'image', src: selectedItem.image, thumbnail: selectedItem.image }] : []));
                  if (mediaList.length === 0 && !selectedItem.drawImage) return null;
                  return (
                    <div className="w-full md:w-1/2 h-64 sm:h-72 md:h-auto bg-slate-900 relative shrink-0 group flex items-center justify-center overflow-hidden">
                      {mediaList[currentImgIndex]?.type === 'video' ? (<video src={mediaList[currentImgIndex].src} controls className="w-full h-full object-cover sm:object-contain transition-all duration-300" />) : (<img src={mediaList[currentImgIndex]?.src || selectedItem.drawImage} alt={String(selectedItem.title)} className={`w-full h-full transition-all duration-300 ${selectedItem.drawImage ? 'object-contain bg-slate-100 p-4' : 'object-cover'}`} />)}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                      <button onClick={() => setIsFullscreen(true)} className="absolute top-4 sm:top-6 left-4 sm:left-6 z-[70] bg-black/40 backdrop-blur-md hover:bg-black/60 p-2 sm:p-2.5 rounded-full text-white transition-all shadow-lg border border-white/20 opacity-100 sm:opacity-0 group-hover:opacity-100 pointer-events-auto"><Maximize2 size={16} className="sm:w-[18px] sm:h-[18px]" /></button>
                      {mediaList.length > 1 && (
                        <>
                          <button onClick={(e) => { e.stopPropagation(); setCurrentImgIndex(prev => prev > 0 ? prev - 1 : mediaList.length - 1); }} className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/40 backdrop-blur-md hover:bg-black/60 p-2 rounded-full text-white transition-all shadow-lg border border-white/20 opacity-100 sm:opacity-0 group-hover:opacity-100 z-[70] pointer-events-auto"><ChevronLeft size={20} /></button>
                          <button onClick={(e) => { e.stopPropagation(); setCurrentImgIndex(prev => prev < mediaList.length - 1 ? prev + 1 : 0); }} className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/40 backdrop-blur-md hover:bg-black/60 p-2 rounded-full text-white transition-all shadow-lg border border-white/20 opacity-100 sm:opacity-0 group-hover:opacity-100 z-[70] pointer-events-auto"><ChevronRight size={20} /></button>
                          <div className="absolute bottom-16 sm:bottom-20 left-0 right-0 flex justify-center gap-1.5 z-50 pointer-events-none">{mediaList.map((_, idx) => (<div key={idx} className={`h-1.5 rounded-full transition-all ${idx === currentImgIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/50'}`} />))}</div>
                        </>
                      )}
                      <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-6 flex items-center gap-3 sm:gap-4 z-50 pointer-events-none">
                        <div className="text-4xl sm:text-6xl drop-shadow-2xl">{String(selectedItem.mood)}</div>
                        {selectedItem.isFavorite && <div className="bg-amber-400 p-1.5 sm:p-2 rounded-full border-2 border-white text-white shadow-xl"><Star size={14} className="sm:w-[18px] sm:h-[18px]" fill="currentColor" /></div>}
                      </div>
                    </div>
                  );
                })()}

                <div className={`flex-1 p-6 sm:p-8 md:p-12 overflow-y-auto hide-scrollbar flex flex-col ${selectedItem.color || 'bg-transparent'}`}>
                  <div className="flex justify-between items-start sm:items-center mb-6 sm:mb-8 pr-12 sm:pr-14 pt-8 sm:pt-4">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className={`${selectedItem.type === 'memory' ? theme.accent : selectedItem.type === 'reminder' ? theme.accent : theme.accent} p-2 sm:p-2.5 rounded-xl sm:rounded-2xl text-white shadow-lg transition-all-1000`}>{selectedItem.type === 'memory' ? <Sparkles size={16} className="sm:w-5 sm:h-5" /> : selectedItem.type === 'reminder' ? <Bell size={16} className="sm:w-5 sm:h-5" /> : <Edit size={16} className="sm:w-5 sm:h-5" />}</div>
                      <div className="flex flex-col"><span className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">Arsip My Story Book</span><span className={`text-[7px] sm:text-[8px] font-bold ${theme.text} uppercase tracking-widest`}>{selectedItem.type === 'memory' ? String(selectedItem.category) : selectedItem.type === 'reminder' ? 'Pengingat' : 'Catatan Pribadi'}</span></div>
                    </div>
                    <div className="flex gap-1.5 sm:gap-2 flex-wrap justify-end">
                      <button onClick={() => handlePrepareShare(selectedItem)} className={`p-2 sm:p-2.5 bg-white/60 hover:bg-slate-50 ${theme.text} rounded-lg sm:rounded-xl border border-white/40 shadow-sm transition-all`}><Share2 size={14} className="sm:w-[18px] sm:h-[18px]" /></button>
                      <button onClick={() => handleEdit(selectedItem)} className={`p-2 sm:p-2.5 bg-white/60 hover:bg-slate-50 ${theme.text} rounded-lg sm:rounded-xl border border-white/40 shadow-sm`}><Edit size={14} className="sm:w-[18px] sm:h-[18px]" /></button>
                      <button onClick={(e) => requestDelete(e, selectedItem.id, selectedItem.type)} className="p-2 sm:p-2.5 bg-white/60 hover:bg-red-50 text-red-500 rounded-lg sm:rounded-xl shadow-sm border border-white/40 transition-all text-red-500"><Trash2 size={14} className="sm:w-[18px] sm:h-[18px]" /></button>
                    </div>
                  </div>
                  <h2 className="text-2xl sm:text-3xl md:text-5xl font-serif font-black text-slate-800 mb-6 sm:mb-8 italic leading-tight">{String(selectedItem.title)}</h2>
                  <div className="flex items-center gap-4 text-slate-400 mb-8 border-b border-white/30 pb-6"><div className="flex items-center gap-2"><Calendar size={16} className={theme.text} /><span className="font-black text-xs tracking-widest">{selectedItem.date || new Date(selectedItem.createdAt).toLocaleDateString()}</span></div>{selectedItem.mood && <div className={`flex items-center gap-2 ${theme.text} font-black text-[9px] uppercase tracking-widest`}>{String(selectedItem.mood)} Suasana Hati</div>}</div>
                  <div className="flex-1 relative">
                    {!selectedItem.image && !selectedItem.drawImage && selectedItem.mood && <div className="absolute -left-4 sm:-left-8 top-0 text-5xl sm:text-7xl opacity-10 select-none pointer-events-none">{String(selectedItem.mood)}</div>}
                    {selectedItem.drawImage && <div className="w-full bg-white/60 rounded-2xl overflow-hidden shadow-sm border border-white/40 mb-6 relative z-10 p-2"><img src={selectedItem.drawImage} alt="Coretan Catatan" className="w-full h-auto object-contain" /></div>}
                    {(selectedItem.content || selectedItem.type !== 'memory') && <p className={`text-slate-700 text-sm sm:text-base md:text-lg font-serif italic leading-relaxed whitespace-pre-wrap opacity-90 relative z-10 first-letter:text-3xl sm:first-letter:text-4xl first-letter:${theme.text} first-letter:font-black first-letter:mr-1.5 sm:first-letter:mr-2 first-letter:float-left mt-2`}>{selectedItem.content || (selectedItem.drawImage ? "" : "Momen ini tersimpan abadi...")}</p>}
                    {selectedItem.type === 'memory' && (<div className="mt-5 sm:mt-6 flex items-start gap-3 p-3 sm:p-4 bg-slate-50/50 rounded-2xl border border-slate-100"><Quote size={16} className={`shrink-0 opacity-40 ${theme.text} mt-0.5`} /><p className="text-slate-500 text-[10px] sm:text-xs italic leading-relaxed">{getDynamicFallbackDescription(selectedItem)}</p></div>)}
                  </div>
                  <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-white/30 flex justify-between items-center">
                    <div className="flex items-center gap-3 sm:gap-4"><div className="w-10 h-10 sm:w-12 sm:h-12 rounded-[1rem] sm:rounded-[1.2rem] bg-white/60 flex items-center justify-center text-xl sm:text-2xl shadow-inner border border-white/40">👣</div><div className="flex flex-col"><p className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-slate-400">Tercatat Pada</p><p className="text-[9px] sm:text-[10px] font-bold text-slate-600">{new Date(selectedItem.createdAt).toLocaleString('id-ID', { dateStyle: 'long' })}</p></div></div>
                    <button onClick={() => handlePrepareShare(selectedItem)} className={`px-6 sm:px-8 py-3 sm:py-4 ${theme.accent} rounded-xl sm:rounded-2xl shadow-xl text-[9px] sm:text-[10px] font-black text-white uppercase tracking-[0.2em] hover:opacity-90 hover:-translate-y-0.5 transition-all`}>{isSharing ? 'MENYIAPKAN...' : 'BAGIKAN JEJAK'}</button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- SHARE CARD TEMPLATE (HIDDEN) --- */}
        <div style={{ position: 'absolute', top: 0, left: 0, zIndex: -9999, opacity: 0.01, pointerEvents: 'none' }}>
          <div ref={shareCardRef} className={`relative overflow-hidden ${isDarkMode ? 'bg-[#0f172a]' : 'bg-slate-50'}`} style={{ width: '1200px', height: '630px', fontFamily: 'serif' }}>
            {selectedItem && (
              <>
                {/* Background Mesh Gradients */}
                <div className={`absolute top-[-10%] left-[-10%] w-[80%] h-[80%] rounded-full blur-[150px] opacity-30 ${theme.orb1 || 'bg-indigo-500'}`}></div>
                <div className={`absolute bottom-[-10%] right-[-10%] w-[70%] h-[70%] rounded-full blur-[130px] opacity-20 ${theme.orb2 || 'bg-rose-400'}`}></div>
                <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40%] h-[80%] blur-[120px] opacity-10 ${theme.accent || 'bg-white'}`}></div>
                <div className={`absolute inset-0 ${isDarkMode ? 'opacity-[0.03]' : 'opacity-10'}`} style={{ backgroundImage: 'radial-gradient(#94a3b8 1.5px, transparent 1.5px)', backgroundSize: '48px 48px' }}></div>
                
                {/* Partikel Mood dalam Kartu */}
                <MoodParticles mood={selectedItem.mood} isLocal={true} perfMode={perfMode} />

                <div className="relative z-10 w-full h-full p-16 flex gap-16 items-center">
                  {(selectedItem.media?.[0]?.src || selectedItem.image || selectedItem.drawImage) ? (
                    <>
                      {/* Left Side: Image */}
                      <div className="flex-1 h-[500px] relative">
                        <div className={`w-full h-full rounded-[3.5rem] overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.6)] border-[12px] ${isDarkMode ? 'border-slate-800/80' : 'border-white'} relative z-10`}>
                          <img 
                            src={selectedItem.media?.[0]?.src || selectedItem.image || selectedItem.drawImage} 
                            className={`w-full h-full ${selectedItem.drawImage ? 'object-contain p-12 bg-white' : 'object-cover'}`} 
                            alt="ShareContent" 
                          />
                        </div>
                        {/* Tanggal Minimalis (Tanpa Background) */}
                        <div className="absolute -bottom-2 -left-2 z-20 flex flex-col items-start px-4">
                          <span className={`text-[10px] font-black uppercase tracking-[0.4em] ${theme.text} mb-0.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]`}>Tercatat Pada</span>
                          <span className={`text-lg font-black tracking-widest ${isDarkMode ? 'text-white' : 'text-slate-800'} drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]`}>
                            {selectedItem.date || new Date(selectedItem.createdAt).toLocaleDateString('id-ID', { dateStyle: 'long' })}
                          </span>
                        </div>
                        <div className={`absolute inset-4 blur-[60px] opacity-30 ${theme.orb1 || 'bg-indigo-500'} -z-10`}></div>
                      </div>

                      {/* Right Side: Content */}
                      <div className={`flex-1 h-[500px] ${isDarkMode ? 'bg-slate-900/40 border-white/5' : 'bg-white/60 border-white'} backdrop-blur-3xl rounded-[3.5rem] p-12 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.4)] border-2 flex flex-col relative`}>
                        <div className="flex items-center justify-between mb-8">
                          <div className="flex items-center gap-4">
                            <span className="text-6xl drop-shadow-2xl">{String(selectedItem.mood)}</span>
                            <div className="h-10 w-[2px] bg-slate-400/20 mx-2"></div>
                            <span className={`px-6 py-2 ${isDarkMode ? 'bg-white/5 text-slate-300' : 'bg-slate-100 text-slate-500'} rounded-full font-black text-[10px] uppercase tracking-[0.25em] border border-white/10`}>
                              {String(selectedItem.category || 'Momen')}
                            </span>
                          </div>
                          <div className={`w-12 h-12 rounded-2xl ${isDarkMode ? 'bg-white/5' : 'bg-slate-50'} flex items-center justify-center border border-white/10 shadow-inner`}>
                            <Quote size={20} className={theme.text} />
                          </div>
                        </div>
                        <h2 className={`text-[2.8rem] font-black font-serif ${isDarkMode ? 'text-white' : 'text-slate-800'} leading-[1.1] mb-6 line-clamp-2 italic`}>
                          {String(selectedItem.title)}
                        </h2>
                        <div className={`w-20 h-1.5 rounded-full mb-8 shadow-sm opacity-60 ${theme.accent || 'bg-indigo-500'}`}></div>
                        <p className={`text-2xl ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} font-serif italic leading-relaxed line-clamp-3 opacity-90 pr-4`}>
                          "{String(selectedItem.content || 'Momen indah yang tersimpan abadi dalam jejak langkah...')}"
                        </p>
                        <div className={`mt-auto pt-8 border-t-2 border-dashed ${isDarkMode ? 'border-white/10' : 'border-slate-200'} flex justify-between items-center`}>
                          <div className="flex items-center gap-4">
                            <div className={`w-14 h-14 ${isDarkMode ? 'bg-indigo-500' : 'bg-slate-900'} rounded-[1.2rem] flex items-center justify-center text-white font-black text-2xl shadow-xl`}>JL</div>
                            <div>
                              <p className={`font-black ${isDarkMode ? 'text-white' : 'text-slate-800'} text-xl leading-none tracking-tight`}>My Story Book</p>
                              <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] mt-1.5">Arsip Kenangan</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className={`w-full h-full ${isDarkMode ? 'bg-slate-900/60 border-white/5' : 'bg-white/80 border-white'} backdrop-blur-3xl rounded-[4rem] p-20 shadow-[0_50px_120px_-30px_rgba(0,0,0,0.5)] border-4 flex flex-col items-center justify-center text-center relative`}>
                      <div className="absolute top-12 left-12 opacity-10"><Quote size={80} className={theme.text} /></div>
                      <div className="flex items-center gap-8 mb-12">
                        <span className="text-[7rem] drop-shadow-2xl animate-bounce-slow">{String(selectedItem.mood)}</span>
                        <span className={`px-10 py-4 ${isDarkMode ? 'bg-white/5 text-slate-300' : 'bg-slate-100 text-slate-600'} rounded-full font-black text-xl uppercase tracking-[0.3em] border border-white/10 shadow-xl`}>
                          {String(selectedItem.category || 'Pikiran')}
                        </span>
                      </div>
                      <h2 className={`text-[5.5rem] font-black font-serif ${isDarkMode ? 'text-white' : 'text-slate-800'} leading-[1] mb-10 max-w-5xl line-clamp-2 italic`}>
                        {String(selectedItem.title)}
                      </h2>
                      <div className={`w-48 h-3 rounded-full mb-12 opacity-50 ${theme.accent || 'bg-indigo-500'}`}></div>
                      <p className={`text-[2.6rem] ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} font-serif italic leading-relaxed max-w-4xl line-clamp-3 opacity-90`}>
                        "{String(selectedItem.content || 'Cerita ini adalah bagian dari jejak langkahku...')}"
                      </p>
                      <div className={`absolute bottom-20 left-20 right-20 pt-12 border-t-2 border-dashed ${isDarkMode ? 'border-white/10' : 'border-slate-200'} flex justify-between items-center px-10`}>
                        <div className={`text-2xl ${theme.text} font-black tracking-[0.4em] uppercase opacity-60`}>
                          {selectedItem.date || new Date(selectedItem.createdAt).toLocaleDateString('id-ID', { dateStyle: 'long' })}
                        </div>
                        <div className="flex items-center gap-6">
                          <div className={`w-20 h-20 ${isDarkMode ? 'bg-indigo-500' : 'bg-slate-900'} rounded-[1.5rem] flex items-center justify-center text-white font-black text-4xl shadow-2xl`}>JL</div>
                          <div className="text-left">
                            <p className={`font-black ${isDarkMode ? 'text-white' : 'text-slate-800'} text-3xl leading-none`}>My Story Book</p>
                            <p className="text-sm text-slate-500 font-black uppercase tracking-widest mt-2">Personal Journey Archive</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>


        {/* --- MODAL INBOX NOTIFIKASI --- */}
        <AnimatePresence>
          {isInboxOpen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[250] flex items-end sm:items-center justify-center p-0 sm:p-4">
              <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }} className="bg-white w-full max-w-lg sm:rounded-[2.5rem] rounded-t-[2.5rem] flex flex-col max-h-[85vh] overflow-hidden shadow-2xl border-t sm:border border-white/20">
                <div className="p-6 sm:p-8 flex justify-between items-center border-b border-slate-50 shrink-0">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-black font-serif text-slate-800">Pusat Kabar</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Riwayat Pemberitahuan Jejakmu</p>
                  </div>
                  <button onClick={() => setIsInboxOpen(false)} className="p-3 bg-slate-100 rounded-full text-slate-500 hover:bg-red-100 hover:text-red-500 transition-all"><X size={20} /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 hide-scrollbar">
                  {notificationHistory.length === 0 ? (
                    <div className="py-20 text-center opacity-40">
                      <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                        <Bell size={40} />
                      </div>
                      <p className="font-serif italic text-base text-slate-500">"Kotak suratmu sedang kosong. Setiap kabar baik akan muncul di sini."</p>
                    </div>
                  ) : (
                    notificationHistory.map((notif, idx) => (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        key={`${notif.id}-${notif.timestamp}`}
                        onClick={() => {
                          if (notif.data) {
                            setSelectedItem(notif.data);
                            setIsDetailOpen(true);
                            setIsInboxOpen(false);
                          }
                        }}
                        className={`p-4 rounded-2xl border transition-all flex gap-4 ${notif.data ? 'cursor-pointer hover:border-indigo-200 hover:bg-indigo-50/30' : 'bg-slate-50/50 border-transparent'}`}
                      >
                        <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-2xl border border-slate-100 shrink-0">{notif.icon || '🔔'}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="font-black text-slate-800 text-sm truncate">{notif.title}</h4>
                            <span className="text-[8px] font-bold text-slate-400 uppercase whitespace-nowrap ml-2">{new Date(notif.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">{notif.message}</p>
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-2">{new Date(notif.timestamp).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</p>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>

                {notificationHistory.length > 0 && (
                  <div className="p-6 border-t border-slate-50 shrink-0">
                    <button onClick={() => { setNotificationHistory([]); playSound('click', isSoundOn); }} className="w-full py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] hover:text-red-500 transition-all flex items-center justify-center gap-2">
                      <Trash2 size={14} /> Bersihkan Semua Riwayat
                    </button>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- RECAP ULANG TAHUN OVERLAY --- */}
        <AnimatePresence>
          {isRecapOpen && renderBirthdayRecap()}
        </AnimatePresence>

        {/* --- ALARM MODAL --- */}
        <AnimatePresence>
          {activeAlarm && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-red-950/95 backdrop-blur-md z-[9999] flex flex-col items-center justify-center p-6 text-center">
              <motion.div animate={{ scale: [1, 1.2, 1], rotate: [0, -10, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 1 }} className="w-32 h-32 bg-red-500 rounded-full flex items-center justify-center shadow-[0_0_100px_rgba(239,68,68,0.8)] mb-8">
                <Bell size={64} className="text-white" />
              </motion.div>
              <h1 className="text-4xl sm:text-5xl font-black text-white uppercase tracking-widest mb-4">ALARM</h1>
              <p className="text-xl sm:text-2xl font-bold text-red-200 mb-2">{activeAlarm.title}</p>
              <p className="text-sm text-red-300 mb-16">{activeAlarm.content || "Tenggat waktu sudah tiba!"}</p>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { setActiveAlarm(null); playSound('click', isSoundOn); }}
                className="w-full max-w-xs py-5 bg-white text-red-600 rounded-full font-black text-lg uppercase tracking-widest shadow-[0_10px_30px_rgba(255,255,255,0.2)]"
              >
                Matikan Alarm
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- MODAL PANDUAN IZIN LANJUTAN (ANDROID) --- */}
        <AnimatePresence>
          {showPermissionGuide && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-md">
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="bg-white rounded-[3rem] w-full max-w-md p-8 shadow-2xl relative overflow-hidden border border-white/20">
                <div className="absolute top-0 right-0 p-8 opacity-5 text-slate-900">
                  <Bell size={120} />
                </div>

                <h3 className="text-2xl font-black font-serif text-slate-800 mb-2">Izin Lanjutan</h3>
                <p className="text-slate-500 text-[10px] mb-8 leading-relaxed font-bold uppercase tracking-widest">Penting untuk Alarm & Pengingat</p>

                <div className="space-y-4 relative z-10">
                  <div className={`p-4 rounded-[2rem] border transition-all ${permStatus.notifications === 'granted' ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-100'}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${permStatus.notifications === 'granted' ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}><Bell size={20} /></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-800">Notifikasi</p>
                        <p className="text-[10px] text-slate-500 truncate">Menampilkan pesan pengingat.</p>
                      </div>
                      {permStatus.notifications !== 'granted' ? (
                        <button onClick={handleRequestNotif} className="px-4 py-2 bg-indigo-500 text-white text-[9px] font-black uppercase rounded-xl">Aktifkan</button>
                      ) : (
                        <CheckCircle size={20} className="text-emerald-500" />
                      )}
                    </div>
                  </div>

                  <div className={`p-4 rounded-[2rem] border transition-all ${permStatus.exactAlarm ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-100'}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${permStatus.exactAlarm ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}><Clock size={20} /></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-800">Alarm Tepat</p>
                        <p className="text-[10px] text-slate-500 truncate">Izin menjadwalkan alarm akurat.</p>
                      </div>
                      {!permStatus.exactAlarm ? (
                        <button onClick={handleRequestExactAlarm} className="px-4 py-2 bg-indigo-500 text-white text-[9px] font-black uppercase rounded-xl">Setel</button>
                      ) : (
                        <CheckCircle size={20} className="text-emerald-500" />
                      )}
                    </div>
                  </div>

                  <div className={`p-4 rounded-[2rem] border transition-all ${permStatus.overlay ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-100'}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${permStatus.overlay ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}><Maximize2 size={20} /></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-800">Tampil Diatas</p>
                        <p className="text-[10px] text-slate-500 truncate">Membuka paksa layar alarm.</p>
                      </div>
                      {!permStatus.overlay ? (
                        <button onClick={handleRequestOverlay} className="px-4 py-2 bg-indigo-500 text-white text-[9px] font-black uppercase rounded-xl">Setel</button>
                      ) : (
                        <CheckCircle size={20} className="text-emerald-500" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 mt-8">
                  <button onClick={() => { setDontShowPermissionGuide(true); localStorage.setItem('dont_show_perm_guide', 'true'); setShowPermissionGuide(false); playSound('click', isSoundOn); }} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-bold text-[9px] uppercase tracking-wider">Jangan Ingatkan</button>
                  <button onClick={() => { setShowPermissionGuide(false); checkAdvancedPermissions(); playSound('click', isSoundOn); }} className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl">Tutup</button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* === LOCK SCREEN OVERLAY === */}
        <AnimatePresence>
          {isLocked && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              className="fixed inset-0 bg-slate-900 z-[9999] flex flex-col items-center justify-center p-8 select-none"
            >
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className={`absolute top-[-10%] left-[-10%] w-[80%] h-[80%] rounded-full blur-[120px] opacity-20 ${theme.orb1}`}></div>
                <div className={`absolute bottom-[-10%] right-[-10%] w-[80%] h-[80%] rounded-full blur-[120px] opacity-20 ${theme.orb2}`}></div>
              </div>

              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }}
                className="relative z-10 flex flex-col items-center w-full max-w-xs"
              >
                <div className="w-20 h-20 bg-white/10 backdrop-blur-xl rounded-[2.5rem] flex items-center justify-center mb-8 border border-white/20 shadow-2xl">
                  <Lock size={32} className="text-white animate-pulse" />
                </div>

                <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-2">Terproteksi</h2>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-10">Masukkan PIN Keamanan</p>

                <div className="flex gap-4 mb-12">
                  {[0, 1, 2, 3].map((i) => (
                    <motion.div 
                      key={i}
                      animate={pinError ? { x: [0, -10, 10, -10, 10, 0] } : {}}
                      transition={{ duration: 0.4 }}
                      className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${pinInput.length > i ? 'bg-white border-white scale-125 shadow-[0_0_15px_rgba(255,255,255,0.5)]' : 'border-white/20'}`}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-6 w-full">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                    <button 
                      key={num} 
                      onClick={() => {
                        if (pinInput.length < 4) {
                          const newVal = pinInput + num;
                          setPinInput(newVal);
                          playSound('click', isSoundOn);
                          if (newVal.length === 4) handleUnlock(newVal);
                        }
                      }}
                      className="w-16 h-16 rounded-full bg-white/5 hover:bg-white/10 active:scale-90 transition-all flex items-center justify-center text-xl font-black text-white border border-white/5"
                    >
                      {num}
                    </button>
                  ))}
                  <div />
                  <button 
                    onClick={() => {
                      if (pinInput.length < 4) {
                        const newVal = pinInput + '0';
                        setPinInput(newVal);
                        playSound('click', isSoundOn);
                        if (newVal.length === 4) handleUnlock(newVal);
                      }
                    }}
                    className="w-16 h-16 rounded-full bg-white/5 hover:bg-white/10 active:scale-90 transition-all flex items-center justify-center text-xl font-black text-white border border-white/5"
                  >
                    0
                  </button>
                  <button 
                    onClick={() => {
                      setPinInput(pinInput.slice(0, -1));
                      playSound('click', isSoundOn);
                    }}
                    className="w-16 h-16 rounded-full flex items-center justify-center text-white/40 active:scale-90 transition-all"
                  >
                    <X size={24} />
                  </button>
                </div>

                {pinError && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8 text-rose-500 text-[10px] font-black uppercase tracking-widest">PIN Salah, Coba Lagi</motion.p>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
