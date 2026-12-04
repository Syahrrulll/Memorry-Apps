import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, UserCircle, Palette, Moon, Sun, Home, Lock, ShieldCheck, Key, Bell, LayoutGrid, Rocket, Info, ChevronDown, Download, Upload, RefreshCw, UserPlus, Trash2 } from 'lucide-react';
import { playSound } from '../../lib/sound.js';
import { fontFamilyMap } from '../../hooks/useSettings.js';
import { AndroidWidgetBridge } from '../../lib/capacitor.js';
import { APP_VERSION } from '../../lib/constants.js';

// SettingsModal — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function SettingsModal({ p }) {
  const { isSettingsOpen, setIsSettingsOpen, profileInputRef, handleProfilePicChange, localProfile, setAccounts, activeAccountId, setIsDarkMode, isDarkMode, isSoundOn, perfMode, appFont, setAppFont, appSize, setAppSize, setActiveNotifications, showToast, exportData, importData, handleCreateAccount, accounts, setActiveAccountId, handleDeleteAccount, checkAppUpdateManual } = p;
  return (
<AnimatePresence>
          {isSettingsOpen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-900/60 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-hidden">
              <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 200 }} className="bg-slate-50 dark:bg-slate-800 w-full sm:max-w-2xl max-w-full rounded-t-[3rem] sm:rounded-[3rem] shadow-2xl max-h-[92vh] overflow-hidden relative flex flex-col">

                {/* Header Pengaturan */}
                <div className="p-6 sm:p-8 bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-600 flex justify-between items-center shrink-0">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-200 uppercase tracking-tighter">Pengaturan</h2>
                    <p className="text-[10px] sm:text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest mt-0.5">Personalisasi Rumah Digitalmu</p>
                  </div>
                  <button onClick={() => setIsSettingsOpen(false)} className="p-2.5 bg-slate-100 dark:bg-slate-700 rounded-2xl text-slate-500 dark:text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all"><X size={20} /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-8 hide-scrollbar">
                  <input type="file" ref={profileInputRef} onChange={handleProfilePicChange} accept="image/*" className="hidden" />

                  {/* --- KATEGORI 1: PROFIL --- */}
                  <section className="space-y-4">
                    <div className="flex items-center gap-3 px-2">
                      <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 flex items-center justify-center"><UserCircle size={18} /></div>
                      <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Profil & Identitas</h3>
                    </div>

                    <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-6 shadow-sm border border-slate-100 dark:border-slate-600 space-y-6">
                      <div className="flex flex-col sm:flex-row items-center gap-6">
                        <div onClick={() => profileInputRef.current?.click()} className="w-24 h-24 rounded-[2.5rem] overflow-hidden flex items-center justify-center bg-slate-100 dark:bg-slate-700 shadow-inner group relative cursor-pointer hover:scale-105 transition-all border-4 border-white dark:border-slate-600/50">
                          {localProfile?.image ? <img src={localProfile.image} className="w-full h-full object-cover" alt="profile" /> : <span className="text-4xl">{String(localProfile?.avatar || '🌟')}</span>}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-black text-[8px] uppercase tracking-widest">Ganti</div>
                        </div>
                        <div className="flex-1 space-y-4 w-full">
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Nama Panggilan</label>
                            <input type="text" value={localProfile?.name || ''} onChange={(e) => setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, name: e.target.value } : a))} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-600 rounded-xl text-xs font-bold focus:bg-white focus:border-indigo-400 outline-none transition-all" />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Biografi Singkat</label>
                            <textarea value={localProfile?.bio || ''} onChange={(e) => setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, bio: e.target.value } : a))} rows="2" className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-600 rounded-xl text-xs resize-none focus:bg-white focus:border-indigo-400 outline-none font-serif italic text-slate-600 dark:text-slate-400"></textarea>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Tanggal Lahir</label>
                          <input type="date" value={localProfile?.birthDate || ''} onChange={(e) => setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, birthDate: e.target.value } : a))} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-600 rounded-xl text-xs font-bold focus:bg-white focus:border-indigo-400 outline-none" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Waktu Notifikasi</label>
                          <input type="time" value={localProfile?.notificationTime || '17:00'} onChange={(e) => setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, notificationTime: e.target.value } : a))} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-600 rounded-xl text-xs font-bold focus:bg-white focus:border-indigo-400 outline-none" />
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* --- KATEGORI 2: PERSONALISASI --- */}
                  <section className="space-y-4">
                    <div className="flex items-center gap-3 px-2">
                      <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-900/25 text-purple-600 flex items-center justify-center"><Palette size={18} /></div>
                      <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Tampilan & Performa</h3>
                    </div>

                    <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-6 shadow-sm border border-slate-100 dark:border-slate-600 space-y-6">

                      {/* Toggle Dark Mode */}
                      <div onClick={() => { setIsDarkMode(!isDarkMode); playSound('click', isSoundOn); }} className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${isDarkMode ? 'bg-indigo-950/50 border-indigo-500/30 hover:bg-indigo-950/70' : 'bg-slate-50 border-slate-100 hover:bg-slate-100'}`}>
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDarkMode ? 'bg-indigo-500 text-white' : 'bg-slate-200 text-slate-400'}`}>{isDarkMode ? <Moon size={18} /> : <Sun size={18} />}</div>
                          <div>
                            <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest">Mode Gelap</h4>
                            <p className="text-[9px] text-slate-400 italic">{isDarkMode ? 'Aktif — hemat mata di malam hari' : 'Nonaktif — tampilan cerah'}</p>
                          </div>
                        </div>
                        <div className={`w-10 h-5 rounded-full relative transition-all ${isDarkMode ? 'bg-indigo-500' : 'bg-slate-300'}`}><div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${isDarkMode ? 'right-1' : 'left-1'}`} /></div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1 flex justify-between">
                          <span>Mode Performa</span>
                          <span className="text-indigo-500 font-black">{perfMode === 'high' ? 'Visual Maksimal' : perfMode === 'medium' ? 'Seimbang' : 'Hemat Baterai'}</span>
                        </label>
                          <p className="text-[9px] text-slate-500 dark:text-slate-400 italic px-1 leading-relaxed">
                            {perfMode === 'high' && '✨ Semua animasi & efek visual aktif. Cocok untuk device spek tinggi.'}
                            {perfMode === 'medium' && '⚡ Animasi dikurangi 50%. Seimbang antara visual & performa.'}
                            {perfMode === 'low' && '🔋 Animasi minimal, hemat baterai. Cocok untuk device spek rendah.'}
                          </p>
                        <div className="flex bg-slate-50 dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-100 dark:border-slate-600">
                          {['high', 'medium', 'low'].map(mode => (
                            <button key={mode} onClick={() => { setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, performanceMode: mode } : a)); playSound('click', isSoundOn); }} className={`flex-1 py-2.5 text-[10px] font-black uppercase rounded-xl transition-all ${perfMode === mode ? 'bg-indigo-600 text-white shadow-lg scale-[1.02]' : 'text-slate-400 dark:text-slate-400 hover:text-slate-600'}`}>
                              {mode === 'high' ? 'Tinggi' : mode === 'medium' ? 'Sedang' : 'Rendah'}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div onClick={() => { setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, showDashboard: !a.showDashboard } : a)); playSound('click', isSoundOn); }} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-600 cursor-pointer hover:bg-slate-100 transition-all">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${localProfile?.showDashboard !== false ? 'bg-indigo-500 text-white' : 'bg-slate-200 dark:bg-[#3a4a5c] text-slate-400 dark:text-slate-400'}`}><Home size={18} /></div>
                          <div>
                            <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest">Layar Beranda</h4>
                            <p className="text-[9px] text-slate-400 dark:text-slate-400 italic">Tampilkan ringkasan hari ini</p>
                          </div>
                        </div>
                        <div className={`w-10 h-5 rounded-full relative transition-all ${localProfile?.showDashboard !== false ? 'bg-indigo-500' : 'bg-slate-300 dark:bg-slate-600'}`}><div className={`absolute top-1 w-3 h-3 bg-white dark:bg-slate-800 rounded-full transition-all ${localProfile?.showDashboard !== false ? 'right-1' : 'left-1'}`} /></div>
                      </div>

                      {/* Font Style */}
                      <div className="space-y-3">
                        <label className="text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1 flex justify-between">
                          <span>Gaya Font</span>
                          <span className="text-indigo-500">{appFont === 'sans' ? 'Sans' : appFont === 'serif' ? 'Serif' : appFont === 'mono' ? 'Mono' : 'Tulis Tangan'}</span>
                        </label>
                        <div className="flex bg-slate-50 dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-100 dark:border-slate-600">
                          {[{k:'sans',l:'Sans'},{k:'serif',l:'Serif'},{k:'mono',l:'Mono'},{k:'handwriting',l:'Tulis'}].map(f => (
                            <button key={f.k} onClick={() => { setAppFont(f.k); playSound('click', isSoundOn); }} className={`flex-1 py-2.5 text-[10px] font-black uppercase rounded-xl transition-all ${appFont === f.k ? 'bg-indigo-600 text-white shadow-lg scale-[1.02]' : 'text-slate-400 dark:text-slate-400 hover:text-slate-600'}`} style={{ fontFamily: fontFamilyMap[f.k] }}>
                              {f.l}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Ukuran Tampilan */}
                      <div className="space-y-3">
                        <label className="text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1 flex justify-between">
                          <span>Ukuran Tampilan</span>
                          <span className="text-indigo-500">{appSize === 'kecil' ? '90%' : appSize === 'sedang' ? 'Normal' : '110%'}</span>
                        </label>
                        <div className="flex bg-slate-50 dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-100 dark:border-slate-600">
                          {['kecil','sedang','besar'].map(s => (
                            <button key={s} onClick={() => { setAppSize(s); playSound('click', isSoundOn); }} className={`flex-1 py-2.5 text-[10px] font-black uppercase rounded-xl transition-all ${appSize === s ? 'bg-indigo-600 text-white shadow-lg scale-[1.02]' : 'text-slate-400 dark:text-slate-400 hover:text-slate-600'}`}>
                              {s === 'kecil' ? 'Kecil' : s === 'sedang' ? 'Sedang' : 'Besar'}
                            </button>
                          ))}
                        </div>
                      </div>

                    </div>
                  </section>
                  
                  {/* --- KATEGORI 2.1: KEAMANAN --- */}
                  <section className="space-y-4">
                    <div className="flex items-center gap-3 px-2">
                      <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-900/25 text-amber-600 flex items-center justify-center"><Lock size={18} /></div>
                      <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Privasi & Keamanan</h3>
                    </div>

                    <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-6 shadow-sm border border-slate-100 dark:border-slate-600 space-y-6">
                      <div onClick={() => { 
                        const isEnabled = !localProfile?.pinEnabled;
                        setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, pinEnabled: isEnabled } : a));
                        playSound('click', isSoundOn);
                      }} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-600 cursor-pointer hover:bg-slate-100 transition-all">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${localProfile?.pinEnabled ? 'bg-amber-500 text-white' : 'bg-slate-200 dark:bg-[#3a4a5c] text-slate-400 dark:text-slate-400'}`}><ShieldCheck size={18} /></div>
                          <div>
                            <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest">Kunci Diary (PIN)</h4>
                            <p className="text-[9px] text-slate-400 dark:text-slate-400 italic">Gunakan PIN untuk membuka aplikasi</p>
                          </div>
                        </div>
                        <div className={`w-10 h-5 rounded-full relative transition-all ${localProfile?.pinEnabled ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-600'}`}><div className={`absolute top-1 w-3 h-3 bg-white dark:bg-slate-800 rounded-full transition-all ${localProfile?.pinEnabled ? 'right-1' : 'left-1'}`} /></div>
                      </div>

                      {localProfile?.pinEnabled && (
                        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3 p-4 bg-amber-50/50 dark:bg-amber-900/25 rounded-2xl border border-amber-100">
                          <label className="text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Atur PIN (4 Digit)</label>
                          <div className="flex gap-3">
                            <input 
                              type="password" 
                              maxLength="4" 
                              placeholder="----"
                              value={localProfile?.pin || ''} 
                              onChange={(e) => {
                                const val = e.target.value.replace(/[^0-9]/g, '');
                                setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, pin: val } : a));
                              }} 
                              className="flex-1 p-3 bg-white dark:bg-slate-800 border border-amber-200 rounded-xl text-center text-lg font-black tracking-[0.5em] outline-none focus:border-amber-500" 
                            />
                            <div className="w-12 h-12 bg-white dark:bg-slate-800 border border-amber-200 rounded-xl flex items-center justify-center text-amber-500">
                              <Key size={20} />
                            </div>
                          </div>
                          <p className="text-[8px] text-amber-600 font-bold uppercase text-center tracking-tighter italic">*Pastikan kamu mengingat PIN ini!</p>
                        </motion.div>
                      )}
                    </div>
                  </section>


                  {/* --- KATEGORI 2.5: PEMBERITAHUAN --- */}
                  <section className="space-y-4">
                    <div className="flex items-center gap-3 px-2">
                      <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-900/25 text-rose-600 flex items-center justify-center"><Bell size={18} /></div>
                      <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Pemberitahuan & Kabar</h3>
                    </div>

                    <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-6 shadow-sm border border-slate-100 dark:border-slate-600 space-y-4">
                      <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-600">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${localProfile?.notificationsEnabled !== false ? 'bg-rose-500 text-white' : 'bg-slate-200 dark:bg-[#3a4a5c] text-slate-400 dark:text-slate-400'}`}><Bell size={18} /></div>
                          <div>
                            <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest">Aktifkan Notifikasi</h4>
                            <p className="text-[9px] text-slate-400 dark:text-slate-400 italic">Terima pengingat tugas & kabar</p>
                          </div>
                        </div>
                        <div onClick={() => { setAccounts(prev => prev.map(a => a.id === activeAccountId ? { ...a, notificationsEnabled: !a.notificationsEnabled } : a)); playSound('click', isSoundOn); }} className={`w-10 h-5 rounded-full relative transition-all cursor-pointer ${localProfile?.notificationsEnabled !== false ? 'bg-rose-500' : 'bg-slate-300 dark:bg-slate-600'}`}><div className={`absolute top-1 w-3 h-3 bg-white dark:bg-slate-800 rounded-full transition-all ${localProfile?.notificationsEnabled !== false ? 'right-1' : 'left-1'}`} /></div>
                      </div>

                      <button
                        onClick={async () => {
                          if (window.Capacitor && window.Capacitor.isNativePlatform()) {
                            const { LocalNotifications } = await import(/* @vite-ignore */ '@capacitor/local-notifications');
                            await LocalNotifications.schedule({
                              notifications: [{
                                id: 999,
                                title: "My Story Book 🔔",
                                body: "Sistem notifikasi Anda berfungsi dengan baik! ✨",
                                schedule: { at: new Date(Date.now() + 1000) },
                                sound: 'notification.mp3',
                                channelId: 'mystorybook_alerts'
                              }]
                            });
                          } else {
                            setActiveNotifications(prev => [{ id: 'test-' + Date.now(), title: "Notifikasi Aktif!", message: "Sistem notifikasi aplikasi sudah berjalan.", icon: "✅" }, ...prev]);
                          }
                          playSound('success', isSoundOn);
                          showToast("Notifikasi tes terkirim!");
                        }}
                        className="w-full py-4 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 border border-indigo-100 rounded-2xl text-[9px] font-black uppercase tracking-widest hover:bg-indigo-100 transition-all flex items-center justify-center gap-2 shadow-sm"
                      >
                        <Bell size={14} /> Tes Notifikasi Mobile
                      </button>
                    </div>
                  </section>

                  {/* --- KATEGORI 3: WIDGET (BARU) --- */}
                  <section className="space-y-4">
                    <div className="flex items-center gap-3 px-2">
                      <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-900/25 text-amber-600 flex items-center justify-center"><LayoutGrid size={18} /></div>
                      <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Pusat Kontrol Widget</h3>
                    </div>

                    <div className="bg-gradient-to-br from-indigo-600 to-slate-800 rounded-[2.5rem] p-6 shadow-xl text-white space-y-6 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 dark:bg-slate-800 rounded-bl-full -mr-10 -mt-10"></div>

                      <div className="relative z-10">
                        <h4 className="text-sm font-black uppercase tracking-widest mb-1 flex items-center gap-2">Widget Beranda HP <span className="bg-amber-400 text-slate-900 dark:text-slate-100 text-[8px] px-2 py-0.5 rounded-full">INSTAN</span></h4>
                        <p className="text-[10px] text-white/70 italic leading-relaxed">Pasang widget secara otomatis tanpa ribet.</p>
                      </div>

                      <div className="grid grid-cols-1 gap-3 relative z-10">
                        <button
                          onClick={async () => {
                            playSound('success', isSoundOn);
                            try {
                              if (window.AndroidBridge?.requestAddWidget) {
                                window.AndroidBridge.requestAddWidget();
                              } else if (window.Capacitor?.isNativePlatform()) {
                                await AndroidWidgetBridge.requestAddWidget();
                              } else {
                                showToast("Fitur instan hanya tersedia di Android.");
                              }
                            } catch (err) {
                              console.error("Widget request failed:", err);
                              showToast("Fitur instan tidak didukung di perangkat ini.");
                            }
                          }}
                          className="w-full py-4 bg-white dark:bg-slate-800 text-indigo-600 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
                        >
                          <Rocket size={16} /> Pasang Widget Sekarang
                        </button>

                        <details className="p-4 bg-black/20 rounded-2xl border border-white/10 dark:border-slate-600/50 group">
                          <summary className="text-[9px] font-black uppercase flex items-center justify-between cursor-pointer list-none">
                            <span className="flex items-center gap-2"><Info size={12} /> Bantuan Pasang Manual</span>
                            <ChevronDown size={12} className="group-open:rotate-180 transition-transform" />
                          </summary>
                          <ol className="text-[10px] text-white/80 space-y-1.5 list-decimal pl-4 mt-4">
                            <li>Tekan lama area kosong di Beranda HP.</li>
                            <li>Pilih menu <span className="font-bold text-white">Widget</span>.</li>
                            <li>Cari <span className="font-bold text-white">My Story Book</span>.</li>
                            <li>Pilih <span className="font-bold text-amber-300">Jejak Hari Ini</span>.</li>
                          </ol>
                        </details>
                      </div>
                    </div>
                  </section>

                  {/* --- KATEGORI 4: DATA & KEAMANAN --- */}
                  <section className="space-y-4">
                    <div className="flex items-center gap-3 px-2">
                      <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-[#3a4a5c] text-slate-700 dark:text-slate-300 flex items-center justify-center"><Lock size={18} /></div>
                      <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Keamanan & Data</h3>
                    </div>

                    <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-6 shadow-sm border border-slate-100 dark:border-slate-600 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button onClick={exportData} className="py-4 bg-slate-800 dark:bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 shadow-md"><Download size={14} /> Buat Cadangan</button>
                        <label className="py-4 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer active:scale-95"><Upload size={14} /> Pulihkan Data Cadangan <input type="file" accept=".json" onChange={importData} className="hidden" /></label>
                      </div>

                      {window.Capacitor && window.Capacitor.isNativePlatform() && (
                        <div className="space-y-3">
                          <button
                            onClick={async () => {
                              showToast("Mencoba pemulihan...");
                              try {
                                const { Preferences } = await import('@capacitor/preferences');
                                const keysToTry = ['local_accounts_v2', 'local_accounts', 'active_account_id_v2', 'life_memories_default', 'life_notes_default', 'life_reminders_default', 'life_timetable_default'];
                                let found = 0;
                                for (const k of keysToTry) {
                                  const { value } = await Preferences.get({ key: k });
                                  if (value) { localStorage.setItem(k, value); found++; }
                                }
                                if (found > 0) { showToast("Data dipulihkan. Memuat ulang..."); setTimeout(() => window.location.reload(), 1000); }
                                else { showToast("Data native tidak ditemukan."); }
                              } catch { showToast("Gagal akses storage."); }
                            }}
                            className="w-full py-4 bg-amber-50 dark:bg-amber-900/25 text-amber-600 border border-amber-200 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2"
                          >
                            <RefreshCw size={14} /> Pemulihan Darurat (Native)
                          </button>

                          <button
                            onClick={() => {
                              playSound('success', isSoundOn, '🔔');
                              setActiveNotifications(prev => [{
                                id: 'test-' + Date.now(),
                                type: 'info',
                                title: 'Uji Coba Notifikasi',
                                message: 'Ini adalah pratinjau sistem notifikasi My Story Book. Semuanya berfungsi!',
                                icon: '✨'
                              }, ...prev]);
                              showToast("Notifikasi tes terkirim!");
                            }}
                            className="w-full py-4 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 border border-indigo-200 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2"
                          >
                            <Bell size={14} /> Tes Notifikasi In-App
                          </button>
                        </div>
                      )}

                      <div className="pt-4 border-t border-slate-50 space-y-4">
                        <div className="flex justify-between items-center">
                          <h4 className="text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-widest">Manajemen Akun Lokal</h4>
                          <button onClick={handleCreateAccount} className="text-indigo-600 text-[10px] font-black uppercase flex items-center gap-1 hover:underline"><UserPlus size={12} /> Tambah</button>
                        </div>
                        <div className="space-y-2">
                          {accounts.map(acc => (
                            <div key={acc.id} className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${acc.id === activeAccountId ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-100' : 'bg-slate-50 dark:bg-slate-800 border-transparent hover:border-slate-200'}`}>
                              <div onClick={() => { setActiveAccountId(acc.id); playSound('click', isSoundOn); }} className="flex items-center gap-3 cursor-pointer flex-1">
                                <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center text-xl shadow-sm border border-slate-100 dark:border-slate-600">{acc.image ? <img src={acc.image} className="w-full h-full object-cover" /> : acc.avatar}</div>
                                <div className="truncate text-left"><p className="text-xs font-black text-slate-700 dark:text-slate-300 truncate">{acc.name}</p><p className="text-[8px] text-slate-400 dark:text-slate-400 uppercase tracking-widest">Akun {acc.id === activeAccountId ? 'Aktif' : 'Lokal'}</p></div>
                              </div>
                              {acc.id !== activeAccountId && <button onClick={() => handleDeleteAccount(acc.id)} className="p-2 text-slate-300 hover:text-red-500"><Trash2 size={14} /></button>}
                            </div>
                          ))}
                        </div>

                        <button 
                          onClick={() => {
                            if (confirm("Apakah Anda yakin ingin mengulang perkenalan aplikasi? Data Anda akan tetap aman.")) {
                              localStorage.removeItem('story_book_onboarding');
                              window.location.reload();
                            }
                          }}
                          className="w-full py-3 bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-400 rounded-xl text-[8px] font-black uppercase tracking-widest border border-dashed border-slate-200 dark:border-slate-600 hover:bg-slate-100 hover:text-slate-600 transition-all"
                        >
                          Mulai Ulang Konfigurasi Perkenalan
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* --- KATEGORI 5: SISTEM & PEMBARUAN --- */}
                  <section className="space-y-4">
                    <div className="flex items-center gap-3 px-2">
                      <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 flex items-center justify-center"><Info size={18} /></div>
                      <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Sistem & Aplikasi</h3>
                    </div>

                    <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-6 shadow-sm border border-slate-100 dark:border-slate-600 space-y-4">
                      <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-600">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-indigo-500 text-white flex items-center justify-center shadow-md shadow-indigo-100"><Rocket size={18} /></div>
                          <div>
                            <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest">Versi Aplikasi</h4>
                            <p className="text-[10px] text-slate-400 dark:text-slate-400 font-bold">Build v{APP_VERSION}</p>
                          </div>
                        </div>
                        <button 
                          onClick={() => { checkAppUpdateManual(true); playSound('click', isSoundOn); }}
                          className="px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl text-[9px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center gap-2"
                        >
                          <RefreshCw size={12} className="text-indigo-500" /> Cek Update
                        </button>
                      </div>
                      
                      <p className="text-[9px] text-center text-slate-300 font-black uppercase tracking-[0.3em] pt-2">My Story Book • Dibuat dengan ❤️</p>
                    </div>
                  </section>

                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
  );
}
