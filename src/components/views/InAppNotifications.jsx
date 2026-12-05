import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

// InAppNotifications — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function InAppNotifications({ p }) {
  const { activeNotifications, setIsRecapOpen, setRecapSlide, setSelectedItem, setIsDetailOpen, setActiveNotifications } = p;
  return (
<div className="fixed top-8 left-0 right-0 z-[600] flex flex-col items-center pointer-events-none px-6 gap-4">
        <AnimatePresence>
          {activeNotifications.map((notif) => (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, y: -40, scale: 0.8, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.8, y: -20, filter: 'blur(10px)' }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
              className="w-full max-w-sm bg-white/80 dark:bg-slate-800 backdrop-blur-2xl border border-white/50 dark:border-slate-600/50 rounded-[2rem] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.15)] pointer-events-auto flex items-center gap-5 cursor-pointer active:scale-95 transition-all group relative overflow-hidden"
              onClick={() => {
                if (notif.type === 'birthday') { setIsRecapOpen(true); setRecapSlide(0); }
                else if (notif.type === 'capsule' || notif.type === 'reminder') { setSelectedItem(notif.data); setIsDetailOpen(true); }
                setActiveNotifications(prev => prev.filter(n => n.id !== notif.id));
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 shadow-inner border border-white/40 dark:border-slate-600/50 ${notif.type === 'reminder' ? 'bg-indigo-50 dark:bg-indigo-900/30' : 'bg-rose-50 dark:bg-rose-900/25'}`}>
                {notif.icon || '🔔'}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-black text-slate-800 dark:text-slate-200 text-xs uppercase tracking-widest mb-1">{notif.title}</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold leading-relaxed line-clamp-2">{notif.message}</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setActiveNotifications(prev => prev.filter(n => n.id !== notif.id)); }}
                className="p-2.5 text-slate-300 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
              >
                <X size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
  );
}
