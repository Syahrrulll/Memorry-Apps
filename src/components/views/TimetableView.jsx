import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cardVariants } from '../../lib/animations.js';
import { Calendar, Plus, Bell, CheckCircle2, Check, Clock, Trash2, Edit, Coffee, MapPin } from 'lucide-react';
import { playSound } from '../../lib/sound.js';

// TimetableView — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function TimetableView({ p }) {
  const { theme, setAgendaSubTab, agendaSubTab, setEntryType, setIsModalOpen, isSoundOn, reminders, getDaysLeft, toggleReminder, handleEdit, requestDelete, daysOfWeek, setActiveTimetableDay, activeTimetableDay, timetable, setTimetable, syncWidgetDataImmediately } = p;
  return (
    <>
<motion.div variants={cardVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-2">
                <div className="space-y-4 flex-1">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 sm:p-3 rounded-2xl ${theme.accent} text-white shadow-lg`}>
                      <Calendar size={20} className="sm:w-6 sm:h-6" />
                    </div>
                    <h2 className="text-xl sm:text-3xl font-black font-serif text-slate-800 dark:text-slate-200 uppercase tracking-tight">Agenda & Rencana</h2>
                  </div>
                  <div className="flex bg-slate-100/80 dark:bg-slate-700 p-1.5 rounded-2xl w-full sm:max-w-xs border border-slate-200 dark:border-slate-600">
                    <button onClick={() => setAgendaSubTab('tasks')} className={`flex-1 py-3 sm:py-2 rounded-xl text-[11px] sm:text-[10px] font-black uppercase tracking-widest transition-all ${agendaSubTab === 'tasks' ? 'bg-white dark:bg-slate-800 text-indigo-600 shadow-md' : 'text-slate-400 dark:text-slate-400'}`}>Tugas</button>
                    <button onClick={() => setAgendaSubTab('schedule')} className={`flex-1 py-3 sm:py-2 rounded-xl text-[11px] sm:text-[10px] font-black uppercase tracking-widest transition-all ${agendaSubTab === 'schedule' ? 'bg-white dark:bg-slate-800 text-indigo-600 shadow-md' : 'text-slate-400 dark:text-slate-400'}`}>Jadwal</button>
                  </div>
                </div>
                <div className="flex w-full md:w-auto">
                  <button onClick={() => { setEntryType(agendaSubTab === 'tasks' ? 'reminder' : 'schedule'); setIsModalOpen(true); playSound('open', isSoundOn); }} className={`w-full md:w-auto px-8 py-4 ${theme.accent} text-white rounded-[1.8rem] font-black text-xs uppercase tracking-widest shadow-xl flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-95`}>
                    <Plus size={18} /> {agendaSubTab === 'tasks' ? 'Tambah Tugas' : 'Tambah Jadwal'}
                  </button>
                </div>
              </motion.div>

              <AnimatePresence mode="wait">
                {agendaSubTab === 'tasks' ? (
                  <motion.div key="tasks-view" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6">
                    <div className="flex items-center justify-between px-2">
                      <h3 className="text-xs font-black text-slate-400 dark:text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2"><Bell size={14} /> Daftar Tugas Pengingat</h3>
                      <span className="text-[10px] font-bold bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 px-3 py-1 rounded-full border border-indigo-100">{(reminders || []).filter(r => !r.completed).length} AKTIF</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {(reminders || []).length === 0 ? (
                        <div className="col-span-full bg-white/40 dark:bg-slate-800 border border-dashed border-white/60 dark:border-slate-600/50 rounded-[3rem] p-16 text-center">
                          <CheckCircle2 size={64} className="mx-auto mb-4 text-emerald-400 opacity-40" />
                          <h4 className="text-xl font-serif font-black text-slate-400 dark:text-slate-400">Semua Tugas Selesai!</h4>
                          <p className="text-xs text-slate-400 dark:text-slate-400 italic mt-2">"Waktunya bersantai dan menikmati momen."</p>
                        </div>
                      ) : (
                        (reminders || []).sort((a, b) => (a.completed === b.completed) ? new Date(a.deadline) - new Date(b.deadline) : (a.completed ? 1 : -1)).map((r) => {
                          const daysLeft = getDaysLeft(r.deadline);
                          const isOverdue = daysLeft < 0 && !r.completed;
                          const isUrgent = daysLeft >= 0 && daysLeft <= 3 && !r.completed;
                          return (
                            <motion.div layout key={r.id} onClick={() => toggleReminder(r.id)} className={`group p-6 rounded-[2.5rem] border transition-all cursor-pointer shadow-sm relative overflow-hidden ${r.completed ? 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-600 opacity-60' : 'bg-white dark:bg-slate-800 border-white dark:border-slate-600/50 hover:shadow-xl hover:-translate-y-1'}`}>
                              <div className="flex items-start gap-4 mb-4">
                                <div className={`mt-1 w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all ${r.completed ? `bg-indigo-500 border-indigo-500 dark:border-indigo-500 text-white` : isOverdue ? 'border-red-400 bg-red-50 dark:bg-red-900/25' : 'border-slate-200 dark:border-slate-600'}`}>
                                  {r.completed && <Check size={14} strokeWidth={4} />}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h4 className={`font-black text-sm uppercase tracking-tight ${r.completed ? 'line-through text-slate-400 dark:text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>{String(r.title)}</h4>
                                  <p className="text-[10px] text-slate-400 dark:text-slate-400 font-bold flex items-center gap-1 mt-1"><Clock size={10} /> {r.time || '09:00'} - {new Date(r.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</p>
                                </div>
                                {r.isAlarm && !r.completed && <div className="animate-pulse"><Bell size={16} className="text-amber-500" /></div>}
                              </div>
                              <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                                <span className={`text-[9px] font-black px-2 py-0.5 rounded-lg uppercase tracking-widest ${isOverdue ? 'text-red-500' : isUrgent ? 'text-amber-500' : 'text-indigo-500'}`}>
                                  {r.completed ? (
                                    <span className="text-[7px] text-slate-300 flex items-center gap-1"><Trash2 size={8} /> Auto-hapus 3 hari</span>
                                  ) : (
                                    isOverdue ? 'TERLEWAT' : daysLeft === 0 ? 'HARI INI' : `${daysLeft} HARI LAGI`
                                  )}
                                </span>
                                <div className="flex gap-1">
                                  <button onClick={(e) => { e.stopPropagation(); handleEdit(r); }} className="p-2 text-slate-300 hover:text-indigo-500"><Edit size={14} /></button>
                                  <button onClick={(e) => requestDelete(e, r.id, 'reminder')} className="p-2 text-slate-300 hover:text-red-500"><Trash2 size={14} /></button>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div key="schedule-view" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-2">
                      <h3 className="text-xs font-black text-slate-400 dark:text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2"><Clock size={14} /> Jadwal Rutin Mingguan</h3>
                      <div className="flex bg-slate-100 dark:bg-slate-700 p-1 rounded-xl overflow-x-auto hide-scrollbar border border-slate-200 dark:border-slate-600">
                        {daysOfWeek.map(day => (
                          <button key={day} onClick={() => setActiveTimetableDay(day)} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTimetableDay === day ? 'bg-white dark:bg-slate-800 text-indigo-600 shadow-sm' : 'text-slate-400 dark:text-slate-400 hover:text-slate-600'}`}>{day.substring(0, 3)}</button>
                        ))}
                      </div>
                    </div>
                    <div className="bg-white/60 dark:bg-slate-800 backdrop-blur-md rounded-[3rem] p-8 border border-white/50 dark:border-slate-600/50 shadow-sm min-h-[400px]">
                      <div className="relative pl-8 border-l-4 border-slate-100 dark:border-slate-600 space-y-8 py-4">
                        {(!timetable || timetable.filter(t => t.day === activeTimetableDay).length === 0) ? (
                          <div className="py-20 text-center opacity-40">
                            <Coffee size={48} className="mx-auto mb-4 text-slate-300" />
                            <p className="text-lg font-serif italic text-slate-400 dark:text-slate-400">Hari {activeTimetableDay} yang tenang...<br />Belum ada jadwal rutin.</p>
                          </div>
                        ) : (
                          (timetable || []).filter(t => t.day === activeTimetableDay).sort((a, b) => a.timeStart.localeCompare(b.timeStart)).map((t, idx) => (
                            <div key={t.id} className="relative">
                              <div className={`absolute -left-[38px] top-4 w-5 h-5 rounded-full border-4 border-white dark:border-slate-600/50 shadow-md cursor-pointer transition-all flex items-center justify-center ${t.completed ? 'bg-emerald-500' : idx % 2 === 0 ? 'bg-indigo-500' : 'bg-rose-500'}`}
                                onClick={() => { 
                                  const updated = timetable.map(s => s.id === t.id ? { ...s, completed: !s.completed } : s);
                                  setTimetable(updated); 
                                  playSound('click', isSoundOn); 
                                  
                                  // Sinkronisasi instan ke widget!
                                  syncWidgetDataImmediately(reminders, updated);
                                }}
                              >
                                {t.completed && <Check size={10} className="text-white" strokeWidth={5} />}
                              </div>
                              <div className={`rounded-[2rem] p-6 border border-slate-100 dark:border-slate-600 shadow-sm hover:shadow-xl transition-all group flex items-center justify-between gap-6 ${t.completed ? 'bg-slate-50/80 dark:bg-slate-800 opacity-60' : 'bg-white dark:bg-slate-800'}`}>
                                <div className="flex items-center gap-6 flex-1 min-w-0">
                                  <div className={`w-20 h-20 rounded-[1.5rem] flex flex-col items-center justify-center border shadow-inner shrink-0 ${t.completed ? 'bg-emerald-50 dark:bg-emerald-900/25 border-emerald-100 text-emerald-600' : idx % 2 === 0 ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-100 text-indigo-600' : 'bg-rose-50 dark:bg-rose-900/25 border-rose-100 text-rose-600'}`}>
                                    <span className="text-xs font-black">{t.timeStart}</span>
                                    <div className="w-6 h-[2px] bg-current opacity-20 my-1" />
                                    <span className="text-[10px] font-bold opacity-60">{t.timeEnd}</span>
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h4 className={`font-black text-slate-800 dark:text-slate-200 text-xl uppercase tracking-tight truncate ${t.completed ? 'line-through opacity-50' : ''}`}>{t.title}</h4>
                                    <p className="text-xs font-bold text-slate-400 dark:text-slate-400 flex items-center gap-2 mt-2"><MapPin size={14} className="text-slate-300" /> {t.location || 'Tanpa Lokasi'}</p>
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <button onClick={() => handleEdit(t)} className="p-3 text-slate-300 hover:text-indigo-500 transition-all"><Edit size={18} /></button>
                                  <button onClick={(e) => requestDelete(e, t.id, 'schedule')} className="p-3 text-slate-300 hover:text-red-500 transition-all"><Trash2 size={18} /></button>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
                </AnimatePresence>
    </>
  );
}
