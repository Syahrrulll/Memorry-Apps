import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Camera, Heart, Plus, Image as ImageIcon, BookHeart, X, Save, 
  Calendar, Sparkles, Star, Maximize2, Search, Edit3, Trash2, 
  Smile, HeartHandshake, Share2, Filter, ArrowUpDown, Quote,
  HeartIcon, Music, Volume2, VolumeX, Clock, Target, BarChart3,
  CheckCircle2, Circle, MessageSquareQuote, Briefcase, GraduationCap,
  Users, Activity, CloudRain, Lightbulb, Coffee, Lock, Unlock,
  Download, Upload, Settings, Info, UserCircle, Check, UserPlus,
  Users2, RefreshCw, CameraIcon, NotebookPen, PenTool, Pin, Bell, AlertCircle,
  Gift, Type, Palette, ChevronRight, ChevronLeft, PartyPopper, LayoutGrid, Crown,
  PlayCircle, Film, ChevronDown, Share, Send, Download as DownloadIcon, AlertTriangle, ArrowRight, Undo, Rocket, Crop, Play, Pause, Music4, Home, CalendarDays, SkipForward, Clock3, MapPin, Sparkle, ListTodo, Compass
} from 'lucide-react';

// --- VERSI APLIKASI SAAT INI ---
const APP_VERSION = "1.0.2";

// --- LINK CEK UPDATE DARI GITHUB GIST ---
const UPDATE_JSON_URL = "https://gist.githubusercontent.com/Syahrrulll/a8ef3449ce95472e6bb3a5300bee66f4/raw/my-story-book.json"; 

const customStyles = `
  * {
    -webkit-tap-highlight-color: transparent;
    -webkit-touch-callout: none;
  }
  body {
    user-select: none;
    -webkit-user-select: none;
  }
  input, textarea {
    user-select: auto;
    -webkit-user-select: auto;
  }
  @keyframes float {
    0% { transform: translateY(105vh) scale(0.5) rotate(0deg); opacity: 0; }
    20% { opacity: 0.6; }
    80% { opacity: 0.4; }
    100% { transform: translateY(-10vh) scale(1.2) rotate(360deg); opacity: 0; }
  }
  .particle {
    position: absolute;
    animation: float linear infinite;
    pointer-events: none;
    will-change: transform, opacity;
  }
  .glass-nav {
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }
  .hide-scrollbar::-webkit-scrollbar {
    display: none;
  }
  .transition-all-1000 {
    transition: all 1000ms cubic-bezier(0.4, 0, 0.2, 1);
  }
  .note-card-shadow {
    box-shadow: 0 10px 40px -10px rgba(0,0,0,0.08), 0 0 20px -5px rgba(0,0,0,0.05);
  }
  .animate-spin-slow {
    animation: spin 8s linear infinite;
  }
  input[type=range]::-webkit-slider-thumb {
    -webkit-appearance: none;
    height: 16px; width: 16px;
    border-radius: 50%;
    background: #6366f1;
    cursor: pointer;
    margin-top: -6px;
  }
  input[type=range]::-webkit-slider-runnable-track {
    width: 100%; height: 4px;
    cursor: pointer;
    background: #e2e8f0;
    border-radius: 2px;
  }
`;

// --- INDEXEDDB UTILITIES UNTUK MUSIK ---
const DB_NAME = 'MyStoryBookMusic';
const DB_VERSION = 1;
const STORE_NAME = 'songs';
const ORDER_KEY = 'playlist_order';

function openMusicDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('playlist_order')) {
        db.createObjectStore('playlist_order', { keyPath: 'key' });
      }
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
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
};

const base64ToBlob = (base64, type = 'audio/mpeg') => {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type });
};

async function saveSongFileToAppStorage(id, file) {
  const { Filesystem, Directory } = await import('@capacitor/filesystem');
  const arrayBuffer = await file.arrayBuffer();
  const base64Data = arrayBufferToBase64(arrayBuffer);
  const safeName = file.name.replace(/[\\/:"*?<>|]+/g, '_');
  const path = `music/${id}_${safeName}`;
  await Filesystem.writeFile({
    path,
    data: base64Data,
    directory: Directory.Data
  });
  return path;
}

async function readSongFileFromAppStorage(filePath, mime = 'audio/mpeg') {
  try {
    const { Filesystem, Directory } = await import('@capacitor/filesystem');
    const result = await Filesystem.readFile({ path: filePath, directory: Directory.Data });
    return URL.createObjectURL(base64ToBlob(result.data, mime));
  } catch (err) {
    console.warn('Gagal baca file musik dari storage:', err);
    return null;
  }
}

async function loadPlaylistFromDB() {
  const db = await openMusicDB();
  const tx = db.transaction(STORE_NAME, 'readonly');
  const store = tx.objectStore(STORE_NAME);
  
  // ambil semua lagu
  const songs = await new Promise((resolve, reject) => {
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = reject;
  });
  
  // ambil urutan playlist (array id)
  const orderTx = db.transaction('playlist_order', 'readonly');
  const orderStore = orderTx.objectStore('playlist_order');
  const orderData = await new Promise((resolve) => {
    const req = orderStore.get(ORDER_KEY);
    req.onsuccess = () => resolve(req.result ? req.result.ids : []);
    req.onerror = () => resolve([]);
  });
  
  // Susun playlist sesuai urutan
  const playlist = [];
  for (const id of orderData) {
    const song = songs.find(s => s.id === id);
    if (song) {
      let blobUrl = null;
      if (song.data) {
        const blob = new Blob([song.data], { type: song.mime || 'audio/mpeg' });
        blobUrl = URL.createObjectURL(blob);
      } else if (song.filePath) {
        blobUrl = await readSongFileFromAppStorage(song.filePath, song.mime);
      }
      if (blobUrl) playlist.push({ id: song.id, name: song.name, blobUrl });
    }
  }
  // tambahkan lagu yang tidak ada di order (fallback)
  for (const song of songs) {
    if (!playlist.some(p => p.id === song.id)) {
      let blobUrl = null;
      if (song.data) {
        const blob = new Blob([song.data], { type: song.mime || 'audio/mpeg' });
        blobUrl = URL.createObjectURL(blob);
      } else if (song.filePath) {
        blobUrl = await readSongFileFromAppStorage(song.filePath, song.mime);
      }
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
  if (filePath) {
    payload.filePath = filePath;
  } else {
    payload.data = arrayBuffer;
  }
  await new Promise((resolve, reject) => {
    const req = store.put(payload);
    req.onsuccess = resolve;
    req.onerror = reject;
  });

  // update urutan playlist
  const orderStore = tx.objectStore('playlist_order');
  let order = await new Promise((resolve) => {
    const req = orderStore.get(ORDER_KEY);
    req.onsuccess = () => resolve(req.result ? req.result.ids : []);
    req.onerror = () => resolve([]);
  });
  order.push(id);
  await new Promise((resolve) => {
    const req = orderStore.put({ key: ORDER_KEY, ids: order });
    req.onsuccess = resolve;
  });
  await tx.done;
}

async function deleteSongFromDB(id) {
  const db = await openMusicDB();
  const tx = db.transaction([STORE_NAME, 'playlist_order'], 'readwrite');
  const store = tx.objectStore(STORE_NAME);

  const song = await new Promise((resolve, reject) => {
    const req = store.get(id);
    req.onsuccess = () => resolve(req.result);
    req.onerror = reject;
  });

  if (song?.filePath) {
    try {
      const { Filesystem, Directory } = await import('@capacitor/filesystem');
      await Filesystem.deleteFile({ path: song.filePath, directory: Directory.Data });
    } catch (err) {
      console.warn('Gagal menghapus file musik native:', err);
    }
  }

  await new Promise((resolve, reject) => {
    const req = store.delete(id);
    req.onsuccess = resolve;
    req.onerror = reject;
  });
  // update urutan
  const orderStore = tx.objectStore('playlist_order');
  let order = await new Promise((resolve) => {
    const req = orderStore.get(ORDER_KEY);
    req.onsuccess = () => resolve(req.result ? req.result.ids : []);
    req.onerror = () => resolve([]);
  });
  order = order.filter(i => i !== id);
  await new Promise((resolve) => {
    const req = orderStore.put({ key: ORDER_KEY, ids: order });
    req.onsuccess = resolve;
  });
  await tx.done;
}

// Kutipan Hidup
const lifeQuotes = [
  "Hidup bukan tentang menunggu badai berlalu, tapi tentang belajar menari di tengah hujan.",
  "Setiap pelajaran yang pahit adalah benih bagi kebijaksanaan di masa depan.",
  "Kenangan adalah cara kita memeluk apa yang kita cintai.",
  "Masa depan milik mereka yang percaya pada keindahan impian mereka.",
  "Kamu kuat bukan karena tidak pernah jatuh, tapi karena selalu bangkit kembali.",
  "Langkah kecil setiap hari adalah awal dari perjalanan yang luar biasa.",
  "Bahagia itu sederhana: bersyukur atas apa yang ada di depan mata."
];

// --- PENGHASIL SUARA ---
const playSound = (type, isSoundEnabled, extraData = null) => {
  if (!isSoundEnabled) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(500, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.1);
      gainNode.gain.setValueAtTime(1.0, ctx.currentTime); 
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.1);
    } else if (type === 'success' || type === 'notification') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(600, ctx.currentTime + 0.1);
      osc.frequency.linearRampToValueAtTime(800, ctx.currentTime + 0.2);
      gainNode.gain.setValueAtTime(1.5, ctx.currentTime); 
      gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'open') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(500, ctx.currentTime + 0.1);
      gainNode.gain.setValueAtTime(0.8, ctx.currentTime); 
      gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.15);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.15);
    } else if (type === 'dataAdded') {
      const osc2 = ctx.createOscillator();
      osc2.connect(gainNode);
      const now = ctx.currentTime;
      
      if (['😔', '😢', '😭'].includes(extraData)) {
        osc.type = 'sine'; osc2.type = 'sine';
        osc.frequency.setValueAtTime(261.63, now); 
        osc2.frequency.setValueAtTime(311.13, now); 
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(1.0, now + 0.2); 
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
        osc.start(now); osc2.start(now);
        osc.stop(now + 1.2); osc2.stop(now + 1.2);
      } else if (['😤', '😡'].includes(extraData)) {
        osc.type = 'sawtooth'; osc2.type = 'square';
        osc.frequency.setValueAtTime(150, now); 
        osc2.frequency.setValueAtTime(155, now); 
        gainNode.gain.setValueAtTime(1.0, now); 
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now); osc2.start(now);
        osc.stop(now + 0.4); osc2.stop(now + 0.4);
      } else {
        osc.type = 'sine';
        osc2.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now); 
        osc2.frequency.setValueAtTime(1046.50, now); 
        osc.frequency.setValueAtTime(659.25, now + 0.1); 
        osc2.frequency.setValueAtTime(1318.51, now + 0.1); 
        osc.frequency.setValueAtTime(783.99, now + 0.2); 
        osc2.frequency.setValueAtTime(1567.98, now + 0.2); 
        osc.frequency.setValueAtTime(1046.50, now + 0.3); 
        osc2.frequency.setValueAtTime(2093.00, now + 0.3); 
        
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(1.2, now + 0.05); 
        gainNode.gain.setValueAtTime(1.2, now + 0.3);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        osc.start(now); osc2.start(now);
        osc.stop(now + 0.8); osc2.stop(now + 0.8);
      }
    }
  } catch (e) {
    console.log('Audio tidak didukung di perangkat ini');
  }
};

const BackgroundElements = ({ moodColors, perfMode }) => {
  const isLow = perfMode === 'low';
  const isMed = perfMode === 'medium';
  
  const particlesMemo = useMemo(() => {
    const count = isLow ? 0 : (isMed ? 5 : 15);
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      duration: `${15 + Math.random() * 20}s`,
      delay: `${-Math.random() * 20}s`,
    }));
  }, [perfMode, isLow, isMed]);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 transition-all duration-1000 transform-gpu">
      {!isLow && (
        <>
          <div className={`absolute top-[-10%] left-[-10%] w-[80%] h-[80%] rounded-full blur-[100px] transition-all duration-1000 opacity-50 transform-gpu ${moodColors.orb1}`} />
          <div className={`absolute bottom-[-10%] right-[-10%] w-[80%] h-[80%] rounded-full blur-[100px] transition-all duration-1000 opacity-50 transform-gpu ${moodColors.orb2}`} />
          {!isMed && <div className={`absolute top-[20%] left-[10%] w-[60%] h-[60%] rounded-full blur-[120px] transition-all duration-1000 opacity-30 transform-gpu ${moodColors.orb3}`} />}
        </>
      )}
      {isLow && (
         <div className={`absolute inset-0 opacity-10 bg-gradient-to-br ${moodColors.orb1} ${moodColors.orb2}`} />
      )}
      
      {particlesMemo.map((p) => (
        <div key={p.id} className="particle opacity-20" style={{ left: p.left, animationDuration: p.duration, animationDelay: p.delay }}>
          <div className="w-1.5 h-1.5 rounded-full bg-white blur-[1px]" />
        </div>
      ))}
    </div>
  );
};

// Fungsi kompresi gambar dasar
const compressImage = (file, maxWidth = 1000) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = height * (maxWidth / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8)); 
      };
    };
  });
};

const generateVideoThumbnail = (file) => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const video = document.createElement('video');
    video.autoplay = true;
    video.muted = true;
    video.playsInline = true;
    const source = URL.createObjectURL(file);
    video.src = source;

    video.onloadeddata = () => {
      video.currentTime = 0.1; 
    };

    video.onseeked = () => {
      const maxWidth = 1000;
      let width = video.videoWidth;
      let height = video.videoHeight;
      if (width > maxWidth) {
        height = height * (maxWidth / width);
        width = maxWidth;
      }
      canvas.width = width || 640;
      canvas.height = height || 360;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.7));
      URL.revokeObjectURL(source);
    };

    video.onerror = () => resolve(null);
  });
};

const pageVariants = {
  initial: { opacity: 0, y: 20, scale: 0.99 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.05 }
  },
  exit: {
    opacity: 0,
    y: -20,
    scale: 0.98,
    transition: { duration: 0.28, ease: [0.55, 0.085, 0.68, 0.53] }
  }
};

const cardVariants = {
  initial: { opacity: 0, scale: 0.95, y: 20 },
  animate: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 100 } },
  hover: { y: -8, scale: 1.02, transition: { type: "spring", stiffness: 400, damping: 10 } }
};

export default function App() {
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(0); 
  const [toastMsg, setToastMsg] = useState(null);
  
  // --- FITUR TOGGLE DASHBOARD (BARU) ---
  const [dashboardEnabled, setDashboardEnabled] = useState(() => {
    const saved = localStorage.getItem('dashboard_enabled');
    return saved !== null ? saved === 'true' : true;
  });
  
  // Tab Default: jika dashboardEnabled true, default 'dashboard', else 'timeline'
  const [activeTab, setActiveTab] = useState(() => {
    const saved = localStorage.getItem('dashboard_enabled');
    const enabled = saved !== null ? saved === 'true' : true;
    return enabled ? 'dashboard' : 'timeline';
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
  const [shareModal, setShareModal] = useState({ isOpen: false, dataUrl: null, title: '', fileName: '' });
  const [selectedItem, setSelectedItem] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

   // --- STATE MUSIC PLAYER (INDEXEDDB) ---
  const [playlist, setPlaylist] = useState([]);
  const [isPlaylistReady, setIsPlaylistReady] = useState(false);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isMusicModalOpen, setIsMusicModalOpen] = useState(false);
  const bgAudioRef = useRef(null);
  const musicInputRef = useRef(null);

  // --- STATE FITUR BARU: CROP FOTO ---
  const [cropModal, setCropModal] = useState({ isOpen: false, file: null, src: null });
  const [cropScale, setCropScale] = useState(1);
  const [cropPos, setCropPos] = useState({ x: 0, y: 0 });
  const [isDraggingCrop, setIsDraggingCrop] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // State Auto Update
  const [updateInfo, setUpdateInfo] = useState({ available: false, version: '', url: '' });

  const shareCardRef = useRef(null);
  const onboardingProfileInputRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMoodFilter, setSelectedMoodFilter] = useState('Semua');
  const [sortOrder, setSortOrder] = useState('newest'); 
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false); 
  const [isRecapOpen, setIsRecapOpen] = useState(false);
  const [recapSlide, setRecapSlide] = useState(0);

  // --- LOGIKA MULTI-AKUN LOKAL ---
  const [activeAccountId, setActiveAccountId] = useState(() => localStorage.getItem('active_account_id_v2') || 'default');
  const [accounts, setAccounts] = useState(() => {
    const saved = localStorage.getItem('local_accounts_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) && parsed.length > 0 ? parsed.map(a => ({...a, performanceMode: a.performanceMode || 'high'})) : [{ id: 'default', name: 'Pemilik Cerita', bio: 'Mengukir kenangan di setiap halamannya.', avatar: '📖', image: null, birthDate: '', notificationTime: '17:00', performanceMode: 'high' }];
      } catch(e) {
        return [{ id: 'default', name: 'Pemilik Cerita', bio: 'Mengukir kenangan di setiap halamannya.', avatar: '📖', image: null, birthDate: '', notificationTime: '17:00', performanceMode: 'high' }];
      }
    }
    return [{ id: 'default', name: 'Pemilik Cerita', bio: 'Mengukir kenangan di setiap halamannya.', avatar: '📖', image: null, birthDate: '', notificationTime: '17:00', performanceMode: 'high' }];
  });

  const localProfile = useMemo(() => {
    const acc = accounts.find(a => a.id === activeAccountId);
    return acc || accounts[0] || { name: 'Tamu', avatar: '👤', birthDate: '', notificationTime: '17:00', performanceMode: 'high' };
  }, [accounts, activeAccountId]);

  const perfMode = localProfile?.performanceMode || 'high';

  const showToast = (message) => {
    setToastMsg(message);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Efek untuk menyimpan dashboardEnabled dan mengubah tab jika perlu
  useEffect(() => {
    localStorage.setItem('dashboard_enabled', dashboardEnabled);
    if (!dashboardEnabled && activeTab === 'dashboard') {
      setActiveTab('timeline');
    }
  }, [dashboardEnabled, activeTab]);

  useEffect(() => {
    if (!localStorage.getItem('story_book_onboarding')) {
      setIsOnboarding(true);
    }
  }, []);

  // --- INISIALISASI PLAYLIST DARI INDEXEDDB ---
  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try {
        const songs = await loadPlaylistFromDB();
        if (!cancelled) {
          setPlaylist(songs);
          setIsPlaylistReady(true);
        }
      } catch(e) {
        console.error("Gagal muat playlist dari IndexedDB:", e);
        if (!cancelled) setIsPlaylistReady(true);
      }
    };
    init();
    return () => { cancelled = true; };
  }, []);

  // --- MUSIC PLAYER CONTROLS ---
  useEffect(() => {
    if (bgAudioRef.current && isPlaylistReady) {
      if (isMusicPlaying && playlist.length > 0) {
        bgAudioRef.current.play().catch(e => {
            console.log("Auto-play diblokir browser:", e);
            setIsMusicPlaying(false);
        });
      } else {
        bgAudioRef.current.pause();
      }
    }
  }, [isMusicPlaying, currentSongIndex, playlist, isPlaylistReady]);

  const handleNextSong = () => {
    if(playlist.length === 0) return;
    setCurrentSongIndex((prev) => (prev + 1) % playlist.length);
  };

  const handleMusicUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      showToast("Ukuran lagu maksimal 50MB.");
      return;
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      const id = Date.now().toString();
      let filePath = null;

      if (isCapacitorAndroid()) {
        try {
          filePath = await saveSongFileToAppStorage(id, file);
        } catch (nativeErr) {
          console.warn('Gagal menyimpan audio ke storage native:', nativeErr);
        }
      }

      await saveSongToDB(id, file.name, arrayBuffer, filePath, file.type || 'audio/mpeg');
      
      const blob = new Blob([arrayBuffer], { type: file.type || 'audio/mpeg' });
      const blobUrl = URL.createObjectURL(blob);
      
      const newSong = { id, name: file.name, blobUrl };
      setPlaylist(prev => {
        const updated = [...prev, newSong];
        setCurrentSongIndex(updated.length - 1);
        return updated;
      });
      setIsMusicPlaying(true);
      showToast(filePath ? "Lagu berhasil disimpan di penyimpanan aplikasi." : "Lagu berhasil ditambahkan!");
    } catch (err) {
      console.error("Gagal upload lagu:", err);
      showToast("Gagal mengunggah lagu. Periksa kembali file.");
    }
  };

  const deleteSong = async (id) => {
    playSound('click', isSoundOn);
    try {
      await deleteSongFromDB(id);
      setPlaylist(prev => {
        const updated = prev.filter(s => s.id !== id);
        if (updated.length === 0) {
          setIsMusicPlaying(false);
        }
        return updated;
      });
      const song = playlist.find(s => s.id === id);
      if (song && song.blobUrl) {
        URL.revokeObjectURL(song.blobUrl);
      }
      showToast("Lagu dihapus.");
    } catch (e) {
      console.error("Gagal hapus lagu:", e);
      showToast("Gagal menghapus lagu.");
    }
  };

  // --- CEK UPDATE OTOMATIS SAAT APLIKASI DIBUKA ---
  const checkAppUpdateManual = async (isManual = false) => {
    if(isManual) showToast("Mengecek pembaruan...");
    try {
      const response = await fetch(UPDATE_JSON_URL + '?t=' + new Date().getTime()); 
      if (!response.ok) throw new Error("Gagal mengambil data");
      const data = await response.json();
      
      if (data && data.version && data.version !== APP_VERSION) {
        setUpdateInfo({
          available: true,
          version: data.version,
          url: data.url
        });
        if(isManual) setIsSettingsOpen(false);
      } else {
        if(isManual) showToast("Aplikasi Anda sudah versi terbaru!");
      }
    } catch (e) {
      if(isManual) showToast("Gagal mengecek. Pastikan internet Anda aktif.");
      console.log("Cek update offline atau URL tidak valid.", e);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isOnboarding) checkAppUpdateManual(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, [isOnboarding]);

  const [memories, setMemories] = useState([]);
  const [notes, setNotes] = useState([]);
  const [bucketList, setBucketList] = useState([]);
  const [timeCapsules, setTimeCapsules] = useState([]);
  const [reminders, setReminders] = useState([]); 
  const [timetable, setTimetable] = useState([]);
  const [anniversaryDate, setAnniversaryDate] = useState('');
  const [activeNotifications, setActiveNotifications] = useState([]); 

  const [currentQuote, setCurrentQuote] = useState(lifeQuotes[0]);
  
  const requestNotificationPermission = async () => {
    if ("Notification" in window && Notification.permission !== "granted" && Notification.permission !== "denied") {
      Notification.requestPermission();
    }
    if (window.Capacitor && window.Capacitor.isNativePlatform()) {
      try {
        const { LocalNotifications } = await import('@capacitor/local-notifications');
        await LocalNotifications.requestPermissions();
        
        await LocalNotifications.createChannel({
          id: 'mystorybook_alerts',
          name: 'Pemberitahuan Penting',
          description: 'Notifikasi untuk jadwal, tugas, dan kapsul waktu',
          importance: 5, 
          visibility: 1, 
          vibration: true
        });
      } catch (e) {
        console.log("Notif plugin error", e);
      }
    }
  };

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentQuote(prev => {
        const currentIndex = lifeQuotes.indexOf(prev);
        const nextIndex = (currentIndex + 1) % lifeQuotes.length;
        return lifeQuotes[nextIndex];
      });
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let listenerPromise = null;
    if (window.Capacitor && window.Capacitor.isNativePlatform()) {
      import('@capacitor/app').then(({ App }) => {
        listenerPromise = App.addListener('backButton', () => {
          if (isOnboarding) {
             if (onboardingStep > 0) setOnboardingStep(prev => prev - 1);
             return; 
          }

          if (updateInfo.available) { setUpdateInfo({...updateInfo, available: false}); return; }
          if (cropModal.isOpen) { setCropModal({isOpen:false, file:null, src:null}); return; }
          if (isMusicModalOpen) { setIsMusicModalOpen(false); return; }
          if (itemToDelete) { setItemToDelete(null); return; }
          if (shareModal.isOpen) { setShareModal({...shareModal, isOpen: false}); return; }
          if (isFullscreen) { setIsFullscreen(false); return; }
          if (isDetailOpen) { setIsDetailOpen(false); return; }
          if (isModalOpen) { setIsModalOpen(false); return; }
          if (isSettingsOpen) { setIsSettingsOpen(false); return; }
          if (isRecapOpen) { setIsRecapOpen(false); return; }
          if (isDatePickerOpen) { setIsDatePickerOpen(false); return; }
          
          if (activeTab !== 'dashboard') {
            setActiveTab('dashboard');
          } else {
            App.exitApp(); 
          }
        });
      }).catch((e) => console.log("Plugin @capacitor/app belum terinstal:", e));
    }
    return () => {
      if (listenerPromise) listenerPromise.then(handle => handle.remove());
    };
  }, [isFullscreen, isDetailOpen, isModalOpen, isSettingsOpen, isRecapOpen, isDatePickerOpen, activeTab, isOnboarding, onboardingStep, shareModal.isOpen, itemToDelete, updateInfo.available, cropModal.isOpen, isMusicModalOpen]);

  // Fungsi Aman Parsing Data dari LocalStorage
  useEffect(() => {
    try {
      const parseStorage = (key) => {
        try {
          const item = localStorage.getItem(key);
          const parsed = item ? JSON.parse(item) : [];
          return Array.isArray(parsed) ? parsed : [];
        } catch (e) { return []; }
      };

      setMemories(parseStorage(`life_memories_${activeAccountId}`));
      setNotes(parseStorage(`life_notes_${activeAccountId}`));
      setBucketList(parseStorage(`life_bucket_${activeAccountId}`));
      setTimeCapsules(parseStorage(`life_capsules_${activeAccountId}`));
      setReminders(parseStorage(`life_reminders_${activeAccountId}`));
      setTimetable(parseStorage(`life_timetable_${activeAccountId}`));
      
      const savedDate = localStorage.getItem(`life_start_date_${activeAccountId}`);
      setAnniversaryDate(savedDate || '');
      localStorage.setItem('active_account_id_v2', activeAccountId);
    } catch(e) {
      console.error("Error muat data:", e);
    }
  }, [activeAccountId]);

  // Efek Auto-Save
  useEffect(() => {
    if (!activeAccountId || isOnboarding) return;
    
    const saveTimer = setTimeout(() => {
      setIsAutoSaving(true);
      try {
        localStorage.setItem(`life_memories_${activeAccountId}`, JSON.stringify(memories || []));
        localStorage.setItem(`life_notes_${activeAccountId}`, JSON.stringify(notes || []));
        localStorage.setItem(`life_bucket_${activeAccountId}`, JSON.stringify(bucketList || []));
        localStorage.setItem(`life_capsules_${activeAccountId}`, JSON.stringify(timeCapsules || []));
        localStorage.setItem(`life_reminders_${activeAccountId}`, JSON.stringify(reminders || []));
        localStorage.setItem(`life_timetable_${activeAccountId}`, JSON.stringify(timetable || []));
        localStorage.setItem(`life_start_date_${activeAccountId}`, anniversaryDate || '');
        localStorage.setItem('local_accounts_v2', JSON.stringify(accounts || []));
      } catch(e) {
        console.error("Error menyimpan data:", e);
      }
      setTimeout(() => setIsAutoSaving(false), 800);
    }, 500);
    
    return () => clearTimeout(saveTimer);
  }, [memories, notes, bucketList, timeCapsules, reminders, timetable, anniversaryDate, accounts, activeAccountId, isOnboarding]);

  // --- LOGIKA ULANG TAHUN & NOTIFIKASI HARIAN OTOMATIS ---
  const userAge = useMemo(() => {
    if (!localProfile?.birthDate) return null;
    const today = new Date();
    const birthDate = new Date(localProfile.birthDate);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
  }, [localProfile?.birthDate]);

  const isBirthdayToday = useMemo(() => {
    if (!localProfile?.birthDate) return false;
    const today = new Date();
    const bday = new Date(localProfile.birthDate);
    return today.getMonth() === bday.getMonth() && today.getDate() === bday.getDate();
  }, [localProfile?.birthDate]);

  const getDaysLeft = (deadlineStr) => {
    if(!deadlineStr) return 0;
    const todayDateOnly = new Date();
    todayDateOnly.setHours(0,0,0,0);
    const deadlineDate = new Date(deadlineStr);
    deadlineDate.setHours(0,0,0,0);
    return Math.round((deadlineDate - todayDateOnly) / (1000 * 60 * 60 * 24));
  };

  useEffect(() => {
    const scheduleBackgroundNotifs = async () => {
      if (!window.Capacitor || !window.Capacitor.isNativePlatform()) return;
      try {
        const { LocalNotifications } = await import('@capacitor/local-notifications');
        const perm = await LocalNotifications.requestPermissions();
        if (perm.display !== 'granted') return;

        const pending = await LocalNotifications.getPending();
        if (pending.notifications && pending.notifications.length > 0) {
          await LocalNotifications.cancel(pending);
        }

        const [prefHour, prefMinute] = (localProfile.notificationTime || '17:00').split(':').map(Number);
        const newSchedules = [];
        let notifIdCounter = 100;

        for (let i = 0; i <= 7; i++) {
          const targetDate = new Date();
          targetDate.setDate(targetDate.getDate() + i);
          targetDate.setHours(prefHour, prefMinute, 0, 0);

          if (targetDate.getTime() <= Date.now()) continue;

          const dayMessages = [];
          
          if (localProfile?.birthDate) {
            const bday = new Date(localProfile.birthDate);
            if (targetDate.getMonth() === bday.getMonth() && targetDate.getDate() === bday.getDate()) {
              let age = targetDate.getFullYear() - bday.getFullYear();
              dayMessages.push(`🎂 Selamat Ulang Tahun ke-${age}, ${localProfile.name}!`);
            }
          }

          (timeCapsules || []).forEach(cap => {
            if (!cap.notified) {
              const unlock = new Date(cap.unlockDate);
              unlock.setHours(0,0,0,0);
              const targetOnly = new Date(targetDate);
              targetOnly.setHours(0,0,0,0);
              if (unlock.getTime() === targetOnly.getTime()) {
                dayMessages.push(`🔓 Kapsul Waktu "${cap.title}" siap dibuka!`);
              }
            }
          });

          (reminders || []).forEach(rem => {
            if (!rem.completed) {
              const deadline = new Date(rem.deadline);
              deadline.setHours(0,0,0,0);
              const targetOnly = new Date(targetDate);
              targetOnly.setHours(0,0,0,0);
              
              const diffDays = Math.round((deadline - targetOnly) / (1000 * 60 * 60 * 24));
              if (diffDays === 0) {
                dayMessages.push(`⚠️ "${rem.title}" jatuh tempo HARI INI!`);
              } else if (diffDays === 1) {
                dayMessages.push(`⏳ "${rem.title}" besok jatuh tempo.`);
              } else if (diffDays > 1 && diffDays <= 3) {
                dayMessages.push(`📅 "${rem.title}" sisa ${diffDays} hari lagi.`);
              } else if (diffDays < 0 && diffDays >= -3) {
                dayMessages.push(`❌ "${rem.title}" terlewat ${Math.abs(diffDays)} hari.`);
              }
            }
          });

          if (dayMessages.length > 0) {
            newSchedules.push({
              id: notifIdCounter++,
              title: "My Story Book",
              body: dayMessages.join('\n'),
              schedule: { at: targetDate },
              channelId: 'mystorybook_alerts', 
              sound: null,
              actionTypeId: "",
              extra: null
            });
          }
        }

        if (newSchedules.length > 0) {
          await LocalNotifications.schedule({ notifications: newSchedules });
        }

      } catch (e) {
        console.log("LocalNotifications background scheduling error:", e);
      }
    };

    scheduleBackgroundNotifs();
  }, [timeCapsules, reminders, localProfile, activeAccountId]);

  useEffect(() => {
    const checkNotifications = () => {
      const now = new Date();
      const todayStr = now.toDateString();
      const notifKey = `daily_notif_inapp_${activeAccountId}_${todayStr}`;
      const hasNotifiedToday = localStorage.getItem(notifKey);

      const [prefHour, prefMinute] = (localProfile.notificationTime || '17:00').split(':').map(Number);
      const isTimePassed = now.getHours() > prefHour || (now.getHours() === prefHour && now.getMinutes() >= prefMinute);

      if (isTimePassed && !hasNotifiedToday) {
        const newNotifs = [];

        if (isBirthdayToday && userAge !== null && userAge > 0) {
          newNotifs.push({
            id: 'birthday_notif',
            type: 'birthday',
            title: `Selamat Ulang Tahun ke-${userAge}! 🎉`,
            message: `Selamat ulang tahun yang ke-${userAge}, ${localProfile.name}! Semoga harimu penuh kebahagiaan.`
          });
        }

        (timeCapsules || []).forEach(cap => {
          if (now >= new Date(cap.unlockDate) && !cap.notified) {
            newNotifs.push({
              id: cap.id,
              type: 'capsule',
              title: 'Kapsul Waktu Terbuka!',
              message: `Kapsul "${cap.title}" sudah bisa dibaca sekarang.`
            });
          }
        });

        (reminders || []).forEach(rem => {
          if (!rem.completed) {
            const daysLeft = getDaysLeft(rem.deadline);
            if (daysLeft <= 7 && daysLeft >= 0) {
              newNotifs.push({
                id: rem.id,
                type: 'reminder',
                title: 'Pengingat Mendekati Deadline',
                message: `Tugas "${rem.title}" ${daysLeft === 0 ? 'jatuh tempo HARI INI!' : `tersisa ${daysLeft} hari lagi.`}`
              });
            } else if (daysLeft < 0) {
              newNotifs.push({
                id: rem.id,
                type: 'reminder',
                title: 'Tenggat Terlewat!',
                message: `Tugas "${rem.title}" sudah melewati batas waktu.`
              });
            }
          }
        });

        if (newNotifs.length > 0) {
          setActiveNotifications(prev => {
            const filtered = newNotifs.filter(n => !prev.some(p => p.id === n.id));
            if (filtered.length > 0) {
              playSound('notification', isSoundOn);
              filtered.forEach((notif) => {
                if (!window.Capacitor || !window.Capacitor.isNativePlatform()) {
                  if ("Notification" in window && Notification.permission === "granted") {
                    new Notification(notif.title, { body: notif.message, icon: '/favicon.ico' });
                  }
                }
              });
            }
            return [...prev, ...filtered];
          });
        }
        localStorage.setItem(notifKey, 'true');
      }
    };

    checkNotifications();
    const intervalId = setInterval(checkNotifications, 60000); 
    return () => clearInterval(intervalId);
  }, [timeCapsules, reminders, isBirthdayToday, userAge, activeAccountId, localProfile, isSoundOn]);

  const dismissNotification = (notif) => {
    playSound('click', isSoundOn);
    setActiveNotifications(prev => prev.filter(n => n.id !== notif.id));
    if (notif.type === 'capsule') {
      setTimeCapsules(prev => prev.map(c => c.id === notif.id ? { ...c, notified: true } : c));
    }
  };

  const latestMood = useMemo(() => {
    if (!memories || memories.length === 0) return '😊';
    const sorted = [...memories].sort((a, b) => b.createdAt - a.createdAt);
    return sorted[0].mood || '😊';
  }, [memories]);

  const moodThemes = {
    'Semua': {}, 
    '😊': { bg: 'bg-amber-100/40', orb1: 'bg-yellow-400/40', orb2: 'bg-orange-300/30', orb3: 'bg-teal-200/20', accent: 'bg-amber-500', text: 'text-amber-700', ring: 'ring-amber-200', border: 'border-amber-300/50', btnHover: 'hover:bg-amber-600' },
    '😂': { bg: 'bg-yellow-100/40', orb1: 'bg-yellow-500/40', orb2: 'bg-amber-400/30', orb3: 'bg-orange-300/20', accent: 'bg-yellow-500', text: 'text-yellow-700', ring: 'ring-yellow-200', border: 'border-yellow-300/50', btnHover: 'hover:bg-yellow-600' },
    '🥰': { bg: 'bg-rose-100/40', orb1: 'bg-pink-400/40', orb2: 'bg-rose-300/40', orb3: 'bg-purple-300/20', accent: 'bg-rose-500', text: 'text-rose-700', ring: 'ring-rose-200', border: 'border-rose-300/50', btnHover: 'hover:bg-rose-600' },
    '🥳': { bg: 'bg-fuchsia-100/40', orb1: 'bg-fuchsia-400/40', orb2: 'bg-pink-400/30', orb3: 'bg-purple-300/20', accent: 'bg-fuchsia-500', text: 'text-fuchsia-700', ring: 'ring-fuchsia-200', border: 'border-fuchsia-300/50', btnHover: 'hover:bg-fuchsia-600' },
    '😎': { bg: 'bg-slate-200/40', orb1: 'bg-slate-400/40', orb2: 'bg-gray-400/30', orb3: 'bg-zinc-300/20', accent: 'bg-slate-700', text: 'text-slate-800', ring: 'ring-slate-300', border: 'border-slate-400/50', btnHover: 'hover:bg-slate-800' },
    '😔': { bg: 'bg-slate-300/40', orb1: 'bg-slate-500/40', orb2: 'bg-blue-400/20', orb3: 'bg-indigo-300/20', accent: 'bg-slate-600', text: 'text-slate-800', ring: 'ring-slate-400', border: 'border-slate-400/50', btnHover: 'hover:bg-slate-700' },
    '😢': { bg: 'bg-blue-200/40', orb1: 'bg-blue-500/30', orb2: 'bg-slate-400/30', orb3: 'bg-indigo-300/20', accent: 'bg-blue-600', text: 'text-blue-800', ring: 'ring-blue-300', border: 'border-blue-400/50', btnHover: 'hover:bg-blue-700' },
    '😭': { bg: 'bg-indigo-200/40', orb1: 'bg-indigo-500/30', orb2: 'bg-blue-400/30', orb3: 'bg-sky-300/20', accent: 'bg-indigo-600', text: 'text-indigo-800', ring: 'ring-indigo-300', border: 'border-indigo-400/50', btnHover: 'hover:bg-indigo-700' },
    '😡': { bg: 'bg-red-200/40', orb1: 'bg-red-600/30', orb2: 'bg-rose-500/30', orb3: 'bg-orange-400/20', accent: 'bg-red-700', text: 'text-red-900', ring: 'ring-red-400', border: 'border-red-500/50', btnHover: 'hover:bg-red-800' },
    '😤': { bg: 'bg-red-100/40', orb1: 'bg-red-500/30', orb2: 'bg-orange-400/20', orb3: 'bg-amber-300/20', accent: 'bg-red-600', text: 'text-red-800', ring: 'ring-red-300', border: 'border-red-400/50', btnHover: 'hover:bg-red-700' },
    '😴': { bg: 'bg-indigo-950/20', orb1: 'bg-purple-600/30', orb2: 'bg-indigo-600/30', orb3: 'bg-slate-500/20', accent: 'bg-indigo-700', text: 'text-indigo-900', ring: 'ring-indigo-400', border: 'border-indigo-500/50', btnHover: 'hover:bg-indigo-800' },
    '✨': { bg: 'bg-yellow-100/50', orb1: 'bg-yellow-400/40', orb2: 'bg-amber-400/30', orb3: 'bg-white/40', accent: 'bg-amber-400', text: 'text-amber-700', ring: 'ring-amber-200', border: 'border-amber-400/50', btnHover: 'hover:bg-amber-500' },
    '🧠': { bg: 'bg-teal-100/40', orb1: 'bg-teal-500/30', orb2: 'bg-cyan-400/20', orb3: 'bg-indigo-300/20', accent: 'bg-teal-600', text: 'text-teal-800', ring: 'ring-teal-300', border: 'border-teal-400/50', btnHover: 'hover:bg-teal-700' },
    '🌊': { bg: 'bg-cyan-100/40', orb1: 'bg-cyan-500/30', orb2: 'bg-teal-400/20', orb3: 'bg-blue-300/20', accent: 'bg-cyan-600', text: 'text-cyan-800', ring: 'ring-cyan-300', border: 'border-cyan-400/50', btnHover: 'hover:bg-cyan-700' },
    '📝': { bg: 'bg-slate-100/40', orb1: 'bg-slate-400/40', orb2: 'bg-indigo-300/30', orb3: 'bg-white/20', accent: 'bg-indigo-500', text: 'text-indigo-700', ring: 'ring-indigo-200', border: 'border-indigo-300/50', btnHover: 'hover:bg-indigo-600' }
  };

  const activeMoodKey = selectedMoodFilter === 'Semua' ? latestMood : selectedMoodFilter;
  const theme = moodThemes[activeMoodKey] || moodThemes['😊'];
  const themeGradientFrom = theme.accent ? theme.accent.replace('bg-', 'from-') : 'from-slate-500';

  const personalSuggestion = useMemo(() => {
    if (['😔', '😢', '😭'].includes(activeMoodKey)) return { icon: <Coffee className="text-blue-600" />, text: `Hai ${localProfile.name}, hatimu sedang mendung ya? Coba tuliskan satu hal kecil yang bikin kamu tersenyum hari ini.`, action: "Catat Hal Manis" };
    if (['😤', '😡'].includes(activeMoodKey)) return { icon: <CloudRain className="text-red-600" />, text: "Tarik napas dalam-dalam... Lepaskan kemarahanmu di sini agar hatimu lebih ringan.", action: "Lepaskan Emosi" };
    if (activeMoodKey === '🥰') return { icon: <Heart className="text-rose-600" />, text: `Wah, hari yang penuh cinta! Abadikan momen indah ini sekarang, ${localProfile.name}!`, action: "Abadikan Momen" };
    if (['😂', '🥳'].includes(activeMoodKey)) return { icon: <Gift className="text-fuchsia-600" />, text: `Sepertinya harimu sangat menyenangkan! Simpan tawa ini agar bisa kau kenang nanti.`, action: "Simpan Tawa" };
    return { icon: <Lightbulb className="text-amber-600" />, text: `Halo ${localProfile.name}! Apa jejak langkah yang ingin kamu tinggalkan hari ini?`, action: "Buat Kenangan" };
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

  // Jadwal Form
  const [scheduleTitle, setScheduleTitle] = useState('');
  const [scheduleDay, setScheduleDay] = useState('Senin');
  const [scheduleStart, setScheduleStart] = useState('08:00');
  const [scheduleEnd, setScheduleEnd] = useState('10:00');
  const [scheduleLocation, setScheduleLocation] = useState('');
  const [activeTimetableDay, setActiveTimetableDay] = useState('Senin');

  const moods = ['😊', '😂', '🥰', '🥳', '😎', '😔', '😢', '😭', '😡', '😤', '😴', '✨', '🧠', '🌊', '📝'];
  const categories = [
    { label: 'Romantis', icon: <Heart size={12} /> },
    { label: 'Keluarga', icon: <Users size={12} /> },
    { label: 'Pertemanan', icon: <Users size={12} /> },
    { label: 'Petualangan', icon: <ImageIcon size={12} /> },
    { label: 'Pencapaian', icon: <Sparkles size={12} /> },
    { label: 'Pelajaran', icon: <BookHeart size={12} /> },
    { label: 'Pekerjaan', icon: <Briefcase size={12} /> },
    { label: 'Pendidikan', icon: <GraduationCap size={12} /> },
    { label: 'Kesehatan', icon: <Activity size={12} /> },
    { label: 'Hobi', icon: <Palette size={12} /> },
    { label: 'Hiburan', icon: <Film size={12} /> },
    { label: 'Makanan & Minuman', icon: <Coffee size={12} /> },
    { label: 'Perayaan', icon: <PartyPopper size={12} /> },
    { label: 'Melepaskan', icon: <CloudRain size={12} /> },
    { label: 'Momen Biasa', icon: <Smile size={12} /> }
  ];

  const daysOfWeek = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

  const pastelColors = [
    { bg: 'bg-indigo-50', border: 'border-indigo-200' },
    { bg: 'bg-rose-50', border: 'border-rose-200' },
    { bg: 'bg-amber-50', border: 'border-amber-200' },
    { bg: 'bg-teal-50', border: 'border-teal-200' },
    { bg: 'bg-slate-100', border: 'border-slate-300' },
    { bg: 'bg-purple-50', border: 'border-purple-200' },
  ];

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
    if (e.touches && e.touches.length > 0) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    }
    return { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY };
  };

  const handleDrawStart = (e) => {
    if(e.type === 'touchstart') e.preventDefault(); 
    const coords = getCoordinates(e);
    if (!coords) return;
    const ctx = canvasRef.current.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    setIsDrawing(true);
  };

  const handleDrawMove = (e) => {
    if (!isDrawing) return;
    if(e.type === 'touchmove') e.preventDefault(); 
    const coords = getCoordinates(e);
    if (!coords) return;
    const ctx = canvasRef.current.getContext('2d');
    ctx.strokeStyle = drawColor;
    ctx.lineWidth = 4;
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const handleDrawEnd = () => {
    if(!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.closePath();
    setIsDrawing(false);
    
    setDrawHistory(prev => [...prev, canvas.toDataURL()]);
  };

  const handleUndo = () => {
    if (drawHistory.length === 0) return;
    playSound('click', isSoundOn);
    setDrawHistory(prev => {
      const newHistory = [...prev];
      newHistory.pop(); 
      
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height); 
      
      if (newHistory.length > 0) {
        const img = new Image();
        img.src = newHistory[newHistory.length - 1];
        img.onload = () => ctx.drawImage(img, 0, 0);
      }
      return newHistory;
    });
  };

  const clearCanvas = () => {
    playSound('click', isSoundOn);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setDrawHistory([]);
  };

  const handleCropImage = () => {
    if (!cropModal.src) return;
    playSound('click', isSoundOn);
    
    const canvas = document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 1000;
    const ctx = canvas.getContext('2d');
    
    const img = new Image();
    img.src = cropModal.src;
    img.onload = () => {
      const containerSize = 300; 
      
      const imgRatio = img.width / img.height;
      let drawW = containerSize, drawH = containerSize;
      if (imgRatio > 1) drawW = containerSize * imgRatio;
      else drawH = containerSize / imgRatio;

      const scaleX = 1000 / containerSize;
      const scaleY = 1000 / containerSize;

      ctx.fillStyle = '#fff';
      ctx.fillRect(0,0, 1000, 1000);
      
      ctx.translate(500, 500); 
      ctx.scale(cropScale, cropScale);
      ctx.translate(cropPos.x * scaleX, cropPos.y * scaleY);
      ctx.drawImage(img, -(drawW * scaleX) / 2, -(drawH * scaleY) / 2, drawW * scaleX, drawH * scaleY);
      
      const finalBase64 = canvas.toDataURL('image/jpeg', 0.8);
      setMemoryMedia(prev => [...prev, { type: 'image', src: finalBase64, thumbnail: finalBase64 }]);
      setCropModal({ isOpen: false, file: null, src: null });
      setCropScale(1); setCropPos({x:0, y:0});
    };
  };

  const handleMediaChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      if (files.length === 1 && files[0].type.startsWith('image/')) {
         const reader = new FileReader();
         reader.onload = (ev) => {
            setCropModal({ isOpen: true, file: files[0], src: ev.target.result });
            setCropScale(1);
            setCropPos({x:0, y:0});
         };
         reader.readAsDataURL(files[0]);
         return;
      }
      setIsSubmitting(true);
      try {
        const newMedia = [];
        for (const file of files) {
          if (file.type.startsWith('video/')) {
            if (file.size > 5 * 1024 * 1024) { 
              showToast(`Ukuran video ${file.name} terlalu besar (Maks 5MB). Browser membatasi penyimpanan.`);
              continue;
            }
            const thumb = await generateVideoThumbnail(file) || '';
            const reader = new FileReader();
            const videoData = await new Promise((res) => {
              reader.onload = (ev) => res(ev.target.result);
              reader.readAsDataURL(file);
            });
            newMedia.push({ type: 'video', src: videoData, thumbnail: thumb });
          } else if (file.type.startsWith('image/')) {
            const base64 = await compressImage(file);
            newMedia.push({ type: 'image', src: base64, thumbnail: base64 });
          }
        }
        setMemoryMedia(prev => [...prev, ...newMedia]);
      } catch (err) { showToast("Gagal memproses media."); }
      setIsSubmitting(false);
    }
  };

  const handleProfilePicChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const base64 = await compressImage(file, 400); 
        setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, image: base64 } : a));
      } catch (err) { showToast("Gagal mengunggah foto."); }
    }
  };

  const handleCreateAccount = () => {
    playSound('click', isSoundOn);
    const name = prompt("Masukkan nama akun baru:");
    if (!name) return;
    const newId = `acc_${Date.now()}`;
    const newAcc = { id: newId, name, bio: 'Karakter baru dalam cerita.', avatar: '🌱', image: null, birthDate: '', notificationTime: '17:00', performanceMode: 'high' };
    setAccounts(prev => [...prev, newAcc]);
    setActiveAccountId(newId);
  };

  const handleDeleteAccount = (id) => {
    playSound('click', isSoundOn);
    if (accounts.length === 1) {
      showToast("Anda harus memiliki setidaknya satu akun.");
      return;
    }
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

  const resetForm = () => {
    setMemoryTitle(''); setMemoryDate(getTodayDate()); setMemoryMedia([]); setMemoryMood('😊'); setMemoryCategory('Momen Biasa'); setMemoryContent(''); setIsFavorite(false);
    setNoteTitle(''); setNoteContent(''); setNoteColor('bg-slate-50'); setNoteMood('📝'); setNoteMode('text');
    setBucketTitle('');
    setCapsuleTitle(''); setCapsuleContent(''); setCapsuleUnlockDate(getTomorrowDate());
    setReminderTitle(''); setReminderContent(''); setReminderDeadline(getTomorrowDate());
    setScheduleTitle(''); setScheduleLocation(''); setScheduleStart('08:00'); setScheduleEnd('10:00');
    setIsEditMode(false); setEditingId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Validasi Bentrok Jadwal
    if (entryType === 'schedule') {
       const [newH, newM] = scheduleStart.split(':').map(Number);
       const [endH, endM] = scheduleEnd.split(':').map(Number);
       const newStartMins = newH * 60 + newM;
       const newEndMins = endH * 60 + endM;

       if (newStartMins >= newEndMins) {
           showToast("Gagal! Waktu mulai harus lebih awal dari waktu selesai.");
           setIsSubmitting(false);
           return;
       }

       const hasConflict = timetable.some(t => {
           if (t.day !== scheduleDay) return false;
           if (isEditMode && t.id === editingId) return false;

           const [tSH, tSM] = t.timeStart.split(':').map(Number);
           const [tEH, tEM] = t.timeEnd.split(':').map(Number);
           const tStartMins = tSH * 60 + tSM;
           const tEndMins = tEH * 60 + tEM;

           // Cek Overlap
           return (newStartMins >= tStartMins && newStartMins < tEndMins) || 
                  (newEndMins > tStartMins && newEndMins <= tEndMins) ||
                  (newStartMins <= tStartMins && newEndMins >= tEndMins);
       });

       if (hasConflict) {
           showToast("Gagal disimpan! Jadwal ini bentrok dengan kegiatan lain di hari yang sama.");
           setIsSubmitting(false);
           return;
       }
    }

    setTimeout(() => {
      try {
        if (entryType === 'memory') {
          const data = { 
            id: editingId || Date.now().toString(), 
            title: memoryTitle, 
            date: memoryDate || new Date().toLocaleDateString(), 
            media: memoryMedia, 
            image: memoryMedia.length > 0 ? memoryMedia[0].thumbnail : null, 
            mood: memoryMood, 
            category: memoryCategory, 
            content: memoryContent, 
            isFavorite, 
            createdAt: Date.now(), 
            type: 'memory' 
          };
          if (isEditMode) {
            setMemories(prev => prev.map(m => m.id === editingId ? data : m));
          } else {
            setMemories(prev => [data, ...prev]);
          }
          playSound('dataAdded', isSoundOn, memoryMood); 
        } else if (entryType === 'note') {
          let drawImageStr = null;
          if (noteMode === 'draw' && canvasRef.current) {
            drawImageStr = canvasRef.current.toDataURL();
          }

          const data = { 
            id: editingId || Date.now().toString(), 
            title: noteTitle, 
            content: noteContent, 
            color: noteColor, 
            mood: noteMood, 
            drawImage: drawImageStr,
            createdAt: Date.now(), 
            type: 'note' 
          };
          if (isEditMode) {
            setNotes(prev => prev.map(n => n.id === editingId ? data : n));
          } else {
            setNotes(prev => [data, ...prev]);
          }
          playSound('dataAdded', isSoundOn, noteMood);
        } else if (entryType === 'bucket') {
          const data = { 
            id: Date.now().toString(), 
            title: bucketTitle, 
            completed: false, 
            createdAt: Date.now() 
          };
          setBucketList(prev => [data, ...prev]);
          playSound('dataAdded', isSoundOn, '✨');
        } else if (entryType === 'capsule') {
          const data = { 
            id: Date.now().toString(), 
            title: capsuleTitle, 
            content: capsuleContent, 
            unlockDate: capsuleUnlockDate, 
            notified: false,
            createdAt: Date.now() 
          };
          setTimeCapsules(prev => [data, ...prev]);
          playSound('dataAdded', isSoundOn, '✨');
        } else if (entryType === 'reminder') {
          const data = { 
            id: Date.now().toString(), 
            title: reminderTitle, 
            content: reminderContent, 
            deadline: reminderDeadline, 
            completed: false,
            notifiedSession: false,
            createdAt: Date.now(),
            type: 'reminder'
          };
          setReminders(prev => [data, ...prev]);
          playSound('dataAdded', isSoundOn, '✨');
        } else if (entryType === 'schedule') {
          const data = {
            id: editingId || Date.now().toString(),
            title: scheduleTitle,
            day: scheduleDay,
            timeStart: scheduleStart,
            timeEnd: scheduleEnd,
            location: scheduleLocation,
            createdAt: Date.now(),
            type: 'schedule'
          };
          if (isEditMode) {
            setTimetable(prev => prev.map(t => t.id === editingId ? data : t));
          } else {
            setTimetable(prev => [...prev, data]);
          }
          playSound('dataAdded', isSoundOn, '✨');
          setActiveTimetableDay(scheduleDay);
        }
        
        resetForm();
        setIsModalOpen(false);
      } catch(err) {
        console.error("Submit error:", err);
        showToast("Gagal menyimpan data.");
      }
      setIsSubmitting(false);
    }, 400);
  };

  const handleEdit = (item) => {
    playSound('click', isSoundOn);
    setIsEditMode(true); 
    setEditingId(item.id); 
    setEntryType(item.type);
    if (item.type === 'memory') {
      setMemoryTitle(item.title); 
      setMemoryDate(item.date); 
      if (item.media) {
         setMemoryMedia(item.media);
      } else if (item.images) {
         setMemoryMedia(item.images.map(img => ({ type: 'image', src: img, thumbnail: img })));
      } else if (item.image) {
         setMemoryMedia([{ type: 'image', src: item.image, thumbnail: item.image }]);
      } else {
         setMemoryMedia([]);
      }
      setMemoryMood(item.mood); 
      setMemoryCategory(item.category); 
      setMemoryContent(item.content || ''); 
      setIsFavorite(item.isFavorite || false);
    } else if (item.type === 'note') {
      setNoteTitle(item.title); 
      setNoteContent(item.content); 
      setNoteColor(item.color);
      setNoteMood(item.mood || '📝');
      setNoteMode(item.drawImage ? 'draw' : 'text'); 
    } else if (item.type === 'reminder') {
      setReminderTitle(item.title);
      setReminderContent(item.content);
      setReminderDeadline(item.deadline);
    } else if (item.type === 'schedule') {
      setScheduleTitle(item.title);
      setScheduleDay(item.day);
      setScheduleStart(item.timeStart);
      setScheduleEnd(item.timeEnd);
      setScheduleLocation(item.location);
    }
    setIsModalOpen(true); 
    setIsDetailOpen(false);
  };

  const requestDelete = (e, id, type) => {
    e.stopPropagation();
    playSound('click', isSoundOn);
    setItemToDelete({ id, type });
  };

  const confirmDelete = () => {
    if (!itemToDelete) return;
    const { id, type } = itemToDelete;
    playSound('click', isSoundOn);
    
    if (type === 'memory') setMemories(prev => prev.filter(m => m.id !== id));
    else if (type === 'note') setNotes(prev => prev.filter(n => n.id !== id));
    else if (type === 'bucket') setBucketList(prev => prev.filter(b => b.id !== id));
    else if (type === 'capsule') setTimeCapsules(prev => prev.filter(c => c.id !== id));
    else if (type === 'reminder') setReminders(prev => prev.filter(r => r.id !== id));
    else if (type === 'schedule') setTimetable(prev => prev.filter(s => s.id !== id));
    
    if (selectedItem?.id === id) setIsDetailOpen(false);
    setItemToDelete(null);
    showToast("Jejak berhasil dihapus.");
  };

  const toggleBucket = (id) => {
    playSound('click', isSoundOn);
    setBucketList(prev => prev.map(b => 
      b.id === id ? { ...b, completed: !b.completed } : b
    ));
  };

  const toggleReminder = (id) => {
    playSound('click', isSoundOn);
    setReminders(prev => prev.map(r => 
      r.id === id ? { ...r, completed: !r.completed } : r
    ));
  };

  const handlePrepareShare = async (item) => {
    if (isSharing) return;
    setIsSharing(true);
    playSound('click', isSoundOn);
    showToast("Sedang menyiapkan pratinjau gambar...");
    
    try {
      let htmlToImage = window.htmlToImage;
      if (!htmlToImage) {
        try {
           await new Promise((resolve, reject) => {
             const script = document.createElement('script');
             script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html-to-image/1.11.11/html-to-image.min.js';
             script.onload = resolve;
             script.onerror = reject;
             document.head.appendChild(script);
           });
           htmlToImage = window.htmlToImage;
        } catch(e) {
           console.log("Offline mode, HTML-to-image CDN diblokir.");
        }
      }

      let dataUrl = null;
      let fileName = `MyStoryBook_${(item.title || 'Jejak').replace(/[^a-zA-Z0-9]/g, '_')}.png`;

      if (htmlToImage && shareCardRef.current) {
        await new Promise(r => setTimeout(r, 600)); 

        try {
           dataUrl = await htmlToImage.toPng(shareCardRef.current, {
             quality: 1,
             pixelRatio: 2,
             backgroundColor: '#f8fafc',
             style: { 
               transform: 'none',
               left: '0',
               top: '0',
               position: 'relative'
             }
           });
        } catch(err) {
           console.log("Render gagal, menggunakan fallback gambar asli.");
        }
      }

      if (!dataUrl) {
         if (item.media && item.media.length > 0 && item.media[0].type === 'image') {
            dataUrl = item.media[0].src;
            fileName = `MyStoryBook_Momen_${item.id}.png`;
         } else if (item.drawImage) {
            dataUrl = item.drawImage;
            fileName = `MyStoryBook_Catatan_${item.id}.png`;
         }
      }

      setShareModal({
         isOpen: true,
         dataUrl: dataUrl,
         title: item.title,
         fileName: fileName,
         rawItem: item
      });

    } catch (error) {
      console.error("Gagal menyiapkan gambar:", error);
      showToast("Gagal menyiapkan gambar. Coba lagi.");
    }
    
    setIsSharing(false);
  };

  const executeDownload = async () => {
    playSound('click', isSoundOn);
    setShareModal({ ...shareModal, isOpen: false });

    if (shareModal.dataUrl) {
      if (window.Capacitor && window.Capacitor.isNativePlatform()) {
        try {
          const { Filesystem, Directory } = await import('@capacitor/filesystem');
          const base64Data = shareModal.dataUrl.split(',')[1];
          
          try {
             await Filesystem.writeFile({
               path: `Download/${shareModal.fileName}`,
               data: base64Data,
               directory: Directory.ExternalStorage
             });
             showToast("Tersimpan di folder Download!");
          } catch(e) {
             await Filesystem.writeFile({
               path: shareModal.fileName,
               data: base64Data,
               directory: Directory.Documents
             });
             showToast("Tersimpan di File Manager > Documents!");
          }
        } catch (e) {
          console.error("Download Native error:", e);
          showToast("Gagal mengunduh. Gunakan tombol Bagikan.");
        }
      } else {
         try {
            const link = document.createElement('a');
            link.href = shareModal.dataUrl;
            link.download = shareModal.fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showToast("Gambar berhasil diunduh!");
         } catch(e) {
            showToast("Gagal mengunduh gambar.");
         }
      }
    } else {
      navigator.clipboard.writeText(`Judul: ${shareModal.title}\n\nDari My Story Book`);
      showToast("Teks berhasil disalin!");
    }
  };

  const executeShareNative = async () => {
    playSound('click', isSoundOn);
    setShareModal({ ...shareModal, isOpen: false });

    const shareText = `Lihat kenangan ini di My Story Book!\n\nJudul: ${shareModal.title}\n\n"${shareModal.rawItem?.content || shareModal.rawItem?.category || ''}"`;

    if (window.Capacitor && window.Capacitor.isNativePlatform()) {
      try {
        const { Share } = await import('@capacitor/share');
        
        let fileUri = null;
        if (shareModal.dataUrl) {
           const { Filesystem, Directory } = await import('@capacitor/filesystem');
           const base64Data = shareModal.dataUrl.split(',')[1];
           const savedFile = await Filesystem.writeFile({
             path: shareModal.fileName,
             data: base64Data,
             directory: Directory.Cache
           });
           fileUri = savedFile.uri;
        }

        await Share.share({
          title: shareModal.title,
          text: shareText,
          url: fileUri || undefined,
          dialogTitle: 'Bagikan Jejak'
        });
      } catch (e) {
         console.error('Share Native error:', e);
         navigator.clipboard.writeText(shareText);
         showToast("Gagal membagikan gambar native. Teks telah disalin!");
      }
    } else {
      if (navigator.share && navigator.canShare) {
        try {
          const shareData = { title: shareModal.title, text: shareText };
          
          if (shareModal.dataUrl) {
             const arr = shareModal.dataUrl.split(',');
             const mime = arr[0].match(/:(.*?);/)[1];
             const bstr = atob(arr[1]);
             let n = bstr.length;
             const u8arr = new Uint8Array(n);
             while(n--){ u8arr[n] = bstr.charCodeAt(n); }
             const blob = new Blob([u8arr], {type:mime});
             const file = new File([blob], shareModal.fileName, { type: mime });
             if (navigator.canShare({ files: [file] })) {
               shareData.files = [file];
             }
          }
          await navigator.share(shareData);
        } catch(e) {
          console.log('Batal share web', e);
        }
      } else {
        navigator.clipboard.writeText(shareText);
        showToast("Teks berhasil disalin!");
      }
    }
  };

  const processList = (list, type) => {
    if (!list || !Array.isArray(list)) return [];
    let filtered = list.filter(item => {
      const matchTitle = item.title ? String(item.title).toLowerCase().includes(searchQuery.toLowerCase()) : false;
      const matchContent = item.content ? String(item.content).toLowerCase().includes(searchQuery.toLowerCase()) : false;
      const matchMood = selectedMoodFilter === 'Semua' || item.mood === selectedMoodFilter;
      
      return (matchTitle || matchContent || searchQuery === '') && matchMood;
    });
    
    if (showFavoritesOnly) {
      filtered = filtered.filter(item => item.isFavorite);
    }
    return filtered.sort((a, b) => sortOrder === 'newest' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt);
  };

  // Galeri Data Gabungan (Gambar Momen + Gambar Catatan)
  const galleryItems = useMemo(() => {
    const memoryImages = (memories || []).filter(m => {
       const ml = m.media || (m.images ? m.images.map(img => ({type:'image', src:img, thumbnail:img})) : (m.image ? [{type:'image', src:m.image, thumbnail:m.image}] : []));
       return ml.length > 0;
    }).map(m => ({
       ...m,
       galleryType: 'memory',
       displayMedia: m.media?.[0] || { type: 'image', src: m.image, thumbnail: m.image }
    }));

    const noteImages = (notes || []).filter(n => n.drawImage).map(n => ({
       ...n,
       galleryType: 'note',
       displayMedia: { type: 'image', src: n.drawImage, thumbnail: n.drawImage }
    }));

    return [...memoryImages, ...noteImages].sort((a, b) => sortOrder === 'newest' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt);
  }, [memories, notes, sortOrder]);

  const exportData = async () => {
    playSound('click', isSoundOn);
    const data = { memories, notes, bucketList, timeCapsules, reminders, timetable, anniversaryDate, localProfile };
    const jsonString = JSON.stringify(data, null, 2);
    const fileName = `backup-${localProfile.name.replace(/[^a-zA-Z0-9]/g, '_')}-${new Date().toISOString().split('T')[0]}.json`;

    if (window.Capacitor && window.Capacitor.isNativePlatform()) {
      try {
        const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem');
        
        try {
            await Filesystem.writeFile({
              path: `Download/${fileName}`,
              data: jsonString,
              directory: Directory.ExternalStorage,
              encoding: Encoding.UTF8
            });
            showToast("Data dicadangkan ke folder Download HP Anda!");
        } catch(e) {
            await Filesystem.writeFile({
              path: fileName,
              data: jsonString,
              directory: Directory.Documents,
              encoding: Encoding.UTF8
            });
            showToast("Data dicadangkan ke folder Documents HP Anda!");
        }
      } catch (e) {
        console.error("Backup Native error:", e);
        showToast("Gagal mencadangkan data. Pastikan plugin Filesystem terinstal.");
      }
    } else {
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(url);
      showToast("Data berhasil dicadangkan!");
    }
  };

  const importData = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (data.memories) setMemories(data.memories);
        if (data.notes) setNotes(data.notes);
        if (data.bucketList) setBucketList(data.bucketList);
        if (data.timeCapsules) setTimeCapsules(data.timeCapsules);
        if (data.reminders) setReminders(data.reminders);
        if (data.timetable) setTimetable(data.timetable);
        if (data.anniversaryDate) setAnniversaryDate(data.anniversaryDate);
        playSound('success', isSoundOn);
        showToast("Data berhasil dipulihkan!");
        setIsSettingsOpen(false);
      } catch (err) { showToast("Format file salah."); }
    };
    reader.readAsText(file);
  };

  const moodStats = useMemo(() => {
    if (!memories || memories.length === 0) return [];
    const counted = moods.map(m => {
      return {
        emoji: m,
        count: memories.filter(item => item.mood === m).length
      };
    }).filter(m => m.count > 0).sort((a, b) => b.count - a.count);
    return counted;
  }, [memories, moods]);

  const stats = useMemo(() => {
    if (!memories || memories.length === 0) return [];
    const total = memories.length;
    return categories.map(cat => ({
      label: cat.label,
      count: memories.filter(m => m.category === cat.label).length,
      percentage: Math.round((memories.filter(m => m.category === cat.label).length / total) * 100)
    })).filter(s => s.count > 0).sort((a, b) => b.count - a.count);
  }, [memories]);

  const getDynamicFallbackDescription = (item) => {
    if (item.type !== 'memory') return "Momen ini tersimpan abadi...";
    const dynamicTexts = {
      'Keluarga': "Momen hangat bersama keluarga tercinta, terekam jelas dalam potret ini. Waktu mungkin berlalu, tapi kebersamaan ini akan selalu membekas.",
      'Petualangan': "Langkah jauh yang membawa pada pemandangan baru. Foto ini adalah bukti dari jiwa yang bebas mencari pengalaman.",
      'Romantis': "Ada kebersamaan dan cinta yang tertangkap oleh lensa. Sebuah cerita manis yang tersimpan rapi.",
      'Pencapaian': "Kerja keras yang pada akhirnya terbayar lunas. Ini adalah pengingat bahwa tidak ada usaha yang mengkhianati hasil.",
      'Momen Biasa': "Sebuah gambar sederhana, mungkin hanya tangkapan sembarang, namun tetap menyimpan cerita unik di baliknya."
    };
    return dynamicTexts[item.category] || "Sebuah jejak visual yang bercerita lebih dari ribuan kata. Setiap detail fotonya merekam detik yang tak akan terulang.";
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h >= 4 && h < 6) return { text: 'Selamat Subuh', icon: '🌄' };
    if (h >= 6 && h < 11) return { text: 'Selamat Pagi', icon: '🌅' };
    if (h >= 11 && h < 15) return { text: 'Selamat Siang', icon: '☀️' };
    if (h >= 15 && h < 18) return { text: 'Selamat Sore', icon: '🌇' };
    if (h >= 18 && h < 19) return { text: 'Selamat Maghrib', icon: '🌆' };
    return { text: 'Selamat Malam', icon: '🌙' };
  };

  const BirthdayRecapModal = () => {
    const photoMemories = (memories || []).filter(m => m.image).slice(0, 3);
    
    const baseSlides = [
      {
        title: "Perjalanan Spesialmu",
        content: `Hari ini sangat spesial, ${localProfile.name}. Mari lihat kembali jejak-jejak langkah luar biasa yang telah kamu ukir selama ini.`,
        icon: <PartyPopper size={80} className="text-amber-400 animate-bounce drop-shadow-[0_0_15px_rgba(251,191,36,0.8)]" />,
      }
    ];

    if (photoMemories.length > 0) {
      baseSlides.push({
        title: "Kepingan Kenangan",
        content: "Beberapa potret indah yang telah mewarnai hari-harimu.",
        customVisual: (
          <div className="relative w-full h-48 sm:h-64 my-6 flex justify-center items-center">
             {photoMemories.map((m, i) => (
                <motion.div 
                  key={m.id}
                  initial={{ opacity: 0, scale: 0.5, rotate: 0 }}
                  animate={{ opacity: 1, scale: 1, rotate: (i === 0 ? -10 : i === 1 ? 10 : -5) }}
                  transition={{ delay: i * 0.3, type: 'spring' }}
                  className={`absolute w-32 h-32 sm:w-40 sm:h-40 rounded-xl sm:rounded-2xl overflow-hidden border-4 border-white shadow-2xl z-[${i}]`}
                  style={{ left: i === 0 ? '10%' : i === 1 ? '50%' : '30%', top: i === 0 ? '10%' : i === 1 ? '20%' : '0%' }}
                >
                  <img src={m.image} alt="kenangan" className="w-full h-full object-cover" />
                </motion.div>
             ))}
          </div>
        )
      });
    }

    baseSlides.push(
      {
        title: "Kolektor Jejak",
        content: `Tahun ini, kamu berhasil mengabadikan ${(memories || []).length} memori dan menumpahkan ${(notes || []).length} catatan pikiranmu. Teruslah berekspresi!`,
        icon: <Crown size={80} className="text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.8)]" />
      },
      {
        title: "Teruslah Melangkah",
        content: "Ceritamu masih sangat panjang. Semoga tahun ini membawa lebih banyak tawa, cerita manis, dan pencapaian baru. Happy Birthday!",
        icon: <Sparkles size={80} className="text-amber-300 animate-spin-slow drop-shadow-[0_0_15px_rgba(252,211,77,0.8)]" />
      }
    );

    const slides = baseSlides;

    return (
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-slate-950/95 z-[100] flex items-center justify-center p-4 sm:p-6"
      >
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-amber-500/20 blur-[120px] rounded-full mix-blend-screen"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] bg-rose-500/20 blur-[120px] rounded-full mix-blend-screen"></div>
        </div>

        <motion.div 
          key={recapSlide}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -20 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-[3rem] p-8 sm:p-12 w-full max-w-lg text-center shadow-[0_0_50px_rgba(251,191,36,0.15)] relative overflow-hidden flex flex-col items-center"
        >
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-white/10 flex">
            {slides.map((_, i) => (
              <div key={i} className="h-full flex-1 border-r border-slate-900/50">
                <div className={`h-full bg-gradient-to-r from-amber-400 to-yellow-600 transition-all duration-500 ${i <= recapSlide ? 'w-full' : 'w-0'}`}></div>
              </div>
            ))}
          </div>
          
          {slides[recapSlide].customVisual ? (
            slides[recapSlide].customVisual
          ) : (
            <div className="p-6 rounded-full mb-6">
              {slides[recapSlide].icon}
            </div>
          )}
          
          <h2 className="text-2xl sm:text-4xl font-black font-serif text-white mb-4 leading-tight drop-shadow-md">{slides[recapSlide].title}</h2>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed italic drop-shadow-sm font-medium">
            "{slides[recapSlide].content}"
          </p>
          
          <div className="mt-10 flex items-center gap-3 w-full relative z-10">
            {recapSlide > 0 && (
              <button onClick={() => { setRecapSlide(prev => prev - 1); playSound('click', isSoundOn); }} className="p-4 rounded-2xl bg-white/10 text-white hover:bg-white/20 transition-all border border-white/20 backdrop-blur-md">
                <ChevronLeft size={20} />
              </button>
            )}
            {recapSlide < slides.length - 1 ? (
              <button onClick={() => { setRecapSlide(prev => prev + 1); playSound('click', isSoundOn); }} className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-600 text-white font-black uppercase tracking-widest text-xs shadow-[0_0_20px_rgba(251,191,36,0.4)] hover:opacity-90 transition-all border border-amber-400/50">
                Selanjutnya
              </button>
            ) : (
              <button onClick={() => { setIsRecapOpen(false); playSound('success', isSoundOn); }} className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 text-white font-black uppercase tracking-widest text-xs shadow-[0_0_20px_rgba(52,211,153,0.4)] hover:opacity-90 transition-all border border-emerald-400/50">
                Tutup
              </button>
            )}
          </div>
        </motion.div>
      </motion.div>
    );
  };

  return (
    <>
      <style>{customStyles}</style>
      
      {/* --- HIDDEN AUDIO PLAYER --- */}
      <audio ref={bgAudioRef} src={playlist[currentSongIndex]?.blobUrl || ""} onEnded={handleNextSong} />

      {/* --- MODAL ONBOARDING (DENGAN DASHBOARD PREFERENCE) --- */}
      <AnimatePresence>
        {isOnboarding && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/90 z-[600] flex items-center justify-center p-4 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-[2.5rem] p-8 w-full max-w-md text-center shadow-2xl"
            >
              {onboardingStep === 0 && (
                <>
                  <div className="text-6xl mb-4">📖</div>
                  <h2 className="text-2xl font-black font-serif text-slate-800 mb-2">Selamat Datang di My Story Book</h2>
                  <p className="text-slate-500 text-sm mb-6">Tempatmu mengabadikan setiap jejak langkah, catatan, dan impian.</p>
                  <button onClick={() => { setOnboardingStep(1); playSound('click', isSoundOn); }} className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-black text-sm w-full">
                    Mulai
                  </button>
                </>
              )}

              {onboardingStep === 1 && (
                <>
                  <div className="text-5xl mb-4">🏠</div>
                  <h2 className="text-xl font-black text-slate-800 mb-3">Tampilkan Beranda (Dashboard)?</h2>
                  <p className="text-slate-500 text-sm mb-6">Dashboard menampilkan ringkasan momen, kutipan, dan statistik di halaman awal. Kamu bisa mengubahnya kapan saja di Pengaturan.</p>
                  <div className="flex gap-3">
                    <button onClick={() => { setDashboardEnabled(true); setOnboardingStep(2); playSound('click', isSoundOn); }} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm">
                      Ya, Tampilkan
                    </button>
                    <button onClick={() => { setDashboardEnabled(false); setOnboardingStep(2); playSound('click', isSoundOn); }} className="flex-1 py-3 bg-slate-200 text-slate-700 rounded-xl font-bold text-sm">
                      Tidak
                    </button>
                  </div>
                </>
              )}

              {onboardingStep === 2 && (
                <>
                  <div className="text-6xl mb-4">✨</div>
                  <h2 className="text-xl font-black text-slate-800 mb-3">Siap Menulis Cerita?</h2>
                  <p className="text-slate-500 text-sm mb-6">Mulai abadikan momen, tulis catatan, atau buat kapsul waktu untuk dirimu di masa depan.</p>
                  <button onClick={() => { setIsOnboarding(false); localStorage.setItem('story_book_onboarding', 'true'); playSound('success', isSoundOn); }} className="px-6 py-3 bg-amber-500 text-white rounded-xl font-black text-sm w-full">
                    Buka Aplikasi
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- KOMPONEN TOAST NOTIFICATION --- */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div 
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className="fixed bottom-24 sm:bottom-10 left-1/2 z-[400] bg-slate-800 text-white px-6 py-3 rounded-full shadow-2xl font-bold text-xs tracking-wide whitespace-nowrap flex items-center gap-2 pointer-events-none"
          >
            <Info size={14} className="text-amber-400" />
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- MODAL PANGKAS / CROP FOTO --- */}
      <AnimatePresence>
        {cropModal.isOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/90 z-[350] flex flex-col items-center justify-center p-4"
          >
             <div className="w-full max-w-sm bg-white rounded-[2rem] p-6 shadow-2xl flex flex-col relative overflow-hidden">
                <div className="flex justify-between items-center mb-6">
                   <h3 className="font-black text-slate-800 flex items-center gap-2"><Maximize2 size={18} className="text-indigo-500" /> Sesuaikan Foto</h3>
                   <button onClick={() => setCropModal({isOpen: false, file: null, src: null})} className="p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-red-100 hover:text-red-500"><X size={16}/></button>
                </div>
                
                {/* Area Pangkas 1:1 */}
                <div className="relative w-full aspect-square bg-slate-100 rounded-2xl overflow-hidden mb-6 border border-slate-200 cursor-move"
                     onPointerDown={(e) => {
                       e.target.setPointerCapture(e.pointerId);
                       setIsDraggingCrop(true);
                       setDragStart({ x: e.clientX - cropPos.x, y: e.clientY - cropPos.y });
                     }}
                     onPointerMove={(e) => {
                       if(isDraggingCrop) {
                         setCropPos({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
                       }
                     }}
                     onPointerUp={(e) => {
                       setIsDraggingCrop(false);
                       e.target.releasePointerCapture(e.pointerId);
                     }}
                     style={{ touchAction: 'none' }}
                >
                   <img 
                      src={cropModal.src} 
                      alt="Crop" 
                      draggable={false}
                      className="absolute max-w-none origin-center pointer-events-none"
                      style={{ 
                        width: '100%', height: '100%', objectFit: 'cover',
                        transform: `translate(${cropPos.x}px, ${cropPos.y}px) scale(${cropScale})` 
                      }}
                   />
                   {/* Panduan Grid */}
                   <div className="absolute inset-0 pointer-events-none border border-white/40 flex flex-col justify-evenly">
                      <div className="w-full h-[1px] bg-white/40"></div><div className="w-full h-[1px] bg-white/40"></div>
                   </div>
                   <div className="absolute inset-0 pointer-events-none border border-white/40 flex justify-evenly">
                      <div className="h-full w-[1px] bg-white/40"></div><div className="h-full w-[1px] bg-white/40"></div>
                   </div>
                </div>

                <div className="flex items-center gap-4 mb-6 px-2">
                   <span className="text-slate-400 text-xs font-black">ZOOM</span>
                   <input 
                      type="range" min="1" max="3" step="0.05" value={cropScale} 
                      onChange={(e) => setCropScale(parseFloat(e.target.value))}
                      className="flex-1"
                   />
                </div>

                <button onClick={handleCropImage} className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-lg active:scale-95 transition-all">
                   Potong & Simpan
                </button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- MODAL PLAYER MUSIK (PLAYLIST) --- */}
      <AnimatePresence>
        {isMusicModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/60 z-[250] flex flex-col items-center justify-center p-4 backdrop-blur-sm"
          >
             <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="w-full max-w-xs bg-white rounded-[2rem] p-6 shadow-2xl flex flex-col relative overflow-hidden text-center border border-slate-100">
                <button onClick={() => setIsMusicModalOpen(false)} className="absolute top-4 right-4 p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-red-100 hover:text-red-500"><X size={14}/></button>
                
                <div className={`w-20 h-20 mx-auto bg-slate-100 rounded-full flex items-center justify-center mb-4 border-4 border-indigo-50 shadow-inner ${isMusicPlaying ? 'animate-[spin_4s_linear_infinite]' : ''}`}>
                   <Music size={28} className={isMusicPlaying ? 'text-indigo-500' : 'text-slate-400'} />
                </div>
                
                <h3 className="font-black text-slate-800 text-lg mb-1 line-clamp-1">{playlist.length > 0 ? playlist[currentSongIndex]?.name : 'Lagu Latar'}</h3>
                <p className="text-slate-500 text-[10px] mb-6 px-2">{playlist.length > 0 ? `Lagu ${currentSongIndex + 1} dari ${playlist.length}` : 'Belum ada lagu. Unggah untuk menemani momen Anda.'}</p>
                
                <div className="flex justify-center gap-2 w-full flex-wrap">
                  {!playlist.length ? (
                    <button onClick={() => musicInputRef.current?.click()} className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[10px] uppercase tracking-widest rounded-xl shadow-lg active:scale-95 transition-all">
                       Unggah Lagu
                    </button>
                  ) : (
                    <>
                      <button onClick={() => { playSound('click', isSoundOn); setIsMusicPlaying(!isMusicPlaying); }} className={`flex-1 py-3 flex items-center justify-center gap-2 font-black text-[10px] uppercase tracking-widest rounded-xl shadow-md active:scale-95 transition-all ${isMusicPlaying ? 'bg-amber-500 text-white hover:bg-amber-600' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}>
                         {isMusicPlaying ? <><Pause size={12}/> Jeda</> : <><Play size={12}/> Putar</>}
                      </button>
                      <button onClick={() => { playSound('click', isSoundOn); handleNextSong(); }} className="px-3 py-3 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl transition-all shadow-sm">
                         <SkipForward size={14} />
                      </button>
                      <button onClick={() => deleteSong(playlist[currentSongIndex]?.id)} className="px-3 py-3 bg-red-100 text-red-500 hover:bg-red-200 rounded-xl transition-all shadow-sm">
                         <Trash2 size={14} />
                      </button>
                    </>
                  )}
                  {playlist.length > 0 && playlist.length < 5 && (
                     <button onClick={() => musicInputRef.current?.click()} className="w-full mt-2 py-2 bg-slate-50 border border-dashed border-slate-300 text-slate-500 hover:bg-slate-100 font-bold text-[9px] uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-1">
                        <Plus size={12}/> Tambah Ke Playlist
                     </button>
                  )}
                  <input type="file" accept="audio/*" className="hidden" ref={musicInputRef} onChange={handleMusicUpload} />
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- FITUR AUTO UPDATE MODAL --- */}
      <AnimatePresence>
        {updateInfo.available && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[500] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-[2rem] p-8 shadow-2xl w-full max-w-sm flex flex-col items-center text-center relative overflow-hidden"
            >
              <div className="absolute top-[-20%] left-[-20%] w-[140%] h-[140%] bg-indigo-500/10 blur-[50px] rounded-full pointer-events-none"></div>
              
              <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-3xl flex items-center justify-center mb-6 shadow-[0_10px_20px_-10px_rgba(99,102,241,0.8)] relative z-10">
                <Rocket size={40} className="animate-bounce" />
              </div>
              
              <h3 className="font-black font-serif text-slate-800 text-2xl mb-2 relative z-10">Update Tersedia!</h3>
              <p className="text-slate-500 text-sm mb-6 leading-relaxed px-2 relative z-10">
                Versi baru <span className="font-bold text-indigo-600">v{updateInfo.version}</span> telah dirilis. Yuk perbarui aplikasinya sekarang untuk mendapatkan fitur terbaru dan pengalaman yang lebih mulus!
              </p>
              
              <div className="flex flex-col w-full gap-3 relative z-10">
                <button 
                  onClick={() => {
                     playSound('success', isSoundOn);
                     if (window.Capacitor && window.Capacitor.isNativePlatform()) {
                         window.open(updateInfo.url, '_system');
                     } else {
                         window.open(updateInfo.url, '_blank');
                     }
                  }} 
                  className="w-full py-4 bg-slate-800 hover:bg-slate-900 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-xl active:scale-95"
                >
                  Download Update
                </button>
                <button 
                  onClick={() => { playSound('click', isSoundOn); setUpdateInfo({...updateInfo, available: false}); }} 
                  className="w-full py-3 text-slate-400 hover:text-slate-600 font-bold text-xs uppercase tracking-widest transition-all"
                >
                  Nanti Saja
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- MODAL KONFIRMASI HAPUS KHUSUS --- */}
      <AnimatePresence>
        {itemToDelete && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[300] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-[2rem] p-6 sm:p-8 shadow-2xl w-full max-w-sm flex flex-col items-center text-center border border-slate-100"
            >
              <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-4">
                <Trash2 size={32} />
              </div>
              <h3 className="font-black text-slate-800 text-lg mb-2">Hapus Selamanya?</h3>
              <p className="text-slate-500 text-xs sm:text-sm mb-8 leading-relaxed px-4">
                Jejak yang dihapus tidak dapat dikembalikan. Pastikan Anda benar-benar ingin membuangnya.
              </p>
              
              <div className="flex w-full gap-3">
                <button onClick={() => setItemToDelete(null)} className="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-black text-[11px] uppercase tracking-widest rounded-xl transition-all">
                  Batal
                </button>
                <button onClick={confirmDelete} className="flex-1 py-3.5 bg-red-500 hover:bg-red-600 text-white font-black text-[11px] uppercase tracking-widest rounded-xl transition-all shadow-md">
                  Ya, Hapus
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- MODAL SHARE CUSTOM --- */}
      <AnimatePresence>
        {shareModal.isOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[200] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-[2rem] p-6 shadow-2xl w-full max-w-sm flex flex-col items-center border border-slate-100"
            >
              <div className="w-full flex justify-between items-center mb-4">
                <h3 className="font-black text-slate-800 flex items-center gap-2"><Sparkles size={16} className="text-amber-500" /> Bagikan Jejak</h3>
                <button onClick={() => setShareModal({ ...shareModal, isOpen: false })} className="p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-red-100 hover:text-red-500 transition-all"><X size={16}/></button>
              </div>
              
              <div className="w-full h-40 sm:h-64 bg-slate-50 rounded-2xl overflow-hidden mb-6 border border-slate-200 shadow-inner flex items-center justify-center relative">
                {shareModal.dataUrl ? (
                  <img src={shareModal.dataUrl} className="w-full h-full object-contain rounded-xl" alt="Pratinjau" />
                ) : (
                  <div className="text-slate-400 flex flex-col items-center gap-2">
                    <Quote size={32} className="opacity-30" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Teks Saja</span>
                  </div>
                )}
              </div>

              <div className="flex w-full gap-3">
                {shareModal.dataUrl && (
                  <button onClick={executeDownload} className="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-black text-[10px] sm:text-[11px] uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 transition-all">
                    <DownloadIcon size={14} /> Unduh
                  </button>
                )}
                <button onClick={executeShareNative} className={`flex-1 py-3.5 ${theme.accent} ${theme.btnHover} text-white font-black text-[10px] sm:text-[11px] uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 transition-all shadow-md`}>
                  <Share size={14} /> Bagikan
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`min-h-screen transition-all-1000 ${theme.bg} text-slate-800 font-sans pb-32 relative overflow-x-hidden`}>
        <BackgroundElements moodColors={theme} perfMode={perfMode} />
        
        {/* --- HEADER --- */}
        <motion.header 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
          className="pt-10 pb-6 px-4 sticky top-0 bg-white/10 backdrop-blur-xl z-20 border-b border-white/20 shadow-sm transition-all-1000"
        >
          <div className="relative max-w-6xl mx-auto flex justify-between items-center mb-4 min-h-[40px] sm:min-h-[48px]">
            
            <div className="flex flex-col items-center justify-center mb-4 sm:mb-0 sm:absolute sm:left-1/2 sm:-translate-x-1/2 w-full sm:w-max z-0 pointer-events-none">
              <h1 className="text-2xl sm:text-2xl md:text-3xl font-serif font-black tracking-tight uppercase text-center px-2 pointer-events-auto">
                My Story Book
              </h1>
            </div>
            
            <div className="flex justify-between items-center w-full relative z-10">
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 pointer-events-auto bg-white/30 p-1 rounded-2xl backdrop-blur-md">
                <button onClick={() => { setIsSettingsOpen(true); playSound('open', isSoundOn); }} className="p-1 rounded-xl bg-white/40 border border-white/30 hover:border-white/60 transition-all flex items-center overflow-hidden h-9 sm:h-10 shadow-sm">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg overflow-hidden flex items-center justify-center bg-white/50 text-sm sm:text-base ml-0.5 shadow-sm border border-white/40">
                    {localProfile?.image ? <img src={localProfile.image} className="w-full h-full object-cover" alt="avatar" /> : (localProfile?.avatar || '🌟')}
                  </div>
                  <Settings size={14} className="mx-1.5 text-slate-500 hidden min-[380px]:block" />
                </button>
                <button onClick={() => { playSound('click', isSoundOn); setIsMusicModalOpen(true); }} className={`p-2 sm:p-2.5 rounded-xl border transition-all shadow-sm ${playlist.length > 0 ? 'bg-indigo-100 border-indigo-200 text-indigo-500' : 'bg-white/40 border-white/30 text-slate-500 hover:border-white/60'}`}>
                  <Music size={14} className={isMusicPlaying ? 'animate-pulse' : ''} />
                </button>
                <button onClick={() => { setIsSoundOn(!isSoundOn); playSound('click', true); }} className="p-2 sm:p-2.5 rounded-xl bg-white/40 border border-white/30 hover:border-white/60 transition-all text-slate-500 shadow-sm mr-1">
                  {isSoundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
                </button>
              </div>
              
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 relative z-10 pointer-events-auto bg-white/30 p-1 rounded-2xl backdrop-blur-md">
                <button onClick={() => { setActiveTab('stats'); playSound('click', isSoundOn); }} className={`p-2 sm:p-2.5 bg-white/40 text-slate-600 rounded-xl border border-white/30 hover:bg-white/60 flex items-center gap-1 sm:gap-2 text-[10px] sm:text-xs font-bold shadow-sm transition-all-1000 ml-1`}>
                  <BarChart3 size={14} className={`${theme.text}`} />
                  <span className="hidden sm:block">Tren</span>
                </button>

                <div className="relative flex items-center">
                  <button onClick={() => { setIsDatePickerOpen(!isDatePickerOpen); playSound('click', isSoundOn); }} className={`p-2 sm:p-2.5 bg-white/40 text-slate-600 rounded-xl border border-white/30 flex items-center gap-1 sm:gap-2 text-[10px] sm:text-xs font-bold shadow-sm transition-all-1000 mr-1`}>
                    <Clock size={14} className={`${theme.text}`} />
                    <span className="truncate max-w-[40px] min-[380px]:max-w-[70px] sm:max-w-none">
                      {anniversaryDate ? `${getDaysLeft(anniversaryDate)} H` : 'MULAI'}
                    </span>
                  </button>
                  
                  <AnimatePresence>
                    {isDatePickerOpen && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 top-full mt-2 p-4 bg-white rounded-2xl shadow-xl border border-slate-200 w-56 sm:w-64 z-[60]"
                      >
                        <div className="flex justify-between items-center mb-2">
                          <p className="text-[10px] font-black text-slate-400 uppercase">Awal Perjalanan</p>
                          <button onClick={() => setIsDatePickerOpen(false)} className="p-1 hover:bg-slate-100 rounded-full text-slate-400"><X size={14} /></button>
                        </div>
                        <input type="date" value={anniversaryDate} onChange={(e) => { setAnniversaryDate(e.target.value); setIsDatePickerOpen(false); playSound('success', isSoundOn); }} className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-indigo-400" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {activeTab !== 'dashboard' && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div 
                  onClick={() => setIsQuoteExpanded(!isQuoteExpanded)}
                  className={`flex items-start sm:items-center justify-center gap-2 px-6 py-2.5 bg-white/20 backdrop-blur-md rounded-2xl sm:rounded-full text-[10px] sm:text-xs font-bold ${theme.text} uppercase tracking-widest border border-white/30 max-w-fit mx-auto shadow-sm transition-colors duration-300 text-center cursor-pointer`}
                >
                  <MessageSquareQuote size={16} className="opacity-70 shrink-0 mt-0.5 sm:mt-0 mr-1" />
                  <motion.span layout className={`${isQuoteExpanded ? 'whitespace-normal' : 'line-clamp-1 max-w-[250px]'} sm:max-w-none transition-all duration-300`}>
                     {currentQuote}
                  </motion.span>
                </div>

                {/* SEARCH & FILTERS */}
                {activeTab !== 'timetable' && (
                  <div className="max-w-4xl mx-auto mt-6 flex flex-col md:flex-row gap-3 px-2">
                    <div className="relative flex-1 group">
                      <Search className={`absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:${theme.text} transition-colors`} size={18} />
                      <input type="text" placeholder="Cari memori, catatan, atau impian..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className={`w-full pl-11 pr-4 py-3 bg-white/30 border border-white/40 rounded-2xl focus:outline-none focus:ring-2 ${theme.ring} transition-all text-sm font-medium shadow-sm`} />
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar px-1">
                      <button onClick={() => { setShowFavoritesOnly(!showFavoritesOnly); playSound('click', isSoundOn); }} className={`px-3 sm:px-4 py-2 border rounded-2xl flex items-center gap-1 sm:gap-2 text-[10px] sm:text-xs font-bold transition-all whitespace-nowrap shadow-sm ${showFavoritesOnly ? 'bg-amber-100/80 border-amber-300 text-amber-600' : 'bg-white/40 border-white/40 hover:bg-white/60 text-slate-600'}`}>
                        <Star size={14} fill={showFavoritesOnly ? "currentColor" : "none"} />
                        Favorit
                      </button>
                      <select value={selectedMoodFilter} onChange={(e) => { setSelectedMoodFilter(e.target.value); playSound('click', isSoundOn); }} className="px-3 py-2 bg-white/40 border border-white/40 rounded-2xl text-xs font-bold outline-none cursor-pointer hover:bg-white/60 transition-all min-w-[100px] sm:min-w-[110px]">
                        <option value="Semua">Mood Terbaru</option>
                        {moods.map(m => <option key={m} value={m}>{m} Mood</option>)}
                      </select>
                      <button onClick={() => { setSortOrder(prev => prev === 'newest' ? 'oldest' : 'newest'); playSound('click', isSoundOn); }} className={`px-3 sm:px-4 py-2 bg-white/40 border border-white/40 rounded-2xl flex items-center gap-1 sm:gap-2 text-[10px] sm:text-xs font-bold hover:bg-white/60 transition-all whitespace-nowrap`}>
                        <ArrowUpDown size={14} className={`${theme.text}`} />
                        {sortOrder === 'newest' ? 'Terbaru' : 'Terlama'}
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.header>

        {/* --- MAIN CONTENT --- */}
        <main className="px-4 sm:px-5 max-w-6xl mx-auto relative z-10 pt-6 sm:pt-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              layout
              className="relative"
            >

              {/* FITUR BARU: DASHBOARD (BERANDA MEWAH) - HANYA MUNCUL JIKA dashboardEnabled true */}
              {dashboardEnabled && activeTab === 'dashboard' && (
                <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
                  {/* Banner Ulang Tahun */}
                  {isBirthdayToday && userAge !== null && userAge > 0 && (
                     <motion.div variants={cardVariants} className="bg-gradient-to-r from-amber-400 via-rose-400 to-indigo-500 p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.2rem] text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-center sm:text-left">
                            <h2 className="text-xl sm:text-2xl font-black font-serif flex items-center justify-center sm:justify-start gap-2"><Sparkles className="animate-pulse" /> Selamat Ulang Tahun ke-{userAge}, {localProfile.name}! 🎂</h2>
                            <p className="mt-2 opacity-90 text-xs sm:text-sm">Mari rayakan langkah-langkah indah yang telah kamu ukir selama ini.</p>
                        </div>
                        <button onClick={() => { setRecapSlide(0); setIsRecapOpen(true); playSound('open', isSoundOn, '✨'); }} className="px-6 py-3 bg-white/20 hover:bg-white/30 rounded-xl sm:rounded-2xl text-[10px] sm:text-xs font-black tracking-widest uppercase transition-all whitespace-nowrap border border-white/40 shadow-sm">
                            Lihat Rekap Perjalanan
                        </button>
                     </motion.div>
                  )}
                  
                  {/* Banner Utama Beranda */}
                  <motion.div variants={cardVariants} className={`p-8 sm:p-10 rounded-[2.5rem] bg-gradient-to-br ${themeGradientFrom} to-slate-900 text-white shadow-2xl relative overflow-hidden group`}>
                     <div className={`absolute -top-20 -right-20 w-64 h-64 rounded-full blur-[80px] opacity-40 mix-blend-screen transition-all duration-1000 ${theme.orb1}`}></div>
                     <div className={`absolute -bottom-20 -left-20 w-64 h-64 rounded-full blur-[80px] opacity-30 mix-blend-screen transition-all duration-1000 ${theme.orb2}`}></div>
                     <div className="absolute right-0 top-1/2 -translate-y-1/2 text-[15rem] opacity-[0.03] select-none pointer-events-none group-hover:scale-110 group-hover:rotate-12 transition-all duration-1000">{latestMood}</div>
                     
                     <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                       <div className="flex items-start sm:items-center gap-6">
                          <div className="hidden sm:flex w-20 h-20 rounded-[1.5rem] bg-white/10 border border-white/20 backdrop-blur-md items-center justify-center text-4xl shadow-inner shrink-0">
                            {localProfile.image ? <img src={localProfile.image} className="w-full h-full object-cover rounded-[1.5rem]" alt="profil" /> : localProfile.avatar}
                          </div>
                          <div>
                            <div className="flex items-center gap-3 mb-2">
                               <span className="text-3xl sm:text-4xl drop-shadow-md">{getGreeting().icon}</span>
                               <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] uppercase tracking-widest font-bold backdrop-blur-sm border border-white/30">
                                 {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
                               </span>
                            </div>
                            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-serif drop-shadow-md mt-3 leading-tight">
                              {getGreeting().text},<br/>{localProfile.name}.
                            </h2>
                            <p className="text-white/80 text-sm md:text-base mt-4 font-medium italic max-w-md leading-relaxed border-l-2 border-white/30 pl-3">
                              "{personalSuggestion.text}"
                            </p>
                          </div>
                       </div>
                       
                       <div className="flex flex-row md:flex-col gap-3 w-full md:w-auto shrink-0">
                         <button onClick={() => { setEntryType('memory'); setIsModalOpen(true); playSound('open', isSoundOn); }} className="flex-1 p-4 rounded-2xl bg-white text-slate-800 hover:bg-slate-50 border border-white shadow-lg transition-all active:scale-95 flex items-center justify-center gap-3 font-black uppercase text-[10px] sm:text-xs tracking-widest">
                           <ImageIcon size={18} /> Tambah Momen
                         </button>
                         <button onClick={() => { setEntryType('note'); setIsModalOpen(true); playSound('open', isSoundOn); }} className="flex-1 p-4 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/30 backdrop-blur-md shadow-lg transition-all active:scale-95 flex items-center justify-center gap-3 font-black uppercase text-[10px] sm:text-xs tracking-widest">
                           <PenTool size={18} /> Tulis Catatan
                         </button>
                       </div>
                     </div>
                  </motion.div>

                  {/* Widget Kutipan (Quote) Khusus Dashboard */}
                  <motion.div variants={cardVariants} className="bg-white/60 backdrop-blur-md border border-white/40 rounded-[2rem] p-6 sm:p-8 shadow-sm flex gap-4 sm:gap-6 items-center">
                     <div className={`p-4 rounded-2xl ${theme.accent} text-white shadow-lg shrink-0`}><Compass size={24} /></div>
                     <div>
                        <h3 className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Kutipan Hari Ini</h3>
                        <p className="text-sm sm:text-base md:text-lg font-serif italic text-slate-700 leading-relaxed">"{currentQuote}"</p>
                     </div>
                  </motion.div>

                  {/* Grid Ringkasan (Fokus Hari Ini & Statistik) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     
                     {/* Fokus Hari Ini (Jadwal + Tugas) */}
                     <motion.div variants={cardVariants} className="bg-white/60 backdrop-blur-md border border-white/40 rounded-[2.5rem] p-6 sm:p-8 shadow-sm flex flex-col h-full">
                        <div className="flex items-center justify-between mb-6">
                           <div>
                              <h3 className="text-xl font-black font-serif text-slate-800">Fokus Hari Ini</h3>
                              <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Jadwal & Tugas Mendesak</p>
                           </div>
                           <div className={`p-3 rounded-[1.2rem] ${theme.accent} text-white shadow-md`}><CalendarDays size={20} /></div>
                        </div>

                        <div className="space-y-4 flex-1">
                           {/* Render Jadwal Hari Ini Maks 2 */}
                           {timetable.filter(t => t.day === daysOfWeek[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1]).sort((a,b) => a.timeStart.localeCompare(b.timeStart)).slice(0, 2).map(t => (
                              <div key={t.id} className="flex gap-4 items-center p-3 sm:p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
                                 <div className="w-12 h-12 bg-indigo-50 rounded-xl flex flex-col items-center justify-center text-indigo-600 border border-indigo-100 shrink-0">
                                    <Clock3 size={14} className="mb-0.5 opacity-50" />
                                    <span className="text-[9px] font-black">{t.timeStart}</span>
                                 </div>
                                 <div className="flex-1 truncate">
                                    <h4 className="font-bold text-slate-700 text-sm truncate">{t.title}</h4>
                                    <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-widest">Jadwal Rutin</p>
                                 </div>
                              </div>
                           ))}

                           {/* Render Tugas Hari Ini / Mendesak Maks 2 */}
                           {reminders.filter(r => !r.completed && getDaysLeft(r.deadline) <= 3).sort((a, b) => new Date(a.deadline) - new Date(b.deadline)).slice(0, 2).map(r => {
                              const daysLeft = getDaysLeft(r.deadline);
                              const isOverdue = daysLeft < 0;
                              return (
                              <div key={r.id} onClick={() => toggleReminder(r.id)} className="flex gap-4 items-center p-3 sm:p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer">
                                 <div className={`w-12 h-12 rounded-xl flex items-center justify-center border shrink-0 ${isOverdue ? 'bg-red-50 border-red-100 text-red-500' : 'bg-amber-50 border-amber-100 text-amber-500'}`}>
                                    <AlertCircle size={20} />
                                 </div>
                                 <div className="flex-1 truncate">
                                    <h4 className="font-bold text-slate-700 text-sm truncate">{r.title}</h4>
                                    <p className={`text-[10px] mt-1 uppercase font-black tracking-widest ${isOverdue ? 'text-red-500' : 'text-amber-500'}`}>
                                       {isOverdue ? 'Terlewat!' : daysLeft === 0 ? 'Hari ini' : `H-${daysLeft}`}
                                    </p>
                                 </div>
                              </div>
                           )})}

                           {/* Jika kosong sama sekali */}
                           {timetable.filter(t => t.day === daysOfWeek[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1]).length === 0 && 
                            reminders.filter(r => !r.completed && getDaysLeft(r.deadline) <= 3).length === 0 && (
                              <div className="flex flex-col items-center justify-center h-32 text-center text-slate-400">
                                 <Coffee size={32} className="mb-3 opacity-50" />
                                 <p className="text-xs font-bold uppercase tracking-widest">Hari Ini Kosong. Bersantai!</p>
                              </div>
                           )}
                        </div>
                     </motion.div>

                     {/* Statistik Singkat */}
                     <motion.div variants={cardVariants} className="bg-white/60 backdrop-blur-md border border-white/40 rounded-[2.5rem] p-6 sm:p-8 shadow-sm flex flex-col h-full">
                        <div className="flex items-center justify-between mb-6">
                           <div>
                              <h3 className="text-xl font-black font-serif text-slate-800">Capaian Jejak</h3>
                              <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Perjalanan Anda Sejauh Ini</p>
                           </div>
                           <div className={`p-3 rounded-[1.2rem] bg-slate-800 text-white shadow-md`}><BarChart3 size={20} /></div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 flex-1">
                           <div onClick={() => {setActiveTab('timeline'); playSound('click', isSoundOn);}} className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md transition-all">
                              <ImageIcon className="text-indigo-500 mb-3" size={28} />
                              <h4 className="text-3xl font-black text-slate-800">{memories.length}</h4>
                              <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Momen</p>
                           </div>
                           <div onClick={() => {setActiveTab('notes'); playSound('click', isSoundOn);}} className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md transition-all">
                              <NotebookPen className="text-rose-500 mb-3" size={28} />
                              <h4 className="text-3xl font-black text-slate-800">{notes.length}</h4>
                              <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Catatan</p>
                           </div>
                           <div onClick={() => {setActiveTab('bucket'); playSound('click', isSoundOn);}} className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md transition-all">
                              <Target className="text-emerald-500 mb-3" size={28} />
                              <h4 className="text-3xl font-black text-slate-800">{bucketList.filter(b=>b.completed).length}/{bucketList.length}</h4>
                              <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Impian</p>
                           </div>
                           <div onClick={() => {setActiveTab('gallery'); playSound('click', isSoundOn);}} className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md transition-all">
                              <LayoutGrid className="text-amber-500 mb-3" size={28} />
                              <h4 className="text-3xl font-black text-slate-800">{galleryItems.length}</h4>
                              <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Media</p>
                           </div>
                        </div>
                     </motion.div>
                  </div>

                  {/* Highlights Terkini: Momen & Catatan Terakhir */}
                  <motion.div variants={cardVariants} className="pt-4">
                     <div className="flex items-center gap-2 mb-6 px-2">
                        <Sparkle size={18} className="text-indigo-500" />
                        <h3 className="font-black font-serif text-slate-800 text-xl">Jejak Terbaru</h3>
                     </div>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                       {/* Momen Terakhir */}
                       {memories.length > 0 ? (
                         <div onClick={() => { setSelectedItem(memories[0]); setIsDetailOpen(true); playSound('open', isSoundOn); }} className="bg-white/80 backdrop-blur-md border border-white/50 rounded-[2rem] p-5 flex flex-col gap-4 cursor-pointer hover:shadow-lg transition-all shadow-sm">
                            {memories[0].media?.[0] || memories[0].image ? (
                              <div className="w-full h-40 rounded-[1.5rem] bg-slate-900 overflow-hidden shadow-inner relative">
                                 <img src={memories[0].media?.[0]?.thumbnail || memories[0].image} className="w-full h-full object-cover opacity-90" alt="thumb"/>
                                 <div className="absolute top-3 right-3 bg-black/50 text-white px-2 py-1 rounded text-[10px] font-bold backdrop-blur-md">Momen Baru</div>
                              </div>
                            ) : (
                              <div className="w-full h-40 rounded-[1.5rem] bg-slate-100 border border-slate-200 flex items-center justify-center text-5xl shadow-inner">
                                 {memories[0].mood}
                              </div>
                            )}
                            <div>
                              <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-indigo-500">{memories[0].category}</span>
                              <h4 className="font-black font-serif text-slate-800 text-lg truncate mt-1">{memories[0].title}</h4>
                              <p className="text-[10px] text-slate-500 mt-2 font-bold uppercase tracking-widest">{memories[0].date}</p>
                            </div>
                         </div>
                       ) : (
                         <div className="bg-white/40 border border-dashed border-white/50 rounded-[2rem] p-8 text-center text-slate-400 text-xs font-bold uppercase tracking-widest flex items-center justify-center h-full min-h-[200px]">Belum ada Momen</div>
                       )}

                       {/* Catatan Terakhir */}
                       {notes.length > 0 ? (
                         <div onClick={() => { setSelectedItem(notes[0]); setIsDetailOpen(true); playSound('open', isSoundOn); }} className={`border border-white/50 rounded-[2rem] p-6 sm:p-8 cursor-pointer hover:shadow-lg transition-all shadow-sm flex flex-col h-full ${notes[0].color || 'bg-white/80'}`}>
                            <div className="flex items-center justify-between mb-6">
                              <span className="text-2xl bg-white/50 p-2 rounded-xl shadow-sm">{notes[0].mood}</span>
                              <span className="text-[8px] sm:text-[9px] text-slate-500 font-black uppercase tracking-widest bg-white/50 px-3 py-1.5 rounded-full">{new Date(notes[0].createdAt).toLocaleDateString('id-ID')}</span>
                            </div>
                            <h4 className="font-black font-serif text-slate-800 text-xl mb-4 line-clamp-2">{notes[0].title}</h4>
                            
                            {notes[0].drawImage ? (
                               <div className="w-full h-24 bg-white/50 rounded-xl overflow-hidden mt-auto border border-white/40 p-2">
                                  <img src={notes[0].drawImage} alt="Coretan" className="w-full h-full object-contain opacity-80" />
                               </div>
                            ) : (
                               <p className="text-sm sm:text-base text-slate-600 italic font-serif line-clamp-4 leading-relaxed mt-auto">
                                 "{notes[0].content}"
                               </p>
                            )}
                         </div>
                       ) : (
                         <div className="bg-white/40 border border-dashed border-white/50 rounded-[2rem] p-8 text-center text-slate-400 text-xs font-bold uppercase tracking-widest flex items-center justify-center h-full min-h-[200px]">Belum ada Catatan</div>
                       )}
                     </div>
                  </motion.div>
                </div>
              )}

              {/* FITUR BARU: JADWAL KULIAH / RAPAT (TIMETABLE) */}
              {activeTab === 'timetable' && (
                <div className="max-w-4xl mx-auto space-y-6">
                  <motion.div variants={cardVariants} className={`bg-gradient-to-br ${themeGradientFrom} to-slate-800 p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] text-white shadow-xl transition-all-1000 flex flex-col md:flex-row items-center gap-6`}>
                    <div className="flex-1 text-center md:text-left">
                      <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                        <CalendarDays size={24} className="text-white/80" />
                        <h2 className="text-xl sm:text-2xl font-serif font-bold">Jadwal Rutin</h2>
                      </div>
                      <p className="text-white/80 text-xs sm:text-sm italic">
                        Susun jadwal kuliah, sekolah, atau rapat mingguan Anda. Sistem akan mencegah Anda membuat jadwal yang saling bentrok.
                      </p>
                    </div>
                    <button onClick={() => { setEntryType('schedule'); setIsModalOpen(true); playSound('open', isSoundOn); }} className="px-6 py-3 bg-white/20 hover:bg-white/30 rounded-xl text-[10px] font-black tracking-widest uppercase transition-all whitespace-nowrap border border-white/40 shadow-sm flex items-center gap-2 shrink-0">
                      <Plus size={14} /> Tambah Jadwal
                    </button>
                  </motion.div>

                  {/* Navigasi Hari */}
                  <div className="flex bg-white/50 backdrop-blur-md p-1.5 rounded-2xl border border-white/40 shadow-sm overflow-x-auto hide-scrollbar">
                     {daysOfWeek.map(day => (
                        <button 
                          key={day}
                          onClick={() => { setActiveTimetableDay(day); playSound('click', isSoundOn); }}
                          className={`flex-1 py-2.5 px-4 min-w-[80px] text-[10px] sm:text-xs font-black uppercase tracking-widest rounded-xl transition-all ${activeTimetableDay === day ? 'bg-white shadow-md text-indigo-600' : 'text-slate-500 hover:bg-white/40'}`}
                        >
                          {day}
                        </button>
                     ))}
                  </div>

                  {/* Daftar Jadwal per Hari */}
                  <div className="space-y-4">
                    <AnimatePresence mode="popLayout">
                      <motion.div
                        key={activeTimetableDay}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } }}
                        exit={{ opacity: 0, y: -8, transition: { duration: 0.22, ease: [0.55, 0.085, 0.68, 0.53] } }}
                        className="space-y-4"
                      >
                        {(timetable || []).filter(t => t.day === activeTimetableDay).length === 0 ? (
                          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.3 } }} exit={{ opacity: 0, transition: { duration: 0.2 } }} className="py-12 text-center opacity-50">
                            <Coffee size={48} className="mx-auto mb-4 text-slate-400" />
                            <p className="font-serif italic text-sm">Tidak ada kegiatan di hari {activeTimetableDay}. Waktunya bersantai!</p>
                          </motion.div>
                        ) : (
                          (timetable || []).filter(t => t.day === activeTimetableDay).sort((a,b) => (a.timeStart || '').localeCompare(b.timeStart || '')).map((t, idx) => (
                            <motion.div 
                              layout
                              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] } }} exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.18 } }}
                              key={t.id}
                              className="p-5 sm:p-6 bg-white/70 backdrop-blur-md border border-white/50 rounded-[1.8rem] shadow-sm flex items-center justify-between gap-4 hover:shadow-md transition-all group"
                            >
                              <div className="flex items-center gap-4 sm:gap-6 flex-1 overflow-hidden">
                                 <div className={`w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-2xl flex flex-col items-center justify-center border shadow-inner ${idx % 2 === 0 ? 'bg-indigo-50 border-indigo-100 text-indigo-600' : 'bg-rose-50 border-rose-100 text-rose-600'}`}>
                                    <Clock3 size={18} className="mb-1 opacity-50" />
                                    <span className="text-[10px] font-black">{t.timeStart}</span>
                                 </div>
                                 <div className="flex-1 truncate">
                                    <h3 className="font-black text-slate-800 text-base sm:text-lg truncate">{t.title}</h3>
                                    <div className="flex items-center gap-3 mt-1.5 opacity-70">
                                       <span className="text-[10px] font-bold bg-slate-100 px-2 py-0.5 rounded flex items-center gap-1"><ArrowRight size={10}/> Selesai {t.timeEnd}</span>
                                       {t.location && <span className="text-[10px] font-bold flex items-center gap-1 truncate"><MapPin size={10}/> {t.location}</span>}
                                    </div>
                                 </div>
                              </div>
                              <div className="flex flex-col sm:flex-row gap-2">
                                <button onClick={(e) => { e.stopPropagation(); handleEdit(t); }} className={`p-2 text-slate-400 hover:${theme.text} opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity`}><Edit3 size={16} /></button>
                                <button onClick={(e) => requestDelete(e, t.id, 'schedule')} className="p-2 text-slate-400 hover:text-red-500 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"><Trash2 size={16} /></button>
                              </div>
                           </motion.div>
                         ))
                       )}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              )}

              {activeTab === 'timeline' && (
                <>
                  {(memories || []).length > 1 && (
                    <div className="flex justify-end mb-4 max-w-4xl mx-auto">
                      <button onClick={() => {
                        const rand = memories[Math.floor(Math.random() * memories.length)];
                        setSelectedItem(rand); 
                        setCurrentImgIndex(0); 
                        setIsDetailOpen(true); 
                        playSound('open', isSoundOn, '✨');
                      }} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black tracking-widest uppercase transition-all bg-white/50 hover:bg-white shadow-sm border border-slate-200 ${theme.text}`}>
                        <Sparkles size={14} /> Kenangan Acak
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                    {processList(memories, 'memories').length === 0 ? (
                      <motion.div variants={cardVariants} className="col-span-full py-20 text-center opacity-40">
                        <ImageIcon size={64} className="mx-auto mb-4 text-slate-300" />
                        <p className="font-serif italic text-base sm:text-lg">"Setiap langkahmu adalah sejarah yang layak dicatat..."</p>
                      </motion.div>
                    ) : (
                      processList(memories, 'memories').map((m) => {
                        const mediaList = m.media || (m.images ? m.images.map(img => ({type:'image', src:img, thumbnail:img})) : (m.image ? [{type:'image', src:m.image, thumbnail:m.image}] : []));
                        const displayMedia = mediaList.length > 0 ? mediaList[0] : null;
                        
                        return (
                        <motion.div 
                          variants={cardVariants}
                          whileHover="hover"
                          layoutId={m.id}
                          key={m.id} 
                          onClick={() => { setSelectedItem(m); setCurrentImgIndex(0); setIsDetailOpen(true); playSound('open', isSoundOn); }} 
                          className="bg-white/60 backdrop-blur-sm rounded-[1.8rem] sm:rounded-[2rem] overflow-hidden border border-white/30 shadow-sm cursor-pointer group flex flex-col relative"
                        >
                          {m.isFavorite && <div className="absolute top-4 left-4 z-10 bg-amber-400 text-white p-2 rounded-full shadow-lg border-2 border-white"><Star size={12} fill="currentColor" /></div>}
                          
                          {mediaList.length > 1 && (
                            <div className="absolute top-4 right-4 z-10 bg-black/50 backdrop-blur-md text-white px-2.5 py-1 rounded-lg shadow-sm border border-white/20 text-[10px] font-bold flex items-center gap-1">
                              <ImageIcon size={10} /> {mediaList.length}
                            </div>
                          )}

                          {displayMedia && (
                            <div className="relative w-full h-44 sm:h-52 overflow-hidden bg-slate-900">
                              <img src={displayMedia.thumbnail} alt={m.title} className="w-full h-full object-cover grayscale-[0.3] group-hover:grayscale-0 transition-all duration-700 opacity-90" />
                              
                              {displayMedia.type === 'video' && (
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <PlayCircle size={48} className="text-white/70 drop-shadow-md" />
                                </div>
                              )}
                              
                              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent opacity-70" />
                              <div className="absolute bottom-3 left-4 text-2xl filter drop-shadow-md">{m.mood}</div>
                            </div>
                          )}
                          <div className="p-5 sm:p-6 flex-1 flex flex-col">
                            <div className="flex items-center gap-2 mb-3">
                              <span className={`text-[8px] sm:text-[9px] font-black uppercase tracking-widest px-2 py-1 bg-white/80 border border-slate-100 rounded-lg text-slate-500 shadow-sm transition-all group-hover:${theme.text}`}>{m.category}</span>
                              {!displayMedia && <span className="text-xl ml-auto">{m.mood}</span>}
                            </div>
                            <h3 className={`text-lg sm:text-xl font-bold text-slate-800 leading-tight mb-4 transition-colors group-hover:${theme.text}`}>{m.title}</h3>
                            <div className="mt-auto pt-4 border-t border-slate-200/30 flex justify-between items-center text-[9px] sm:text-[10px] font-black text-slate-400 tracking-widest uppercase">
                              <div className="flex items-center gap-1.5"><Calendar size={12} className={`${theme.text}`} /> {m.date}</div>
                              <span className={`${theme.text} opacity-0 group-hover:opacity-100 transition-opacity font-bold`}>DETAIL ✨</span>
                            </div>
                          </div>
                        </motion.div>
                      )})
                    )}
                  </div>
                </>
              )}

              {/* FITUR GALERI (GABUNGAN MOMEN DAN CATATAN GAMBAR) */}
              {activeTab === 'gallery' && (
                <div className="max-w-5xl mx-auto space-y-6">
                  <motion.div variants={cardVariants} className={`bg-gradient-to-br ${themeGradientFrom} to-slate-800 p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] text-white shadow-xl mb-8 sm:mb-10 transition-all-1000`}>
                    <div className="flex items-center gap-3 mb-2">
                      <LayoutGrid size={24} className="text-white/80" />
                      <h2 className="text-xl sm:text-2xl font-serif font-bold">Galeri Kenangan</h2>
                    </div>
                    <div className="relative">
                      <p className={`text-white/80 text-xs sm:text-sm italic transition-all duration-300 ease-in-out`}>
                        Kumpulan potret, video, dan coretan jejak langkahmu. Sebuah gambar bernilai ribuan makna.
                      </p>
                    </div>
                  </motion.div>
                  
                  <div className="columns-2 sm:columns-3 lg:columns-4 gap-4 space-y-4">
                    {processList(galleryItems, 'gallery').length === 0 ? (
                      <div className="col-span-full py-20 text-center opacity-40">
                         <ImageIcon size={64} className="mx-auto mb-4 text-slate-300" />
                         <p className="font-serif italic text-base sm:text-lg">"Belum ada foto, video, atau coretan yang dibuat..."</p>
                      </div>
                    ) : (
                      processList(galleryItems, 'gallery').map(item => {
                        const isNote = item.galleryType === 'note';
                        const displayMedia = item.displayMedia;
                        if(!displayMedia) return null;
                        
                        return (
                        <motion.div 
                          variants={cardVariants}
                          whileHover={{ scale: 1.02 }}
                          key={item.id}
                          onClick={() => { setSelectedItem(item); setCurrentImgIndex(0); setIsDetailOpen(true); playSound('open', isSoundOn); }}
                          className={`break-inside-avoid relative group rounded-2xl sm:rounded-3xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all ${isNote ? 'bg-white border border-slate-200 p-2' : 'bg-slate-900'}`}
                        >
                          <img src={displayMedia.thumbnail} alt={item.title} className={`w-full h-auto opacity-90 ${isNote ? 'object-contain rounded-xl' : 'object-cover'}`} />
                          
                          {displayMedia.type === 'video' && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <PlayCircle size={32} className="text-white/70 drop-shadow-md" />
                            </div>
                          )}

                          <div className={`absolute inset-0 bg-gradient-to-t opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 ${isNote ? 'from-white/90 via-white/40 to-transparent' : 'from-slate-900/80 via-slate-900/20 to-transparent'}`}>
                             <span className={`${isNote ? 'text-slate-800' : 'text-white'} font-bold text-sm truncate`}>{item.title}</span>
                             <span className={`${isNote ? 'text-slate-500' : 'text-white/70'} text-[10px]`}>{isNote ? 'Coretan' : item.date}</span>
                          </div>
                          {item.isFavorite && <div className="absolute top-3 left-3 bg-amber-400 p-1.5 rounded-full text-white shadow-md"><Star size={10} fill="currentColor" /></div>}
                          
                          {!isNote && item.media?.length > 1 && (
                            <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-md text-white p-1.5 rounded-lg shadow-sm">
                              <ImageIcon size={12} />
                            </div>
                          )}
                        </motion.div>
                      )})
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'notes' && (
                <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 sm:gap-6">
                  {processList(notes, 'notes').length === 0 ? (
                    <motion.div variants={cardVariants} className="col-span-full py-20 text-center opacity-40">
                      <NotebookPen size={64} className="mx-auto mb-4 text-slate-300" />
                      <p className="font-serif italic text-base sm:text-lg">"Belum ada catatan. Tuliskan pemikiranmu hari ini..."</p>
                    </motion.div>
                  ) : (
                    processList(notes, 'notes').map((note, idx) => {
                      const rotateValues = [-2, 1, -1, 2, 0];
                      const rotate = rotateValues[idx % rotateValues.length];

                      return (
                      <motion.div 
                        variants={cardVariants}
                        whileHover={{ scale: 1.02, y: -5, rotate: 0 }}
                        layoutId={note.id}
                        key={note.id} 
                        style={{ rotate: rotate }}
                        onClick={() => { setSelectedItem(note); setIsDetailOpen(true); playSound('open', isSoundOn); }} 
                        className={`break-inside-avoid p-6 sm:p-8 mb-5 sm:mb-8 rounded-3xl border border-white/60 note-card-shadow ${note.color} cursor-pointer group relative overflow-hidden`}
                      >
                        <div className="absolute top-0 right-0 w-16 h-16 bg-white/30 rounded-bl-full blur-[8px] pointer-events-none"></div>
                        <Quote className="absolute -bottom-4 -right-4 w-24 h-24 text-black/5 rotate-12 pointer-events-none" />
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-slate-300 opacity-60 pointer-events-none"><Pin size={24} className="drop-shadow-sm" /></div>

                        <div className="flex justify-between items-center mb-5 mt-2 relative z-10">
                          <div className="flex items-center gap-2">
                            {note.mood && <span className="text-sm bg-white/70 shadow-sm px-2 py-1 rounded-lg border border-white/50">{note.mood}</span>}
                          </div>
                          <Share2 size={14} className="text-slate-400 hover:text-slate-700 transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100" onClick={(e) => { e.stopPropagation(); handlePrepareShare(note); }} />
                        </div>
                        <h3 className="text-lg sm:text-xl font-bold text-slate-800 mb-3 line-clamp-2 relative z-10 leading-tight">{note.title}</h3>
                        
                        {note.drawImage ? (
                          <div className="w-full h-32 bg-white/50 rounded-xl overflow-hidden mb-3 border border-slate-200">
                             <img src={note.drawImage} alt="Coretan" className="w-full h-full object-contain" />
                          </div>
                        ) : (
                          <p className="text-slate-700/80 text-sm sm:text-base leading-relaxed font-serif italic line-clamp-6 relative z-10">"{note.content}"</p>
                        )}

                        <div className={`mt-6 pt-4 border-t border-black/10 flex justify-between items-center text-[8px] sm:text-[9px] font-black uppercase text-slate-400 tracking-widest relative z-10`}>
                          <span>Catatan Pribadi</span>
                          <span>{new Date(note.createdAt).toLocaleDateString('id-ID')}</span>
                        </div>
                      </motion.div>
                    )})
                  )}
                </div>
              )}

              {activeTab === 'bucket' && (
                <div className="max-w-2xl mx-auto space-y-4">
                  <motion.div variants={cardVariants} className={`bg-gradient-to-br ${theme.accent} to-slate-800 p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] text-white shadow-xl mb-8 sm:mb-10 transition-all-1000`}>
                    <div className="flex items-center gap-3 mb-2">
                      <Target size={24} className="text-amber-300 animate-pulse" />
                      <h2 className="text-xl sm:text-2xl font-serif font-bold">Daftar Impian</h2>
                    </div>
                    <p className="text-white/80 text-xs sm:text-sm italic">Rencanakan jejak langkahmu di masa depan. Setiap impian adalah janji untuk diri sendiri.</p>
                  </motion.div>
                  <AnimatePresence>
                    {(bucketList || []).map((b) => (
                      <motion.div 
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        key={b.id} 
                        onClick={() => toggleBucket(b.id)} 
                        className={`flex items-center justify-between p-4 sm:p-5 bg-white/40 backdrop-blur-md border border-white/30 rounded-[1.5rem] sm:rounded-[1.8rem] transition-all cursor-pointer group shadow-sm ${b.completed ? 'border-teal-200 bg-teal-50/30 opacity-70' : `hover:${theme.border}`}`}
                      >
                        <div className="flex items-center gap-3 sm:gap-4">
                          {b.completed ? <CheckCircle2 className={`${theme.text}`} size={20} /> : <Circle className={`text-slate-300 group-hover:${theme.text}`} size={20} />}
                          <span className={`font-bold text-sm sm:text-base transition-all ${b.completed ? 'line-through text-slate-400' : 'text-slate-700'}`}>{b.title}</span>
                        </div>
                        <Trash2 size={16} className="text-slate-400 hover:text-red-500 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity" onClick={(e) => requestDelete(e, b.id, 'bucket')} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  <motion.button variants={cardVariants} onClick={() => { setEntryType('bucket'); setIsModalOpen(true); playSound('open', isSoundOn); }} className={`w-full p-4 sm:p-5 border-2 border-dashed ${theme.border} bg-white/20 rounded-[1.5rem] sm:rounded-[1.8rem] text-slate-400 font-bold hover:bg-white/40 transition-all flex items-center justify-center gap-2 sm:gap-3 shadow-sm text-sm`}>
                    <Plus size={18} className={`${theme.text}`} /> TAMBAH IMPIAN BARU
                  </motion.button>
                </div>
              )}

              {/* TAB PENGINGAT (REMINDERS) */}
              {activeTab === 'reminder' && (
                <div className="max-w-2xl mx-auto space-y-4">
                  <motion.div variants={cardVariants} className={`bg-gradient-to-br ${theme.accent} to-slate-800 p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] text-white shadow-xl mb-8 sm:mb-10 transition-all-1000`}>
                    <div className="flex items-center gap-3 mb-2">
                      <Bell size={24} className="text-amber-300 animate-pulse" />
                      <h2 className="text-xl sm:text-2xl font-serif font-bold">Pengingat Jadwal & Tugas</h2>
                    </div>
                    <p className="text-white/80 text-xs sm:text-sm italic">Jangan biarkan ada yang terlewat. Aplikasi ini akan terus mengingatkanmu ketika waktu mendekat.</p>
                  </motion.div>
                  <AnimatePresence>
                    {(reminders || []).map((r) => {
                      const daysLeft = getDaysLeft(r.deadline);
                      const isOverdue = daysLeft < 0 && !r.completed;
                      const isUrgent = daysLeft >= 0 && daysLeft <= 7 && !r.completed;
                      
                      return (
                        <motion.div 
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          key={r.id} 
                          onClick={() => toggleReminder(r.id)} 
                          className={`flex items-start justify-between p-4 sm:p-5 bg-white/60 backdrop-blur-md border border-white/40 rounded-[1.5rem] sm:rounded-[1.8rem] transition-all cursor-pointer group shadow-sm ${r.completed ? 'opacity-60 bg-slate-50/50' : 'hover:shadow-md hover:-translate-y-1'}`}
                        >
                          <div className="flex items-start gap-3 sm:gap-4 flex-1">
                            <div className="mt-1">
                              {r.completed ? <CheckCircle2 className={`${theme.text}`} size={20} /> : <Circle className={`text-slate-300 group-hover:${theme.text}`} size={20} />}
                            </div>
                            <div className="flex flex-col">
                              <span className={`font-bold text-sm sm:text-base transition-all ${r.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>{r.title}</span>
                              {r.content && <p className={`text-xs sm:text-sm mt-1 line-clamp-2 ${r.completed ? 'text-slate-400' : 'text-slate-600'}`}>{r.content}</p>}
                              
                              <div className="flex items-center gap-2 mt-3">
                                <span className={`text-[9px] sm:text-[10px] font-black px-2 py-1 rounded-lg border uppercase tracking-widest ${
                                  r.completed ? 'bg-slate-100 text-slate-400 border-slate-200' : 
                                  isOverdue ? 'bg-red-100 text-red-600 border-red-200' :
                                  isUrgent ? 'bg-amber-100 text-amber-600 border-amber-200' :
                                  `bg-white/50 ${theme.text} border-white/50 shadow-sm`
                                }`}>
                                  <Calendar size={10} className="inline mr-1 -mt-0.5" /> 
                                  {new Date(r.deadline).toLocaleDateString('id-ID', { dateStyle: 'medium' })}
                                </span>
                                {!r.completed && (
                                  <span className={`text-[9px] sm:text-[10px] font-bold ${isOverdue ? 'text-red-500' : isUrgent ? 'text-amber-500' : 'text-slate-400'}`}>
                                    {isOverdue ? 'Terlewat!' : daysLeft === 0 ? 'Hari ini!' : `Sisa ${daysLeft} hari`}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <button onClick={(e) => { e.stopPropagation(); handleEdit(r); }} className={`p-2 text-slate-400 hover:${theme.text} opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity`}><Edit3 size={16} /></button>
                            <button onClick={(e) => requestDelete(e, r.id, 'reminder')} className="p-2 text-slate-400 hover:text-red-500 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"><Trash2 size={16} /></button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                  <motion.button variants={cardVariants} onClick={() => { setEntryType('reminder'); setIsModalOpen(true); playSound('open', isSoundOn); }} className={`w-full p-4 sm:p-5 border-2 border-dashed ${theme.border} bg-white/20 rounded-[1.5rem] sm:rounded-[1.8rem] text-slate-400 font-bold hover:bg-white/40 transition-all flex items-center justify-center gap-2 sm:gap-3 shadow-sm text-sm`}>
                    <Plus size={18} className={`${theme.text}`} /> TAMBAH PENGINGAT / TUGAS
                  </motion.button>
                </div>
              )}

              {activeTab === 'capsule' && (
                <div className="max-w-4xl mx-auto">
                  <motion.div variants={cardVariants} className={`p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-white/40 bg-white/30 backdrop-blur-md mb-6 sm:mb-8 flex flex-col md:flex-row items-center gap-4 sm:gap-6 shadow-sm`}>
                    <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-[1.5rem] sm:rounded-[2rem] ${theme.accent} flex items-center justify-center text-white shadow-lg`}><Lock size={28} /></div>
                    <div className="flex-1 text-center md:text-left">
                      <h2 className="text-xl sm:text-2xl font-serif font-black text-slate-800">Kapsul Waktu</h2>
                      <p className="text-xs sm:text-sm text-slate-500 italic mt-1">Tulis pesan untuk dirimu di masa depan. Pesan ini akan terkunci hingga waktu yang kamu tentukan.</p>
                    </div>
                    <button onClick={() => { setEntryType('capsule'); setIsModalOpen(true); playSound('open', isSoundOn); }} className={`px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-white shadow-xl transition-all-1000 ${theme.accent} ${theme.btnHover}`}>Buat Kapsul</button>
                  </motion.div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                    <AnimatePresence>
                      {(timeCapsules || []).map((cap) => {
                        const isLocked = new Date() < new Date(cap.unlockDate);
                        return (
                          <motion.div layout initial={{opacity:0, scale:0.9}} animate={{opacity:1, scale:1}} exit={{opacity:0, scale:0.9}} key={cap.id} onClick={() => { if(!isLocked) { setSelectedItem({...cap, type: 'note'}); setIsDetailOpen(true); playSound('open', isSoundOn); } }} className={`p-5 sm:p-7 rounded-[2rem] sm:rounded-[2.5rem] bg-white/60 border border-white/30 transition-all flex flex-col group ${isLocked ? 'cursor-not-allowed grayscale' : 'cursor-pointer hover:shadow-xl hover:-translate-y-1'}`}>
                            <div className="flex justify-between items-start mb-4">
                              <div className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-white shadow-sm ${isLocked ? 'text-slate-400' : theme.text}`}>
                                {isLocked ? <Lock size={20} /> : <Unlock size={20} />}
                              </div>
                              <button onClick={(e) => requestDelete(e, cap.id, 'capsule')} className="p-2 text-slate-400 hover:text-red-500 transition-all opacity-100 sm:opacity-0 sm:group-hover:opacity-100"><Trash2 size={16} /></button>
                            </div>
                            <h3 className="text-lg sm:text-xl font-black text-slate-800 mb-2">{cap.title}</h3>
                            <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
                              {isLocked ? `Buka Pada: ${new Date(cap.unlockDate).toLocaleDateString('id-ID', { dateStyle: 'long' })}` : 'Sudah bisa dibaca!'}
                            </p>
                            {isLocked ? (
                              <div className="h-1.5 sm:h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div className={`h-full ${theme.accent} opacity-50`} style={{ width: `${Math.min(100, Math.max(0, (Date.now() - cap.createdAt) / (new Date(cap.unlockDate) - cap.createdAt) * 100))}%` }}></div>
                              </div>
                            ) : (
                              <p className="text-xs sm:text-sm italic text-slate-500 line-clamp-2">"{cap.content}"</p>
                            )}
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </div>
              )}

              {/* FITUR TREN (STATISTIK) */}
              {activeTab === 'stats' && (
                <div className="max-w-4xl mx-auto">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                    <motion.div variants={cardVariants} className="p-6 sm:p-8 rounded-[2rem] sm:rounded-[3rem] bg-white/60 backdrop-blur-md border border-white/40 shadow-sm flex flex-col items-center justify-center text-center">
                       <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-[2rem] sm:rounded-[2.5rem] bg-white/60 ${theme.text} flex items-center justify-center mb-5 sm:mb-6 shadow-inner border border-white/40`}>
                        <Activity size={32} className="sm:w-10 sm:h-10" />
                       </div>
                       <h2 className="text-2xl sm:text-3xl font-serif font-black text-slate-800">{(memories || []).length + (notes || []).length}</h2>
                       <p className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Total Jejak Tercatat</p>
                    </motion.div>

                    <motion.div variants={cardVariants} className="p-6 sm:p-8 rounded-[2rem] sm:rounded-[3rem] bg-white/60 backdrop-blur-md border border-white/40 shadow-sm">
                      <h3 className="text-xs sm:text-sm font-black text-slate-700 uppercase tracking-widest mb-5 sm:mb-6 flex items-center gap-2 sm:gap-3">
                        <BarChart3 size={16} className={theme.text} /> Komposisi Hidup
                      </h3>
                      <div className="space-y-4 sm:space-y-5">
                        {stats.length === 0 ? (
                          <p className="text-xs italic text-slate-400">Belum ada data untuk dianalisis.</p>
                        ) : (
                          stats.map(s => (
                            <div key={s.label}>
                              <div className="flex justify-between text-[9px] sm:text-[10px] font-black uppercase tracking-tighter mb-1.5 text-slate-500">
                                <span>{s.label}</span>
                                <span>{s.count} Jejak</span>
                              </div>
                              <div className="h-2 sm:h-2.5 w-full bg-white/50 rounded-full overflow-hidden border border-white/30">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${s.percentage}%` }}
                                  transition={{ duration: 1.5, ease: "easeOut" }}
                                  className={`h-full ${theme.accent}`} 
                                ></motion.div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  </div>

                  <motion.div variants={cardVariants} className="mt-6 sm:mt-8 p-6 sm:p-8 rounded-[2rem] sm:rounded-[3rem] bg-white/60 backdrop-blur-md border border-white/40 shadow-sm overflow-hidden">
                     <h3 className="text-xs sm:text-sm font-black text-slate-700 uppercase tracking-widest mb-6 sm:mb-8 flex items-center justify-center gap-2">
                       <Smile size={16} className={theme.text} /> Riwayat Getaran Jiwa
                     </h3>
                     <div className="space-y-4 sm:space-y-5">
                        {moodStats.length === 0 ? (
                           <p className="text-xs italic text-slate-400 text-center">Belum ada suasana hati yang disimpan.</p>
                        ) : (
                          moodStats.map((item, idx) => {
                            const max = Math.max(...moodStats.map(m => m.count));
                            const percentage = (item.count / max) * 100;
                            const isTop = idx === 0;
                            
                            return (
                              <div key={item.emoji} className="flex items-center gap-3 sm:gap-4 group">
                                <div className={`text-2xl sm:text-3xl w-8 sm:w-10 text-center transition-transform duration-500 ${isTop ? 'scale-110 drop-shadow-md' : 'grayscale-[0.5] group-hover:grayscale-0 group-hover:scale-110'}`}>{item.emoji}</div>
                                <div className="flex-1 h-4 sm:h-5 bg-white/50 rounded-full overflow-hidden border border-white/40 flex items-center shadow-inner">
                                  <motion.div 
                                    initial={{ width: '0%' }}
                                    animate={{ width: `${percentage}%` }}
                                    transition={{ duration: 1, delay: idx * 0.1, type: 'spring' }}
                                    className={`h-full rounded-full ${isTop ? theme.accent : 'bg-slate-300 group-hover:bg-slate-400'}`}
                                  ></motion.div>
                                </div>
                                <span className={`text-xs sm:text-sm font-black w-8 sm:w-10 text-right ${isTop ? theme.text : 'text-slate-400'}`}>{item.count}x</span>
                              </div>
                            );
                          })
                        )}
                     </div>
                  </motion.div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* --- FLOATING NAV (KIRI 4, KANAN 4) dengan dashboardEnabled conditional --- */}
        <motion.div 
          initial={{ y: 100 }} 
          animate={{ y: 0 }} 
          transition={{ type: 'spring', delay: 0.2 }}
          className="fixed bottom-4 sm:bottom-6 left-0 right-0 z-40 px-2 sm:px-6 pointer-events-none flex justify-center"
        >
          <div className="relative w-full max-w-xl mx-auto flex justify-center items-center">
            <nav className={`w-full rounded-full flex justify-between items-center px-2 sm:px-8 py-2.5 sm:py-3 pointer-events-auto transition-all-1000 overflow-x-auto hide-scrollbar ${perfMode === 'low' ? 'bg-white/95 shadow-xl border border-slate-200' : 'glass-nav bg-white/40 shadow-2xl border border-white/40'}`}>
              
              {/* Kiri (Tombol: dashboard jika enabled, timeline, notes, gallery) */}
              {dashboardEnabled && (
                <button onClick={() => { setActiveTab('dashboard'); playSound('click', isSoundOn); }} className={`shrink-0 flex flex-col items-center p-1.5 sm:p-2 w-[42px] sm:w-12 transition-all ${activeTab === 'dashboard' ? `${theme.text} scale-110 font-black` : 'text-slate-400'}`}>
                  <Home size={18} className="sm:w-5 sm:h-5" /><span className="text-[5px] sm:text-[7px] mt-1 font-bold tracking-widest">BERANDA</span>
                </button>
              )}
              <button onClick={() => { setActiveTab('timeline'); playSound('click', isSoundOn); }} className={`shrink-0 flex flex-col items-center p-1.5 sm:p-2 w-[42px] sm:w-12 transition-all ${activeTab === 'timeline' ? `${theme.text} scale-110 font-black` : 'text-slate-400'}`}>
                <ImageIcon size={18} className="sm:w-5 sm:h-5" /><span className="text-[5px] sm:text-[7px] mt-1 font-bold tracking-widest">ARSIP</span>
              </button>
              <button onClick={() => { setActiveTab('notes'); playSound('click', isSoundOn); }} className={`shrink-0 flex flex-col items-center p-1.5 sm:p-2 w-[42px] sm:w-12 transition-all ${activeTab === 'notes' ? `${theme.text} scale-110 font-black` : 'text-slate-400'}`}>
                <NotebookPen size={18} className="sm:w-5 sm:h-5" /><span className="text-[5px] sm:text-[7px] mt-1 font-bold tracking-widest">CATATAN</span>
              </button>
              <button onClick={() => { setActiveTab('gallery'); playSound('click', isSoundOn); }} className={`shrink-0 flex flex-col items-center p-1.5 sm:p-2 w-[42px] sm:w-12 transition-all ${activeTab === 'gallery' ? `${theme.text} scale-110 font-black` : 'text-slate-400'}`}>
                <LayoutGrid size={18} className="sm:w-5 sm:h-5" /><span className="text-[5px] sm:text-[7px] mt-1 font-bold tracking-widest">GALERI</span>
              </button>
              
              {/* Tengah (Pemisah Tombol Plus) */}
              <div className="w-10 sm:w-[60px] shrink-0 mx-1 pointer-events-none"></div>
              
              {/* Kanan (4 Tombol: timetable, reminder, capsule, bucket) */}
              <button onClick={() => { setActiveTab('timetable'); playSound('click', isSoundOn); }} className={`shrink-0 flex flex-col items-center p-1.5 sm:p-2 w-[42px] sm:w-12 transition-all ${activeTab === 'timetable' ? `${theme.text} scale-110 font-black` : 'text-slate-400'}`}>
                <CalendarDays size={18} className="sm:w-5 sm:h-5" /><span className="text-[5px] sm:text-[7px] mt-1 font-bold tracking-widest">JADWAL</span>
              </button>
              <button onClick={() => { setActiveTab('reminder'); playSound('click', isSoundOn); }} className={`shrink-0 flex flex-col items-center p-1.5 sm:p-2 w-[42px] sm:w-12 transition-all ${activeTab === 'reminder' ? `${theme.text} scale-110 font-black` : 'text-slate-400'}`}>
                <Bell size={18} className="sm:w-5 sm:h-5" /><span className="text-[5px] sm:text-[7px] mt-1 font-bold tracking-widest">PENGINGAT</span>
              </button>
              <button onClick={() => { setActiveTab('capsule'); playSound('click', isSoundOn); }} className={`shrink-0 flex flex-col items-center p-1.5 sm:p-2 w-[42px] sm:w-12 transition-all ${activeTab === 'capsule' ? `${theme.text} scale-110 font-black` : 'text-slate-400'}`}>
                <Lock size={18} className="sm:w-5 sm:h-5" /><span className="text-[5px] sm:text-[7px] mt-1 font-bold tracking-widest">KAPSUL</span>
              </button>
              <button onClick={() => { setActiveTab('bucket'); playSound('click', isSoundOn); }} className={`shrink-0 flex flex-col items-center p-1.5 sm:p-2 w-[42px] sm:w-12 transition-all ${activeTab === 'bucket' ? `${theme.text} scale-110 font-black` : 'text-slate-400'}`}>
                <Target size={18} className="sm:w-5 sm:h-5" /><span className="text-[5px] sm:text-[7px] mt-1 font-bold tracking-widest">IMPIAN</span>
              </button>

            </nav>

            <button 
              onClick={() => { resetForm(); setIsModalOpen(true); playSound('open', isSoundOn); }} 
              className={`absolute bottom-3 sm:bottom-4 z-[60] pointer-events-auto shrink-0 ${theme.accent} ${theme.btnHover} text-white p-3 sm:p-4 rounded-full shadow-lg transition-all-1000 hover:scale-110 active:scale-95 border-4 border-white group shadow-indigo-200`}
            >
              <Plus size={20} className="sm:w-[26px] sm:h-[26px] group-hover:rotate-90 transition-transform" strokeWidth={3} />
            </button>
          </div>
        </motion.div>

        {/* --- SETTINGS & MULTI-ACC MODAL (dengan toggle dashboard) --- */}
        <AnimatePresence>
          {isSettingsOpen && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/60 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-hidden"
            >
               <motion.div 
                  initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }}
                  className="bg-white/95 backdrop-blur-2xl w-full sm:max-w-md max-w-full rounded-t-[3rem] sm:rounded-[3rem] p-6 sm:p-8 shadow-2xl border-t-8 border-slate-400 max-h-[90vh] overflow-y-auto hide-scrollbar relative"
               >
                  <button onClick={() => setIsSettingsOpen(false)} className="absolute top-5 sm:top-6 right-5 sm:right-6 p-2 bg-slate-50 rounded-full text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all"><X size={18} /></button>
                  
                  <div className="flex flex-col items-center text-center mb-6 sm:mb-8">
                    <div 
                      onClick={() => profileInputRef.current?.click()}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden flex items-center justify-center bg-slate-100 shadow-inner group relative cursor-pointer hover:scale-105 transition-all border border-white/50"
                    >
                      {localProfile?.image ? <img src={localProfile.image} className="w-full h-full object-cover" alt="profile" /> : <span className="text-4xl sm:text-5xl">{localProfile?.avatar || '🌟'}</span>}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-black text-[8px] uppercase tracking-widest">Unggah Foto</div>
                    </div>
                    <input type="file" accept="image/*" className="hidden" ref={profileInputRef} onChange={handleProfilePicChange} />
                    <h2 className="text-xl sm:text-2xl font-serif font-black text-slate-800 mt-4 uppercase tracking-tighter">{localProfile?.name || 'Pemilik Cerita'}</h2>
                    <p className="text-[10px] sm:text-xs italic text-slate-500 mt-1">{localProfile?.bio || '...'}</p>
                  </div>

                  <div className="space-y-4 mb-8 sm:mb-10">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest px-2">Nama Panggilan</label>
                        <input 
                          type="text" 
                          value={localProfile?.name || ''} 
                          onChange={(e) => setAccounts(prev => prev.map(a => a.id === activeAccountId ? {...a, name: e.target.value} : a))} 
                          className="w-full p-2.5 sm:p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:border-indigo-400 outline-none" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest px-2">Tanggal Lahir</label>
                        <input 
                          type="date" 
                          value={localProfile?.birthDate || ''} 
                          onChange={(e) => setAccounts(prev => prev.map(a => a.id === activeAccountId ? {...a, birthDate: e.target.value} : a))} 
                          className="w-full p-2.5 sm:p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:border-indigo-400 outline-none text-slate-600" 
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest px-2">Emoji Dasar</label>
                        <div className="flex gap-1 overflow-x-auto hide-scrollbar">
                          {['🌟', '🦊', '🦋', '🌙', '🍃', '🔥'].map(e => <button key={e} onClick={() => { setAccounts(prev => prev.map(a => a.id === activeAccountId ? {...a, avatar: e} : a)); playSound('click', isSoundOn); }} className={`p-1.5 sm:p-2 rounded-lg ${localProfile?.avatar === e ? 'bg-indigo-50 border border-indigo-100 shadow-sm' : ''}`}>{e}</button>)}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest px-2">Jam Pengingat</label>
                        <input 
                          type="time" 
                          value={localProfile?.notificationTime || '17:00'} 
                          onChange={(e) => setAccounts(prev => prev.map(a => a.id === activeAccountId ? {...a, notificationTime: e.target.value} : a))} 
                          className="w-full p-2.5 sm:p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:border-indigo-400 outline-none text-slate-600" 
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest px-2">Kualitas Visual & Performa</label>
                      <div className="flex bg-slate-100 p-1 rounded-xl">
                        {['high', 'medium', 'low'].map(mode => (
                          <button 
                            key={mode} 
                            onClick={() => { setAccounts(prev => prev.map(a => a.id === activeAccountId ? {...a, performanceMode: mode} : a)); playSound('click', isSoundOn); }} 
                            className={`flex-1 py-1.5 sm:py-2 text-[8px] sm:text-[9px] font-black uppercase rounded-lg transition-all ${perfMode === mode ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400 hover:bg-slate-50'}`}
                          >
                            {mode === 'high' ? 'Tinggi' : mode === 'medium' ? 'Sedang' : 'Rendah'}
                          </button>
                        ))}
                      </div>
                      <p className="text-[8px] text-slate-400 px-2 mt-1 italic leading-tight">
                        *{perfMode === 'low' ? 'Animasi latar dimatikan. 100% Anti-lag.' : perfMode === 'medium' ? 'Partikel dikurangi. Keseimbangan visual.' : 'Efek cahaya & animasi maksimal.'}
                      </p>
                    </div>

                    {/* Toggle Dashboard (FITUR BARU) */}
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tampilkan Beranda (Dashboard)</span>
                        <span className="text-[8px] text-slate-400">Aktifkan untuk melihat dashboard di navigasi bawah</span>
                      </div>
                      <button 
                        onClick={() => { setDashboardEnabled(!dashboardEnabled); playSound('click', isSoundOn); }}
                        className={`relative w-12 h-6 rounded-full transition-all ${dashboardEnabled ? 'bg-indigo-500' : 'bg-slate-300'}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${dashboardEnabled ? 'left-7' : 'left-1'}`}></div>
                      </button>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest px-2">Deskripsi Singkat</label>
                      <textarea 
                        value={localProfile?.bio || ''} 
                        onChange={(e) => setAccounts(prev => prev.map(a => a.id === activeAccountId ? {...a, bio: e.target.value} : a))} 
                        rows="1" 
                        className="w-full p-2.5 sm:p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs resize-none focus:border-indigo-400 outline-none"
                      ></textarea>
                    </div>
                  </div>

                  {/* TOMBOL CEK UPDATE & PINDAH AKUN */}
                  <div className="pt-5 sm:pt-6 border-t border-slate-100">
                    <button onClick={() => checkAppUpdateManual(true)} className="w-full py-3 mb-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl font-black text-[9px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all">
                       <RefreshCw size={14} /> Cek Pembaruan Aplikasi (v{APP_VERSION})
                    </button>
                    <div className="flex justify-between items-center mb-3 sm:mb-4 px-2">
                      <h3 className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Pindah Akun Lokal</h3>
                      <button onClick={handleCreateAccount} className="text-indigo-600 flex items-center gap-1 text-[8px] sm:text-[9px] font-black uppercase hover:underline"><UserPlus size={10} className="sm:w-3 sm:h-3" /> Tambah Akun</button>
                    </div>
                    <div className="space-y-2 max-h-40 sm:max-h-48 overflow-y-auto pr-2 hide-scrollbar">
                      {accounts.map(acc => (
                        <div key={acc.id} className={`flex items-center justify-between p-2.5 sm:p-3 rounded-2xl transition-all ${acc.id === activeAccountId ? 'bg-indigo-50 border border-indigo-100 shadow-sm' : 'hover:bg-slate-50 border border-transparent'}`}>
                          <div className="flex items-center gap-2 sm:gap-3 cursor-pointer flex-1" onClick={() => { setActiveAccountId(acc.id); playSound('click', isSoundOn); }}>
                            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-white overflow-hidden flex items-center justify-center text-base sm:text-lg shadow-sm border border-slate-100">
                              {acc.image ? <img src={acc.image} className="w-full h-full object-cover" alt="avatar" /> : acc.avatar}
                            </div>
                            <div className="truncate">
                              <p className="text-[10px] sm:text-xs font-black text-slate-700 truncate max-w-[100px] sm:max-w-[120px]">{acc.name}</p>
                              <p className="text-[8px] sm:text-[9px] text-slate-400">ID: {acc.id.slice(-5)}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            {acc.id === activeAccountId ? <Check size={12} className="text-indigo-500 mr-1 sm:mr-2 sm:w-3.5 sm:h-3.5" /> : <button onClick={() => handleDeleteAccount(acc.id)} className="p-1.5 sm:p-2 text-slate-300 hover:text-red-500"><Trash2 size={12} className="sm:w-3.5 sm:h-3.5" /></button>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* --- FITUR UMPAN BALIK YANG LEBIH CANTIK --- */}
                  <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-slate-100">
                    <div 
                      onClick={() => { setIsFeedbackOpen(true); playSound('click', isSoundOn); }}
                      className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 p-5 cursor-pointer hover:shadow-lg transition-all border border-indigo-100"
                    >
                      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-indigo-200/30 to-transparent rounded-bl-full -mr-6 -mt-6"></div>
                      <div className="flex items-start gap-4 relative z-10">
                        <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <MessageSquareQuote size={22} className="text-white" />
                        </div>
                        <div className="flex-1">
                          <h4 className="text-sm font-black text-slate-800 mb-1">Beri Masukan</h4>
                          <p className="text-[10px] sm:text-[11px] text-slate-500 leading-relaxed">
                            Saran atau laporan bug Anda sangat berharga. Klik untuk mulai menulis.
                          </p>
                        </div>
                        <ChevronRight size={18} className="text-indigo-400 mt-2 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-slate-100 space-y-2.5 sm:space-y-3">
                    <button onClick={exportData} className="w-full py-3.5 sm:py-4 bg-slate-800 text-white rounded-xl sm:rounded-2xl font-black text-[8px] sm:text-[9px] uppercase tracking-widest flex items-center justify-center gap-2 sm:gap-3 active:scale-95 shadow-md"><Download size={12} className="sm:w-3.5 sm:h-3.5" /> Cadangkan Data ({localProfile?.name || 'Akun'})</button>
                    <label className="w-full py-3.5 sm:py-4 bg-white border-2 border-slate-200 text-slate-600 rounded-xl sm:rounded-2xl font-black text-[8px] sm:text-[9px] uppercase tracking-widest flex items-center justify-center gap-2 sm:gap-3 cursor-pointer active:scale-95"><Upload size={12} className="sm:w-3.5 sm:h-3.5" /> Pulihkan Data (Import)<input type="file" accept=".json" onChange={importData} className="hidden" /></label>
                  </div>
                  
                  <div className="mt-6 sm:mt-8 pt-3 sm:pt-4 flex items-start sm:items-center gap-2 sm:gap-3 text-slate-400 italic text-[9px] sm:text-[10px] bg-slate-50 p-3 sm:p-4 rounded-xl sm:rounded-2xl">
                    <Info size={12} className="shrink-0 mt-0.5 sm:mt-0 sm:w-3.5 sm:h-3.5" />
                    <span>Semua data tersimpan aman di browser perangkat ini. Jangan lupa cadangkan (Export) sesekali.</span>
                  </div>
               </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* --- MODAL FEEDBACK --- */}
        <AnimatePresence>
          {isFeedbackOpen && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[80] flex items-end sm:items-center justify-center p-4"
            >
              <motion.div 
                initial={{ scale: 0.95, y: 50 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 50 }}
                className="bg-white rounded-[2rem] p-6 sm:p-8 w-full max-w-md shadow-2xl border border-white/40"
              >
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-black text-slate-800 text-lg flex items-center gap-2">
                    <Sparkles size={20} className="text-amber-500" />
                    Kirim Umpan Balik
                  </h3>
                  <button onClick={() => setIsFeedbackOpen(false)} className="p-2 bg-slate-100 rounded-full text-slate-400 hover:bg-red-100 hover:text-red-500 transition-all">
                    <X size={16} />
                  </button>
                </div>

                {/* Rating Bintang */}
                <div className="mb-5">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Seberapa puas Anda?</p>
                  <div className="flex items-center gap-1.5">
                    {[1,2,3,4,5].map(star => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => { setFeedbackRating(star); playSound('click', isSoundOn); }}
                        className={`text-3xl transition-all ${star <= feedbackRating ? 'text-amber-400 scale-110 drop-shadow-sm' : 'text-slate-300 hover:text-amber-300'}`}
                      >
                        ★
                      </button>
                    ))}
                    {feedbackRating > 0 && (
                      <span className="text-xs font-black text-slate-500 ml-2">
                        {feedbackRating === 5 ? 'Sempurna!' : feedbackRating === 4 ? 'Bagus' : feedbackRating === 3 ? 'Cukup' : feedbackRating === 2 ? 'Biasa' : 'Buruk'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Pesan */}
                <div className="mb-6">
                  <textarea
                    value={feedbackMessage}
                    onChange={(e) => setFeedbackMessage(e.target.value)}
                    placeholder="Tulis saran, kritik, atau bug yang Anda temui..."
                    rows={4}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs outline-none focus:border-indigo-400 resize-none"
                  />
                </div>

                {/* Tombol Kirim */}
                <a
                  href={`mailto:syahrulmubarak3225@gmail.com?subject=Umpan%20Balik%20My%20Story%20Book%20v${APP_VERSION}&body=${encodeURIComponent(
                    `Halo,\n\nSaya ingin memberikan masukan untuk aplikasi My Story Book.\n\nRating: ${feedbackRating > 0 ? '★'.repeat(feedbackRating) + '☆'.repeat(5-feedbackRating) : 'Belum dirating'}\n\nPesan:\n${feedbackMessage || '-'}\n\nTerima kasih telah membuat aplikasi yang hebat!`
                  )}`}
                  onClick={(e) => {
                    if (feedbackMessage.trim() === '') {
                      e.preventDefault();
                      showToast('Silakan tulis pesan terlebih dahulu.');
                      return;
                    }
                    playSound('success', isSoundOn);
                    setIsFeedbackOpen(false);
                    setFeedbackRating(0);
                    setFeedbackMessage('');
                  }}
                  className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-xl ${
                    feedbackMessage.trim() === '' 
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white active:scale-95'
                  }`}
                >
                  <Send size={16} /> Kirim via Email
                </a>
                <p className="text-[8px] text-slate-400 mt-3 text-center">
                  * Aplikasi email bawaan perangkat akan terbuka
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>  
        
        {/* --- ADD MODAL (tidak berubah) --- */}
        <AnimatePresence>
          {isModalOpen && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/60 z-[50] flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-hidden"
            >
              <motion.div 
                initial={{ scale: 0.95, y: 50, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.95, y: 50, opacity: 0 }} transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="bg-white/95 backdrop-blur-2xl w-full sm:max-w-lg max-w-full rounded-t-[2.5rem] sm:rounded-[2.5rem] p-5 sm:p-8 shadow-2xl max-h-[92vh] sm:max-h-[85vh] overflow-y-auto border-t-8 border-indigo-400 hide-scrollbar relative"
              >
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
                      <button key={type} className={`shrink-0 flex-1 px-4 py-2.5 sm:py-3 text-[9px] sm:text-[10px] font-black uppercase rounded-lg sm:rounded-xl transition-all ${entryType === type ? 'bg-white shadow-md text-slate-800' : 'text-slate-500'}`} onClick={() => { setEntryType(type); playSound('click', isSoundOn); }}>
                        {type === 'memory' ? 'Momen' : type === 'note' ? 'Catatan' : type === 'schedule' ? 'Jadwal' : type === 'reminder' ? 'Tugas' : type === 'capsule' ? 'Kapsul' : 'Impian'}
                      </button>
                    ))}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 pb-6 sm:pb-0">
                  {entryType === 'memory' && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4 sm:space-y-5">
                      
                      {/* MULTI IMAGE PREVIEW SECTION */}
                      {memoryMedia.length > 0 ? (
                        <div className="p-3 sm:p-4 border-2 border-dashed border-slate-200 rounded-[1.5rem] bg-slate-50/50">
                          <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2 hide-scrollbar">
                            {memoryMedia.map((med, i) => (
                               <div key={i} className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl overflow-hidden shadow-sm border border-slate-200 bg-black">
                                 <img src={med.thumbnail} className="w-full h-full object-cover opacity-80" alt={`preview ${i}`} />
                                 {med.type === 'video' && <PlayCircle size={20} className="absolute inset-0 m-auto text-white" />}
                                 <button type="button" onClick={() => setMemoryMedia(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 bg-red-500/80 text-white rounded-full p-1 backdrop-blur-sm z-10"><X size={12}/></button>
                               </div>
                            ))}
                            <div onClick={() => fileInputRef.current?.click()} className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-white transition-all bg-slate-50 text-slate-400">
                               <Plus size={20} className="mb-1" />
                               <span className="text-[8px] font-black uppercase">Tambah</span>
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
                            {moods.map(m => <button key={m} type="button" onClick={() => { setMemoryMood(m); playSound('click', isSoundOn); }} className={`text-lg sm:text-xl p-2 sm:p-2.5 rounded-lg sm:rounded-xl transition-all shrink-0 ${memoryMood === m ? `bg-slate-100 border-2 border-slate-500 shadow-sm` : 'bg-slate-50 border border-slate-100'}`}>{m}</button>)}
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
                          {categories.map(c => <button key={c.label} type="button" onClick={() => { setMemoryCategory(c.label); playSound('click', isSoundOn); }} className={`flex items-center justify-center gap-1 px-2 py-1.5 sm:py-2 rounded-lg text-[7px] sm:text-[8px] font-black uppercase border transition-all ${memoryCategory === c.label ? `${theme.accent} border-white/20 text-white shadow-md` : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'}`}>{c.label}</button>)}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* FITUR BARU: TULIS ATAU GAMBAR DI CATATAN */}
                  {entryType === 'note' && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-3 sm:space-y-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex bg-slate-100 p-1 rounded-xl shadow-inner">
                          <button type="button" onClick={() => { setNoteMode('text'); playSound('click', isSoundOn); }} className={`px-4 py-2 text-[10px] font-black uppercase rounded-lg transition-all flex items-center gap-2 ${noteMode === 'text' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}>
                            <Type size={14} /> Teks
                          </button>
                          <button type="button" onClick={() => { setNoteMode('draw'); playSound('click', isSoundOn); }} className={`px-4 py-2 text-[10px] font-black uppercase rounded-lg transition-all flex items-center gap-2 ${noteMode === 'draw' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}>
                            <Palette size={14} /> Gambar
                          </button>
                        </div>
                      </div>

                      <div className="w-full space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Mood Catatan</label>
                        <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 hide-scrollbar">
                          {moods.map(m => <button key={m} type="button" onClick={() => { setNoteMood(m); playSound('click', isSoundOn); }} className={`text-lg sm:text-xl p-2 sm:p-2.5 rounded-lg sm:rounded-xl transition-all shrink-0 ${noteMood === m ? `bg-slate-100 border-2 border-slate-500 shadow-sm` : 'bg-slate-50 border border-slate-100'}`}>{m}</button>)}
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
                               <button type="button" onClick={handleUndo} className="text-[9px] text-slate-500 font-bold hover:text-slate-800 flex items-center gap-1"><Undo size={12}/> Undo</button>
                               <button type="button" onClick={clearCanvas} className="text-[9px] text-red-500 font-bold hover:underline">Hapus Semua</button>
                            </div>
                          </div>
                          <div className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl overflow-hidden shadow-inner relative" style={{ touchAction: 'none' }}>
                            <canvas
                              ref={canvasRef}
                              onMouseDown={handleDrawStart}
                              onMouseMove={handleDrawMove}
                              onMouseUp={handleDrawEnd}
                              onMouseLeave={handleDrawEnd}
                              onTouchStart={handleDrawStart}
                              onTouchMove={handleDrawMove}
                              onTouchEnd={handleDrawEnd}
                              className="w-full cursor-crosshair"
                            />
                          </div>
                          <div className="flex items-center gap-2 pt-2">
                            {brushColors.map(color => (
                              <button 
                                key={color} 
                                type="button"
                                onClick={() => setDrawColor(color)}
                                className={`w-6 h-6 rounded-full border-2 transition-all ${drawColor === color ? 'border-slate-800 scale-125' : 'border-transparent'}`}
                                style={{ backgroundColor: color }}
                              />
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
                       <div className="space-y-1 sm:space-y-1.5">
                         <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Hari</label>
                         <select value={scheduleDay} onChange={(e) => setScheduleDay(e.target.value)} className="w-full p-3 sm:p-4 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none focus:border-indigo-400 shadow-sm">
                           {daysOfWeek.map(d => <option key={d} value={d}>{d}</option>)}
                         </select>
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
                       <div className="space-y-1 sm:space-y-1.5">
                         <label className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase px-1">Tenggat Waktu / Deadline</label>
                         <input type="date" required value={reminderDeadline} onChange={(e) => setReminderDeadline(e.target.value)} min={new Date().toISOString().split('T')[0]} className="w-full p-2.5 sm:p-3 bg-white border border-slate-200 rounded-xl outline-none text-xs font-bold focus:border-indigo-400 shadow-sm" />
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
                  <button type="submit" disabled={isSubmitting || (entryType === 'memory' && memoryMedia.length === 0)} className={`w-full py-4 ${theme.accent} ${theme.btnHover} text-white rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm shadow-xl flex justify-center items-center gap-2 sm:gap-3 uppercase disabled:opacity-50 mt-3 sm:mt-4 h-12 sm:h-14 transition-all shadow-indigo-200`}>
                    <Save size={16} className="sm:w-[18px] sm:h-[18px]" /> {isSubmitting ? 'MENYIMPAN...' : 'SIMPAN'}
                  </button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- FULLSCREEN MEDIA OVERLAY --- */}
        <AnimatePresence>
          {isFullscreen && selectedItem && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-[120] bg-black/95 flex flex-col items-center justify-center p-4"
            >
              <button onClick={() => setIsFullscreen(false)} className="absolute top-6 right-6 text-white bg-white/20 p-3 rounded-full hover:bg-white/40 z-50 transition-all">
                <X size={24} />
              </button>
              
              {(() => {
                const mediaList = selectedItem.media || (selectedItem.images ? selectedItem.images.map(img => ({type:'image', src:img, thumbnail:img})) : (selectedItem.image ? [{type:'image', src:selectedItem.image, thumbnail:selectedItem.image}] : []));
                if (mediaList.length === 0) return null;

                return (
                  <>
                    {mediaList.length > 1 && (
                      <>
                        <button onClick={(e) => { e.stopPropagation(); setCurrentImgIndex(prev => prev > 0 ? prev - 1 : mediaList.length - 1); }} className="absolute left-4 sm:left-10 text-white bg-white/20 p-3 rounded-full hover:bg-white/40 z-50 transition-all">
                          <ChevronLeft size={24} />
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); setCurrentImgIndex(prev => prev < mediaList.length - 1 ? prev + 1 : 0); }} className="absolute right-4 sm:right-10 text-white bg-white/20 p-3 rounded-full hover:bg-white/40 z-50 transition-all">
                          <ChevronRight size={24} />
                        </button>
                      </>
                    )}

                    {mediaList[currentImgIndex]?.type === 'video' ? (
                      <video src={mediaList[currentImgIndex].src} controls autoPlay className="max-w-full max-h-full object-contain shadow-2xl" />
                    ) : (
                      <img src={mediaList[currentImgIndex]?.src} className="max-w-full max-h-full object-contain" alt="Detail Fullscreen" />
                    )}
                    
                    {mediaList.length > 1 && (
                      <div className="absolute bottom-10 flex gap-2 z-50">
                        {mediaList.map((_, idx) => (
                          <div key={idx} className={`w-2 h-2 rounded-full transition-all ${idx === currentImgIndex ? 'bg-white scale-125' : 'bg-white/30'}`} />
                        ))}
                      </div>
                    )}
                  </>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- DETAIL MODAL --- */}
        <AnimatePresence>
          {isDetailOpen && selectedItem && !isFullscreen && ( 
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/80 z-[60] flex items-center justify-center p-0 sm:p-6 overflow-hidden"
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 25 }}
                ref={modalRef} 
                className="bg-white/90 backdrop-blur-md w-full sm:max-w-4xl max-w-full h-full sm:h-auto sm:max-h-[85vh] sm:rounded-[3rem] overflow-hidden shadow-2xl flex flex-col md:flex-row relative border border-white/40"
              >
                <button onClick={() => setIsDetailOpen(false)} className="absolute top-4 sm:top-6 right-4 sm:right-6 z-[70] bg-white/20 backdrop-blur-md hover:bg-red-500 p-2 sm:p-2.5 rounded-full text-white transition-all shadow-lg border border-white/40"><X size={18} className="sm:w-5 sm:h-5" /></button>

                {(() => {
                  const mediaList = selectedItem.media || (selectedItem.images ? selectedItem.images.map(img => ({type:'image', src:img, thumbnail:img})) : (selectedItem.image ? [{type:'image', src:selectedItem.image, thumbnail:selectedItem.image}] : []));
                  
                  if (mediaList.length === 0 && !selectedItem.drawImage) return null;

                  return (
                    <div className="w-full md:w-1/2 h-64 sm:h-72 md:h-auto bg-slate-900 relative shrink-0 group flex items-center justify-center overflow-hidden">
                      {mediaList[currentImgIndex]?.type === 'video' ? (
                        <video src={mediaList[currentImgIndex].src} controls className="w-full h-full object-cover sm:object-contain transition-all duration-300" />
                      ) : (
                        <img src={mediaList[currentImgIndex]?.src || selectedItem.drawImage} alt={selectedItem.title} className={`w-full h-full transition-all duration-300 ${selectedItem.drawImage ? 'object-contain bg-slate-100 p-4' : 'object-cover'}`} />
                      )}
                      
                      {/* Overlay Gradasi dan Tombol Expand */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                      
                      <button onClick={() => setIsFullscreen(true)} className="absolute top-4 sm:top-6 left-4 sm:left-6 z-[70] bg-black/40 backdrop-blur-md hover:bg-black/60 p-2 sm:p-2.5 rounded-full text-white transition-all shadow-lg border border-white/20 opacity-100 sm:opacity-0 group-hover:opacity-100 pointer-events-auto">
                        <Maximize2 size={16} className="sm:w-[18px] sm:h-[18px]" />
                      </button>

                      {/* Tombol Geser (Jika Media > 1) */}
                      {mediaList.length > 1 && (
                        <>
                          <button onClick={(e) => { e.stopPropagation(); setCurrentImgIndex(prev => prev > 0 ? prev - 1 : mediaList.length - 1); }} className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/40 backdrop-blur-md hover:bg-black/60 p-2 rounded-full text-white transition-all shadow-lg border border-white/20 opacity-100 sm:opacity-0 group-hover:opacity-100 z-[70] pointer-events-auto">
                            <ChevronLeft size={20} />
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); setCurrentImgIndex(prev => prev < mediaList.length - 1 ? prev + 1 : 0); }} className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/40 backdrop-blur-md hover:bg-black/60 p-2 rounded-full text-white transition-all shadow-lg border border-white/20 opacity-100 sm:opacity-0 group-hover:opacity-100 z-[70] pointer-events-auto">
                            <ChevronRight size={20} />
                          </button>
                          
                          {/* Indikator Titik */}
                          <div className="absolute bottom-16 sm:bottom-20 left-0 right-0 flex justify-center gap-1.5 z-50 pointer-events-none">
                            {mediaList.map((_, idx) => (
                              <div key={idx} className={`h-1.5 rounded-full transition-all ${idx === currentImgIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/50'}`} />
                            ))}
                          </div>
                        </>
                      )}

                      <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-6 flex items-center gap-3 sm:gap-4 z-50 pointer-events-none">
                        <div className="text-4xl sm:text-6xl drop-shadow-2xl">{selectedItem.mood}</div>
                        {selectedItem.isFavorite && <div className="bg-amber-400 p-1.5 sm:p-2 rounded-full border-2 border-white text-white shadow-xl"><Star size={14} className="sm:w-[18px] sm:h-[18px]" fill="currentColor" /></div>}
                      </div>
                    </div>
                  );
                })()}

                <div className={`flex-1 p-6 sm:p-8 md:p-12 overflow-y-auto hide-scrollbar flex flex-col ${selectedItem.color || 'bg-transparent'}`}>
                  <div className="flex justify-between items-start sm:items-center mb-6 sm:mb-8 pr-12 sm:pr-14 pt-8 sm:pt-4">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className={`${selectedItem.type === 'memory' ? theme.accent : selectedItem.type === 'reminder' ? theme.accent : theme.accent} p-2 sm:p-2.5 rounded-xl sm:rounded-2xl text-white shadow-lg transition-all-1000`}>
                        {selectedItem.type === 'memory' ? <Sparkles size={16} className="sm:w-5 sm:h-5" /> : selectedItem.type === 'reminder' ? <Bell size={16} className="sm:w-5 sm:h-5" /> : <NotebookPen size={16} className="sm:w-5 sm:h-5" />}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">Arsip My Story Book</span>
                        <span className={`text-[7px] sm:text-[8px] font-bold ${theme.text} uppercase tracking-widest`}>
                          {selectedItem.type === 'memory' ? selectedItem.category : selectedItem.type === 'reminder' ? 'Pengingat' : 'Catatan Pribadi'}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-1.5 sm:gap-2 flex-wrap justify-end">
                      <button onClick={() => handlePrepareShare(selectedItem)} className={`p-2 sm:p-2.5 bg-white/60 hover:bg-slate-50 ${theme.text} rounded-lg sm:rounded-xl border border-white/40 shadow-sm transition-all`}><Share2 size={14} className="sm:w-[18px] sm:h-[18px]" /></button>
                      <button onClick={() => handleEdit(selectedItem)} className={`p-2 sm:p-2.5 bg-white/60 hover:bg-slate-50 ${theme.text} rounded-lg sm:rounded-xl border border-white/40 shadow-sm`}><Edit3 size={14} className="sm:w-[18px] sm:h-[18px]" /></button>
                      <button onClick={(e) => requestDelete(e, selectedItem.id, selectedItem.type)} className="p-2 sm:p-2.5 bg-white/60 hover:bg-red-50 text-red-500 rounded-lg sm:rounded-xl shadow-sm border border-white/40 transition-all text-red-500"><Trash2 size={14} className="sm:w-[18px] sm:h-[18px]" /></button>
                    </div>
                  </div>

                  <h2 className="text-2xl sm:text-3xl md:text-5xl font-serif font-black text-slate-800 mb-6 sm:mb-8 italic leading-tight">{selectedItem.title}</h2>
                  
                  <div className="flex items-center gap-4 text-slate-400 mb-8 border-b border-white/30 pb-6">
                    <div className="flex items-center gap-2"><Calendar size={16} className={theme.text} /><span className="font-black text-xs tracking-widest">{selectedItem.date || new Date(selectedItem.createdAt).toLocaleDateString()}</span></div>
                    {selectedItem.mood && (
                      <div className={`flex items-center gap-2 ${theme.text} font-black text-[9px] uppercase tracking-widest`}>
                        {selectedItem.mood} Suasana Hati
                      </div>
                    )}
                  </div>

                  <div className="flex-1 relative">
                    {!selectedItem.image && !selectedItem.drawImage && selectedItem.mood && (
                      <div className="absolute -left-4 sm:-left-8 top-0 text-5xl sm:text-7xl opacity-10 select-none pointer-events-none">{selectedItem.mood}</div>
                    )}
                    
                    {selectedItem.drawImage && (
                      <div className="w-full bg-white/60 rounded-2xl overflow-hidden shadow-sm border border-white/40 mb-6 relative z-10 p-2">
                        <img src={selectedItem.drawImage} alt="Coretan Catatan" className="w-full h-auto object-contain" />
                      </div>
                    )}

                    {(selectedItem.content || selectedItem.type !== 'memory') && (
                      <p className={`text-slate-700 text-sm sm:text-base md:text-lg font-serif italic leading-relaxed whitespace-pre-wrap opacity-90 relative z-10 first-letter:text-3xl sm:first-letter:text-4xl first-letter:${theme.text} first-letter:font-black first-letter:mr-1.5 sm:first-letter:mr-2 first-letter:float-left mt-2`}>
                        {selectedItem.content || (selectedItem.drawImage ? "" : "Momen ini tersimpan abadi...")}
                      </p>
                    )}

                    {selectedItem.type === 'memory' && (
                      <div className="mt-5 sm:mt-6 flex items-start gap-3 p-3 sm:p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
                        <Quote size={16} className={`shrink-0 opacity-40 ${theme.text} mt-0.5`} />
                        <p className="text-slate-500 text-[10px] sm:text-xs italic leading-relaxed">
                          {getDynamicFallbackDescription(selectedItem)}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-white/30 flex justify-between items-center">
                     <div className="flex items-center gap-3 sm:gap-4">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-[1rem] sm:rounded-[1.2rem] bg-white/60 flex items-center justify-center text-xl sm:text-2xl shadow-inner border border-white/40">👣</div>
                      <div className="flex flex-col">
                        <p className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-slate-400">Tercatat Pada</p>
                        <p className="text-[9px] sm:text-[10px] font-bold text-slate-600">{new Date(selectedItem.createdAt).toLocaleString('id-ID', { dateStyle: 'long' })}</p>
                      </div>
                    </div>
                    <button onClick={() => handlePrepareShare(selectedItem)} className={`px-6 sm:px-8 py-3 sm:py-4 ${theme.accent} rounded-xl sm:rounded-2xl shadow-xl text-[9px] sm:text-[10px] font-black text-white uppercase tracking-[0.2em] hover:opacity-90 hover:-translate-y-0.5 transition-all`}>
                      {isSharing ? 'MENYIAPKAN...' : 'BAGIKAN JEJAK'}
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- HIDDEN LANDSCAPE SHARE CARD (ANTI-FREEZE RENDERING & DESAIN ESTETIK) --- */}
        <div style={{ position: 'absolute', top: 0, left: 0, zIndex: -9999, opacity: 0.01, pointerEvents: 'none' }}>
           <div ref={shareCardRef} className="bg-slate-50 relative overflow-hidden" style={{ width: '1200px', height: '630px', fontFamily: 'sans-serif' }}>
              {selectedItem && (
                 <>
                    {/* Latar Belakang Ornamen & Gradien */}
                    <div className={`absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full blur-[100px] opacity-40 ${theme.accent || 'bg-indigo-500'}`}></div>
                    <div className="absolute -bottom-32 -left-32 w-[600px] h-[600px] bg-rose-400 rounded-full blur-[100px] opacity-30"></div>
                    
                    {/* Pola Titik Grid Latar Belakang */}
                    <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#94a3b8 2px, transparent 2px)', backgroundSize: '36px 36px' }}></div>

                    <div className="relative z-10 w-full h-full p-12 flex gap-12">
                      {(selectedItem.media?.[0]?.src || selectedItem.image || selectedItem.drawImage) ? (
                        <>
                          {/* Sisi Kiri: Kontainer Gambar */}
                          <div className="flex-1 h-full rounded-[2.5rem] overflow-hidden shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] border-[12px] border-white bg-slate-900 relative">
                             <img 
                                src={selectedItem.media?.[0]?.src || selectedItem.image || selectedItem.drawImage} 
                                className={`w-full h-full ${selectedItem.drawImage ? 'object-contain p-8 bg-slate-50' : 'object-cover'}`}
                                alt="Share" 
                             />
                             <div className="absolute bottom-6 left-6 bg-black/50 backdrop-blur-md text-white px-5 py-2 rounded-full font-bold tracking-widest text-sm shadow-lg border border-white/20">
                                {selectedItem.date || new Date(selectedItem.createdAt).toLocaleDateString('id-ID', { dateStyle: 'long' })}
                             </div>
                          </div>

                          {/* Sisi Kanan: Konten Teks */}
                          <div className="flex-1 h-full bg-white/80 backdrop-blur-xl rounded-[2.5rem] p-10 shadow-2xl border-2 border-white flex flex-col relative">
                             <div className="flex items-center gap-4 mb-6">
                                <span className="text-5xl drop-shadow-sm">{selectedItem.mood}</span>
                                <span className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-full font-black text-sm uppercase tracking-widest border border-slate-200">
                                  {selectedItem.category || 'Catatan'}
                                </span>
                             </div>
                             
                             <h2 className="text-5xl font-black font-serif text-slate-800 leading-tight mb-6 line-clamp-3">
                                {selectedItem.title}
                             </h2>
                             
                             <div className={`w-20 h-2 rounded-full mb-6 ${theme.accent || 'bg-slate-300'}`}></div>
                             
                             <p className="text-2xl text-slate-600 font-serif italic leading-relaxed line-clamp-4">
                                "{selectedItem.content || 'Momen yang tak terlupakan...'}"
                             </p>
                             
                             <div className="mt-auto pt-6 border-t-[3px] border-dashed border-slate-300 flex justify-between items-center">
                                <div className="flex items-center gap-4">
                                   <div className="w-14 h-14 bg-slate-900 rounded-[1rem] flex items-center justify-center text-white font-black text-2xl shadow-lg border-2 border-slate-700">JL</div>
                                   <div>
                                      <p className="font-black text-slate-800 text-xl leading-none">My Story Book</p>
                                      <p className="text-sm text-slate-500 font-medium mt-1">Jejak Langkah & Kenangan</p>
                                   </div>
                                </div>
                             </div>
                          </div>
                        </>
                      ) : (
                        /* Layout Tengah (Tanpa Gambar) */
                        <div className="w-full h-full bg-white/80 backdrop-blur-xl rounded-[3rem] p-16 shadow-2xl border-2 border-white flex flex-col items-center justify-center text-center relative">
                             <div className="flex items-center gap-5 mb-8">
                                <span className="text-7xl drop-shadow-md">{selectedItem.mood}</span>
                                <span className="px-6 py-3 bg-slate-100 text-slate-600 rounded-full font-black text-lg uppercase tracking-widest border border-slate-200 shadow-sm">
                                  {selectedItem.category || 'Catatan'}
                                </span>
                             </div>
                             
                             <h2 className="text-[5rem] font-black font-serif text-slate-800 leading-[1.1] mb-8 max-w-4xl line-clamp-2">
                                {selectedItem.title}
                             </h2>
                             
                             <div className={`w-32 h-2.5 rounded-full mb-8 shadow-sm ${theme.accent || 'bg-slate-300'}`}></div>
                             
                             <p className="text-3xl text-slate-600 font-serif italic leading-relaxed max-w-4xl line-clamp-3">
                                "{selectedItem.content || 'Momen yang tak terlupakan...'}"
                             </p>
                             
                             <div className="absolute bottom-16 left-16 right-16 pt-8 border-t-[3px] border-dashed border-slate-300 flex justify-between items-center px-4">
                                <div className="text-2xl text-slate-500 font-black tracking-widest uppercase">
                                   {selectedItem.date || new Date(selectedItem.createdAt).toLocaleDateString('id-ID', { dateStyle: 'long' })}
                                </div>
                                <div className="flex items-center gap-4">
                                   <div className="w-16 h-16 bg-slate-900 rounded-[1.2rem] flex items-center justify-center text-white font-black text-3xl shadow-xl border-2 border-slate-700">JL</div>
                                   <div className="text-left">
                                      <p className="font-black text-slate-800 text-2xl leading-none">My Story Book</p>
                                      <p className="text-base text-slate-500 font-medium mt-1">Arsip Kenangan Pribadi</p>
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

      </div>
    </>
  );
}