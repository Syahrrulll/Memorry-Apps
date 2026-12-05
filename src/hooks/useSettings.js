import { useState, useEffect } from 'react';

// Preferensi tampilan + suara — dipindah dari App.jsx (fase 2).
// Termasuk efek persistensi, sinkronisasi class body, dan auto-detect
// performa perangkat. `perfMode` berasal dari localProfile (di App).
export const fontFamilyMap = { sans: 'ui-sans-serif, system-ui, sans-serif', serif: 'Georgia, Cambria, serif', mono: "'JetBrains Mono', monospace", handwriting: "'Caveat', cursive" };
export const displayScaleMap = { kecil: '0.9', sedang: '1', besar: '1.1' };

export function useSettings({ activeAccountId, setAccounts, localProfile, perfMode }) {
  const [isSoundOn, setIsSoundOn] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('dark_mode') === 'true');
  const [appFont, setAppFont] = useState(() => localStorage.getItem('app_font') || 'sans');
  const [appSize, setAppSize] = useState(() => localStorage.getItem('app_size') || 'sedang');

  // === AUTO-DETECT DEVICE PERFORMANCE (First Load Only) ===
  useEffect(() => {
    const hasAutoDetected = localStorage.getItem('perf_auto_detected');
    if (hasAutoDetected) return; // Skip if already detected

    // Detect device capabilities
    const cores = navigator.hardwareConcurrency || 2;
    const memory = navigator.deviceMemory || 4; // GB (Chrome only)
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    let detectedMode = 'high';

    // Low-spec detection: mobile with <=2 cores OR <=2GB RAM
    if ((isMobile && cores <= 2) || memory <= 2) {
      detectedMode = 'low';
    }
    // Medium-spec: mobile with 3-4 cores OR 3-4GB RAM OR desktop with <=4 cores
    else if ((isMobile && cores <= 4) || memory <= 4 || (!isMobile && cores <= 4)) {
      detectedMode = 'medium';
    }
    // High-spec: everything else

    // Apply detected mode if current mode is default 'high'
    if (localProfile?.performanceMode === 'high' && detectedMode !== 'high') {
      setAccounts(prev => prev.map(a =>
        a.id === activeAccountId ? { ...a, performanceMode: detectedMode } : a
      ));
      console.log(`🎯 Auto-detected device performance: ${detectedMode} (cores: ${cores}, memory: ${memory}GB, mobile: ${isMobile})`);
    }

    localStorage.setItem('perf_auto_detected', 'true');
  }, [activeAccountId]);

  // Sync dark mode to body class
  useEffect(() => {
    document.body.classList.toggle('dark-mode', isDarkMode);
    document.body.classList.toggle('low-perf', perfMode === 'low');
    localStorage.setItem('dark_mode', isDarkMode);
  }, [isDarkMode, perfMode]);

  // Sync font & size preferences
  useEffect(() => { localStorage.setItem('app_font', appFont); }, [appFont]);
  useEffect(() => { localStorage.setItem('app_size', appSize); }, [appSize]);

  return { isSoundOn, setIsSoundOn, isDarkMode, setIsDarkMode, appFont, setAppFont, appSize, setAppSize };
}
