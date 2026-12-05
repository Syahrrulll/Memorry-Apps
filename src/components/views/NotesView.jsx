import React from 'react';
import { motion } from 'framer-motion';
import { cardVariants } from '../../lib/animations.js';
import { Edit, Plus, Quote, Pin, Share2 } from 'lucide-react';
import { playSound } from '../../lib/sound.js';

// NotesView — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function NotesView({ p }) {
  const { filteredNotes, setEntryType, setIsModalOpen, isSoundOn, theme, setSelectedItem, setIsDetailOpen, handlePrepareShare } = p;
  return (
    <>
{filteredNotes.length === 0 ? (
                <motion.div variants={cardVariants} className="col-span-full py-24 text-center">
                  <div className="w-32 h-32 bg-white dark:bg-slate-800 rounded-[3rem] flex items-center justify-center mx-auto mb-8 shadow-2xl border border-white/50 dark:border-slate-600/50 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-indigo-100 dark:bg-indigo-900/30 opacity-20 blur-2xl group-hover:opacity-40 transition-opacity" />
                    <Edit size={64} className="text-slate-300 relative z-10" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-serif font-black text-slate-800/40 dark:text-slate-200 mb-4 uppercase tracking-[0.2em]">Pikiranmu Kosong...</h3>
                  <p className="font-serif italic text-base text-slate-400 dark:text-slate-400 mb-10 max-w-xs mx-auto">"Jangan biarkan ide menguap begitu saja. Segera abadikan pemikiranmu!"</p>
                  <button onClick={() => { setEntryType('note'); setIsModalOpen(true); playSound('click', isSoundOn); }} className={`px-10 py-4 ${theme.accent} ${theme.btnHover} text-white font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3 mx-auto`}>
                    <Plus size={18} /> MULAI MENULIS
                  </button>
                </motion.div>
              ) : (
                filteredNotes.map((note, idx) => {
                  const rotateValues = [-2, 1, -1, 2, 0]; const rotate = rotateValues[idx % rotateValues.length];
                  return (
                    <motion.div variants={cardVariants} whileHover={{ scale: 1.02, y: -5, rotate: 0 }} layoutId={note.id} key={note.id} style={{ rotate: rotate }} onClick={() => { setSelectedItem(note); setIsDetailOpen(true); playSound('open', isSoundOn); }} className={`break-inside-avoid p-6 sm:p-8 mb-5 sm:mb-8 rounded-3xl border border-white/60 dark:border-slate-600/50 note-card-shadow ${note.color} cursor-pointer group relative overflow-hidden`}>
                      <div className="absolute top-0 right-0 w-16 h-16 bg-white/30 dark:bg-slate-800 rounded-bl-full blur-[8px] pointer-events-none"></div><Quote className="absolute -bottom-4 -right-4 w-24 h-24 text-black/5 rotate-12 pointer-events-none" /><div className="absolute -top-3 left-1/2 -translate-x-1/2 text-slate-300 opacity-60 pointer-events-none"><Pin size={24} className="drop-shadow-sm" /></div>
                      <div className="flex justify-between items-center mb-5 mt-2 relative z-10"><div className="flex items-center gap-2">{note.mood && <span className="text-sm bg-white/70 dark:bg-slate-800 shadow-sm px-2 py-1 rounded-lg border border-white/50 dark:border-slate-600/50">{String(note.mood)}</span>}</div><Share2 size={14} className="text-slate-400 dark:text-slate-400 hover:text-slate-700 transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100" onClick={(e) => { e.stopPropagation(); handlePrepareShare(note); }} /></div>
                      <h3 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-200 mb-3 line-clamp-2 relative z-10 leading-tight">{String(note.title)}</h3>
                      {note.drawImage ? (<div className="w-full h-32 bg-white/50 dark:bg-slate-800 rounded-xl overflow-hidden mb-3 border border-slate-200 dark:border-slate-600"><img src={note.drawImage} alt="Coretan" className="w-full h-full object-contain" /></div>) : (<p className="text-slate-700/80 dark:text-slate-300 text-sm sm:text-base leading-relaxed font-serif italic line-clamp-6 relative z-10">"{String(note.content)}"</p>)}
                      <div className={`mt-6 pt-4 border-t border-black/10 flex justify-between items-center text-[8px] sm:text-[9px] font-black uppercase text-slate-400 dark:text-slate-400 tracking-widest relative z-10`}><span>Catatan Pribadi</span><span>{new Date(note.createdAt).toLocaleDateString('id-ID')}</span></div>
                    </motion.div>
                  )
                })
              )}
    </>
  );
}
