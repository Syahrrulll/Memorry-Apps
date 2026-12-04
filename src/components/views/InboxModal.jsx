import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Bell, Trash2 } from 'lucide-react';
import { playSound } from '../../lib/sound.js';

// InboxModal — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function InboxModal({ p }) {
  const { isInboxOpen, setIsInboxOpen, notificationHistory, setSelectedItem, setIsDetailOpen, setNotificationHistory, isSoundOn } = p;
  return (
<AnimatePresence>
          {isInboxOpen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[250] flex items-end sm:items-center justify-center p-0 sm:p-4">
              <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }} className="bg-white dark:bg-slate-800 w-full max-w-lg sm:rounded-[2.5rem] rounded-t-[2.5rem] flex flex-col max-h-[85vh] overflow-hidden shadow-2xl border-t sm:border border-white/20 dark:border-slate-600/50">
                <div className="p-6 sm:p-8 flex justify-between items-center border-b border-slate-50 shrink-0">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-black font-serif text-slate-800 dark:text-slate-200">Pusat Kabar</h3>
                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-widest mt-1">Riwayat Pemberitahuan Jejakmu</p>
                  </div>
                  <button onClick={() => setIsInboxOpen(false)} className="p-3 bg-slate-100 dark:bg-slate-700 rounded-full text-slate-500 dark:text-slate-400 hover:bg-red-100 hover:text-red-500 transition-all"><X size={20} /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 hide-scrollbar">
                  {notificationHistory.length === 0 ? (
                    <div className="py-20 text-center opacity-40">
                      <div className="w-20 h-20 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                        <Bell size={40} />
                      </div>
                      <p className="font-serif italic text-base text-slate-500 dark:text-slate-400">"Kotak suratmu sedang kosong. Setiap kabar baik akan muncul di sini."</p>
                    </div>
                  ) : (
                    notificationHistory.map((notif, idx) => (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        key={`${notif.id}-${notif.timestamp}`}
                        onClick={() => {
                          if (notif.data) {
                            setSelectedItem(notif.data);
                            setIsDetailOpen(true);
                            setIsInboxOpen(false);
                          }
                        }}
                        className={`p-4 rounded-2xl border transition-all flex gap-4 ${notif.data ? 'cursor-pointer hover:border-indigo-200 hover:bg-indigo-50/30' : 'bg-slate-50/50 dark:bg-slate-800 border-transparent'}`}
                      >
                        <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center text-2xl border border-slate-100 dark:border-slate-600 shrink-0">{notif.icon || '🔔'}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="font-black text-slate-800 dark:text-slate-200 text-sm truncate">{notif.title}</h4>
                            <span className="text-[8px] font-bold text-slate-400 dark:text-slate-400 uppercase whitespace-nowrap ml-2">{new Date(notif.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">{notif.message}</p>
                          <p className="text-[8px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-widest mt-2">{new Date(notif.timestamp).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</p>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>

                {notificationHistory.length > 0 && (
                  <div className="p-6 border-t border-slate-50 shrink-0">
                    <button onClick={() => { setNotificationHistory([]); playSound('click', isSoundOn); }} className="w-full py-4 text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-[0.2em] hover:text-red-500 transition-all flex items-center justify-center gap-2">
                      <Trash2 size={14} /> Bersihkan Semua Riwayat
                    </button>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
  );
}
