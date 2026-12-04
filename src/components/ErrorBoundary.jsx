import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error, info) { console.error("Global Error:", error, info); }
  render() {
    if (this.state.hasError) return (
      <div className="fixed inset-0 flex items-center justify-center bg-slate-950 text-white p-8 text-center z-[9999]">
        <div className="max-w-md space-y-4">
          <div className="text-4xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold font-serif">Aplikasi Terhenti Sejenak</h1>
          <p className="text-slate-400 dark:text-slate-400 text-sm">Terjadi kesalahan teknis yang tidak terduga. Jangan khawatir, data Anda tetap aman.</p>
          <button onClick={() => window.location.reload()} className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 rounded-2xl font-bold uppercase text-xs tracking-widest transition-all">Muat Ulang Aplikasi</button>
        </div>
      </div>
    );
    return this.props.children;
  }
}
