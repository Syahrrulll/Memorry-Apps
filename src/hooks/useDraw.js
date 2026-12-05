import { useEffect } from 'react';
import { playSound } from '../lib/sound.js';

// Menggambar di kanvas catatan — dipindah dari App.jsx (fase 3).
// Mencakup: penyesuaian ukuran kanvas saat modal dibuka, koordinat,
// mulai/gerak/akhir goresan, undo, dan bersihkan kanvas. Perilaku verbatim.
export function useDraw({ canvasRef, drawColor, isDrawing, setIsDrawing, drawHistory, setDrawHistory, isSoundOn, isModalOpen, entryType, noteMode }) {
useEffect(() => {
  if (isModalOpen && entryType === 'note' && noteMode === 'draw' && canvasRef.current) {
    const canvas = canvasRef.current;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    setDrawHistory([]);
  }
}, [isModalOpen, entryType, noteMode]);

const getCoordinates = (e) => {
  const canvas = canvasRef.current;
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  if (e.touches && e.touches.length > 0) return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
  return { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY };
};

const handleDrawStart = (e) => { if (e.type === 'touchstart') e.preventDefault(); const coords = getCoordinates(e); if (!coords) return; const ctx = canvasRef.current.getContext('2d'); ctx.beginPath(); ctx.moveTo(coords.x, coords.y); setIsDrawing(true); };
const handleDrawMove = (e) => { if (!isDrawing) return; if (e.type === 'touchmove') e.preventDefault(); const coords = getCoordinates(e); if (!coords) return; const ctx = canvasRef.current.getContext('2d'); ctx.strokeStyle = drawColor; ctx.lineWidth = 4; ctx.lineTo(coords.x, coords.y); ctx.stroke(); };
const handleDrawEnd = () => { if (!isDrawing) return; const canvas = canvasRef.current; const ctx = canvas.getContext('2d'); ctx.closePath(); setIsDrawing(false); setDrawHistory(prev => [...prev, canvas.toDataURL()]); };
const handleUndo = () => { if (drawHistory.length === 0) return; playSound('click', isSoundOn); setDrawHistory(prev => { const newHistory = [...prev]; newHistory.pop(); const canvas = canvasRef.current; const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, canvas.width, canvas.height); if (newHistory.length > 0) { const img = new Image(); img.src = newHistory[newHistory.length - 1]; img.onload = () => ctx.drawImage(img, 0, 0); } return newHistory; }); };
const clearCanvas = () => { playSound('click', isSoundOn); const canvas = canvasRef.current; const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, canvas.width, canvas.height); setDrawHistory([]); };

  return { handleDrawStart, handleDrawMove, handleDrawEnd, handleUndo, clearCanvas };
}
