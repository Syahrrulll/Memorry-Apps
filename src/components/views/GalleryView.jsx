import React from 'react';
import { motion } from 'framer-motion';
import { cardVariants } from '../../lib/animations.js';
import { LayoutGrid, Image as ImageIcon, PlayCircle, Star } from 'lucide-react';
import { playSound } from '../../lib/sound.js';

// GalleryView — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function GalleryView({ p }) {
  const { themeGradientFrom, filteredGallery, setSelectedItem, setCurrentImgIndex, setIsDetailOpen, isSoundOn } = p;
  return (
    <>
<motion.div variants={cardVariants} className={`bg-gradient-to-br ${themeGradientFrom} to-slate-800 p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] text-white shadow-xl mb-8 sm:mb-10 transition-all-1000`}>
                <div className="flex items-center gap-3 mb-2"><LayoutGrid size={24} className="text-white/80" /><h2 className="text-xl sm:text-2xl font-serif font-bold">Galeri Kenangan</h2></div>
                <div className="relative"><p className={`text-white/80 text-xs sm:text-sm italic transition-all duration-300 ease-in-out`}>Kumpulan potret, video, dan coretan jejak langkahmu. Sebuah gambar bernilai ribuan makna.</p></div>
              </motion.div>
              <div className="columns-2 sm:columns-3 lg:columns-4 gap-4 space-y-4">
                {filteredGallery.length === 0 ? (
                  <div className="col-span-full py-20 text-center opacity-40"><ImageIcon size={64} className="mx-auto mb-4 text-slate-300" /><p className="font-serif italic text-base sm:text-lg">"Belum ada foto, video, atau coretan yang dibuat..."</p></div>
                ) : (
                  filteredGallery.map(item => {
                    const isNote = item.galleryType === 'note'; const displayMedia = item.displayMedia;
                    if (!displayMedia) return null;
                    return (
                      <motion.div variants={cardVariants} whileHover={{ scale: 1.02 }} key={item.id} onClick={() => { setSelectedItem(item); setCurrentImgIndex(0); setIsDetailOpen(true); playSound('open', isSoundOn); }} className={`break-inside-avoid relative group rounded-2xl sm:rounded-3xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all ${isNote ? 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 p-2' : 'bg-slate-900'}`}>
                        <img src={displayMedia.thumbnail} alt={String(item.title)} className={`w-full h-auto opacity-90 ${isNote ? 'object-contain rounded-xl' : 'object-cover'}`} />
                        {displayMedia.type === 'video' && <div className="absolute inset-0 flex items-center justify-center"><PlayCircle size={32} className="text-white/70 drop-shadow-md" /></div>}
                        <div className={`absolute inset-0 bg-gradient-to-t opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 ${isNote ? 'from-white/90 via-white/40 to-transparent' : 'from-slate-900/80 via-slate-900/20 to-transparent'}`}>
                          <span className={`${isNote ? 'text-slate-800 dark:text-slate-200' : 'text-white'} font-bold text-sm truncate`}>{String(item.title)}</span><span className={`${isNote ? 'text-slate-500 dark:text-slate-400' : 'text-white/70'} text-[10px]`}>{isNote ? 'Coretan' : String(item.date)}</span>
                        </div>
                        {item.isFavorite && <div className="absolute top-3 left-3 bg-amber-400 p-1.5 rounded-full text-white shadow-md"><Star size={10} fill="currentColor" /></div>}
                        {!isNote && item.media?.length > 1 && <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-md text-white p-1.5 rounded-lg shadow-sm"><ImageIcon size={12} /></div>}
                      </motion.div>
                    )
                  })
                )}
              </div>
    </>
  );
}
