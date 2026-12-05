import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cardVariants } from '../../lib/animations.js';
import { Target, CheckCircle, Circle, Trash2, Plus } from 'lucide-react';
import { playSound } from '../../lib/sound.js';

// BucketView — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function BucketView({ p }) {
  const { theme, bucketList, toggleBucket, requestDelete, setEntryType, setIsModalOpen, isSoundOn } = p;
  return (
    <>
<motion.div variants={cardVariants} className={`bg-gradient-to-br ${theme.accent} to-slate-800 p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] text-white shadow-xl mb-8 sm:mb-10 transition-all-1000`}><div className="flex items-center gap-3 mb-2"><Target size={24} className="text-amber-300 animate-pulse" /><h2 className="text-xl sm:text-2xl font-serif font-bold">Daftar Impian</h2></div><p className="text-white/80 text-xs sm:text-sm italic">Rencanakan jejak langkahmu di masa depan. Setiap impian adalah janji untuk diri sendiri.</p></motion.div>
              <AnimatePresence>
                {(bucketList || []).map((b) => (
                  <motion.div layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} key={b.id} onClick={() => toggleBucket(b.id)} className={`flex items-center justify-between p-4 sm:p-5 bg-white/40 dark:bg-slate-800 backdrop-blur-md border border-white/30 dark:border-slate-600/50 rounded-[1.5rem] sm:rounded-[1.8rem] transition-all cursor-pointer group shadow-sm ${b.completed ? 'border-teal-200 bg-teal-50/30 dark:bg-teal-900/25 opacity-70' : `hover:${theme.border}`}`}>
                    <div className="flex items-center gap-3 sm:gap-4">{b.completed ? <CheckCircle className={`${theme.text}`} size={20} /> : <Circle className={`text-slate-300 group-hover:${theme.text}`} size={20} />}<span className={`font-bold text-sm sm:text-base transition-all ${b.completed ? 'line-through text-slate-400 dark:text-slate-400' : 'text-slate-700 dark:text-slate-300'}`}>{String(b.title)}</span></div>
                    <Trash2 size={16} className="text-slate-400 dark:text-slate-400 hover:text-red-500 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity" onClick={(e) => requestDelete(e, b.id, 'bucket')} />
                  </motion.div>
                ))}
              </AnimatePresence>
              <motion.button variants={cardVariants} onClick={() => { setEntryType('bucket'); setIsModalOpen(true); playSound('open', isSoundOn); }} className={`w-full p-4 sm:p-5 border-2 border-dashed ${theme.border} bg-white/20 dark:bg-slate-800 rounded-[1.5rem] sm:rounded-[1.8rem] text-slate-400 dark:text-slate-400 font-bold hover:bg-white/40 transition-all flex items-center justify-center gap-2 sm:gap-3 shadow-sm text-sm`}><Plus size={18} className={`${theme.text}`} /> TAMBAH IMPIAN BARU</motion.button>
    </>
  );
}
