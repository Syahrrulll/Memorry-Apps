import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X, Quote, Download, Share } from 'lucide-react';

// ShareModal — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function ShareModal({ p }) {
  const { shareModal, isDarkMode, setShareModal, executeDownload, executeShareNative, theme } = p;
  return (
<AnimatePresence>
        {shareModal.isOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className={`rounded-[2rem] p-6 shadow-2xl w-full max-w-sm flex flex-col items-center border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}`}>
              <div className="w-full flex justify-between items-center mb-4"><h3 className={`font-black flex items-center gap-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}><Sparkles size={16} className="text-amber-500" /> Bagikan Jejak</h3><button onClick={() => setShareModal({ ...shareModal, isOpen: false })} className={`p-2 rounded-full transition-all ${isDarkMode ? 'bg-slate-700 text-slate-400 hover:bg-red-900/50 hover:text-red-400' : 'bg-slate-100 text-slate-500 hover:bg-red-100 hover:text-red-500'}`}><X size={16} /></button></div>
              <div className={`w-full h-40 sm:h-64 rounded-2xl overflow-hidden mb-6 border shadow-inner flex items-center justify-center relative ${isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                {shareModal.dataUrl ? (<img src={shareModal.dataUrl} className="w-full h-full object-contain rounded-xl" alt="Pratinjau" />) : (<div className={`flex flex-col items-center gap-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}><Quote size={32} className="opacity-30" /><span className="text-[10px] font-black uppercase tracking-widest">Teks Saja</span></div>)}
              </div>
              <div className="flex w-full gap-3">
                {shareModal.dataUrl && (<button onClick={executeDownload} className={`flex-1 py-3.5 font-black text-[10px] sm:text-[11px] uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 transition-all ${isDarkMode ? 'bg-slate-700 hover:bg-slate-600 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}><Download size={14} /> Unduh</button>)}
                <button onClick={executeShareNative} className={`flex-1 py-3.5 ${theme.accent} ${theme.btnHover} text-white font-black text-[10px] sm:text-[11px] uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 transition-all shadow-md`}><Share size={14} /> Bagikan</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
  );
}
