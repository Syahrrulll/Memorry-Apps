import { useState } from 'react';
import { playSound } from '../lib/sound.js';

// State & logika pangkas (crop) foto — dipindah dari App.jsx (fase 3).
// Perilaku verbatim.
export function useCrop({ setMemoryMedia, isSoundOn }) {
const [cropModal, setCropModal] = useState({ isOpen: false, file: null, src: null });
const [cropScale, setCropScale] = useState(1);
const [cropPos, setCropPos] = useState({ x: 0, y: 0 });
const [isDraggingCrop, setIsDraggingCrop] = useState(false);
const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
const [cropAspect, setCropAspect] = useState('1:1'); // '1:1' | '4:3' | '16:9' | 'bebas'

const handleCropImage = () => {
  if (!cropModal.src) return;
  playSound('click', isSoundOn);
  const img = new Image();
  img.src = cropModal.src;
  img.onload = () => {
    // Tentukan rasio output berdasarkan pilihan
    let outW = 1000, outH = 1000;
    if (cropAspect === '4:3')  { outW = 1000; outH = 750; }
    else if (cropAspect === '16:9') { outW = 1000; outH = 563; }
    else if (cropAspect === '3:4') { outW = 750; outH = 1000; }
    else if (cropAspect === '9:16') { outW = 563; outH = 1000; }
    else if (cropAspect === 'bebas') { outW = 1000; outH = 1000; } // bebas tetap kotak preview

    const canvas = document.createElement('canvas');
    canvas.width = outW; canvas.height = outH;
    const ctx = canvas.getContext('2d');

    const containerW = 300, containerH = outH / outW * 300;
    const imgRatio = img.width / img.height;
    let drawW = containerW, drawH = containerW;
    if (imgRatio > 1) drawW = containerW * imgRatio; else drawH = containerW / imgRatio;

    const scaleX = outW / containerW;
    const scaleY = outH / containerH;

    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, outW, outH);
    ctx.translate(outW / 2, outH / 2);
    ctx.scale(cropScale, cropScale);
    ctx.translate(cropPos.x * scaleX, cropPos.y * scaleY);
    ctx.drawImage(img, -(drawW * scaleX) / 2, -(drawH * scaleY) / 2, drawW * scaleX, drawH * scaleY);

    const finalBase64 = canvas.toDataURL('image/jpeg', 0.85);
    setMemoryMedia(prev => [...prev, { type: 'image', src: finalBase64, thumbnail: finalBase64 }]);
    setCropModal({ isOpen: false, file: null, src: null });
    setCropScale(1); setCropPos({ x: 0, y: 0 }); setCropAspect('1:1');
  };
};

  return { cropModal, setCropModal, cropScale, setCropScale, cropPos, setCropPos, isDraggingCrop, setIsDraggingCrop, dragStart, setDragStart, cropAspect, setCropAspect, handleCropImage };
}
