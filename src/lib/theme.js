// Tema mood + token dark-mode — dipindah verbatim dari App.jsx (fase 2).
// Nilai class Tailwind TIDAK diubah, hanya lokasinya. Token dm* yang tidak
// dipakai JSX tetap dikembalikan agar perilaku identik dengan kode asal.
  export const moodThemes = {
    'Semua': {},
    '😊': { bg: 'bg-amber-100/40', darkBg: 'bg-amber-950/30', orb1: 'bg-yellow-400/40', orb2: 'bg-orange-300/30', orb3: 'bg-teal-200/20', accent: 'bg-amber-500', text: 'text-amber-700', darkText: 'text-amber-300', ring: 'ring-amber-200', border: 'border-amber-300/50', btnHover: 'hover:bg-amber-600' },
    '😂': { bg: 'bg-yellow-100/40', darkBg: 'bg-yellow-950/30', orb1: 'bg-yellow-500/40', orb2: 'bg-amber-400/30', orb3: 'bg-orange-300/20', accent: 'bg-yellow-500', text: 'text-yellow-700', darkText: 'text-yellow-300', ring: 'ring-yellow-200', border: 'border-yellow-300/50', btnHover: 'hover:bg-yellow-600' },
    '😁': { bg: 'bg-yellow-50/50', darkBg: 'bg-yellow-900/20', orb1: 'bg-yellow-400/30', orb2: 'bg-orange-200/20', orb3: 'bg-white/10', accent: 'bg-yellow-400', text: 'text-yellow-600', darkText: 'text-yellow-200', ring: 'ring-yellow-100', border: 'border-yellow-200/50', btnHover: 'hover:bg-yellow-500' },
    '🥰': { bg: 'bg-rose-100/40', darkBg: 'bg-rose-950/30', orb1: 'bg-pink-400/40', orb2: 'bg-rose-300/40', orb3: 'bg-purple-300/20', accent: 'bg-rose-500', text: 'text-rose-700', darkText: 'text-rose-300', ring: 'ring-rose-200', border: 'border-rose-300/50', btnHover: 'hover:bg-rose-600' },
    '😍': { bg: 'bg-rose-100/50', darkBg: 'bg-rose-900/30', orb1: 'bg-pink-500/30', orb2: 'bg-rose-400/20', orb3: 'bg-red-300/10', accent: 'bg-rose-500', text: 'text-rose-600', darkText: 'text-rose-300', ring: 'ring-rose-200', border: 'border-rose-300/50', btnHover: 'hover:bg-rose-600' },
    '🤩': { bg: 'bg-violet-100/40', darkBg: 'bg-violet-950/30', orb1: 'bg-yellow-400/30', orb2: 'bg-violet-400/30', orb3: 'bg-amber-300/20', accent: 'bg-violet-500', text: 'text-violet-700', darkText: 'text-violet-300', ring: 'ring-violet-200', border: 'border-violet-300/50', btnHover: 'hover:bg-violet-600' },
    '🥳': { bg: 'bg-fuchsia-100/40', darkBg: 'bg-fuchsia-950/30', orb1: 'bg-fuchsia-400/40', orb2: 'bg-pink-400/30', orb3: 'bg-purple-300/20', accent: 'bg-fuchsia-500', text: 'text-fuchsia-700', darkText: 'text-fuchsia-300', ring: 'ring-fuchsia-200', border: 'border-fuchsia-300/50', btnHover: 'hover:bg-fuchsia-600' },
    '😎': { bg: 'bg-slate-200/40', darkBg: 'bg-slate-900/40', orb1: 'bg-slate-400/40', orb2: 'bg-gray-400/30', orb3: 'bg-zinc-300/20', accent: 'bg-slate-700', text: 'text-slate-800', darkText: 'text-slate-300', ring: 'ring-slate-300', border: 'border-slate-400/50', btnHover: 'hover:bg-slate-800' },
    '😔': { bg: 'bg-slate-300/40', darkBg: 'bg-slate-900/40', orb1: 'bg-slate-500/40', orb2: 'bg-blue-400/20', orb3: 'bg-indigo-300/20', accent: 'bg-slate-600', text: 'text-slate-800', darkText: 'text-slate-300', ring: 'ring-slate-400', border: 'border-slate-400/50', btnHover: 'hover:bg-slate-700' },
    '😢': { bg: 'bg-blue-200/40', darkBg: 'bg-blue-950/30', orb1: 'bg-blue-500/30', orb2: 'bg-slate-400/30', orb3: 'bg-indigo-300/20', accent: 'bg-blue-600', text: 'text-blue-800', darkText: 'text-blue-300', ring: 'ring-blue-300', border: 'border-blue-400/50', btnHover: 'hover:bg-blue-700' },
    '😭': { bg: 'bg-indigo-200/40', darkBg: 'bg-indigo-950/30', orb1: 'bg-indigo-500/30', orb2: 'bg-blue-400/30', orb3: 'bg-sky-300/20', accent: 'bg-indigo-600', text: 'text-indigo-800', darkText: 'text-indigo-300', ring: 'ring-indigo-300', border: 'border-indigo-400/50', btnHover: 'hover:bg-indigo-700' },
    '🥺': { bg: 'bg-sky-100/50', darkBg: 'bg-sky-950/30', orb1: 'bg-sky-400/30', orb2: 'bg-indigo-200/20', orb3: 'bg-white/10', accent: 'bg-sky-400', text: 'text-sky-700', darkText: 'text-sky-300', ring: 'ring-sky-200', border: 'border-sky-300/50', btnHover: 'hover:bg-sky-500' },
    '😡': { bg: 'bg-red-200/40', darkBg: 'bg-red-950/30', orb1: 'bg-red-600/30', orb2: 'bg-rose-500/30', orb3: 'bg-orange-400/20', accent: 'bg-red-700', text: 'text-red-900', darkText: 'text-red-300', ring: 'ring-red-400', border: 'border-red-500/50', btnHover: 'hover:bg-red-800' },
    '😤': { bg: 'bg-red-100/40', darkBg: 'bg-red-950/25', orb1: 'bg-red-500/30', orb2: 'bg-orange-400/20', orb3: 'bg-amber-300/20', accent: 'bg-red-600', text: 'text-red-800', darkText: 'text-red-300', ring: 'ring-red-300', border: 'border-red-400/50', btnHover: 'hover:bg-red-700' },
    '😴': { bg: 'bg-indigo-950/20', darkBg: 'bg-indigo-950/40', orb1: 'bg-purple-600/30', orb2: 'bg-indigo-600/30', orb3: 'bg-slate-500/20', accent: 'bg-indigo-700', text: 'text-indigo-900', darkText: 'text-indigo-300', ring: 'ring-indigo-400', border: 'border-indigo-500/50', btnHover: 'hover:bg-indigo-800' },
    '✨': { bg: 'bg-yellow-100/50', darkBg: 'bg-yellow-950/30', orb1: 'bg-yellow-400/40', orb2: 'bg-amber-400/30', orb3: 'bg-white/40', accent: 'bg-amber-400', text: 'text-amber-700', darkText: 'text-amber-300', ring: 'ring-amber-200', border: 'border-amber-400/50', btnHover: 'hover:bg-amber-500' },
    '🤔': { bg: 'bg-emerald-100/40', darkBg: 'bg-emerald-950/30', orb1: 'bg-emerald-500/30', orb2: 'bg-teal-400/20', orb3: 'bg-cyan-300/10', accent: 'bg-emerald-500', text: 'text-emerald-800', darkText: 'text-emerald-300', ring: 'ring-emerald-200', border: 'border-emerald-300/50', btnHover: 'hover:bg-emerald-600' },
    '🧠': { bg: 'bg-teal-100/40', darkBg: 'bg-teal-950/30', orb1: 'bg-teal-500/30', orb2: 'bg-cyan-400/20', orb3: 'bg-indigo-300/20', accent: 'bg-teal-600', text: 'text-teal-800', darkText: 'text-teal-300', ring: 'ring-teal-300', border: 'border-teal-400/50', btnHover: 'hover:bg-teal-700' },
    '🌊': { bg: 'bg-cyan-100/40', darkBg: 'bg-cyan-950/30', orb1: 'bg-cyan-500/30', orb2: 'bg-teal-400/20', orb3: 'bg-blue-300/20', accent: 'bg-cyan-600', text: 'text-cyan-800', darkText: 'text-cyan-300', ring: 'ring-cyan-300', border: 'border-cyan-400/50', btnHover: 'hover:bg-cyan-700' },
    '🍕': { bg: 'bg-orange-100/40', darkBg: 'bg-orange-950/30', orb1: 'bg-orange-500/30', orb2: 'bg-red-400/20', orb3: 'bg-amber-300/10', accent: 'bg-orange-500', text: 'text-orange-800', darkText: 'text-orange-300', ring: 'ring-orange-200', border: 'border-orange-300/50', btnHover: 'hover:bg-orange-600' },
    '🌈': { bg: 'bg-violet-100/50', darkBg: 'bg-violet-950/30', orb1: 'bg-indigo-400/30', orb2: 'bg-purple-400/30', orb3: 'bg-pink-300/20', accent: 'bg-violet-500', text: 'text-violet-700', darkText: 'text-violet-200', ring: 'ring-violet-200', border: 'border-violet-300/50', btnHover: 'hover:bg-violet-600' },
    '👻': { bg: 'bg-slate-800/20', darkBg: 'bg-slate-950/60', orb1: 'bg-indigo-900/40', orb2: 'bg-slate-700/30', orb3: 'bg-white/10', accent: 'bg-slate-700', text: 'text-slate-900', darkText: 'text-slate-200', ring: 'ring-slate-600', border: 'border-slate-700/50', btnHover: 'hover:bg-slate-900' },
    '📝': { bg: 'bg-slate-100/40', darkBg: 'bg-slate-900/30', orb1: 'bg-slate-400/40', orb2: 'bg-indigo-300/30', orb3: 'bg-white/20', accent: 'bg-indigo-500', text: 'text-indigo-700', darkText: 'text-indigo-300', ring: 'ring-indigo-200', border: 'border-indigo-300/50', btnHover: 'hover:bg-indigo-600' }
  };

export function getThemeTokens(isDarkMode, moodKey) {
  const theme = moodThemes[moodKey] || moodThemes['\u{1F60A}'];
  const dm = isDarkMode; // shorthand
  const dmBg = dm ? (theme.darkBg || 'bg-slate-950/30') : theme.bg;
  const dmCard = dm ? 'bg-slate-800/80 border-slate-700/50' : 'bg-white border-slate-100';
  const dmCard2 = dm ? 'bg-slate-800/60' : 'bg-slate-50';
  const dmText = dm ? 'text-slate-200' : 'text-slate-800';
  const dmText2 = dm ? 'text-slate-300' : 'text-slate-600';
  const dmText3 = dm ? 'text-slate-400' : 'text-slate-500';
  const dmBorder = dm ? 'border-slate-700' : 'border-slate-200';
  const dmInput = dm ? 'bg-slate-700/50 border-slate-600 text-slate-200 focus:bg-slate-700 focus:border-indigo-400' : 'bg-slate-50 border-slate-100 focus:bg-white focus:border-indigo-400';
  const dmBtn = dm ? 'bg-slate-700/60 border-slate-600 text-slate-300 hover:bg-slate-600' : 'bg-white/80 border-white/50 text-slate-600';
  const themeGradientFrom = theme.accent ? theme.accent.replace('bg-', 'from-') : 'from-slate-500';
  return { theme, themeGradientFrom, dm, dmBg, dmCard, dmCard2, dmText, dmText2, dmText3, dmBorder, dmInput, dmBtn };
}

export function getLatestMood(memories) {
  if (!memories || memories.length === 0) return '\u{1F60A}';
  const sorted = [...memories].sort((a, b) => b.createdAt - a.createdAt);
  return sorted[0].mood || '\u{1F60A}';
}
