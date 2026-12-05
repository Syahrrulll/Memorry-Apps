import React from 'react';

// NavOverlay — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function NavOverlay({ p }) {
  const { setIsNavOpen } = p;
  return (
<div
            className="fixed inset-0 z-30"
            onClick={() => setIsNavOpen(false)}
          />
  );
}
