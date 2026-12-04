import React from 'react';
import { motion } from 'framer-motion';
import { cardVariants } from '../../lib/animations.js';
import { Activity, BarChart3, Smile } from 'lucide-react';

// StatsView — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function StatsView({ p }) {
  const { memories, notes, stats, themeGradientFrom, moodStats } = p;
  return (
    <>
<div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                  <motion.div variants={cardVariants} className="p-8 sm:p-10 rounded-[2.5rem] sm:rounded-[3rem] bg-white/70 dark:bg-slate-800 backdrop-blur-md border border-white/40 dark:border-slate-600/50 shadow-sm flex flex-col items-center justify-center text-center">
                    <div className={`w-20 h-20 sm:w-28 sm:h-28 rounded-[2rem] sm:rounded-[2.5rem] bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 flex items-center justify-center mb-6 shadow-inner border border-indigo-100`}>
                      <Activity size={40} />
                    </div>
                    <h2 className="text-4xl sm:text-5xl font-serif font-black text-slate-800 dark:text-slate-200">{(memories || []).length + (notes || []).length}</h2>
                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-widest mt-2">Total Jejak Kenangan</p>
                  </motion.div>

                  <motion.div variants={cardVariants} className="p-8 rounded-[2.5rem] sm:rounded-[3rem] bg-white/70 dark:bg-slate-800 backdrop-blur-md border border-white/40 dark:border-slate-600/50 shadow-sm">
                    <h3 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-[0.2em] mb-8 flex items-center gap-3"><BarChart3 size={18} className="text-indigo-500" /> Analisis Kehidupan</h3>
                    <div className="space-y-6">
                      {stats.length === 0 ? (<p className="text-xs italic text-slate-400 dark:text-slate-400">Belum ada data untuk dianalisis.</p>) : (
                        stats.map((s, idx) => (
                          <div key={s.label}>
                            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-2 text-slate-500 dark:text-slate-400">
                              <span>{String(s.label)}</span>
                              <span className="text-indigo-600">{s.count} Jejak</span>
                            </div>
                            <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden border border-slate-200 dark:border-slate-600">
                              <motion.div initial={{ width: 0 }} animate={{ width: `${s.percentage}%` }} transition={{ duration: 1.5, delay: idx * 0.1 }} className={`h-full bg-gradient-to-r ${themeGradientFrom} to-indigo-500`} />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                </div>

                <motion.div variants={cardVariants} className="mt-8 sm:mt-10 p-8 sm:p-10 rounded-[2.5rem] sm:rounded-[3rem] bg-white/70 dark:bg-slate-800 backdrop-blur-md border border-white/40 dark:border-slate-600/50 shadow-sm overflow-hidden">
                  <h3 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-[0.2em] mb-10 flex items-center justify-center gap-3"><Smile size={18} className="text-indigo-500" /> Mood Board & Vibrasi</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                     <div className="space-y-5">
                       {moodStats.slice(0, 4).map((item, idx) => {
                         const max = Math.max(...moodStats.map(m => m.count)); 
                         const percentage = (item.count / max) * 100;
                         return (
                           <div key={item.emoji} className="flex items-center gap-4 group">
                             <div className="text-3xl w-10 text-center transform transition-transform group-hover:scale-125">{String(item.emoji)}</div>
                             <div className="flex-1 h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden border border-slate-200 dark:border-slate-600">
                               <motion.div initial={{ width: 0 }} animate={{ width: `${percentage}%` }} transition={{ duration: 1, delay: idx * 0.1 }} className={`h-full ${idx === 0 ? 'bg-amber-400' : 'bg-slate-300 dark:bg-slate-600 group-hover:bg-indigo-400'}`} />
                             </div>
                             <span className="text-xs font-black w-8 text-right text-slate-400 dark:text-slate-400">{item.count}</span>
                           </div>
                         );
                       })}
                     </div>
                     <div className="flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-600">
                        <div className="text-5xl mb-4">{moodStats[0]?.emoji || '🌟'}</div>
                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-widest">Mood Dominan</p>
                        <h4 className="text-xl font-serif font-black text-slate-800 dark:text-slate-200 mt-1 uppercase">{moodStats[0]?.label || 'Penuh Harapan'}</h4>
                     </div>
                  </div>
                </motion.div>
    </>
  );
}
