import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Sparkles, ChevronLeft, Lock, AlertCircle, Bell, Camera, Clock, LayoutGrid } from 'lucide-react';
import { playSound } from '../../lib/sound.js';
import { compressImage } from '../../lib/utils.js';

// OnboardingView — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function OnboardingView({ p }) {
  const { isOnboarding, onboardingStep, setOnboardingStep, isSoundOn, onboardingData, setOnboardingData, showToast, requestNotificationPermission, onboardingProfileInputRef, completeOnboarding } = p;
  return (
<AnimatePresence>
          {isOnboarding && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0, scale: 1.05 }} 
              className="fixed inset-0 z-[2000] bg-slate-950 flex items-center justify-center p-0 sm:p-8 overflow-hidden"
            >
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-indigo-500/10 blur-[100px] rounded-full"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-rose-500/10 blur-[100px] rounded-full"></div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div 
                  key={onboardingStep}
                  initial={{ opacity: 0, x: 20, scale: 0.95 }} 
                  animate={{ opacity: 1, x: 0, scale: 1 }} 
                  exit={{ opacity: 0, x: -20, scale: 0.95 }} 
                  transition={{ type: 'spring', stiffness: 200, damping: 25 }} 
                  className="bg-white/5 dark:bg-slate-800 backdrop-blur-3xl border border-white/10 dark:border-slate-600/50 p-8 sm:p-10 rounded-[3rem] shadow-2xl max-w-lg w-full relative z-10 overflow-y-auto max-h-[90vh] hide-scrollbar flex flex-col"
                >
                  {onboardingStep === 0 && (
                    <div className="flex flex-col items-center py-4">
                      <motion.div initial={{ rotate: -10, scale: 0.8 }} animate={{ rotate: 3, scale: 1 }} transition={{ type: 'spring', damping: 10 }} className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[2.5rem] mb-8 flex items-center justify-center shadow-[0_10px_40px_rgba(99,102,241,0.3)]"><Heart size={44} className="text-white" /></motion.div>
                      <h2 className="text-3xl sm:text-4xl font-black font-serif text-white mb-4 leading-tight text-center">Selamat Datang</h2>
                      <p className="text-slate-400 dark:text-slate-400 mb-10 italic text-sm sm:text-base leading-relaxed px-4 text-center">Mari luangkan waktu sejenak untuk mengenal rumah baru bagi kenanganmu.</p>
                      <button onClick={() => { setOnboardingStep(1); playSound('click', isSoundOn); }} className="w-full py-5 bg-white dark:bg-slate-800 text-indigo-600 rounded-2xl font-black uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-xl">Mulai Perkenalan</button>
                    </div>
                  )}

                  {onboardingStep === 1 && (
                    <div className="text-left py-2">
                      <div className="w-16 h-16 bg-white/10 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-6 text-indigo-400"><Sparkles size={32} /></div>
                      <h2 className="text-2xl font-black font-serif text-white mb-4 leading-tight">Apa itu My Story Book?</h2>
                      <div className="space-y-4 text-slate-300 text-sm leading-relaxed">
                        <p>Aplikasi ini dirancang sebagai <span className="text-white font-bold text-indigo-400">Arsip Digital Hidupmu</span>. Bukan sekadar catatan, tapi tempat di mana setiap perasaan, foto, dan momen berharga tersimpan abadi.</p>
                        <p>Anda bisa mencatat agenda harian, menanam kapsul waktu untuk masa depan, hingga melihat statistik perjalanan hidupmu sendiri.</p>
                      </div>
                      <div className="mt-10 flex gap-4">
                        <button onClick={() => setOnboardingStep(0)} className="py-4 px-6 bg-white/5 dark:bg-slate-800 text-white rounded-2xl font-black hover:bg-white/10 transition-all"><ChevronLeft size={20} /></button>
                        <button onClick={() => { setOnboardingStep(2); playSound('click', isSoundOn); }} className="flex-1 py-4 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 transition-all">Lanjut</button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 2 && (
                    <div className="text-left py-2">
                      <div className="w-16 h-16 bg-red-500/20 rounded-2xl flex items-center justify-center mb-6 text-red-400"><Lock size={32} /></div>
                      <h2 className="text-2xl font-black font-serif text-white mb-4 leading-tight">Privasi & Keamanan</h2>
                      <div className="space-y-4 text-slate-300 text-sm leading-relaxed">
                        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
                          <p className="text-red-400 font-black uppercase tracking-widest text-[10px] mb-2 flex items-center gap-2"><AlertCircle size={12} /> Penting: Backup Data</p>
                          <p className="text-slate-300 text-xs italic">Semua data Anda disimpan <span className="text-white font-bold">LOKAL</span> di perangkat ini. Jika aplikasi dihapus atau ganti perangkat tanpa backup, data akan hilang.</p>
                        </div>
                        <p>Jangan lupa untuk melakukan <span className="text-white font-bold">Backup Rutin</span> melalui menu Pengaturan agar kenanganmu tetap aman selamanya.</p>
                      </div>
                      <div className="mt-10 flex gap-4">
                        <button onClick={() => setOnboardingStep(1)} className="py-4 px-6 bg-white/5 dark:bg-slate-800 text-white rounded-2xl font-black hover:bg-white/10 transition-all"><ChevronLeft size={20} /></button>
                        <button onClick={() => { setOnboardingStep(3); playSound('click', isSoundOn); }} className="flex-1 py-4 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 transition-all">Saya Mengerti</button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 3 && (
                    <div className="text-left py-2">
                      <h2 className="text-2xl font-black font-serif text-white mb-2">Identitas Dasar</h2>
                      <p className="text-slate-400 dark:text-slate-400 text-[10px] mb-8 uppercase tracking-widest font-bold">Langkah 1 dari 5</p>
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest px-1">Nama Panggilan</label>
                          <input type="text" value={onboardingData.name} onChange={(e) => setOnboardingData(prev => ({ ...prev, name: e.target.value }))} placeholder="Contoh: Syahrul..." className="w-full p-4 bg-white/5 dark:bg-slate-800 border border-white/10 dark:border-slate-600/50 rounded-2xl text-white font-bold focus:outline-none focus:border-indigo-500 transition-all" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest px-1">Tanggal Lahir</label>
                          <input type="date" style={{ colorScheme: 'dark' }} value={onboardingData.birthDate} onChange={(e) => setOnboardingData(prev => ({ ...prev, birthDate: e.target.value }))} className="w-full p-4 bg-white/5 dark:bg-slate-800 border border-white/10 dark:border-slate-600/50 rounded-2xl text-white font-bold focus:outline-none focus:border-indigo-500 transition-all" />
                        </div>
                      </div>
                      <div className="mt-10 flex gap-4">
                        <button onClick={() => setOnboardingStep(2)} className="py-4 px-6 bg-white/5 dark:bg-slate-800 text-white rounded-2xl font-black hover:bg-white/10 transition-all"><ChevronLeft size={20} /></button>
                        <button onClick={() => { if (!onboardingData.name || !onboardingData.birthDate) { showToast("Lengkapi datamu dulu ya!"); return; } setOnboardingStep(4); playSound('click', isSoundOn); }} className="flex-1 py-4 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 transition-all">Lanjut</button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 4 && (
                    <div className="text-left py-2">
                      <div className="w-16 h-16 bg-amber-500/20 rounded-2xl flex items-center justify-center mb-6 text-amber-400"><Bell size={32} /></div>
                      <h2 className="text-2xl font-black font-serif text-white mb-4 leading-tight">Jangan Lewatkan Momen</h2>
                      <div className="space-y-4 text-slate-300 text-sm leading-relaxed">
                        <p>Agar aplikasi dapat mengingatkanmu tentang <span className="text-white font-bold">Agenda</span>, <span className="text-white font-bold">Deadline</span>, dan <span className="text-white font-bold">Kapsul Waktu</span>, kami membutuhkan izin notifikasi.</p>
                        <button onClick={async () => { await requestNotificationPermission(); showToast("Izin diminta!"); playSound('success', isSoundOn); }} className="w-full py-4 bg-white/10 dark:bg-slate-800 hover:bg-white/20 text-white border border-white/20 dark:border-slate-600/50 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all"><Bell size={16} /> Aktifkan Notifikasi</button>
                      </div>
                      <div className="mt-10 flex gap-4">
                        <button onClick={() => setOnboardingStep(3)} className="py-4 px-6 bg-white/5 dark:bg-slate-800 text-white rounded-2xl font-black hover:bg-white/10 transition-all"><ChevronLeft size={20} /></button>
                        <button onClick={() => { setOnboardingStep(5); playSound('click', isSoundOn); }} className="flex-1 py-4 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 transition-all">Lanjut</button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 5 && (
                    <div className="text-left py-2">
                      <h2 className="text-2xl font-black font-serif text-white mb-2">Personalisasi Profil</h2>
                      <p className="text-slate-400 dark:text-slate-400 text-[10px] mb-8 uppercase tracking-widest font-bold">Langkah 3 dari 5</p>
                      <div className="space-y-6">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="relative group">
                            <div className="w-20 h-20 bg-white/10 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-4xl border border-white/10 dark:border-slate-600/50 overflow-hidden">{onboardingData.image ? <img src={onboardingData.image} className="w-full h-full object-cover" /> : onboardingData.avatar}</div>
                            <button onClick={() => onboardingProfileInputRef.current?.click()} className="absolute -bottom-2 -right-2 p-2 bg-indigo-500 text-white rounded-xl shadow-lg border border-white/20 dark:border-slate-600/50 hover:scale-110 transition-all"><Camera size={14} /></button>
                            <input type="file" ref={onboardingProfileInputRef} accept="image/*" className="hidden" onChange={async (e) => { const file = e.target.files[0]; if (file) { const base64 = await compressImage(file); setOnboardingData(prev => ({ ...prev, image: base64 })); } }} />
                          </div>
                          <div className="flex-1">
                            <p className="text-white font-bold text-sm mb-1">Pilih Ikon Cepat:</p>
                            <div className="flex gap-2">
                              {['🌟', '🦊', '🦋', '🌙', '🍃'].map(e => (
                                <button key={e} onClick={() => setOnboardingData(prev => ({ ...prev, avatar: e, image: null }))} className={`text-xl p-2 rounded-lg transition-all ${onboardingData.avatar === e && !onboardingData.image ? 'bg-white/20 dark:bg-slate-800' : 'hover:bg-white/5'}`}>{e}</button>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest px-1">Biografi Singkat</label>
                          <textarea value={onboardingData.bio} onChange={(e) => setOnboardingData(prev => ({ ...prev, bio: e.target.value }))} placeholder="Tuliskan sedikit tentang dirimu..." rows={3} className="w-full p-4 bg-white/5 dark:bg-slate-800 border border-white/10 dark:border-slate-600/50 rounded-2xl text-white text-sm font-medium focus:outline-none focus:border-indigo-500 transition-all hide-scrollbar resize-none" />
                        </div>
                      </div>
                      <div className="mt-10 flex gap-4">
                        <button onClick={() => setOnboardingStep(4)} className="py-4 px-6 bg-white/5 dark:bg-slate-800 text-white rounded-2xl font-black hover:bg-white/10 transition-all"><ChevronLeft size={20} /></button>
                        <button onClick={() => { setOnboardingStep(6); playSound('click', isSoundOn); }} className="flex-1 py-4 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 transition-all">Lanjut</button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 6 && (
                    <div className="text-left py-2">
                      <h2 className="text-2xl font-black font-serif text-white mb-2">Preferensi Aplikasi</h2>
                      <p className="text-slate-400 dark:text-slate-400 text-[10px] mb-8 uppercase tracking-widest font-bold">Langkah 4 dari 5</p>
                      <div className="space-y-6">
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest px-1">Kualitas Visual & Animasi</label>
                          <div className="grid grid-cols-3 gap-2">
                            {['high', 'medium', 'low'].map(mode => (
                              <button key={mode} onClick={() => setOnboardingData(prev => ({ ...prev, performanceMode: mode }))} className={`py-4 rounded-2xl border transition-all text-center ${onboardingData.performanceMode === mode ? 'bg-indigo-500 border-indigo-400 dark:border-indigo-500 text-white shadow-lg' : 'bg-white/5 dark:bg-slate-800 border-white/10 dark:border-slate-600/50 text-slate-400 dark:text-slate-400'}`}>
                                <p className="text-[9px] font-black uppercase tracking-widest">{mode === 'high' ? 'High' : mode === 'medium' ? 'Med' : 'Low'}</p>
                                <p className="text-[7px] mt-1 opacity-60 leading-none">{mode === 'high' ? 'Efek Mewah' : mode === 'medium' ? 'Standard' : 'Lite'}</p>
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest px-1">Waktu Notifikasi Harian</label>
                          <div className="flex items-center gap-3">
                            <div className="bg-white/10 dark:bg-slate-800 p-3 rounded-xl"><Clock size={18} className="text-indigo-400" /></div>
                            <input type="time" value={onboardingData.notificationTime} onChange={(e) => setOnboardingData(prev => ({ ...prev, notificationTime: e.target.value }))} className="flex-1 p-4 bg-white/5 dark:bg-slate-800 border border-white/10 dark:border-slate-600/50 rounded-2xl text-white font-bold focus:outline-none focus:border-indigo-500 transition-all" />
                          </div>
                        </div>
                      </div>
                      <div className="mt-10 flex gap-4">
                        <button onClick={() => setOnboardingStep(5)} className="py-4 px-6 bg-white/5 dark:bg-slate-800 text-white rounded-2xl font-black hover:bg-white/10 transition-all"><ChevronLeft size={20} /></button>
                        <button onClick={() => { setOnboardingStep(7); playSound('click', isSoundOn); }} className="flex-1 py-4 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 transition-all">Lanjut</button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 7 && (
                    <div className="text-left py-2">
                      <h2 className="text-2xl font-black font-serif text-white mb-2">Tampilan Beranda</h2>
                      <p className="text-slate-400 dark:text-slate-400 text-[10px] mb-8 uppercase tracking-widest font-bold">Langkah 5 dari 5</p>
                      <div className="p-6 bg-white/5 dark:bg-slate-800 border border-white/10 dark:border-slate-600/50 rounded-[2rem] mb-6">
                        <div className="flex items-center gap-4 mb-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white ${onboardingData.showDashboard ? 'bg-indigo-500 shadow-lg shadow-indigo-500/20' : 'bg-slate-700'}`}><LayoutGrid size={24} /></div>
                          <div className="flex-1">
                            <p className="text-white font-bold text-sm">Dashboard</p>
                            <p className="text-slate-500 dark:text-slate-400 text-[10px]">Tampilkan ringkasan momen.</p>
                          </div>
                          <button onClick={() => setOnboardingData(prev => ({ ...prev, showDashboard: !prev.showDashboard }))} className={`w-12 h-6 rounded-full relative transition-all ${onboardingData.showDashboard ? 'bg-indigo-500' : 'bg-slate-700'}`}><div className={`absolute top-1 w-4 h-4 bg-white dark:bg-slate-800 rounded-full transition-all ${onboardingData.showDashboard ? 'right-1' : 'left-1'}`}></div></button>
                        </div>
                        <p className="text-[10px] text-slate-400 dark:text-slate-400 leading-relaxed italic">Jika dinonaktifkan, aplikasi akan langsung menampilkan <span className="text-indigo-400 font-bold">Arsip (Timeline)</span>.</p>
                      </div>
                      <div className="mt-10 flex gap-4">
                        <button onClick={() => setOnboardingStep(6)} className="py-4 px-6 bg-white/5 dark:bg-slate-800 text-white rounded-2xl font-black hover:bg-white/10 transition-all"><ChevronLeft size={20} /></button>
                        <button onClick={() => { setOnboardingStep(8); playSound('success', isSoundOn); }} className="flex-1 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20 transition-all">Selesaikan</button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 8 && (
                    <div className="flex flex-col items-center py-6">
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }} className="w-28 h-28 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full mb-8 flex items-center justify-center shadow-[0_15px_45px_rgba(245,158,11,0.4)] relative"><Sparkles size={50} className="text-white animate-pulse" /><div className="absolute inset-0 rounded-full border-4 border-white/20 dark:border-slate-600/50 animate-ping"></div></motion.div>
                      <h2 className="text-3xl font-black font-serif text-white mb-3 text-center">Siap Menulis Cerita?</h2>
                      <p className="text-slate-400 dark:text-slate-400 text-sm mb-10 px-6 leading-relaxed text-center">Selamat datang, <span className="text-white font-bold">{onboardingData.name}</span>. Mari buat hari ini layak untuk dikenang.</p>
                      <button onClick={completeOnboarding} className="w-full py-5 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-2xl font-black uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-xl">Buka Buku Ceritaku</button>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
  );
}
