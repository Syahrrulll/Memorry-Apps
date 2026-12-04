import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell } from 'lucide-react';
import { playSound } from '../../lib/sound.js';

// AlarmModal — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function AlarmModal({ p }) {
  const { activeAlarm, setActiveAlarm, isSoundOn } = p;
  return (
<AnimatePresence>
          {activeAlarm && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-red-950/95 backdrop-blur-md z-[9999] flex flex-col items-center justify-center p-6 text-center">
              <motion.div animate={{ scale: [1, 1.2, 1], rotate: [0, -10, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 1 }} className="w-32 h-32 bg-red-500 rounded-full flex items-center justify-center shadow-[0_0_100px_rgba(239,68,68,0.8)] mb-8">
                <Bell size={64} className="text-white" />
              </motion.div>
              <h1 className="text-4xl sm:text-5xl font-black text-white uppercase tracking-widest mb-4">ALARM</h1>
              <p className="text-xl sm:text-2xl font-bold text-red-200 mb-2">{activeAlarm.title}</p>
              <p className="text-sm text-red-300 mb-16">{activeAlarm.content || "Tenggat waktu sudah tiba!"}</p>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { setActiveAlarm(null); playSound('click', isSoundOn); }}
                className="w-full max-w-xs py-5 bg-white dark:bg-slate-800 text-red-600 rounded-full font-black text-lg uppercase tracking-widest shadow-[0_10px_30px_rgba(255,255,255,0.2)]"
              >
                Matikan Alarm
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
  );
}
