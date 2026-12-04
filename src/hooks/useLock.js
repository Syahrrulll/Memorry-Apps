import { useState } from 'react';
import { playSound } from '../lib/sound.js';

// Kunci PIN diary — dipindah dari App.jsx (fase 2).
// Lock awal dihitung dari state initializer (tanpa efek), lock saat ganti
// akun dihitung saat render (pola "adjusting state during render" dari
// dokumentasi React). Keduanya menggantikan efek yang memanggil setState,
// sehingga tidak ada lagi set-state-in-effect — dan lock justru aktif
// sebelum paint, bukan sesudahnya.
export function useLock({ pin, pinEnabled, activeAccountId, isSoundOn }) {
  const [isLocked, setIsLocked] = useState(() => Boolean(pinEnabled && pin));
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  // Lock saat pindah ke akun lain yang punya PIN
  const [prevAccountId, setPrevAccountId] = useState(activeAccountId);
  if (prevAccountId !== activeAccountId) {
    setPrevAccountId(activeAccountId);
    if (pinEnabled && pin) setIsLocked(true);
  }

  const handleUnlock = (input) => {
    if (input === pin) {
      setIsLocked(false);
      setPinInput('');
      setPinError(false);
      playSound('success', isSoundOn);
    } else {
      setPinError(true);
      setPinInput('');
      playSound('click', isSoundOn);
      setTimeout(() => setPinError(false), 1000);
    }
  };

  return { isLocked, setIsLocked, pinInput, setPinInput, pinError, handleUnlock };
}
