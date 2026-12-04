import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share as CapShare } from '@capacitor/share';

import { APP_VERSION, CONTACT_EMAIL, CAP_APP } from './lib/constants.js';
import { AndroidWidgetBridge } from './lib/capacitor.js';
import { compressImage, generateVideoThumbnail } from './lib/utils.js';
import { playSound } from './lib/sound.js';
import { tabSlideVariants } from './lib/animations.js';
import { getThemeTokens, getLatestMood } from './lib/theme.js';
import { loadStreak } from './lib/streak.js';
import { useToast } from './hooks/useToast.js';
import { useSearchFilter } from './hooks/useSearchFilter.js';
import { useFilteredLists } from './hooks/useFilteredLists.js';
import { useSettings, fontFamilyMap, displayScaleMap } from './hooks/useSettings.js';
import { useLock } from './hooks/useLock.js';
import { useMusic } from './hooks/useMusic.js';
import { useEntryForm } from './hooks/useEntryForm.js';
import { useUpdateCheck } from './hooks/useUpdateCheck.js';
import { useNotifications } from './hooks/useNotifications.js';
import { useWidgetSync } from './hooks/useWidgetSync.js';
import { useCrop } from './hooks/useCrop.js';
import { useDraw } from './hooks/useDraw.js';
import BirthdayRecap from './components/BirthdayRecap.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import BackgroundElements from './components/BackgroundElements.jsx';
import MoodParticles from './components/MoodParticles.jsx';
import DailyQuote from './components/DailyQuote.jsx';
import NavBtn from './components/NavBtn.jsx';
import TimetableView from './components/views/TimetableView.jsx';
import MusicView from './components/views/MusicView.jsx';
import GalleryView from './components/views/GalleryView.jsx';
import NotesView from './components/views/NotesView.jsx';
import BucketView from './components/views/BucketView.jsx';
import CapsuleView from './components/views/CapsuleView.jsx';
import StatsView from './components/views/StatsView.jsx';
import ToastOverlay from './components/views/ToastOverlay.jsx';
import InAppNotifications from './components/views/InAppNotifications.jsx';
import CropModal from './components/views/CropModal.jsx';
import UpdateModal from './components/views/UpdateModal.jsx';
import DeleteConfirmModal from './components/views/DeleteConfirmModal.jsx';
import ShareModal from './components/views/ShareModal.jsx';
import OnboardingView from './components/views/OnboardingView.jsx';
import AppHeader from './components/views/AppHeader.jsx';
import NavOverlay from './components/views/NavOverlay.jsx';
import BottomNav from './components/views/BottomNav.jsx';
import EntryFormModal from './components/views/EntryFormModal.jsx';
import SettingsModal from './components/views/SettingsModal.jsx';
import FeedbackModal from './components/views/FeedbackModal.jsx';
import DetailModal from './components/views/DetailModal.jsx';
import ShareCard from './components/views/ShareCard.jsx';
import InboxModal from './components/views/InboxModal.jsx';
import RecapOverlay from './components/views/RecapOverlay.jsx';
import AlarmModal from './components/views/AlarmModal.jsx';
import PermissionGuide from './components/views/PermissionGuide.jsx';
import LockOverlay from './components/views/LockOverlay.jsx';
import DashboardView from './components/views/DashboardView.jsx';
import TimelineView from './components/views/TimelineView.jsx';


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





// Performance-aware animation helper


export default function ErrorBoundedApp() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}


// Daftar mood & kategori — konstanta modul (dulu di dalam App, membuat
// memo moodStats/stats menganggap dependensinya berubah tiap render).
  const moods = ['😊', '😂', '😁', '🥰', '😍', '🥳', '🤩', '😎', '😔', '😢', '😭', '🥺', '😡', '😤', '😴', '✨', '🤔', '👻', '🍕', '🌈', '🧠', '🌊', '📝'];
  const categories = [{ label: 'Romantis', icon: <Heart size={12} /> }, { label: 'Keluarga', icon: <Users size={12} /> }, { label: 'Pertemanan', icon: <Users size={12} /> }, { label: 'Petualangan', icon: <ImageIcon size={12} /> }, { label: 'Pencapaian', icon: <Sparkles size={12} /> }, { label: 'Pelajaran', icon: <Heart size={12} /> }, { label: 'Pekerjaan', icon: <Star size={12} /> }, { label: 'Pendidikan', icon: <Star size={12} /> }, { label: 'Kesehatan', icon: <Activity size={12} /> }, { label: 'Hobi', icon: <Star size={12} /> }, { label: 'Hiburan', icon: <Star size={12} /> }, { label: 'Makanan & Minuman', icon: <Coffee size={12} /> }, { label: 'Perayaan', icon: <Sparkles size={12} /> }, { label: 'Melepaskan', icon: <Sparkles size={12} /> }, { label: 'Momen Biasa', icon: <Smile size={12} /> }];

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
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isQuoteExpanded, setIsQuoteExpanded] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [shareModal, setShareModal] = useState({ isOpen: false, dataUrl: null, title: '', fileName: '', rawItem: null });
  const [selectedItem, setSelectedItem] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);




  // === STREAK HARIAN ===
  const [writingStreak, setWritingStreak] = useState(loadStreak);

  const { searchQuery, setSearchQuery, debouncedSearchQuery, selectedMoodFilter, setSelectedMoodFilter, sortOrder, setSortOrder, showFavoritesOnly, setShowFavoritesOnly } = useSearchFilter();
  const [isRecapOpen, setIsRecapOpen] = useState(false);
  const [recapSlide, setRecapSlide] = useState(0);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const { toastMsg, showToast } = useToast();
  const { updateInfo, setUpdateInfo, checkAppUpdateManual } = useUpdateCheck({ showToast, isOnboarding, setIsSettingsOpen });
  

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
      } catch {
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
  const { isSoundOn, setIsSoundOn, isDarkMode, setIsDarkMode, appFont, setAppFont, appSize, setAppSize } = useSettings({ activeAccountId, setAccounts, localProfile, perfMode });
  const { isLocked, pinInput, setPinInput, pinError, handleUnlock } = useLock({ pin: localProfile?.pin, pinEnabled: localProfile?.pinEnabled, activeAccountId, isSoundOn });
  const { playlist, currentSongIndex, setCurrentSongIndex, isMusicPlaying, setIsMusicPlaying, bgAudioRef, handleNextSong, handleMusicUpload, deleteSong } = useMusic({ showToast, isSoundOn });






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





  // Quote logic extracted to DailyQuote

  // Interval extracted to DailyQuote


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






  const { notificationHistory, setNotificationHistory, activeNotifications, setActiveNotifications, activeAlarm, setActiveAlarm, isInboxOpen, setIsInboxOpen, permStatus, showPermissionGuide, setShowPermissionGuide, setDontShowPermissionGuide, isStorageReady, scheduleBackgroundNotifs, requestNotificationPermission, checkAdvancedPermissions, handleRequestOverlay, handleRequestExactAlarm, handleRequestNotif } = useNotifications({ activeAccountId, isOnboarding, isSoundOn, reminders, setReminders, timeCapsules, localProfile, isBirthdayToday, userAge, getDaysLeft });
  const { syncWidgetDataImmediately } = useWidgetSync({ memories, notes, bucketList, timeCapsules, reminders, timetable, anniversaryDate, accounts, activeAccountId, isOnboarding, isStorageReady, localProfile, setReminders, setWritingStreak, showToast });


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

  const latestMood = useMemo(() => getLatestMood(memories), [memories]);

  const activeMoodKey = selectedMoodFilter === 'Semua' ? latestMood : selectedMoodFilter;
  const { theme, themeGradientFrom, dmBg, dmText } = getThemeTokens(isDarkMode, activeMoodKey);

  const personalSuggestion = useMemo(() => {
    if (['😔', '😢', '😭'].includes(activeMoodKey)) return { icon: <Coffee className="text-blue-600" />, text: `Hai ${localProfile.name}, hatimu sedang mendung ya? Coba tuliskan satu hal kecil yang bikin kamu tersenyum hari ini.`, action: "Catat Hal Manis" };
    if (['😤', '😡'].includes(activeMoodKey)) return { icon: <Sparkles className="text-red-600" />, text: "Tarik napas dalam-dalam... Lepaskan kemarahanmu di sini agar hatimu lebih ringan.", action: "Lepaskan Emosi" };
    if (activeMoodKey === '🥰') return { icon: <Heart className="text-rose-600" />, text: `Wah, hari yang penuh cinta! Abadikan momen indah ini sekarang, ${localProfile.name}!`, action: "Abadikan Momen" };
    if (['😂', '🥳'].includes(activeMoodKey)) return { icon: <Sparkles className="text-fuchsia-600" />, text: `Sepertinya harimu sangat menyenangkan! Simpan tawa ini agar bisa kau kenang nanti.`, action: "Simpan Tawa" };
    return { icon: <Sparkles className="text-amber-600" />, text: `Halo ${localProfile.name}! Apa jejak langkah yang ingin kamu tinggalkan hari ini?`, action: "Buat Kenangan" };
  }, [activeMoodKey, localProfile.name]);

  const { entryType, setEntryType, isSubmitting, setIsSubmitting, memoryTitle, setMemoryTitle, memoryDate, setMemoryDate, memoryMedia, setMemoryMedia, memoryMood, setMemoryMood, memoryCategory, setMemoryCategory, memoryContent, setMemoryContent, isFavorite, setIsFavorite, fileInputRef, profileInputRef, modalRef, noteTitle, setNoteTitle, noteContent, setNoteContent, noteColor, setNoteColor, noteMood, setNoteMood, noteMode, setNoteMode, drawColor, setDrawColor, isDrawing, setIsDrawing, drawHistory, setDrawHistory, canvasRef, bucketTitle, setBucketTitle, capsuleTitle, setCapsuleTitle, capsuleContent, setCapsuleContent, capsuleUnlockDate, setCapsuleUnlockDate, reminderTitle, setReminderTitle, reminderContent, setReminderContent, reminderDeadline, setReminderDeadline, reminderTime, setReminderTime, isAlarm, setIsAlarm, scheduleTitle, setScheduleTitle, scheduleDay, setScheduleDay, scheduleStart, setScheduleStart, scheduleEnd, setScheduleEnd, scheduleLocation, setScheduleLocation, resetForm } = useEntryForm({ setIsEditMode, setEditingId });
  const { cropModal, setCropModal, cropScale, setCropScale, cropPos, setCropPos, isDraggingCrop, setIsDraggingCrop, dragStart, setDragStart, cropAspect, setCropAspect, handleCropImage } = useCrop({ setMemoryMedia, isSoundOn });
  const { handleDrawStart, handleDrawMove, handleDrawEnd, handleUndo, clearCanvas } = useDraw({ canvasRef, drawColor, isDrawing, setIsDrawing, drawHistory, setDrawHistory, isSoundOn, isModalOpen, entryType, noteMode });
  const [activeTimetableDay, setActiveTimetableDay] = useState('Senin');
  const [agendaSubTab, setAgendaSubTab] = useState('tasks');
  // State countdown lama sudah dihapus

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

  const pastelColors = [{ bg: 'bg-indigo-50 dark:bg-indigo-900/30', border: 'border-indigo-200' }, { bg: 'bg-rose-50 dark:bg-rose-900/25', border: 'border-rose-200' }, { bg: 'bg-amber-50 dark:bg-amber-900/25', border: 'border-amber-200' }, { bg: 'bg-teal-50 dark:bg-teal-900/25', border: 'border-teal-200' }, { bg: 'bg-slate-100 dark:bg-slate-700', border: 'border-slate-300 dark:border-slate-600' }, { bg: 'bg-purple-50 dark:bg-purple-900/25', border: 'border-purple-200' }];
  const brushColors = ['#1e293b', '#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];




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
      } catch { showToast("Gagal memproses media."); } setIsSubmitting(false);
    }
  };

  const handleProfilePicChange = async (e) => { const file = e.target.files[0]; if (file) { try { const base64 = await compressImage(file, 400); setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, image: base64 } : a)); } catch { showToast("Gagal mengunggah foto."); } } };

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
      if (!htmlToImage) { try { await new Promise((resolve, reject) => { const script = document.createElement('script'); script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html-to-image/1.11.11/html-to-image.min.js'; script.onload = resolve; script.onerror = reject; document.head.appendChild(script); }); htmlToImage = window.htmlToImage; } catch { console.log("Offline mode, HTML-to-image CDN diblokir."); } }
      let dataUrl = null; let fileName = `MyStoryBook_${(item.title || 'Jejak').replace(/[^a-zA-Z0-9]/g, '_')}.png`;
      if (htmlToImage && shareCardRef.current) { await new Promise(r => setTimeout(r, 600)); try { dataUrl = await htmlToImage.toPng(shareCardRef.current, { quality: 1, pixelRatio: 2, backgroundColor: '#f8fafc', style: { transform: 'none', left: '0', top: '0', position: 'relative' } }); } catch { console.log("Render gagal, menggunakan fallback gambar asli."); } }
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
          } catch {
            await Filesystem.writeFile({ path: shareModal.fileName, data: base64Data, directory: Directory.Documents });
            showToast("Tersimpan di File Manager > Documents!");
          }
        } catch (e) { console.error("Download Native error:", e); showToast("Gagal mengunduh. Gunakan tombol Bagikan."); }
      } else {
        try { const link = document.createElement('a'); link.href = shareModal.dataUrl; link.download = shareModal.fileName; document.body.appendChild(link); link.click(); document.body.removeChild(link); showToast("Gambar berhasil diunduh!"); }
        catch { showToast("Gagal mengunduh gambar."); }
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

  const { filteredMemories, filteredNotes, filteredGallery } = useFilteredLists({ memories, notes, search: { debouncedSearchQuery, selectedMoodFilter, sortOrder, showFavoritesOnly } });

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
        } catch {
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
      } catch { showToast("Format file salah."); }
    };
    reader.readAsText(file);
  };

  const moodStats = useMemo(() => {
    if (!memories || memories.length === 0) return [];
    const counted = moods.map(m => { return { emoji: m, count: memories.filter(item => item.mood === m).length }; }).filter(m => m.count > 0).sort((a, b) => b.count - a.count);
    return counted;
  }, [memories]);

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

  const viewProps = { timetable, reminders, memories, perfMode, themeGradientFrom, theme, latestMood, localProfile, personalSuggestion, setEntryType, setIsModalOpen, isSoundOn, setActiveTab, setAgendaSubTab, getDaysLeft, notes, timeCapsules, bucketList, setReminders, showToast, syncWidgetDataImmediately, setSelectedItem, setIsDetailOpen, filteredMemories, toastMsg, activeNotifications, setIsRecapOpen, setRecapSlide, setActiveNotifications, cropModal, setCropModal, setCropAspect, setCropPos, cropAspect, setIsDraggingCrop, setDragStart, cropPos, isDraggingCrop, dragStart, cropScale, setCropScale, handleCropImage, updateInfo, setUpdateInfo, itemToDelete, setItemToDelete, confirmDelete, shareModal, isDarkMode, setShareModal, executeDownload, executeShareNative, isOnboarding, onboardingStep, setOnboardingStep, onboardingData, setOnboardingData, requestNotificationPermission, onboardingProfileInputRef, completeOnboarding, playlist, isMusicPlaying, currentSongIndex, setIsMusicPlaying, writingStreak, setIsSoundOn, setIsDarkMode, setIsInboxOpen, setNotificationHistory, notificationHistory, setIsSettingsOpen, activeTab, setIsQuoteExpanded, isQuoteExpanded, searchQuery, setSearchQuery, setShowFavoritesOnly, showFavoritesOnly, selectedMoodFilter, setSelectedMoodFilter, moods, setSortOrder, sortOrder, setIsNavOpen, isNavOpen, handleNavClick, resetForm, isModalOpen, entryType, isEditMode, handleSubmit, memoryMedia, setMemoryMedia, fileInputRef, handleMediaChange, setMemoryMood, memoryMood, memoryDate, setMemoryDate, memoryTitle, setMemoryTitle, memoryContent, setMemoryContent, categories, setMemoryCategory, memoryCategory, setNoteMode, noteMode, setNoteMood, noteMood, noteTitle, setNoteTitle, noteContent, setNoteContent, handleUndo, clearCanvas, canvasRef, handleDrawStart, handleDrawMove, handleDrawEnd, brushColors, setDrawColor, drawColor, pastelColors, setNoteColor, noteColor, scheduleTitle, setScheduleTitle, daysOfWeek, scheduleDay, setScheduleDay, scheduleStart, setScheduleStart, scheduleEnd, setScheduleEnd, scheduleLocation, setScheduleLocation, reminderTitle, setReminderTitle, reminderContent, setReminderContent, reminderDeadline, setReminderDeadline, reminderTime, setReminderTime, isAlarm, setIsAlarm, capsuleTitle, setCapsuleTitle, capsuleContent, setCapsuleContent, capsuleUnlockDate, setCapsuleUnlockDate, bucketTitle, setBucketTitle, isSubmitting, isSettingsOpen, profileInputRef, handleProfilePicChange, setAccounts, activeAccountId, appFont, setAppFont, appSize, setAppSize, exportData, importData, handleCreateAccount, accounts, setActiveAccountId, handleDeleteAccount, checkAppUpdateManual, isFeedbackOpen, setIsFeedbackOpen, setFeedbackRating, feedbackRating, feedbackMessage, setFeedbackMessage, isDetailOpen, selectedItem, isFullscreen, modalRef, currentImgIndex, setIsFullscreen, setCurrentImgIndex, handlePrepareShare, handleEdit, requestDelete, getDynamicFallbackDescription, isSharing, shareCardRef, isInboxOpen, isRecapOpen, recapSlide, activeAlarm, setActiveAlarm, showPermissionGuide, permStatus, handleRequestNotif, handleRequestExactAlarm, handleRequestOverlay, setDontShowPermissionGuide, setShowPermissionGuide, checkAdvancedPermissions, isLocked, pinError, pinInput, setPinInput, handleUnlock, agendaSubTab, toggleReminder, setActiveTimetableDay, activeTimetableDay, setTimetable, musicInputRef, deleteSong, handleNextSong, handleMusicUpload, setCurrentSongIndex, filteredGallery, filteredNotes, toggleBucket, stats, moodStats };

  return (
    <>
      {/* --- HIDDEN AUDIO PLAYER --- */}
      <audio ref={bgAudioRef} src={playlist[currentSongIndex]?.blobUrl || ""} onEnded={handleNextSong} />

      {/* --- KOMPONEN TOAST NOTIFICATION --- */}
      <ToastOverlay p={viewProps} />

      {/* --- IN-APP NOTIFICATIONS OVERLAY --- */}
      <InAppNotifications p={viewProps} />

      {/* --- MODAL PANGKAS / CROP FOTO --- */}
      <CropModal p={viewProps} />

      {/* Modal Player Musik dihapus karena diganti halaman khusus */}

      {/* --- FITUR AUTO UPDATE MODAL TAMPILAN BARU --- */}
      <UpdateModal p={viewProps} />

      <DeleteConfirmModal p={viewProps} />

      <ShareModal p={viewProps} />

      <div onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd} className={`min-h-screen transition-all-1000 ${isDarkMode ? `dark-app ${dmBg}` : theme.bg} ${dmText} font-sans pb-32 relative overflow-x-hidden`} style={{ fontFamily: fontFamilyMap[appFont], zoom: displayScaleMap[appSize] }}>
        <BackgroundElements moodColors={theme} perfMode={perfMode} />
        <MoodParticles mood={activeMoodKey} perfMode={perfMode} />

        {/* --- ONBOARDING / CONFIGURASI AWAL --- */}
        <OnboardingView p={viewProps} />

        {/* --- HEADER --- */}
        {/* --- HEADER MINIMALIS --- */}
        <AppHeader p={viewProps} />

        <main className="max-w-6xl mx-auto px-4 pt-6 pb-24">

          <AnimatePresence mode="wait" custom={slideDirection}>
            {activeTab === 'dashboard' && (
              <motion.div key="dashboard" custom={slideDirection} variants={tabSlideVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.35, ease: "easeInOut" }}>
                <DashboardView p={viewProps} />
              </motion.div>
            )}

            {activeTab === 'timetable' && (
              <motion.div key="timetable" custom={slideDirection} variants={tabSlideVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.35, ease: "easeInOut" }} className="max-w-6xl mx-auto space-y-8 sm:space-y-12">
              <TimetableView p={viewProps} />
              </motion.div>
            )}

            {activeTab === 'music' && (
              <motion.div key="music" custom={slideDirection} variants={tabSlideVariants} initial="initial" animate="animate" exit="exit" className="max-w-xl mx-auto space-y-8 py-4 sm:py-10">
              <MusicView p={viewProps} />
              </motion.div>
            )}

            {activeTab === 'timeline' && (
              <motion.div key="timeline" custom={slideDirection} variants={tabSlideVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.35, ease: "easeInOut" }}>
                <TimelineView p={viewProps} />
              </motion.div>
            )}

          {activeTab === 'gallery' && (
            <motion.div key="gallery" custom={slideDirection} variants={tabSlideVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.35, ease: "easeInOut" }} className="max-w-5xl mx-auto space-y-6">
              <GalleryView p={viewProps} />
            </motion.div>
          )}

            {activeTab === 'notes' && (
              <motion.div key="notes" custom={slideDirection} variants={tabSlideVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.35, ease: "easeInOut" }} className="columns-1 sm:columns-2 lg:columns-3 gap-5 sm:gap-6">
              <NotesView p={viewProps} />
              </motion.div>
            )}

            {activeTab === 'bucket' && (
              <motion.div key="bucket" custom={slideDirection} variants={tabSlideVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.35, ease: "easeInOut" }} className="max-w-2xl mx-auto space-y-4">
              <BucketView p={viewProps} />
            </motion.div>
            )}



          {activeTab === 'capsule' && (
            <motion.div key="capsule" custom={slideDirection} variants={tabSlideVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.35, ease: "easeInOut" }} className="max-w-4xl mx-auto">
              <CapsuleView p={viewProps} />
            </motion.div>
          )}

            {activeTab === 'stats' && (
              <motion.div key="stats" custom={slideDirection} variants={tabSlideVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.35, ease: "easeInOut" }} className="max-w-4xl mx-auto">
                <StatsView p={viewProps} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {isNavOpen && <NavOverlay p={viewProps} />}

        <BottomNav p={viewProps} />

        <EntryFormModal p={viewProps} />

        <SettingsModal p={viewProps} />

        {/* --- MODAL FEEDBACK --- */}
        <FeedbackModal p={viewProps} />

        <DetailModal p={viewProps} />

        {/* --- SHARE CARD TEMPLATE (HIDDEN) --- */}
        <ShareCard p={viewProps} />


        {/* --- MODAL INBOX NOTIFIKASI --- */}
        <InboxModal p={viewProps} />

        {/* --- RECAP ULANG TAHUN OVERLAY --- */}
        <RecapOverlay p={viewProps} />

        {/* --- ALARM MODAL --- */}
        <AlarmModal p={viewProps} />

        {/* --- MODAL PANDUAN IZIN LANJUTAN (ANDROID) --- */}
        <PermissionGuide p={viewProps} />

        {/* === LOCK SCREEN OVERLAY === */}
        <LockOverlay p={viewProps} />
      </div>
    </>
  );
}
