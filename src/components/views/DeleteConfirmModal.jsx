import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';

// DeleteConfirmModal — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function DeleteConfirmModal({ p }) {
  const { itemToDelete, setItemToDelete, confirmDelete } = p;
  return (
<AnimatePresence>
        {itemToDelete && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[300] flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 sm:p-8 shadow-2xl w-full max-w-sm flex flex-col items-center text-center border border-slate-100 dark:border-slate-600">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/25 text-red-500 rounded-full flex items-center justify-center mb-4"><Trash2 size={32} /></div>
              <h3 className="font-black text-slate-800 dark:text-slate-200 text-lg mb-2">Hapus Selamanya?</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mb-8 leading-relaxed px-4">Jejak yang dihapus tidak dapat dikembalikan. Pastikan Anda benar-benar ingin membuangnya.</p>
              <div className="flex w-full gap-3">
                <button onClick={() => setItemToDelete(null)} className="flex-1 py-3.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-600 dark:text-slate-400 font-black text-[11px] uppercase tracking-widest rounded-xl transition-all">Batal</button>
                <button onClick={confirmDelete} className="flex-1 py-3.5 bg-red-500 hover:bg-red-600 text-white font-black text-[11px] uppercase tracking-widest rounded-xl transition-all shadow-md">Ya, Hapus</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
  );
}
