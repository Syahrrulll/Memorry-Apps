import React from 'react';
import { AnimatePresence } from 'framer-motion';
import BirthdayRecap from '../BirthdayRecap.jsx';

// RecapOverlay — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function RecapOverlay({ p }) {
  const { isRecapOpen, memories, notes, localProfile, recapSlide, setRecapSlide, setIsRecapOpen, isSoundOn } = p;
  return (
<AnimatePresence>
          {isRecapOpen && (<BirthdayRecap isOpen={isRecapOpen} memories={memories} notes={notes} profileName={localProfile.name} recapSlide={recapSlide} setRecapSlide={setRecapSlide} setIsRecapOpen={setIsRecapOpen} isSoundOn={isSoundOn} />)}
        </AnimatePresence>
  );
}
