import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Maximize2, ChevronLeft, ChevronRight, Star, Sparkles, Bell, Edit, Share2, Trash2, Calendar, Quote } from 'lucide-react';

// DetailModal — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function DetailModal({ p }) {
  const { isDetailOpen, selectedItem, isFullscreen, modalRef, setIsDetailOpen, currentImgIndex, setIsFullscreen, setCurrentImgIndex, theme, handlePrepareShare, handleEdit, requestDelete, getDynamicFallbackDescription, isSharing } = p;
  return (
<AnimatePresence>
          {isDetailOpen && selectedItem && !isFullscreen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-900/80 z-[60] flex items-center justify-center p-0 sm:p-6 overflow-hidden">
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 25 }} ref={modalRef} className="bg-white/90 dark:bg-slate-800 backdrop-blur-md w-full sm:max-w-4xl max-w-full h-full sm:h-auto sm:max-h-[85vh] sm:rounded-[3rem] overflow-hidden shadow-2xl flex flex-col md:flex-row relative border border-white/40 dark:border-slate-600/50">
                <button onClick={() => setIsDetailOpen(false)} className="absolute top-4 sm:top-6 right-4 sm:right-6 z-[70] bg-white/20 dark:bg-slate-800 backdrop-blur-md hover:bg-red-500 p-2 sm:p-2.5 rounded-full text-white transition-all shadow-lg border border-white/40 dark:border-slate-600/50"><X size={18} className="sm:w-5 sm:h-5" /></button>

                {(() => {
                  const mediaList = selectedItem.media || (selectedItem.images ? selectedItem.images.map(img => ({ type: 'image', src: img, thumbnail: img })) : (selectedItem.image ? [{ type: 'image', src: selectedItem.image, thumbnail: selectedItem.image }] : []));
                  if (mediaList.length === 0 && !selectedItem.drawImage) return null;
                  return (
                    <div className="w-full md:w-1/2 h-64 sm:h-72 md:h-auto bg-slate-900 relative shrink-0 group flex items-center justify-center overflow-hidden">
                      {mediaList[currentImgIndex]?.type === 'video' ? (<video src={mediaList[currentImgIndex].src} controls className="w-full h-full object-cover sm:object-contain transition-all duration-300" />) : (<img src={mediaList[currentImgIndex]?.src || selectedItem.drawImage} alt={String(selectedItem.title)} className={`w-full h-full transition-all duration-300 ${selectedItem.drawImage ? 'object-contain bg-slate-100 dark:bg-slate-700 p-4' : 'object-cover'}`} />)}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                      <button onClick={() => setIsFullscreen(true)} className="absolute top-4 sm:top-6 left-4 sm:left-6 z-[70] bg-black/40 backdrop-blur-md hover:bg-black/60 p-2 sm:p-2.5 rounded-full text-white transition-all shadow-lg border border-white/20 dark:border-slate-600/50 opacity-100 sm:opacity-0 group-hover:opacity-100 pointer-events-auto"><Maximize2 size={16} className="sm:w-[18px] sm:h-[18px]" /></button>
                      {mediaList.length > 1 && (
                        <>
                          <button onClick={(e) => { e.stopPropagation(); setCurrentImgIndex(prev => prev > 0 ? prev - 1 : mediaList.length - 1); }} className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/40 backdrop-blur-md hover:bg-black/60 p-2 rounded-full text-white transition-all shadow-lg border border-white/20 dark:border-slate-600/50 opacity-100 sm:opacity-0 group-hover:opacity-100 z-[70] pointer-events-auto"><ChevronLeft size={20} /></button>
                          <button onClick={(e) => { e.stopPropagation(); setCurrentImgIndex(prev => prev < mediaList.length - 1 ? prev + 1 : 0); }} className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/40 backdrop-blur-md hover:bg-black/60 p-2 rounded-full text-white transition-all shadow-lg border border-white/20 dark:border-slate-600/50 opacity-100 sm:opacity-0 group-hover:opacity-100 z-[70] pointer-events-auto"><ChevronRight size={20} /></button>
                          <div className="absolute bottom-16 sm:bottom-20 left-0 right-0 flex justify-center gap-1.5 z-50 pointer-events-none">{mediaList.map((_, idx) => (<div key={idx} className={`h-1.5 rounded-full transition-all ${idx === currentImgIndex ? 'w-4 bg-white dark:bg-slate-800' : 'w-1.5 bg-white/50 dark:bg-slate-800'}`} />))}</div>
                        </>
                      )}
                      <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-6 flex items-center gap-3 sm:gap-4 z-50 pointer-events-none">
                        <div className="text-4xl sm:text-6xl drop-shadow-2xl">{String(selectedItem.mood)}</div>
                        {selectedItem.isFavorite && <div className="bg-amber-400 p-1.5 sm:p-2 rounded-full border-2 border-white dark:border-slate-600/50 text-white shadow-xl"><Star size={14} className="sm:w-[18px] sm:h-[18px]" fill="currentColor" /></div>}
                      </div>
                    </div>
                  );
                })()}

                <div className={`flex-1 p-6 sm:p-8 md:p-12 overflow-y-auto hide-scrollbar flex flex-col ${selectedItem.color || 'bg-transparent'}`}>
                  <div className="flex justify-between items-start sm:items-center mb-6 sm:mb-8 pr-12 sm:pr-14 pt-8 sm:pt-4">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className={`${selectedItem.type === 'memory' ? theme.accent : selectedItem.type === 'reminder' ? theme.accent : theme.accent} p-2 sm:p-2.5 rounded-xl sm:rounded-2xl text-white shadow-lg transition-all-1000`}>{selectedItem.type === 'memory' ? <Sparkles size={16} className="sm:w-5 sm:h-5" /> : selectedItem.type === 'reminder' ? <Bell size={16} className="sm:w-5 sm:h-5" /> : <Edit size={16} className="sm:w-5 sm:h-5" />}</div>
                      <div className="flex flex-col"><span className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-400">Arsip My Story Book</span><span className={`text-[7px] sm:text-[8px] font-bold ${theme.text} uppercase tracking-widest`}>{selectedItem.type === 'memory' ? String(selectedItem.category) : selectedItem.type === 'reminder' ? 'Pengingat' : 'Catatan Pribadi'}</span></div>
                    </div>
                    <div className="flex gap-1.5 sm:gap-2 flex-wrap justify-end">
                      <button onClick={() => handlePrepareShare(selectedItem)} className={`p-2 sm:p-2.5 bg-white/60 dark:bg-slate-800 hover:bg-slate-50 ${theme.text} rounded-lg sm:rounded-xl border border-white/40 dark:border-slate-600/50 shadow-sm transition-all`}><Share2 size={14} className="sm:w-[18px] sm:h-[18px]" /></button>
                      <button onClick={() => handleEdit(selectedItem)} className={`p-2 sm:p-2.5 bg-white/60 dark:bg-slate-800 hover:bg-slate-50 ${theme.text} rounded-lg sm:rounded-xl border border-white/40 dark:border-slate-600/50 shadow-sm`}><Edit size={14} className="sm:w-[18px] sm:h-[18px]" /></button>
                      <button onClick={(e) => requestDelete(e, selectedItem.id, selectedItem.type)} className="p-2 sm:p-2.5 bg-white/60 dark:bg-slate-800 hover:bg-red-50 text-red-500 rounded-lg sm:rounded-xl shadow-sm border border-white/40 dark:border-slate-600/50 transition-all text-red-500"><Trash2 size={14} className="sm:w-[18px] sm:h-[18px]" /></button>
                    </div>
                  </div>
                  <h2 className="text-2xl sm:text-3xl md:text-5xl font-serif font-black text-slate-800 dark:text-slate-200 mb-6 sm:mb-8 italic leading-tight">{String(selectedItem.title)}</h2>
                  <div className="flex items-center gap-4 text-slate-400 dark:text-slate-400 mb-8 border-b border-white/30 dark:border-slate-600/50 pb-6"><div className="flex items-center gap-2"><Calendar size={16} className={theme.text} /><span className="font-black text-xs tracking-widest">{selectedItem.date || new Date(selectedItem.createdAt).toLocaleDateString()}</span></div>{selectedItem.mood && <div className={`flex items-center gap-2 ${theme.text} font-black text-[9px] uppercase tracking-widest`}>{String(selectedItem.mood)} Suasana Hati</div>}</div>
                  <div className="flex-1 relative">
                    {!selectedItem.image && !selectedItem.drawImage && selectedItem.mood && <div className="absolute -left-4 sm:-left-8 top-0 text-5xl sm:text-7xl opacity-10 select-none pointer-events-none">{String(selectedItem.mood)}</div>}
                    {selectedItem.drawImage && <div className="w-full bg-white/60 dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm border border-white/40 dark:border-slate-600/50 mb-6 relative z-10 p-2"><img src={selectedItem.drawImage} alt="Coretan Catatan" className="w-full h-auto object-contain" /></div>}
                    {(selectedItem.content || selectedItem.type !== 'memory') && <p className={`text-slate-700 dark:text-slate-300 text-sm sm:text-base md:text-lg font-serif italic leading-relaxed whitespace-pre-wrap opacity-90 relative z-10 first-letter:text-3xl sm:first-letter:text-4xl first-letter:${theme.text} first-letter:font-black first-letter:mr-1.5 sm:first-letter:mr-2 first-letter:float-left mt-2`}>{selectedItem.content || (selectedItem.drawImage ? "" : "Momen ini tersimpan abadi...")}</p>}
                    {selectedItem.type === 'memory' && (<div className="mt-5 sm:mt-6 flex items-start gap-3 p-3 sm:p-4 bg-slate-50/50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-600"><Quote size={16} className={`shrink-0 opacity-40 ${theme.text} mt-0.5`} /><p className="text-slate-500 dark:text-slate-400 text-[10px] sm:text-xs italic leading-relaxed">{getDynamicFallbackDescription(selectedItem)}</p></div>)}
                  </div>
                  <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-white/30 dark:border-slate-600/50 flex justify-between items-center">
                    <div className="flex items-center gap-3 sm:gap-4"><div className="w-10 h-10 sm:w-12 sm:h-12 rounded-[1rem] sm:rounded-[1.2rem] bg-white/60 dark:bg-slate-800 flex items-center justify-center text-xl sm:text-2xl shadow-inner border border-white/40 dark:border-slate-600/50">👣</div><div className="flex flex-col"><p className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-400">Tercatat Pada</p><p className="text-[9px] sm:text-[10px] font-bold text-slate-600 dark:text-slate-400">{new Date(selectedItem.createdAt).toLocaleString('id-ID', { dateStyle: 'long' })}</p></div></div>
                    <button onClick={() => handlePrepareShare(selectedItem)} className={`px-6 sm:px-8 py-3 sm:py-4 ${theme.accent} rounded-xl sm:rounded-2xl shadow-xl text-[9px] sm:text-[10px] font-black text-white uppercase tracking-[0.2em] hover:opacity-90 hover:-translate-y-0.5 transition-all`}>{isSharing ? 'MENYIAPKAN...' : 'BAGIKAN JEJAK'}</button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
  );
}
