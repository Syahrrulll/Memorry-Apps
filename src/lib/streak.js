// Streak harian — logika murni, dipindah dari App.jsx (fase 2).
// Perilaku identik dengan kode asal di dalam saveData().

export function loadStreak() {
  const s = localStorage.getItem('writing_streak');
  return s ? JSON.parse(s) : { count: 0, lastDate: null };
}

export function advanceStreak(prev) {
  const todayStr = new Date().toDateString();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toDateString();
  if (prev.lastDate === todayStr) {
    return prev; // Sudah nulis hari ini
  }
  if (prev.lastDate === yesterdayStr) {
    return { count: prev.count + 1, lastDate: todayStr }; // Lanjut streak
  }
  return { count: 1, lastDate: todayStr }; // Reset
}
