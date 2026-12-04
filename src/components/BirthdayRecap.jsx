import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Image as ImageIcon, Crown, PartyPopper, ChevronLeft } from 'lucide-react';
import { playSound } from '../lib/sound.js';

// Tampilan rekap ulang tahun — dipindah verbatim dari App.jsx (fase 2).
// Hanya nama/props yang berubah; isi slide dan animasi sama persis.
export default function BirthdayRecap({ isOpen, memories, notes, profileName, recapSlide, setRecapSlide, setIsRecapOpen, isSoundOn }) {
    if (!isOpen) return null;
    const photoMemories = memories.filter(m => m.image || m.media?.[0]?.src).slice(0, 4);
    const slides = [
      {
        title: "Perjalanan Spesialmu",
        content: `Hari ini sangat spesial, ${profileName}. Mari lihat kembali kepingan jejak indah yang telah kamu ukir.`,
        icon: <Sparkles size={80} className="text-amber-400 animate-bounce drop-shadow-[0_0_15px_rgba(251,191,36,0.8)]" />
      },
      {
        title: "Kepingan Kenangan",
        content: "Beberapa potret indah yang telah mewarnai hari-harimu di My Story Book.",
        customVisual: (
          <div className="relative w-full h-56 sm:h-72 my-6 flex justify-center items-center">
            {photoMemories.length > 0 ? photoMemories.map((m, i) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, scale: 0.5, rotate: 0 }}
                animate={{ opacity: 1, scale: 1, rotate: (i === 0 ? -15 : i === 1 ? 15 : i === 2 ? -5 : 10) }}
                transition={{ delay: i * 0.3, type: 'spring' }}
                className="absolute w-36 h-36 sm:w-44 sm:h-44 rounded-2xl overflow-hidden border-4 border-white dark:border-slate-600/50 shadow-2xl"
                style={{ left: i === 0 ? '5%' : i === 1 ? '55%' : i === 2 ? '25%' : '40%', top: i === 0 ? '5%' : i === 1 ? '20%' : i === 2 ? '40%' : '10%', zIndex: i }}
              >
                <img src={m.image || m.media?.[0]?.src} alt="kenangan" className="w-full h-full object-cover" />
              </motion.div>
            )) : <div className="text-white/20"><ImageIcon size={100} /></div>}
          </div>
        )
      },
      {
        title: "Kolektor Jejak",
        content: `Kamu telah mengabadikan ${memories.length} momen berharga dan menulis ${notes.length} catatan pikiran. Teruslah melangkah!`,
        icon: <Crown size={80} className="text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.8)] animate-pulse" />
      },
      {
        title: "Harapan Baru",
        content: "Semoga tahun ini membawa lebih banyak tawa, cerita manis, dan pencahaian yang luar biasa. Selamat Ulang Tahun!",
        icon: <PartyPopper size={80} className="text-rose-400 animate-bounce drop-shadow-[0_0_15px_rgba(244,114,182,0.8)]" />
      }
    ];

    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6 bg-slate-950/95 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ y: -20, x: Math.random() * window.innerWidth, opacity: 1 }}
              animate={{ y: window.innerHeight + 20, rotate: 360 }}
              transition={{ duration: 3 + Math.random() * 4, repeat: Infinity, ease: "linear" }}
              className="absolute text-xl"
            >
              {['✨', '🎈', '🎉', '🎁', '⭐'][Math.floor(Math.random() * 5)]}
            </motion.div>
          ))}
        </div>

        <motion.div
          key={recapSlide}
          initial={{ opacity: 0, scale: 0.9, x: 50 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={{ opacity: 0, scale: 0.9, x: -50 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="bg-white/10 dark:bg-slate-800 backdrop-blur-2xl border border-white/20 dark:border-slate-600/50 rounded-[3.5rem] p-8 sm:p-14 w-full max-w-lg text-center shadow-[0_0_80px_rgba(251,191,36,0.2)] relative overflow-hidden flex flex-col items-center z-10"
        >
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-white/10 dark:bg-slate-800 flex">
            {slides.map((_, i) => (
              <div key={i} className="h-full flex-1 border-r border-slate-900/50">
                <div className={`h-full bg-gradient-to-r from-amber-400 to-yellow-600 transition-all duration-500 ${i <= recapSlide ? 'w-full' : 'w-0'}`}></div>
              </div>
            ))}
          </div>

          <div className="flex-1 flex flex-col items-center justify-center py-6">
            {slides[recapSlide].customVisual ? slides[recapSlide].customVisual : slides[recapSlide].icon}
            <h2 className="text-3xl sm:text-4xl font-black font-serif text-white mt-8 mb-4 leading-tight drop-shadow-md">{slides[recapSlide].title}</h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed italic drop-shadow-sm font-medium px-4">"{slides[recapSlide].content}"</p>
          </div>

          <div className="mt-10 flex items-center gap-4 w-full relative z-10">
            {recapSlide > 0 && (
              <button onClick={() => { setRecapSlide(prev => prev - 1); playSound('click', isSoundOn); }} className="p-4 rounded-2xl bg-white/10 dark:bg-slate-800 text-white hover:bg-white/20 transition-all border border-white/20 dark:border-slate-600/50 backdrop-blur-md">
                <ChevronLeft size={24} />
              </button>
            )}
            {recapSlide < slides.length - 1 ? (
              <button onClick={() => { setRecapSlide(prev => prev + 1); playSound('click', isSoundOn); }} className="flex-1 py-4 sm:py-5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-600 text-white font-black uppercase tracking-widest text-xs shadow-[0_0_25px_rgba(251,191,36,0.5)] hover:scale-[1.02] active:scale-95 transition-all border border-amber-400/50">Selanjutnya</button>
            ) : (
              <button onClick={() => { setIsRecapOpen(false); playSound('success', isSoundOn); }} className="flex-1 py-4 sm:py-5 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 text-white font-black uppercase tracking-widest text-xs shadow-[0_0_25px_rgba(52,211,153,0.5)] hover:scale-[1.02] active:scale-95 transition-all border border-emerald-400/50">Mulai Tahun Baru!</button>
            )}
          </div>
        </motion.div>
      </motion.div>
    );
}
