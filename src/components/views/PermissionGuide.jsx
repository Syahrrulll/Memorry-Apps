import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CheckCircle, Clock, Maximize2 } from 'lucide-react';
import { playSound } from '../../lib/sound.js';

// PermissionGuide — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function PermissionGuide({ p }) {
  const { showPermissionGuide, permStatus, handleRequestNotif, handleRequestExactAlarm, handleRequestOverlay, setDontShowPermissionGuide, setShowPermissionGuide, isSoundOn, checkAdvancedPermissions } = p;
  return (
<AnimatePresence>
          {showPermissionGuide && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-md">
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="bg-white dark:bg-slate-800 rounded-[3rem] w-full max-w-md p-8 shadow-2xl relative overflow-hidden border border-white/20 dark:border-slate-600/50">
                <div className="absolute top-0 right-0 p-8 opacity-5 text-slate-900 dark:text-slate-100">
                  <Bell size={120} />
                </div>

                <h3 className="text-2xl font-black font-serif text-slate-800 dark:text-slate-200 mb-2">Izin Lanjutan</h3>
                <p className="text-slate-500 dark:text-slate-400 text-[10px] mb-8 leading-relaxed font-bold uppercase tracking-widest">Penting untuk Alarm & Pengingat</p>

                <div className="space-y-4 relative z-10">
                  <div className={`p-4 rounded-[2rem] border transition-all ${permStatus.notifications === 'granted' ? 'bg-emerald-50 dark:bg-emerald-900/25 border-emerald-100' : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-600'}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${permStatus.notifications === 'granted' ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-[#3a4a5c] text-slate-500 dark:text-slate-400'}`}><Bell size={20} /></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Notifikasi</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">Menampilkan pesan pengingat.</p>
                      </div>
                      {permStatus.notifications !== 'granted' ? (
                        <button onClick={handleRequestNotif} className="px-4 py-2 bg-indigo-500 text-white text-[9px] font-black uppercase rounded-xl">Aktifkan</button>
                      ) : (
                        <CheckCircle size={20} className="text-emerald-500" />
                      )}
                    </div>
                  </div>

                  <div className={`p-4 rounded-[2rem] border transition-all ${permStatus.exactAlarm ? 'bg-emerald-50 dark:bg-emerald-900/25 border-emerald-100' : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-600'}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${permStatus.exactAlarm ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-[#3a4a5c] text-slate-500 dark:text-slate-400'}`}><Clock size={20} /></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Alarm Tepat</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">Izin menjadwalkan alarm akurat.</p>
                      </div>
                      {!permStatus.exactAlarm ? (
                        <button onClick={handleRequestExactAlarm} className="px-4 py-2 bg-indigo-500 text-white text-[9px] font-black uppercase rounded-xl">Setel</button>
                      ) : (
                        <CheckCircle size={20} className="text-emerald-500" />
                      )}
                    </div>
                  </div>

                  <div className={`p-4 rounded-[2rem] border transition-all ${permStatus.overlay ? 'bg-emerald-50 dark:bg-emerald-900/25 border-emerald-100' : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-600'}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${permStatus.overlay ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-[#3a4a5c] text-slate-500 dark:text-slate-400'}`}><Maximize2 size={20} /></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Tampil Diatas</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">Membuka paksa layar alarm.</p>
                      </div>
                      {!permStatus.overlay ? (
                        <button onClick={handleRequestOverlay} className="px-4 py-2 bg-indigo-500 text-white text-[9px] font-black uppercase rounded-xl">Setel</button>
                      ) : (
                        <CheckCircle size={20} className="text-emerald-500" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 mt-8">
                  <button onClick={() => { setDontShowPermissionGuide(true); localStorage.setItem('dont_show_perm_guide', 'true'); setShowPermissionGuide(false); playSound('click', isSoundOn); }} className="flex-1 py-4 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-2xl font-bold text-[9px] uppercase tracking-wider">Jangan Ingatkan</button>
                  <button onClick={() => { setShowPermissionGuide(false); checkAdvancedPermissions(); playSound('click', isSoundOn); }} className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl">Tutup</button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
  );
}
