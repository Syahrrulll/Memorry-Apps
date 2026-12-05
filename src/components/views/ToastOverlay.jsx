import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Info } from 'lucide-react';

// ToastOverlay — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function ToastOverlay({ p }) {
  const { toastMsg } = p;
  return (
<AnimatePresence>
        {toastMsg && (
          <motion.div initial={{ opacity: 0, y: 50, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 50, x: '-50%' }} className="fixed bottom-24 sm:bottom-10 left-1/2 z-[400] bg-slate-800 dark:bg-slate-900 text-white px-6 py-3 rounded-full shadow-2xl font-bold text-xs tracking-wide whitespace-nowrap flex items-center gap-2 pointer-events-none">
            <Info size={14} className="text-amber-400" /> {String(toastMsg)}
          </motion.div>
        )}
      </AnimatePresence>
  );
}
