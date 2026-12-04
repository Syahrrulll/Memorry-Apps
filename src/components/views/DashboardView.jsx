import React from 'react';
import { motion } from 'framer-motion';
import { getAnimProps } from '../../lib/animations.js';
import { getGreetingData } from '../../lib/utils.js';
import { playSound } from '../../lib/sound.js';
import { Plus, Edit, Calendar, Coffee, MapPin, Bell, CheckCircle, Heart, Lock, Target, Sparkles } from 'lucide-react';

// DashboardView — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function DashboardView({ p }) {
  const { timetable, reminders, memories, perfMode, themeGradientFrom, theme, latestMood, localProfile, personalSuggestion, setEntryType, setIsModalOpen, isSoundOn, setActiveTab, setAgendaSubTab, getDaysLeft, notes, timeCapsules, bucketList, setReminders, showToast, syncWidgetDataImmediately, setSelectedItem, setIsDetailOpen } = p;

  const todaysSchedule = (timetable || []).filter(t => t.day === new Date().toLocaleDateString('id-ID', { weekday: 'long' }));
  const activeReminders = (reminders || []).filter(r => !r.completed);
  const recentMemories = (memories || []).slice(0, 3);

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-10">
      {/* Banner Utama */}
        <motion.div {...getAnimProps(perfMode, { opacity: 0, y: 20 }, { opacity: 1, y: 0 }, {})} className={`bg-gradient-to-br ${themeGradientFrom} to-slate-900 p-6 sm:p-12 rounded-[2rem] sm:rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden group border border-white/20 dark:border-slate-600/50`}>
          <div className={`absolute -top-20 -right-20 w-64 h-64 rounded-full blur-[80px] opacity-40 mix-blend-screen transition-all duration-300 ${theme.orb1}`}></div>
          <div className={`absolute -bottom-20 -left-20 w-64 h-64 rounded-full blur-[80px] opacity-30 mix-blend-screen transition-all duration-300 ${theme.orb2}`}></div>
          <div className="absolute right-8 top-1/2 -translate-y-1/2 text-[12rem] opacity-[0.05] select-none pointer-events-none group-hover:scale-110 group-hover:rotate-12 transition-all duration-300">{String(latestMood)}</div>

        <div className="relative z-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
              <motion.div {...getAnimProps(perfMode, { scale: 0.8 }, { scale: 1 }, {})} className="w-24 h-24 rounded-[2rem] overflow-hidden border-4 border-white/30 dark:border-slate-600/50 shadow-xl shrink-0">
              {localProfile?.image ? <img src={localProfile.image} className="w-full h-full object-cover" alt="profile" /> : <div className="w-full h-full bg-white/20 dark:bg-slate-800 flex items-center justify-center text-4xl">{String(localProfile?.avatar || '🌟')}</div>}
            </motion.div>
            <div className="text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                <span className="text-3xl drop-shadow-lg animate-bounce-slow">{getGreetingData().icon}</span>
                <h2 className="text-3xl sm:text-4xl font-serif font-black drop-shadow-md">{getGreetingData().text}, {String(localProfile.name)}!</h2>
              </div>
              <p className="text-white/80 text-sm sm:text-lg italic font-medium leading-relaxed max-w-2xl">"{String(personalSuggestion.text)}"</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <button onClick={() => { setEntryType('memory'); setIsModalOpen(true); playSound('open', isSoundOn); }} className="px-6 py-3.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-50 rounded-2xl text-[10px] sm:text-xs font-black tracking-widest uppercase transition-all shadow-xl active:scale-95 flex items-center gap-2 group/btn"><Plus size={16} /> <span>Momen Baru</span></button>
            <button onClick={() => { setEntryType('note'); setIsModalOpen(true); playSound('open', isSoundOn); }} className="px-6 py-3.5 bg-white/10 dark:bg-slate-800 hover:bg-white/20 text-white rounded-2xl text-[10px] sm:text-xs font-black tracking-widest uppercase transition-all border border-white/20 dark:border-slate-600/50 backdrop-blur-md active:scale-95 flex items-center gap-2"><Edit size={16} /> <span>Tulis Catatan</span></button>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Ringkasan Hari Ini */}
        <div className="lg:col-span-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Widget Agenda */}
              <motion.div {...getAnimProps(perfMode, { opacity: 0, x: -20 }, { opacity: 1, x: 0 }, { delay: 0.1 })} className="bg-white/60 dark:bg-slate-800 backdrop-blur-md rounded-[2.5rem] p-6 sm:p-8 border border-white/50 dark:border-slate-600/50 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-slate-400 dark:text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2"><Calendar size={14} /> Agenda Hari Ini</h3>
                <button onClick={() => setActiveTab('timetable')} className="text-[10px] font-black text-indigo-500 hover:underline">LIHAT SEMUA</button>
              </div>
              <div className="space-y-4">
                {todaysSchedule.length === 0 ? (
                  <div className="py-10 text-center opacity-40">
                    <Coffee size={32} className="mx-auto mb-2 text-slate-300" />
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-400 italic">Tidak ada jadwal rutin hari ini.</p>
                  </div>
                ) : (
                  todaysSchedule.slice(0, 3).map((t, idx) => (
                      <motion.div {...getAnimProps(perfMode, { opacity: 0, y: 10 }, { opacity: 1, y: 0 }, { delay: 0.2 + idx * 0.1 })} key={t.id} className="flex items-center gap-4 p-3 bg-white/50 dark:bg-slate-800 rounded-2xl border border-white/50 dark:border-slate-600/50 hover:bg-white transition-colors">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-[10px] ${idx % 2 === 0 ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600' : 'bg-rose-50 dark:bg-rose-900/25 text-rose-600'}`}>{t.timeStart}</div>
                      <div className="flex-1 min-w-0">
                        <p className="font-black text-slate-800 dark:text-slate-200 text-xs truncate uppercase tracking-tight">{t.title}</p>
                        <p className="text-[9px] text-slate-400 dark:text-slate-400 font-bold flex items-center gap-1 mt-0.5"><MapPin size={8} /> {t.location || 'Tanpa Lokasi'}</p>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>

            {/* Widget Tugas */}
              <motion.div {...getAnimProps(perfMode, { opacity: 0, x: 20 }, { opacity: 1, x: 0 }, { delay: 0.2 })} className="bg-white/60 dark:bg-slate-800 backdrop-blur-md rounded-[2.5rem] p-6 sm:p-8 border border-white/50 dark:border-slate-600/50 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-slate-400 dark:text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2"><Bell size={14} /> Tugas Prioritas</h3>
                <button onClick={() => { setActiveTab('timetable'); setAgendaSubTab('tasks'); }} className="text-[10px] font-black text-indigo-500 hover:underline">KELOLA</button>
              </div>
              <div className="space-y-4">
                {activeReminders.length === 0 ? (
                  <div className="py-10 text-center opacity-40">
                    <CheckCircle size={32} className="mx-auto mb-2 text-emerald-400" />
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-400 italic">Semua tugas sudah beres!</p>
                  </div>
                ) : (
                  activeReminders.slice(0, 3).map((r, idx) => (
                      <motion.div {...getAnimProps(perfMode, { opacity: 0, y: 10 }, { opacity: 1, y: 0 }, { delay: 0.3 + idx * 0.1 })} key={r.id} className="flex items-center gap-4 p-3 bg-white/50 dark:bg-slate-800 rounded-2xl border border-white/50 dark:border-slate-600/50 hover:bg-white transition-colors">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-lg">{r.isAlarm ? '🚨' : '⏰'}</div>
                      <div className="flex-1 min-w-0">
                        <p className="font-black text-slate-800 dark:text-slate-200 text-xs truncate uppercase tracking-tight">{r.title}</p>
                        <p className={`text-[9px] font-black uppercase tracking-widest mt-0.5 ${getDaysLeft(r.deadline) <= 1 ? 'text-rose-500' : 'text-indigo-500'}`}>
                          {getDaysLeft(r.deadline) === 0 ? 'HARI INI' : getDaysLeft(r.deadline) < 0 ? 'TERLEWAT' : `${getDaysLeft(r.deadline)} HARI LAGI`}
                        </p>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          </div>

          {/* Statistik Cepat */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Momen', value: memories.length, icon: Heart, color: 'text-rose-500' },
              { label: 'Catatan', value: notes.length, icon: Edit, color: 'text-indigo-500' },
              { label: 'Kapsul', value: timeCapsules.length, icon: Lock, color: 'text-amber-500' },
              { label: 'Impian', value: bucketList.length, icon: Target, color: 'text-teal-500' }
            ].map((stat, idx) => (
                <motion.div {...getAnimProps(perfMode, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1 }, { delay: 0.4 + idx * 0.05 })} key={stat.label} className="bg-white/40 dark:bg-slate-800 hover:bg-white/60 p-4 rounded-3xl border border-white/30 dark:border-slate-600/50 text-center transition-all cursor-default">
                <p className="text-[8px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-2xl font-serif font-black text-slate-800 dark:text-slate-200">{stat.value}</p>
              </motion.div>
            ))}
          </div>

          {/* Widget Countdown Acara */}
            <motion.div {...getAnimProps(perfMode, { opacity: 0, y: 20 }, { opacity: 1, y: 0 }, { delay: 0.5 })} className="bg-white/60 dark:bg-slate-800 backdrop-blur-md rounded-[2.5rem] p-6 sm:p-8 border border-white/50 dark:border-slate-600/50 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-teal-100 dark:bg-teal-900/25 text-teal-600 flex items-center justify-center"><Target size={18} /></div>
                <h3 className="text-xs font-black text-slate-400 dark:text-slate-400 uppercase tracking-[0.2em]">Hitung Mundur Acara</h3>
              </div>
              <button onClick={() => { setEntryType('reminder'); setIsModalOpen(true); playSound('open', isSoundOn); }} className="p-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-all flex items-center gap-2">
                <Plus size={14} /> <span className="text-[9px] font-black uppercase">TAMBAH ACARA</span>
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reminders.filter(r => !r.completed && r.deadline).length === 0 ? (
                <div className="col-span-full py-10 text-center bg-white/30 dark:bg-slate-800 rounded-3xl border border-dashed border-slate-200 dark:border-slate-600">
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-400 italic">Belum ada tugas/acara dengan deadline? Yuk tambah!</p>
                </div>
              ) : (
                reminders
                  .filter(r => !r.completed && r.deadline)
                  .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
                  .slice(0, 4)
                  .map((r, idx) => {
                    const days = getDaysLeft(r.deadline);
                    return (
                      <motion.div 
                        key={r.id} 
                          {...getAnimProps(perfMode, { opacity: 0, x: -10 }, { opacity: 1, x: 0 }, { delay: 0.6 + idx * 0.1 })}
                        className="p-4 bg-white/50 dark:bg-slate-800 rounded-2xl border border-white/50 dark:border-slate-600/50 flex items-center justify-between group hover:bg-white transition-all shadow-sm"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-black ${days <= 0 ? 'bg-rose-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-400'}`}>
                            <span className="text-sm">{days <= 0 ? '🎉' : days}</span>
                            <span className="text-[7px] uppercase -mt-1">{days === 1 ? 'Hari' : days <= 0 ? 'Hari Ini' : 'Hari'}</span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight truncate">{r.title}</p>
                            <p className="text-[9px] text-slate-400 dark:text-slate-400 font-bold">{new Date(r.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                          </div>
                        </div>
                          <div className="flex items-center gap-1">
                             <button 
                               onClick={() => { 
                                const updated = reminders.map(item => item.id === r.id ? {...item, completed: true, completedAt: Date.now()} : item);
                                setReminders(updated); 
                                playSound('success', isSoundOn); 
                                showToast('Tugas selesai! 🎉');
                                
                                // Sinkronisasi instan ke widget!
                                syncWidgetDataImmediately(updated);
                              }} 
                               className="p-2 bg-emerald-50 dark:bg-emerald-900/25 text-emerald-500 hover:bg-emerald-500 hover:text-white rounded-xl transition-all hover:scale-110 active:scale-95 border border-emerald-200 shadow-sm"
                               title="Tandai Selesai"
                             >
                               <CheckCircle size={16} />
                             </button>
                        </div>
                      </motion.div>
                    );
                  })
              )}
            </div>
          </motion.div>
        </div>

        {/* Sisi Kanan: Momen Terbaru */}
        <div className="lg:col-span-4 space-y-6">
          <h3 className="text-xs font-black text-slate-400 dark:text-slate-400 uppercase tracking-[0.2em] px-2 flex items-center gap-2"><Sparkles size={14} /> Baru Saja Terjadi</h3>
          <div className="space-y-4">
            {recentMemories.length === 0 ? (
              <div className="bg-white/40 dark:bg-slate-800 rounded-[2rem] p-10 text-center border border-dashed border-white/60 dark:border-slate-600/50">
                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-400 italic">Belum ada momen tercatat.</p>
              </div>
            ) : (
              recentMemories.map((m, idx) => (
                    <motion.div {...getAnimProps(perfMode, { opacity: 0, x: 20 }, { opacity: 1, x: 0 }, { delay: 0.5 + idx * 0.1 })} key={m.id} onClick={() => { setSelectedItem(m); setIsDetailOpen(true); playSound('open', isSoundOn); }} className="group relative rounded-[2rem] overflow-hidden bg-slate-900 aspect-[4/3] cursor-pointer shadow-lg hover:shadow-2xl transition-all duration-200">
                    <img src={m.image || m.media?.[0]?.thumbnail} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300" alt={m.title} />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-90"></div>
                  <div className="absolute bottom-5 left-5 right-5">
                    <p className="text-[8px] font-black text-indigo-400 uppercase tracking-widest mb-1">{m.category}</p>
                    <h4 className="text-white font-black text-sm uppercase tracking-tight line-clamp-1">{m.title}</h4>
                  </div>
                  <div className="absolute top-4 right-4 w-10 h-10 bg-white/90 dark:bg-slate-800 backdrop-blur-md rounded-xl flex items-center justify-center text-xl shadow-lg border border-white/40 dark:border-slate-600/50 group-hover:scale-110 group-hover:rotate-6 transition-all">{m.mood}</div>
                </motion.div>
              ))
            )}
            <button onClick={() => setActiveTab('timeline')} className="w-full py-4 bg-slate-100/50 dark:bg-slate-700 hover:bg-slate-200 text-slate-600 dark:text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all border border-white/40 dark:border-slate-600/50">Lihat Arsip Lengkap</button>
          </div>
        </div>
      </div>
    </div>
  );

}
