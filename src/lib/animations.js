// Varian animasi Framer Motion + helper performa — dipindah dari src/App.jsx.

export const pageVariants = {
  initial: { opacity: 0, scale: 0.98, translateZ: 0 },
  animate: { opacity: 1, scale: 1, translateZ: 0, transition: { duration: 0.3, ease: "easeOut" } },
  exit: { opacity: 0, scale: 1.02, translateZ: 0, transition: { duration: 0.2 } }
};
export const cardVariants = {
  initial: { opacity: 0, scale: 0.96, y: 15, translateZ: 0 },
  animate: { opacity: 1, scale: 1, y: 0, translateZ: 0, transition: { type: "spring", stiffness: 150, damping: 20 } },
  hover: { y: -6, scale: 1.01, translateZ: 0, transition: { type: "spring", stiffness: 400, damping: 15 } }
};

export const tabSlideVariants = {
    initial: (dir) => ({ opacity: 0, x: dir > 0 ? 50 : (dir < 0 ? -50 : 0), y: dir === 0 ? 20 : 0 }),
    animate: { opacity: 1, x: 0, y: 0, scale: 1 },
    exit: (dir) => ({ opacity: 0, x: dir > 0 ? -50 : (dir < 0 ? 50 : 0), y: dir === 0 ? -20 : 0 })
  };

export const navLeftVariants = {
  closed: (i) => ({
    x: (3.5 - i) * 55,
    opacity: 0,
    scale: 0.2,
    transition: { type: "spring", stiffness: 300, damping: 30 }
  }),
  open: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 200, damping: 20 }
  }
};

export const navRightVariants = {
  closed: (i) => ({
    x: -(i + 0.8) * 55,
    opacity: 0,
    scale: 0.2,
    transition: { type: "spring", stiffness: 300, damping: 30 }
  }),
  open: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 200, damping: 20 }
  }
};

// Performance-aware animation helper — dipindah dari src/App.jsx.
// (Sebelumnya sempat tertinggal saat ekstraksi; ditambahkan kembali di sini.)
export const getAnimProps = (perfMode, initial, animate, transition) => {
  if (perfMode === 'low') return { initial: false, animate: false, transition: { duration: 0 } }; // No animations
  if (perfMode === 'medium') {
    // Very simplified animations: no delays, very fast
    const simplifiedTransition = { duration: 0.15, delay: 0 };
    return { initial, animate, transition: simplifiedTransition };
  }
  // Even on high perf, simplify: remove delays, cap duration at 0.3s
  const optimizedTransition = transition ? {
    ...transition,
    delay: 0, // Remove ALL delays even on high perf
    duration: Math.min(transition.duration || 0.3, 0.3) // Cap at 0.3s
  } : { duration: 0.2 };
  return { initial, animate, transition: optimizedTransition };
};
