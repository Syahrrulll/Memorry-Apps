import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const MoodParticles = React.memo(({ mood, isLocal = false, perfMode = 'high' }) => {
  const [particles, setParticles] = useState([]);
  useEffect(() => {
    // Reduce particle count based on performance mode
    const baseCount = isLocal ? 8 : 12;
    const particleCount = perfMode === 'medium' ? Math.floor(baseCount * 0.5) : baseCount;
    const icons = {
      '🥰': ['❤️', '💖', '✨'], '😍': ['❤️', '💖', '✨'],
      '😢': ['💧', '☁️', '❄️'], '😭': ['💧', '☁️', '❄️'], '😔': ['💧', '☁️', '❄️'], '🥺': ['💧', '☁️', '❄️'],
      '😡': ['🔥', '💢', '⚡'], '😤': ['🔥', '💢', '⚡'],
      '🥳': ['🎉', '✨', '🎈'], '🤩': ['🌟', '✨', '💎'], '😂': ['🤣', '✨', '🎈'],
      '😊': ['✨', '🌸', '🌼'], '😁': ['✨', '🌸', '🌼'],
      '😴': ['💤', '☁️', '🌙'],
      '🧠': ['💡', '❓', '✨'], '🤔': ['❓', '💭', '✨'],
      '👻': ['👻', '💀', '🌫️'],
      '🍕': ['🍕', '🍪', '😋'],
      '🌈': ['🌈', '✨', '🎨'],
      '🌊': ['🌊', '🫧', '🐚'],
    };
    const currentIcons = icons[mood] || ['✨', '🌟'];
    setParticles(Array.from({ length: particleCount }).map((_, i) => ({
      id: i,
      icon: currentIcons[Math.floor(Math.random() * currentIcons.length)],
      x: Math.random() * 100,
      size: Math.random() * (isLocal ? 15 : 20) + 10,
      duration: Math.random() * (isLocal ? 5 : 15) + (isLocal ? 5 : 15),
      delay: Math.random() * 10
    })));
  }, [mood, isLocal, perfMode]);

  // Early return SETELAH hooks (aturan React: hooks tidak boleh kondisional).
  if (perfMode === 'low') return null;

  return (
    <div className={`${isLocal ? 'absolute' : 'fixed'} inset-0 pointer-events-none overflow-hidden z-0 opacity-40`}>
      {particles.map((p) => (
        <motion.div
          key={`${mood}-${p.id}`}
          initial={{ opacity: 0, y: isLocal ? '120%' : '110vh', x: `${p.x}%` }}
          animate={{ opacity: [0, 1, 1, 0], y: isLocal ? '-20%' : '-10vh', x: [`${p.x}%`, `${p.x + (Math.random() * 10 - 5)}%`], rotate: [0, 360] }}
          transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "linear" }}
          className="absolute select-none pointer-events-none"
          style={{ fontSize: p.size, left: `${p.x}%` }}
        >
          {p.icon}
        </motion.div>
      ))}
    </div>
  );
});

export default MoodParticles;
