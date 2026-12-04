import React, { useMemo } from 'react';

const BackgroundElements = React.memo(({ moodColors, perfMode }) => {
  const isLow = perfMode === 'low';
  const isMed = perfMode === 'medium';
  const isHigh = perfMode === 'high';

  // Floating particles (rising dots)
  const particlesMemo = useMemo(() => {
    const count = isLow ? 0 : (isMed ? 5 : 20);
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      duration: `${12 + Math.random() * 18}s`,
      delay: `${-Math.random() * 20}s`,
      size: isHigh ? (Math.random() > 0.7 ? 3 : Math.random() > 0.4 ? 2 : 1) : 1.5,
    }));
  }, [perfMode, isLow, isMed, isHigh]);

  // Twinkling stars (only HIGH)
  const starsMemo = useMemo(() => {
    if (!isHigh) return [];
    return Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      left: `${5 + Math.random() * 90}%`,
      top: `${5 + Math.random() * 90}%`,
      duration: `${3 + Math.random() * 4}s`,
      delay: `${-Math.random() * 5}s`,
      size: Math.random() > 0.5 ? 4 : 3,
    }));
  }, [isHigh]);

  // Drifting shapes (only HIGH)
  const shapesMemo = useMemo(() => {
    if (!isHigh) return [];
    return Array.from({ length: 6 }).map((_, i) => ({
      id: i,
      left: `${10 + Math.random() * 80}%`,
      top: `${10 + Math.random() * 80}%`,
      duration: `${20 + Math.random() * 15}s`,
      delay: `${-Math.random() * 15}s`,
      size: 8 + Math.random() * 16,
      type: i % 3, // 0=ring, 1=diamond, 2=cross
    }));
  }, [isHigh]);

  return (
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 transition-all duration-300 transform-gpu">
      {/* Gradient Orbs */}
      {!isLow && (
        <>
            <div className={`absolute top-[-10%] left-[-10%] w-[80%] h-[80%] rounded-full blur-[60px] transition-all duration-300 opacity-40 transform-gpu ${moodColors.orb1} will-change-[transform,opacity]`}
            style={isHigh ? { animation: 'floatSlow 25s ease-in-out infinite' } : {}}
          />
            <div className={`absolute bottom-[-10%] right-[-10%] w-[80%] h-[80%] rounded-full blur-[60px] transition-all duration-300 opacity-40 transform-gpu ${moodColors.orb2} will-change-[transform,opacity]`}
            style={isHigh ? { animation: 'floatSlow 30s ease-in-out infinite reverse' } : {}}
          />
            {!isMed && <div className={`absolute top-[20%] left-[10%] w-[60%] h-[60%] rounded-full blur-[80px] transition-all duration-300 opacity-20 transform-gpu ${moodColors.orb3} will-change-[transform,opacity]`}
            style={{ animation: 'floatSlow 35s ease-in-out infinite 5s' }}
          />}
          {/* Extra orb for HIGH — adds depth */}
            {isHigh && <div className={`absolute top-[50%] right-[20%] w-[40%] h-[40%] rounded-full blur-[100px] transition-all duration-300 opacity-15 transform-gpu ${moodColors.orb1} will-change-[transform,opacity]`}
            style={{ animation: 'floatSlow 28s ease-in-out infinite 10s' }}
          />}
        </>
      )}

      {/* Rising Particles */}
      {particlesMemo.map((p) => (
        <div key={p.id} className="particle opacity-20" style={{ left: p.left, animationDuration: p.duration, animationDelay: p.delay }}>
          <div className="rounded-full bg-white dark:bg-slate-800 blur-[1px]" style={{ width: p.size * 1.5, height: p.size * 1.5 }} />
        </div>
      ))}

      {/* Twinkling Stars — HIGH only */}
      {starsMemo.map((s) => (
        <div key={`star-${s.id}`} className="particle-twinkle" style={{ left: s.left, top: s.top, animationDuration: s.duration, animationDelay: s.delay }}>
          <svg width={s.size * 2} height={s.size * 2} viewBox="0 0 24 24" fill="white" opacity="0.3">
            <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z" />
          </svg>
        </div>
      ))}

      {/* Drifting Geometric Shapes — HIGH only */}
      {shapesMemo.map((sh) => (
        <div key={`shape-${sh.id}`} className="particle-drift" style={{ left: sh.left, top: sh.top, animationDuration: sh.duration, animationDelay: sh.delay, opacity: 0.06 }}>
          {sh.type === 0 && <div style={{ width: sh.size, height: sh.size, borderRadius: '50%', border: '1.5px solid white' }} />}
          {sh.type === 1 && <div style={{ width: sh.size * 0.7, height: sh.size * 0.7, border: '1.5px solid white', transform: 'rotate(45deg)' }} />}
          {sh.type === 2 && <svg width={sh.size} height={sh.size} viewBox="0 0 24 24" stroke="white" strokeWidth="1.5" fill="none"><line x1="12" y1="4" x2="12" y2="20" /><line x1="4" y1="12" x2="20" y2="12" /></svg>}
        </div>
      ))}

      {/* Shimmer line — HIGH only */}
      {isHigh && (
        <div className="absolute inset-0 overflow-hidden opacity-[0.03]">
          <div className="absolute top-0 left-0 w-[200%] h-full" style={{ background: 'linear-gradient(25deg, transparent 40%, rgba(255,255,255,0.8) 50%, transparent 60%)', animation: 'shimmer 8s ease-in-out infinite' }} />
        </div>
      )}
    </div>
  );
});

export default BackgroundElements;
