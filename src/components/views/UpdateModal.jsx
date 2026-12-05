import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Rocket, Sparkles } from 'lucide-react';
import { playSound } from '../../lib/sound.js';

// UpdateModal — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function UpdateModal({ p }) {
  const { updateInfo, isSoundOn, setUpdateInfo } = p;
  return (
<AnimatePresence>
        {updateInfo.available && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[500] flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-white dark:bg-slate-800 rounded-[2rem] shadow-2xl w-full max-w-sm flex flex-col relative overflow-hidden max-h-[88vh]">
              <div className="absolute top-[-20%] left-[-20%] w-[140%] h-[140%] bg-indigo-500/10 blur-[50px] rounded-full pointer-events-none" />

              {/* Header — fixed */}
              <div className="flex flex-col items-center text-center px-8 pt-8 pb-4 shrink-0 relative z-10">
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-3xl flex items-center justify-center mb-4 shadow-[0_10px_20px_-10px_rgba(99,102,241,0.8)]"><Rocket size={36} className="animate-bounce sm:w-10 sm:h-10" /></div>
                <h3 className="font-black font-serif text-slate-800 dark:text-slate-200 text-xl sm:text-2xl mb-1">Update Tersedia!</h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">Versi baru <span className="font-bold text-indigo-600">v{String(updateInfo.version)}</span> telah dirilis.</p>
              </div>

              {/* Changelog — scrollable */}
              {updateInfo.changelog && updateInfo.changelog.length > 0 && (
                <div className="flex-1 overflow-y-auto px-8 pb-2 relative z-10">
                  <div className="bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-600 rounded-2xl p-4 shadow-inner">
                    <h4 className="text-[9px] sm:text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-widest mb-3">Yang Baru di Versi Ini:</h4>
                    <ul className="space-y-3">
                      {updateInfo.changelog.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-[10px] sm:text-xs text-slate-600 dark:text-slate-400 font-medium"><Sparkles size={14} className="text-amber-500 shrink-0 mt-0.5" /><span className="leading-relaxed">{String(item)}</span></li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Actions — fixed at bottom */}
              <div className="flex flex-col w-full gap-2.5 px-8 py-6 shrink-0 relative z-10">
                <button onClick={() => { playSound('success', isSoundOn); if (window.Capacitor && window.Capacitor.isNativePlatform()) { window.open(updateInfo.url, '_system'); } else { window.open(updateInfo.url, '_blank'); } }} className="w-full py-3.5 sm:py-4 bg-slate-800 dark:bg-slate-900 hover:bg-slate-900 text-white font-black text-[10px] sm:text-xs uppercase tracking-widest rounded-xl transition-all shadow-xl active:scale-95">Download Update</button>
                <button onClick={() => { playSound('click', isSoundOn); setUpdateInfo({ ...updateInfo, available: false }); }} className="w-full py-3 text-slate-400 dark:text-slate-400 hover:text-slate-600 font-bold text-[10px] sm:text-xs uppercase tracking-widest transition-all">Nanti Saja</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
  );
}
