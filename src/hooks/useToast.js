import { useState } from 'react';

// Toast sederhana — dipindah dari App.jsx (fase 2).
// Sengaja bukan useCallback: kode asal membuat ulang fungsi tiap render.
export function useToast() {
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (message) => {
    setToastMsg(String(message));
    setTimeout(() => setToastMsg(null), 3500);
  };

  return { toastMsg, showToast };
}
