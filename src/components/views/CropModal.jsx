import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Maximize2, X } from 'lucide-react';

// CropModal — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function CropModal({ p }) {
  const { cropModal, setCropModal, setCropAspect, setCropPos, cropAspect, setIsDraggingCrop, setDragStart, cropPos, isDraggingCrop, dragStart, cropScale, setCropScale, handleCropImage } = p;
  return (
<AnimatePresence>
        {cropModal.isOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-950/90 z-[350] flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white dark:bg-slate-800 rounded-[2rem] p-6 shadow-2xl flex flex-col relative overflow-hidden">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-black text-slate-800 dark:text-slate-200 flex items-center gap-2"><Maximize2 size={18} className="text-indigo-500" /> Sesuaikan Foto</h3>
                <button onClick={() => { setCropModal({ isOpen: false, file: null, src: null }); setCropAspect('1:1'); }} className="p-2 bg-slate-100 dark:bg-slate-700 rounded-full text-slate-500 dark:text-slate-400 hover:bg-red-100 hover:text-red-500"><X size={16} /></button>
              </div>

              {/* Pilih Rasio Aspek */}
              <div className="flex gap-1.5 mb-4">
                {['1:1','4:3','3:4','16:9','9:16'].map(r => (
                  <button key={r} onClick={() => { setCropAspect(r); setCropPos({ x: 0, y: 0 }); }}
                    className={`flex-1 py-1.5 text-[9px] font-black rounded-lg border transition-all ${
                      cropAspect === r
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-600 hover:border-indigo-300'
                    }`}>
                    {r}
                  </button>
                ))}
              </div>

              {/* Area Preview Crop — Dinamis sesuai rasio */}
              <div
                className="relative bg-slate-100 dark:bg-slate-700 rounded-2xl overflow-hidden mb-4 border border-slate-200 dark:border-slate-600 cursor-move w-full"
                style={{
                  aspectRatio: cropAspect === '4:3' ? '4/3' : cropAspect === '16:9' ? '16/9' : cropAspect === '3:4' ? '3/4' : cropAspect === '9:16' ? '9/16' : '1/1',
                  touchAction: 'none'
                }}
                onPointerDown={(e) => { e.target.setPointerCapture(e.pointerId); setIsDraggingCrop(true); setDragStart({ x: e.clientX - cropPos.x, y: e.clientY - cropPos.y }); }}
                onPointerMove={(e) => { if (isDraggingCrop) { setCropPos({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y }); } }}
                onPointerUp={(e) => { setIsDraggingCrop(false); e.target.releasePointerCapture(e.pointerId); }}
              >
                <img src={cropModal.src} alt="Crop" draggable={false} className="absolute max-w-none origin-center pointer-events-none" style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `translate(${cropPos.x}px, ${cropPos.y}px) scale(${cropScale})` }} />
                {/* Grid 3x3 */}
                <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.25) 1px, transparent 1px)', backgroundSize: '33.33% 33.33%' }} />
              </div>
              <div className="flex items-center gap-4 mb-4 px-2"><span className="text-slate-400 dark:text-slate-400 text-xs font-black">ZOOM</span><input type="range" min="1" max="3" step="0.05" value={cropScale} onChange={(e) => setCropScale(parseFloat(e.target.value))} className="flex-1" /></div>
              <button onClick={handleCropImage} className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-lg active:scale-95 transition-all">Potong & Simpan</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
  );
}
