import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X, Send } from 'lucide-react';
import { playSound } from '../../lib/sound.js';
import { CONTACT_EMAIL, APP_VERSION } from '../../lib/constants.js';

// FeedbackModal — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function FeedbackModal({ p }) {
  const { isFeedbackOpen, setIsFeedbackOpen, setFeedbackRating, isSoundOn, feedbackRating, feedbackMessage, setFeedbackMessage, showToast } = p;
  return (
<AnimatePresence>
          {isFeedbackOpen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[80] flex items-end sm:items-center justify-center p-4">
              <motion.div initial={{ scale: 0.95, y: 50 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 50 }} className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 sm:p-8 w-full max-w-md shadow-2xl border border-white/40 dark:border-slate-600/50">
                <div className="flex justify-between items-center mb-6"><h3 className="font-black text-slate-800 dark:text-slate-200 text-lg flex items-center gap-2"><Sparkles size={20} className="text-amber-500" /> Kirim Umpan Balik</h3><button onClick={() => setIsFeedbackOpen(false)} className="p-2 bg-slate-100 dark:bg-slate-700 rounded-full text-slate-400 dark:text-slate-400 hover:bg-red-100 hover:text-red-500 transition-all"><X size={16} /></button></div>

                <div className="mb-5">
                  <p className="text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-widest mb-2">Seberapa puas Anda?</p>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map(star => (<button key={star} type="button" onClick={() => { setFeedbackRating(star); playSound('click', isSoundOn); }} className={`text-3xl transition-all ${star <= feedbackRating ? 'text-amber-400 scale-110 drop-shadow-sm' : 'text-slate-300 hover:text-amber-300'}`}>★</button>))}
                    {feedbackRating > 0 && (<span className="text-xs font-black text-slate-500 dark:text-slate-400 ml-2">{feedbackRating === 5 ? 'Sempurna!' : feedbackRating === 4 ? 'Bagus' : feedbackRating === 3 ? 'Cukup' : feedbackRating === 2 ? 'Biasa' : 'Buruk'}</span>)}
                  </div>
                </div>

                <div className="mb-6"><textarea value={feedbackMessage} onChange={(e) => setFeedbackMessage(e.target.value)} placeholder="Tulis saran, kritik, atau bug yang Anda temui..." rows={4} className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-2xl text-xs outline-none focus:border-indigo-400 resize-none" /></div>

                <a href={`mailto:${CONTACT_EMAIL}?subject=Umpan%20Balik%20My%20Story%20Book%20v${APP_VERSION}&body=${encodeURIComponent(`Halo,\n\nSaya ingin memberikan masukan untuk aplikasi My Story Book.\n\nRating: ${feedbackRating > 0 ? '★'.repeat(feedbackRating) + '☆'.repeat(5 - feedbackRating) : 'Belum dirating'}\n\nPesan:\n${feedbackMessage || '-'}\n\nTerima kasih telah membuat aplikasi yang hebat!`)}`} onClick={(e) => { if (feedbackMessage.trim() === '') { e.preventDefault(); showToast('Silakan tulis pesan terlebih dahulu.'); return; } playSound('success', isSoundOn); setIsFeedbackOpen(false); setFeedbackRating(0); setFeedbackMessage(''); }} className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-xl ${feedbackMessage.trim() === '' ? 'bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white active:scale-95'}`}><Send size={16} /> Kirim via Email</a>
                <p className="text-[8px] text-slate-400 dark:text-slate-400 mt-3 text-center">* Aplikasi email bawaan perangkat akan terbuka</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
  );
}
