import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { playSound } from '../../lib/sound.js';
import { Music, Pause, Play, BarChart3, Volume2, VolumeX, Moon, Sun, Bell, Settings, Music4, Plus, Edit, Quote, Search, Star, ArrowUpDown } from 'lucide-react';
import MoodParticles from '../MoodParticles.jsx';
import { getGreetingData, lifeQuotes } from '../../lib/utils.js';
import DailyQuote from '../DailyQuote.jsx';

// AppHeader — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function AppHeader({ p }) {
  const { perfMode, isDarkMode, setActiveTab, isSoundOn, playlist, isMusicPlaying, currentSongIndex, setIsMusicPlaying, writingStreak, setIsSoundOn, setIsDarkMode, setIsInboxOpen, setNotificationHistory, notificationHistory, setIsSettingsOpen, localProfile, activeTab, themeGradientFrom, theme, latestMood, personalSuggestion, setEntryType, setIsModalOpen, setIsQuoteExpanded, isQuoteExpanded, searchQuery, setSearchQuery, setShowFavoritesOnly, showFavoritesOnly, selectedMoodFilter, setSelectedMoodFilter, moods, setSortOrder, sortOrder } = p;
  return (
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
                    <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-slate-100/50 dark:bg-slate-700 rounded-2xl border border-slate-200 dark:border-slate-600 shadow-inner">
                    <Music size={14} className={isMusicPlaying ? 'animate-pulse text-indigo-600' : 'text-slate-400 dark:text-slate-400'} />
                    <span className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-400 truncate max-w-[150px]">{playlist[currentSongIndex]?.name.replace(/\.[^/.]+$/, "")}</span>
                    <div className="flex gap-1 ml-2">
                      <button onClick={() => { playSound('click', isSoundOn); setIsMusicPlaying(!isMusicPlaying); }} className="p-1.5 hover:bg-white rounded-lg transition-all text-indigo-50">{isMusicPlaying ? <Pause size={14} /> : <Play size={14} />}</button>
                    </div>
                  </div>
                )}
              </div>

                <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2">
                {/* Status & Quick Actions */}
                  <div className="hidden sm:flex items-center gap-1.5 bg-slate-100/50 dark:bg-slate-700 p-1 rounded-2xl border border-slate-200 dark:border-slate-600">
                  <button onClick={() => { setActiveTab('stats'); playSound('click', isSoundOn); }} className={`p-2 bg-white/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-xl border border-white/50 dark:border-slate-600/50 flex items-center gap-2 text-[10px] font-black uppercase tracking-wider shadow-sm transition-all hover:scale-105 active:scale-95`}><BarChart3 size={14} className="text-indigo-500" /><span className="hidden md:block">Tren</span></button>
                  {/* Streak Harian */}
                  {writingStreak.count > 0 && (
                    <div className="p-2 bg-amber-50 dark:bg-amber-900/25 text-amber-600 rounded-xl border border-amber-200 flex items-center gap-1.5 text-[10px] font-black">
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
                    <button onClick={() => { setIsInboxOpen(true); playSound('click', isSoundOn); setNotificationHistory(prev => prev.map(n => ({ ...n, read: true }))); }} className="p-2 sm:p-2.5 rounded-xl border bg-white/40 dark:bg-slate-800 border-white/30 dark:border-slate-600/50 text-slate-500 dark:text-slate-400 relative hover:bg-white transition-all">
                      <Bell size={14} className={`${notificationHistory.some(n => !n.read) ? 'animate-bounce text-indigo-600' : ''} sm:w-4 sm:h-4`} />
                    {notificationHistory.some(n => !n.read) && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[8px] font-black rounded-full flex items-center justify-center border-2 border-white dark:border-slate-600/50">{notificationHistory.filter(n => !n.read).length}</span>}
                  </button>
                    <button onClick={() => { setIsSettingsOpen(true); playSound('open', isSoundOn); }} className="p-1 rounded-xl bg-white/40 dark:bg-slate-800 border border-white/30 dark:border-slate-600/50 hover:border-white/60 transition-all flex items-center overflow-hidden h-9 sm:h-10 shadow-sm">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg overflow-hidden flex items-center justify-center bg-white/50 dark:bg-slate-800 text-sm sm:text-base shadow-sm border border-white/40 dark:border-slate-600/50">{localProfile?.image ? <img src={localProfile.image} className="w-full h-full object-cover" alt="avatar" /> : String(localProfile?.avatar || '🌟')}</div>
                      <Settings size={12} className="mx-1.5 sm:mx-2 text-slate-500 dark:text-slate-400 hidden sm:block sm:w-3.5 sm:h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
            
            {/* Mobile Music Controls — Selalu Tampil */}
              <motion.div layout="position" className="md:hidden flex items-center justify-between px-3 py-2 bg-indigo-50/50 dark:bg-indigo-900/30 rounded-xl border border-indigo-100/50">
               <div className="flex items-center gap-2 min-w-0">
                  {playlist.length > 0
                    ? <Music size={12} className={isMusicPlaying ? 'animate-pulse text-indigo-500' : 'text-slate-400 dark:text-slate-400'} />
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
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className={`bg-gradient-to-br ${themeGradientFrom} to-slate-900 p-6 sm:p-10 rounded-[2.5rem] sm:rounded-[3rem] text-white shadow-xl relative overflow-hidden group border border-white/20 dark:border-slate-600/50 mb-6`}>
                      <div className={`absolute -top-10 -right-10 w-48 h-48 rounded-full blur-[60px] opacity-30 mix-blend-screen transition-all duration-1000 ${theme.orb1}`}></div>
                      <div className="absolute right-6 top-1/2 -translate-y-1/2 text-[8rem] opacity-[0.05] select-none pointer-events-none group-hover:scale-110 transition-all duration-1000">{String(latestMood)}</div>
                      <MoodParticles mood={latestMood} isLocal={true} perfMode={perfMode} />

                      <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-5">
                        <div className="w-16 h-16 rounded-[1.5rem] overflow-hidden border-4 border-white/30 dark:border-slate-600/50 shadow-xl shrink-0 mx-auto md:mx-0">
                          {localProfile?.image ? <img src={localProfile.image} className="w-full h-full object-cover" alt="profile" /> : <div className="w-full h-full bg-white/20 dark:bg-slate-800 flex items-center justify-center text-2xl">{String(localProfile?.avatar || '🌟')}</div>}
                        </div>
                        <div className="text-center md:text-left flex-1 min-w-0">
                          <div className="flex items-center justify-center md:justify-start gap-2 mb-0.5">
                            <span className="text-xl drop-shadow-lg animate-bounce-slow">{getGreetingData().icon}</span>
                            <h2 className="text-xl sm:text-2xl font-serif font-black drop-shadow-md truncate">{getGreetingData().text}, {String(localProfile.name)}!</h2>
                          </div>
                          <p className="text-white/80 text-[10px] sm:text-sm italic font-medium leading-relaxed max-w-xl line-clamp-2">"{String(personalSuggestion.text)}"</p>
                        </div>
                        <div className="flex justify-center gap-2 pt-1 md:pt-0">
                          <button onClick={() => { setEntryType('memory'); setIsModalOpen(true); playSound('open', isSoundOn); }} className="px-4 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-50 rounded-xl text-[8px] font-black tracking-widest uppercase transition-all shadow-lg active:scale-95 flex items-center gap-2 whitespace-nowrap"><Plus size={12} /> <span>Momen</span></button>
                          <button onClick={() => { setEntryType('note'); setIsModalOpen(true); playSound('open', isSoundOn); }} className="px-4 py-2.5 bg-white/10 dark:bg-slate-800 hover:bg-white/20 text-white rounded-xl text-[8px] font-black tracking-widest uppercase transition-all border border-white/20 dark:border-slate-600/50 backdrop-blur-md active:scale-95 flex items-center gap-2 whitespace-nowrap"><Edit size={12} /> <span>Catatan</span></button>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  <motion.div 
                    layout
                    transition={{ layout: { duration: 0.4, ease: 'easeInOut' } }}
                    onClick={() => setIsQuoteExpanded(!isQuoteExpanded)} 
                    className={`flex items-start justify-center gap-3 px-8 py-5 bg-white/70 dark:bg-slate-800 backdrop-blur-xl rounded-[2rem] sm:rounded-full text-[10px] sm:text-xs font-black ${theme.text} uppercase tracking-[0.15em] border border-white/60 dark:border-slate-600/50 max-w-2xl mx-auto shadow-lg cursor-pointer hover:bg-white/90 transition-colors group relative overflow-hidden`}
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
                        <Search className={`absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-400 group-focus-within:${theme.text} transition-colors`} size={18} />
                        <input type="text" placeholder="Cari memori, catatan, atau impian..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className={`w-full pl-11 pr-4 py-3.5 bg-white/60 dark:bg-slate-800 border border-white/50 dark:border-slate-600/50 rounded-2xl focus:outline-none focus:ring-2 ${theme.ring} transition-all text-sm font-medium shadow-sm`} />
                      </div>
                      <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
                        <button onClick={() => { setShowFavoritesOnly(!showFavoritesOnly); playSound('click', isSoundOn); }} className={`px-4 py-3 border rounded-2xl flex items-center gap-2 text-[10px] font-black uppercase transition-all whitespace-nowrap shadow-sm ${showFavoritesOnly ? 'bg-amber-100/80 dark:bg-amber-900/25 border-amber-300 text-amber-600' : 'bg-white/60 dark:bg-slate-800 border-white/40 dark:border-slate-600/50 text-slate-600 dark:text-slate-400'}`}><Star size={14} fill={showFavoritesOnly ? "currentColor" : "none"} /> Favorit</button>
                        <select value={selectedMoodFilter} onChange={(e) => { setSelectedMoodFilter(e.target.value); playSound('click', isSoundOn); }} className="px-4 py-3 bg-white/60 dark:bg-slate-800 border border-white/40 dark:border-slate-600/50 rounded-2xl text-[10px] font-black uppercase outline-none cursor-pointer hover:bg-white/80 transition-all min-w-[120px]"><option value="Semua">Semua Mood</option>{moods.map(m => <option key={m} value={m}>{m} Mood</option>)}</select>
                        <button onClick={() => { setSortOrder(prev => prev === 'newest' ? 'oldest' : 'newest'); playSound('click', isSoundOn); }} className={`px-4 py-3 bg-white/60 dark:bg-slate-800 border border-white/40 dark:border-slate-600/50 rounded-2xl flex items-center gap-2 text-[10px] font-black uppercase hover:bg-white/80 transition-all whitespace-nowrap`}><ArrowUpDown size={14} /> {sortOrder === 'newest' ? 'Terbaru' : 'Terlama'}</button>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.header>
  );
}
