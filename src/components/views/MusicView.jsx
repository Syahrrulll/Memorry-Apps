import React from 'react';
import { motion } from 'framer-motion';
import { cardVariants } from '../../lib/animations.js';
import { Music4, Plus, Trash2, Pause, Play, SkipForward, List, Music } from 'lucide-react';
import { playSound } from '../../lib/sound.js';

// MusicView — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function MusicView({ p }) {
  const { isMusicPlaying, playlist, currentSongIndex, musicInputRef, deleteSong, isSoundOn, setIsMusicPlaying, theme, handleNextSong, handleMusicUpload, setCurrentSongIndex } = p;
  return (
    <>
<motion.div variants={cardVariants} className="bg-white/10 dark:bg-slate-800 backdrop-blur-2xl rounded-[2.5rem] sm:rounded-[3rem] p-6 sm:p-10 shadow-2xl flex flex-col relative overflow-hidden text-center border border-white/20 dark:border-slate-600/50">
                <div className="absolute top-[-20%] left-[-20%] w-[140%] h-[140%] bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-pink-500/20 blur-[50px] pointer-events-none"></div>
                <h2 className="text-slate-800 dark:text-slate-200 font-black text-[10px] tracking-[0.3em] uppercase mb-8 z-10"><Music4 size={14} className="inline mr-2 mb-1" /> Soundtrack Jejakmu</h2>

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
                  <h3 className="font-black text-slate-800 dark:text-slate-200 text-lg sm:text-2xl mb-2 line-clamp-1">{playlist.length > 0 ? String(playlist[currentSongIndex]?.name).replace(/\.[^/.]+$/, "") : 'Belum Ada Lagu'}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-[10px] sm:text-xs font-bold bg-slate-100 dark:bg-slate-700 inline-block px-4 py-1.5 rounded-full border border-slate-200 dark:border-slate-600">{playlist.length > 0 ? `Lagu ${currentSongIndex + 1} dari ${playlist.length}` : 'Mulai hari dengan musik'}</p>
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
                      <button onClick={() => deleteSong(playlist[currentSongIndex]?.id)} className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-400 hover:bg-red-50 hover:text-red-500 rounded-full transition-all border border-slate-200 dark:border-slate-600"><Trash2 size={18} /></button>
                      <button onClick={() => { playSound('click', isSoundOn); setIsMusicPlaying(!isMusicPlaying); }} className={`w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center ${theme.accent} text-white rounded-full shadow-2xl active:scale-95 transition-all hover:brightness-110`}>{isMusicPlaying ? <Pause size={28} className="fill-current" /> : <Play size={28} className="fill-current ml-1" />}</button>
                      <button onClick={() => { playSound('click', isSoundOn); handleNextSong(); }} className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200 rounded-full transition-all border border-slate-200 dark:border-slate-600"><SkipForward size={18} className="fill-current" /></button>
                    </>
                  )}
                </div>

                {playlist.length > 0 && (
                  <button onClick={() => musicInputRef.current?.click()} className="mt-6 sm:mt-8 z-10 text-slate-400 dark:text-slate-400 hover:text-indigo-600 text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"><Plus size={14} /> Tambah Koleksi Musik</button>
                )}
                <input type="file" accept="audio/*" className="hidden" ref={musicInputRef} onChange={handleMusicUpload} />
              </motion.div>

              {/* Playlist List */}
              {playlist.length > 0 && (
                <div className="space-y-3 px-2">
                  <h4 className="text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-widest px-2 flex items-center gap-2"><List size={14} /> Daftar Putar</h4>
                  {playlist.map((song, idx) => (
                    <div key={song.id} onClick={() => { setCurrentSongIndex(idx); setIsMusicPlaying(true); playSound('click', isSoundOn); }} className={`p-4 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${currentSongIndex === idx ? 'bg-white dark:bg-slate-800 border-indigo-200 shadow-md translate-x-1' : 'bg-white/50 dark:bg-slate-800 border-white/40 dark:border-slate-600/50 hover:bg-white'}`}>
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${currentSongIndex === idx ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-400'}`}>
                          {currentSongIndex === idx && isMusicPlaying ? <div className="flex gap-0.5 h-3 items-end"><div className="w-0.5 bg-white dark:bg-slate-800 animate-[bounce_0.6s_infinite]" /><div className="w-0.5 bg-white dark:bg-slate-800 animate-[bounce_0.8s_infinite]" /><div className="w-0.5 bg-white dark:bg-slate-800 animate-[bounce_0.5s_infinite]" /></div> : <Music size={16} />}
                        </div>
                        <p className={`text-xs font-bold ${currentSongIndex === idx ? 'text-indigo-600' : 'text-slate-600 dark:text-slate-400'}`}>{String(song.name).replace(/\.[^/.]+$/, "")}</p>
                      </div>
                      {currentSongIndex !== idx && <button onClick={(e) => { e.stopPropagation(); deleteSong(song.id); }} className="p-2 text-slate-300 hover:text-red-500"><Trash2 size={14} /></button>}
                    </div>
                  ))}
                </div>
              )}
    </>
  );
}
