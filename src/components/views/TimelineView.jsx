import React from 'react';
import { motion } from 'framer-motion';
import { Image as ImageIcon, Plus, PlayCircle, Calendar, Heart, Quote, ChevronRight } from 'lucide-react';
import { playSound } from '../../lib/sound.js';
import { getAnimProps } from '../../lib/animations.js';

// TimelineView — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function TimelineView({ p }) {
  const { filteredMemories, theme, setEntryType, setIsModalOpen, isSoundOn, perfMode, setSelectedItem, setIsDetailOpen } = p;

  const list = filteredMemories;
  return (
    <div className="space-y-8 sm:space-y-12 pb-10">
      {list.length === 0 ? (
        <div className="py-20 sm:py-32 text-center relative">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            className="w-24 h-24 sm:w-32 sm:h-32 bg-white dark:bg-slate-800 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-2xl border border-white/50 dark:border-slate-600/50 relative overflow-hidden group"
          >
            <div className={`absolute inset-0 opacity-20 blur-2xl group-hover:opacity-40 transition-opacity ${theme.orb1}`} />
            <ImageIcon size={64} className="text-slate-300 relative z-10" />
          </motion.div>
          <h3 className="text-xl sm:text-2xl font-serif font-black text-slate-800/40 dark:text-slate-200 mb-2 uppercase tracking-widest">Belum ada jejak...</h3>
          <p className="text-sm font-serif italic text-slate-400 dark:text-slate-400 max-w-xs mx-auto mb-10">"Setiap langkah adalah cerita. Mulailah menulis bab pertamamu hari ini."</p>
          <button onClick={() => { setEntryType('memory'); setIsModalOpen(true); playSound('open', isSoundOn); }} className={`px-10 py-4 ${theme.accent} ${theme.btnHover} text-white font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3 mx-auto`}>
            <Plus size={18} /> BUAT MOMEN PERTAMA
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
          {list.map((m) => (
            <motion.div 
              key={m.id} 
                {...getAnimProps(perfMode, { opacity: 0, y: 20 }, { opacity: 1, y: 0 }, { duration: 0.2 })}
            >
              <div 
                onClick={() => { setSelectedItem(m); setIsDetailOpen(true); playSound('open', isSoundOn); }} 
                  className={`group relative rounded-[2.5rem] overflow-hidden bg-white dark:bg-slate-800 shadow-lg hover:shadow-2xl transition-all duration-200 cursor-pointer border-2 flex flex-col h-full hover:-translate-y-2 ${m.mood === 'Bahagia' ? 'border-amber-100' : m.mood === 'Sedih' ? 'border-blue-100' : m.mood === 'Marah' ? 'border-red-100' : m.mood === 'Semangat' ? 'border-orange-100' : m.mood === 'Haru' ? 'border-purple-100' : 'border-slate-100 dark:border-slate-600'}`}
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
                    <div className="absolute top-4 right-4 px-3 py-2 bg-white/95 dark:bg-slate-800 backdrop-blur-md rounded-2xl shadow-xl border border-white/50 dark:border-slate-600/50 text-2xl flex items-center justify-center z-20 group-hover:scale-110 group-hover:rotate-6 transition-all duration-200">
                    <span className="drop-shadow-sm">{m.mood}</span>
                  </div>

                  {/* Category Label Over Image */}
                    <div className="absolute bottom-4 left-4 z-20 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200">
                     <span className="text-[9px] font-black text-white bg-indigo-500/80 backdrop-blur-md px-3 py-1.5 rounded-xl uppercase tracking-widest border border-white/20 dark:border-slate-600/50">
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
                    <span className="text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Calendar size={12} className="text-indigo-400" />
                      {new Date(m.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    {m.isFavorite && <Heart size={14} className="text-rose-500 fill-rose-500" />}
                  </div>
                  
                  <div className="flex-1 flex flex-col">
                    <h3 className="text-xl font-serif font-black text-slate-800 dark:text-slate-200 leading-tight mb-4 line-clamp-2 uppercase tracking-tight group-hover:text-indigo-600 transition-colors">
                      {m.title}
                    </h3>
                    
                      <div className="relative p-5 bg-slate-50/80 dark:bg-slate-800 rounded-2xl border border-slate-100/50 dark:border-slate-600 mb-6 flex-1 group-hover:bg-white group-hover:border-indigo-100/50 transition-all duration-200 shadow-inner">
                      <Quote size={20} className="absolute -top-2 -left-2 text-indigo-200/50 group-hover:text-indigo-400/30 transition-colors" />
                      <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm italic font-medium leading-relaxed line-clamp-4 relative z-10">
                        "{m.content || 'Momen indah yang tersimpan abadi dalam ingatan...'}"
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                     <div className="flex -space-x-2">
                        {/* Mini avatars or stats could go here */}
                        <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-700 border-2 border-white dark:border-slate-600/50 flex items-center justify-center text-[8px] font-black text-slate-400 dark:text-slate-400">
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

}
