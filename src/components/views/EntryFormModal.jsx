import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X, PlayCircle, Plus, Film, Type, Palette, Undo, Check, Save } from 'lucide-react';
import { playSound } from '../../lib/sound.js';

// EntryFormModal — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function EntryFormModal({ p }) {
  const { isModalOpen, entryType, setIsModalOpen, isEditMode, setEntryType, isSoundOn, handleSubmit, memoryMedia, setMemoryMedia, fileInputRef, theme, handleMediaChange, moods, setMemoryMood, memoryMood, memoryDate, setMemoryDate, memoryTitle, setMemoryTitle, memoryContent, setMemoryContent, categories, setMemoryCategory, memoryCategory, setNoteMode, noteMode, setNoteMood, noteMood, noteTitle, setNoteTitle, noteContent, setNoteContent, handleUndo, clearCanvas, canvasRef, handleDrawStart, handleDrawMove, handleDrawEnd, brushColors, setDrawColor, drawColor, pastelColors, setNoteColor, noteColor, scheduleTitle, setScheduleTitle, daysOfWeek, scheduleDay, setScheduleDay, scheduleStart, setScheduleStart, scheduleEnd, setScheduleEnd, scheduleLocation, setScheduleLocation, reminderTitle, setReminderTitle, reminderContent, setReminderContent, reminderDeadline, setReminderDeadline, reminderTime, setReminderTime, isAlarm, setIsAlarm, capsuleTitle, setCapsuleTitle, capsuleContent, setCapsuleContent, capsuleUnlockDate, setCapsuleUnlockDate, bucketTitle, setBucketTitle, isSubmitting } = p;
  return (
<AnimatePresence>
          {isModalOpen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-900/60 z-[50] flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-hidden">
              <motion.div initial={{ scale: 0.95, y: 50, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.95, y: 50, opacity: 0 }} transition={{ type: "spring", damping: 25, stiffness: 300 }} className="bg-white/95 dark:bg-slate-800 backdrop-blur-2xl w-full sm:max-w-lg max-w-full rounded-t-[2.5rem] sm:rounded-[2.5rem] p-5 sm:p-8 shadow-2xl max-h-[92vh] sm:max-h-[85vh] overflow-y-auto border-t-8 border-indigo-400 dark:border-indigo-500 hide-scrollbar relative">
                <div className="flex justify-between items-center mb-5 sm:mb-6 relative z-10 pt-1 sm:pt-0">
                  <h2 className={`text-base sm:text-xl font-serif font-black text-slate-800 dark:text-slate-200 flex items-center bg-slate-50 dark:bg-slate-800 px-4 py-2 sm:px-5 sm:py-2.5 rounded-2xl border border-slate-200 dark:border-slate-600 shadow-sm`}>
                    <Sparkles size={18} className="text-amber-500 mr-2 sm:mr-3 sm:w-5 sm:h-5" />
                    {entryType === 'memory' ? 'Abadikan Momen' : entryType === 'note' ? 'Tulis Catatan' : entryType === 'schedule' ? 'Buat Jadwal' : entryType === 'bucket' ? 'Tambah Impian' : entryType === 'capsule' ? 'Kunci Kapsul' : 'Buat Pengingat'}
                  </h2>
                  <button onClick={() => setIsModalOpen(false)} className="p-2 sm:p-2.5 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400 dark:text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all shadow-sm border border-slate-200 dark:border-slate-600"><X size={16} className="sm:w-[18px] sm:h-[18px]" /></button>
                </div>

                {!isEditMode && (
                  <div className="flex bg-slate-100/60 dark:bg-slate-700 p-1 rounded-xl sm:rounded-2xl mb-5 sm:mb-6 shadow-inner overflow-x-auto hide-scrollbar">
                    {['memory', 'note', 'schedule', 'reminder', 'capsule', 'bucket'].map(type => (
                      <button key={type} type="button" className={`shrink-0 flex-1 px-3 py-2.5 sm:py-3 text-[8px] sm:text-[9px] font-black uppercase rounded-lg sm:rounded-xl transition-all ${entryType === type ? 'bg-white dark:bg-slate-800 shadow-md text-slate-800 dark:text-slate-200' : 'text-slate-500 dark:text-slate-400'}`} onClick={() => { setEntryType(type); playSound('click', isSoundOn); }}>
                        {type === 'memory' ? 'Momen' : type === 'note' ? 'Catatan' : type === 'schedule' ? 'Jadwal' : type === 'reminder' ? 'Tugas' : type === 'capsule' ? 'Kapsul' : 'Impian'}
                      </button>
                    ))}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 pb-6 sm:pb-0">
                  {entryType === 'memory' && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4 sm:space-y-5">
                      {memoryMedia.length > 0 ? (
                        <div className="p-3 sm:p-4 border-2 border-dashed border-slate-200 dark:border-slate-600 rounded-[1.5rem] bg-slate-50/50 dark:bg-slate-800">
                          <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2 hide-scrollbar">
                            {memoryMedia.map((med, i) => (
                              <div key={i} className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-600 bg-black">
                                <img src={med.thumbnail} className="w-full h-full object-cover opacity-80" alt={`preview ${i}`} />
                                {med.type === 'video' && <PlayCircle size={20} className="absolute inset-0 m-auto text-white" />}
                                <button type="button" onClick={() => setMemoryMedia(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 bg-red-500/80 text-white rounded-full p-1 backdrop-blur-sm z-10"><X size={12} /></button>
                              </div>
                            ))}
                            <div onClick={() => fileInputRef.current?.click()} className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-white transition-all bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-400">
                              <Plus size={20} className="mb-1" /><span className="text-[8px] font-black uppercase">Tambah</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div onClick={() => fileInputRef.current?.click()} className={`border-2 border-dashed ${theme.border} rounded-[1.5rem] sm:rounded-[2rem] p-6 sm:p-8 text-center cursor-pointer hover:bg-slate-50 transition-all relative overflow-hidden bg-white dark:bg-slate-800 min-h-[120px] sm:min-h-[140px] flex items-center justify-center shadow-inner`}>
                          <div className="flex flex-col items-center text-slate-300"><Film size={28} className="mb-2 sm:w-8 sm:h-8" /><p className="text-[9px] sm:text-[10px] font-black tracking-widest uppercase">PILIH FOTO / VIDEO</p></div>
                        </div>
                      )}
                      <input type="file" accept="image/*,video/*" multiple className="hidden" ref={fileInputRef} onChange={handleMediaChange} />

                      <div className="flex flex-wrap sm:flex-nowrap gap-3 sm:gap-4">
                        <div className="w-full sm:flex-1 space-y-1 sm:space-y-1.5">
                          <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Mood</label>
                          <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 hide-scrollbar">
                            {moods.map(m => <button key={m} type="button" onClick={() => { setMemoryMood(m); playSound('click', isSoundOn); }} className={`text-lg sm:text-xl p-2 sm:p-2.5 rounded-lg sm:rounded-xl transition-all shrink-0 ${memoryMood === m ? 'bg-slate-100 dark:bg-slate-700 border-2 border-slate-500 shadow-sm' : 'bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-600'}`}>{m}</button>)}
                          </div>
                        </div>
                        <div className="w-full sm:w-1/3 space-y-1 sm:space-y-1.5">
                          <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Tanggal</label>
                          <input type="date" required value={memoryDate} onChange={(e) => setMemoryDate(e.target.value)} className="w-full p-2.5 sm:p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-bold focus:border-indigo-400 outline-none shadow-sm" />
                        </div>
                      </div>

                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Judul Momen</label>
                        <input type="text" required value={memoryTitle} onChange={(e) => setMemoryTitle(e.target.value)} placeholder="Berikan judul momen ini..." className="w-full p-3 sm:p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl text-sm font-bold focus:border-indigo-400 outline-none shadow-sm" />
                      </div>

                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Deskripsi Singkat</label>
                        <textarea value={memoryContent} onChange={(e) => setMemoryContent(e.target.value)} placeholder="Ceritakan kisah di balik momen ini..." className="w-full p-3 sm:p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl sm:rounded-2xl text-xs sm:text-sm italic font-serif focus:border-indigo-400 shadow-sm" rows="3"></textarea>
                      </div>

                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase block text-center">Kategori</label>
                        <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
                          {categories.map(c => <button key={c.label} type="button" onClick={() => { setMemoryCategory(c.label); playSound('click', isSoundOn); }} className={`flex items-center justify-center gap-1 px-2 py-1.5 sm:py-2 rounded-lg text-[7px] sm:text-[8px] font-black uppercase border transition-all ${memoryCategory === c.label ? theme.accent + ' border-white/20 dark:border-slate-600/50 text-white shadow-md' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-400 dark:text-slate-400 hover:border-slate-300'}`}>{c.label}</button>)}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {entryType === 'note' && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-3 sm:space-y-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex bg-slate-100 dark:bg-slate-700 p-1 rounded-xl shadow-inner">
                          <button type="button" onClick={() => { setNoteMode('text'); playSound('click', isSoundOn); }} className={`px-4 py-2 text-[10px] font-black uppercase rounded-lg transition-all flex items-center gap-2 ${noteMode === 'text' ? 'bg-white dark:bg-slate-800 shadow-sm text-indigo-600' : 'text-slate-400 dark:text-slate-400'}`}><Type size={14} /> Teks</button>
                          <button type="button" onClick={() => { setNoteMode('draw'); playSound('click', isSoundOn); }} className={`px-4 py-2 text-[10px] font-black uppercase rounded-lg transition-all flex items-center gap-2 ${noteMode === 'draw' ? 'bg-white dark:bg-slate-800 shadow-sm text-indigo-600' : 'text-slate-400 dark:text-slate-400'}`}><Palette size={14} /> Gambar</button>
                        </div>
                      </div>

                      <div className="w-full space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Mood Catatan</label>
                        <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 hide-scrollbar">
                          {moods.map(m => <button key={m} type="button" onClick={() => { setNoteMood(m); playSound('click', isSoundOn); }} className={`text-lg sm:text-xl p-2 sm:p-2.5 rounded-lg sm:rounded-xl transition-all shrink-0 ${noteMood === m ? 'bg-slate-100 dark:bg-slate-700 border-2 border-slate-500 shadow-sm' : 'bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-600'}`}>{m}</button>)}
                        </div>
                      </div>

                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Judul Catatan</label>
                        <input type="text" required value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} placeholder="Apa yang sedang kau pikirkan?" className="w-full p-3 sm:p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl text-sm font-bold outline-none focus:border-indigo-400 shadow-sm" />
                      </div>

                      {noteMode === 'text' ? (
                        <div className="space-y-1 sm:space-y-1.5">
                          <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Isi Catatan</label>
                          <textarea required rows="5" value={noteContent} onChange={(e) => setNoteContent(e.target.value)} placeholder="Tumpahkan segala ide dan rasa di sini..." className="w-full p-3 sm:p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl sm:rounded-2xl text-xs sm:text-sm italic font-serif focus:border-indigo-400 shadow-sm"></textarea>
                        </div>
                      ) : (
                        <div className="space-y-1 sm:space-y-1.5">
                          <div className="flex justify-between items-center px-1">
                            <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase">Kanvas Coretan</label>
                            <div className="flex gap-3">
                              <button type="button" onClick={handleUndo} className="text-[9px] text-slate-500 dark:text-slate-400 font-bold hover:text-slate-800 flex items-center gap-1"><Undo size={12} /> Undo</button>
                              <button type="button" onClick={clearCanvas} className="text-[9px] text-red-500 font-bold hover:underline">Hapus Semua</button>
                            </div>
                          </div>
                          <div className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl sm:rounded-2xl overflow-hidden shadow-inner relative" style={{ touchAction: 'none' }}>
                            <canvas ref={canvasRef} onMouseDown={handleDrawStart} onMouseMove={handleDrawMove} onMouseUp={handleDrawEnd} onMouseLeave={handleDrawEnd} onTouchStart={handleDrawStart} onTouchMove={handleDrawMove} onTouchEnd={handleDrawEnd} className="w-full cursor-crosshair" />
                          </div>
                          <div className="flex items-center gap-2 pt-2">
                            {brushColors.map(color => (
                              <button key={color} type="button" onClick={() => setDrawColor(color)} className={`w-6 h-6 rounded-full border-2 transition-all ${drawColor === color ? 'border-slate-800 scale-125' : 'border-transparent'}`} style={{ backgroundColor: color }} />
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-widest px-1">Pilihan Warna Kertas</label>
                        <div className="flex gap-3 overflow-x-auto pb-2 px-1 hide-scrollbar">
                          {pastelColors.map(c => <button key={c.bg} type="button" onClick={() => { setNoteColor(c.bg); playSound('click', isSoundOn); }} className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl shrink-0 ${c.bg} border-2 ${noteColor === c.bg ? 'border-slate-800 shadow-md scale-110' : 'border-slate-100 dark:border-slate-600 shadow-sm'}`} />)}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {entryType === 'schedule' && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-3 sm:space-y-4">
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Kegiatan / Mata Kuliah</label>
                        <input type="text" required value={scheduleTitle} onChange={(e) => setScheduleTitle(e.target.value)} placeholder="Misal: Rapat Tim atau Matematika..." className="w-full p-3 sm:p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl text-sm font-bold outline-none focus:border-indigo-400 shadow-sm" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Hari (Bisa Pilih Banyak)</label>
                        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-600">
                          {daysOfWeek.map(d => {
                            const isSelected = Array.isArray(scheduleDay) ? scheduleDay.includes(d) : scheduleDay === d;
                            return (
                              <button
                                key={d}
                                type="button"
                                onClick={() => {
                                  let newDays = Array.isArray(scheduleDay) ? [...scheduleDay] : [scheduleDay];
                                  if (newDays.includes(d)) {
                                    if (newDays.length > 1) newDays = newDays.filter(day => day !== d);
                                  } else {
                                    newDays.push(d);
                                  }
                                  setScheduleDay(newDays);
                                  playSound('click', isSoundOn);
                                }}
                                className={`flex-1 min-w-[60px] py-2 px-1 rounded-lg text-[9px] font-black uppercase tracking-tighter transition-all flex items-center justify-center gap-1 ${isSelected ? 'bg-indigo-500 text-white shadow-md scale-105' : 'bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-400 hover:bg-slate-100'}`}
                              >
                                {isSelected && <Check size={10} strokeWidth={4} />}
                                {d.substring(0, 3)}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div className="flex gap-3 sm:gap-4">
                        <div className="flex-1 space-y-1 sm:space-y-1.5">
                          <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Mulai</label>
                          <input type="time" required value={scheduleStart} onChange={(e) => setScheduleStart(e.target.value)} className="w-full p-2.5 sm:p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl outline-none text-xs font-bold focus:border-indigo-400 shadow-sm" />
                        </div>
                        <div className="flex-1 space-y-1 sm:space-y-1.5">
                          <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Selesai</label>
                          <input type="time" required value={scheduleEnd} onChange={(e) => setScheduleEnd(e.target.value)} className="w-full p-2.5 sm:p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl outline-none text-xs font-bold focus:border-indigo-400 shadow-sm" />
                        </div>
                      </div>
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Lokasi / Ruangan</label>
                        <input type="text" value={scheduleLocation} onChange={(e) => setScheduleLocation(e.target.value)} placeholder="Opsional..." className="w-full p-3 sm:p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:border-indigo-400 shadow-sm" />
                      </div>
                    </motion.div>
                  )}

                  {entryType === 'reminder' && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-3 sm:space-y-4">
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Tugas / Jadwal</label>
                        <input type="text" required value={reminderTitle} onChange={(e) => setReminderTitle(e.target.value)} placeholder="Misal: Beli kado untuk ibu..." className="w-full p-3 sm:p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl text-sm font-bold outline-none focus:border-indigo-400 shadow-sm" />
                      </div>
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Detail (Opsional)</label>
                        <textarea rows="3" value={reminderContent} onChange={(e) => setReminderContent(e.target.value)} placeholder="Informasi tambahan..." className="w-full p-3 sm:p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl sm:rounded-2xl text-xs sm:text-sm focus:border-indigo-400 shadow-sm"></textarea>
                      </div>
                      <div className="flex gap-3">
                        <div className="space-y-1 sm:space-y-1.5 flex-1">
                          <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Tenggat Hari</label>
                          <input type="date" required value={reminderDeadline} onChange={(e) => setReminderDeadline(e.target.value)} min={new Date().toISOString().split('T')[0]} className="w-full p-2.5 sm:p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl outline-none text-xs font-bold focus:border-indigo-400 shadow-sm" />
                        </div>
                        <div className="space-y-1 sm:space-y-1.5 w-32">
                          <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Jam Peringatan</label>
                          <input type="time" required value={reminderTime} onChange={(e) => setReminderTime(e.target.value)} className="w-full p-2.5 sm:p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl outline-none text-xs font-bold focus:border-indigo-400 shadow-sm" />
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-white/50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl">
                        <div className={`w-10 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${isAlarm ? 'bg-indigo-500' : 'bg-slate-300 dark:bg-slate-600'}`} onClick={() => setIsAlarm(!isAlarm)}>
                          <div className={`bg-white dark:bg-slate-800 w-4 h-4 rounded-full shadow-md transform transition-transform ${isAlarm ? 'translate-x-4' : 'translate-x-0'}`}></div>
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Jadikan Sebagai Alarm</p>
                          <p className="text-[9px] text-slate-500 dark:text-slate-400">Bunyi keras terus-menerus saat waktu tiba</p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {entryType === 'capsule' && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-3 sm:space-y-4">
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Judul Kapsul</label>
                        <input type="text" required value={capsuleTitle} onChange={(e) => setCapsuleTitle(e.target.value)} placeholder="Misal: Pesan untuk diriku setahun lagi..." className="w-full p-3 sm:p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl text-sm font-bold outline-none focus:border-indigo-400 shadow-sm" />
                      </div>
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Pesan Rahasia</label>
                        <textarea required rows="4" value={capsuleContent} onChange={(e) => setCapsuleContent(e.target.value)} placeholder="Tuliskan harapanmu..." className="w-full p-3 sm:p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl sm:rounded-2xl text-xs sm:text-sm focus:border-indigo-400 shadow-sm"></textarea>
                      </div>
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Buka Pada Tanggal</label>
                        <input type="date" required value={capsuleUnlockDate} onChange={(e) => setCapsuleUnlockDate(e.target.value)} min={new Date().toISOString().split('T')[0]} className="w-full p-2.5 sm:p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl outline-none text-xs font-bold focus:border-indigo-400 shadow-sm" />
                      </div>
                    </motion.div>
                  )}

                  {entryType === 'bucket' && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-1 sm:space-y-1.5">
                      <label className="text-[8px] sm:text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase px-1">Apa yang ingin kamu capai?</label>
                      <input type="text" required value={bucketTitle} onChange={(e) => setBucketTitle(e.target.value)} placeholder="Contoh: Pergi ke Islandia..." className="w-full p-3 sm:p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl text-sm font-bold focus:border-indigo-400 outline-none shadow-sm" />
                    </motion.div>
                  )}


                  <button type="submit" disabled={isSubmitting || (entryType === 'memory' && memoryMedia.length === 0)} className={`w-full py-4 ${theme.accent} ${theme.btnHover} text-white rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm shadow-xl flex justify-center items-center gap-2 sm:gap-3 uppercase disabled:opacity-50 mt-3 sm:mt-4 h-12 sm:h-14 transition-all shadow-indigo-200`}>
                    <Save size={16} className="sm:w-[18px] sm:h-[18px]" /> {isSubmitting ? 'MENYIMPAN...' : 'SIMPAN'}
                  </button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
  );
}
