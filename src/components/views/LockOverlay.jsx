import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, X } from 'lucide-react';
import { playSound } from '../../lib/sound.js';

// LockOverlay — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function LockOverlay({ p }) {
  const { isLocked, theme, pinError, pinInput, setPinInput, isSoundOn, handleUnlock } = p;
  return (
<AnimatePresence>
          {isLocked && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              className="fixed inset-0 bg-slate-900 z-[9999] flex flex-col items-center justify-center p-8 select-none"
            >
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className={`absolute top-[-10%] left-[-10%] w-[80%] h-[80%] rounded-full blur-[120px] opacity-20 ${theme.orb1}`}></div>
                <div className={`absolute bottom-[-10%] right-[-10%] w-[80%] h-[80%] rounded-full blur-[120px] opacity-20 ${theme.orb2}`}></div>
              </div>

              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }}
                className="relative z-10 flex flex-col items-center w-full max-w-xs"
              >
                <div className="w-20 h-20 bg-white/10 dark:bg-slate-800 backdrop-blur-xl rounded-[2.5rem] flex items-center justify-center mb-8 border border-white/20 dark:border-slate-600/50 shadow-2xl">
                  <Lock size={32} className="text-white animate-pulse" />
                </div>

                <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-2">Terproteksi</h2>
                <p className="text-slate-400 dark:text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-10">Masukkan PIN Keamanan</p>

                <div className="flex gap-4 mb-12">
                  {[0, 1, 2, 3].map((i) => (
                    <motion.div 
                      key={i}
                      animate={pinError ? { x: [0, -10, 10, -10, 10, 0] } : {}}
                      transition={{ duration: 0.4 }}
                      className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${pinInput.length > i ? 'bg-white dark:bg-slate-800 border-white dark:border-slate-600/50 scale-125 shadow-[0_0_15px_rgba(255,255,255,0.5)]' : 'border-white/20 dark:border-slate-600/50'}`}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-6 w-full">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                    <button 
                      key={num} 
                      onClick={() => {
                        if (pinInput.length < 4) {
                          const newVal = pinInput + num;
                          setPinInput(newVal);
                          playSound('click', isSoundOn);
                          if (newVal.length === 4) handleUnlock(newVal);
                        }
                      }}
                      className="w-16 h-16 rounded-full bg-white/5 dark:bg-slate-800 hover:bg-white/10 active:scale-90 transition-all flex items-center justify-center text-xl font-black text-white border border-white/5 dark:border-slate-600/50"
                    >
                      {num}
                    </button>
                  ))}
                  <div />
                  <button 
                    onClick={() => {
                      if (pinInput.length < 4) {
                        const newVal = pinInput + '0';
                        setPinInput(newVal);
                        playSound('click', isSoundOn);
                        if (newVal.length === 4) handleUnlock(newVal);
                      }
                    }}
                    className="w-16 h-16 rounded-full bg-white/5 dark:bg-slate-800 hover:bg-white/10 active:scale-90 transition-all flex items-center justify-center text-xl font-black text-white border border-white/5 dark:border-slate-600/50"
                  >
                    0
                  </button>
                  <button 
                    onClick={() => {
                      setPinInput(pinInput.slice(0, -1));
                      playSound('click', isSoundOn);
                    }}
                    className="w-16 h-16 rounded-full flex items-center justify-center text-white/40 active:scale-90 transition-all"
                  >
                    <X size={24} />
                  </button>
                </div>

                {pinError && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8 text-rose-500 text-[10px] font-black uppercase tracking-widest">PIN Salah, Coba Lagi</motion.p>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
  );
}
