import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cardVariants } from '../../lib/animations.js';
import { Lock, Unlock, Trash2 } from 'lucide-react';
import { playSound } from '../../lib/sound.js';

// CapsuleView — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function CapsuleView({ p }) {
  const { theme, setEntryType, setIsModalOpen, isSoundOn, timeCapsules, setSelectedItem, setIsDetailOpen, requestDelete } = p;
  return (
    <>
<motion.div variants={cardVariants} className={`p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-white/40 dark:border-slate-600/50 bg-white/30 dark:bg-slate-800 backdrop-blur-md mb-6 sm:mb-8 flex flex-col md:flex-row items-center gap-4 sm:gap-6 shadow-sm`}><div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-[1.5rem] sm:rounded-[2rem] ${theme.accent} flex items-center justify-center text-white shadow-lg`}><Lock size={28} /></div><div className="flex-1 text-center md:text-left"><h2 className="text-xl sm:text-2xl font-serif font-black text-slate-800 dark:text-slate-200">Kapsul Waktu</h2><p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 italic mt-1">Tulis pesan untuk dirimu di masa depan. Pesan ini akan terkunci hingga waktu yang kamu tentukan.</p></div><button onClick={() => { setEntryType('capsule'); setIsModalOpen(true); playSound('open', isSoundOn); }} className={`px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-white shadow-xl transition-all-1000 ${theme.accent} ${theme.btnHover}`}>Buat Kapsul</button></motion.div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                <AnimatePresence>
                  {(timeCapsules || []).map((cap) => {
                    const isLocked = new Date() < new Date(cap.unlockDate);
                    return (
                      <motion.div layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} key={cap.id} onClick={() => { if (!isLocked) { setSelectedItem({ ...cap, type: 'note' }); setIsDetailOpen(true); playSound('open', isSoundOn); } }} className={`p-5 sm:p-7 rounded-[2rem] sm:rounded-[2.5rem] bg-white/60 dark:bg-slate-800 border border-white/30 dark:border-slate-600/50 transition-all flex flex-col group ${isLocked ? 'cursor-not-allowed grayscale' : 'cursor-pointer hover:shadow-xl hover:-translate-y-1'}`}>
                        <div className="flex justify-between items-start mb-4"><div className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-white dark:bg-slate-800 shadow-sm ${isLocked ? 'text-slate-400 dark:text-slate-400' : theme.text}`}>{isLocked ? <Lock size={20} /> : <Unlock size={20} />}</div><button onClick={(e) => requestDelete(e, cap.id, 'capsule')} className="p-2 text-slate-400 dark:text-slate-400 hover:text-red-500 transition-all opacity-100 sm:opacity-0 sm:group-hover:opacity-100"><Trash2 size={16} /></button></div>
                        <h3 className="text-lg sm:text-xl font-black text-slate-800 dark:text-slate-200 mb-2">{String(cap.title)}</h3>
                        <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest mb-4">{isLocked ? `Buka Pada: ${new Date(cap.unlockDate).toLocaleDateString('id-ID', { dateStyle: 'long' })}` : 'Sudah bisa dibaca!'}</p>
                        {isLocked ? (<div className="h-1.5 sm:h-2 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden"><div className={`h-full ${theme.accent} opacity-50`} style={{ width: `${Math.min(100, Math.max(0, (Date.now() - cap.createdAt) / (new Date(cap.unlockDate) - cap.createdAt) * 100))}%` }}></div></div>) : (<p className="text-xs sm:text-sm italic text-slate-500 dark:text-slate-400 line-clamp-2">"{String(cap.content)}"</p>)}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
    </>
  );
}
