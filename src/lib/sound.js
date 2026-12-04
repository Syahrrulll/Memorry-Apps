// Efek suara WebAudio — dipindah dari src/App.jsx tanpa perubahan.

let audioCtx = null;
export const playSound = (type, isSoundEnabled, extraData = null) => {
  if (!isSoundEnabled) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const ctx = audioCtx;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    if (type === 'click') {
      osc.type = 'sine'; osc.frequency.setValueAtTime(500, ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.1); gainNode.gain.setValueAtTime(1.0, ctx.currentTime); gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1); osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.1);
    } else if (type === 'success' || type === 'notification') {
      osc.type = 'sine'; osc.frequency.setValueAtTime(400, ctx.currentTime); osc.frequency.linearRampToValueAtTime(600, ctx.currentTime + 0.1); osc.frequency.linearRampToValueAtTime(800, ctx.currentTime + 0.2); gainNode.gain.setValueAtTime(1.5, ctx.currentTime); gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3); osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'alarm') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.2);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.3);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.4);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.5);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.6);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.7);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.8);
      gainNode.gain.setValueAtTime(1.5, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(1.5, ctx.currentTime + 0.8);
      gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.9);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.9);
    } else if (type === 'open') {
      osc.type = 'triangle'; osc.frequency.setValueAtTime(300, ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(500, ctx.currentTime + 0.1); gainNode.gain.setValueAtTime(0.8, ctx.currentTime); gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.15); osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.15);
    } else if (type === 'dataAdded') {
      const osc2 = ctx.createOscillator(); osc2.connect(gainNode); const now = ctx.currentTime;
      if (['😔', '😢', '😭'].includes(extraData)) {
        osc.type = 'sine'; osc2.type = 'sine'; osc.frequency.setValueAtTime(261.63, now); osc2.frequency.setValueAtTime(311.13, now); gainNode.gain.setValueAtTime(0, now); gainNode.gain.linearRampToValueAtTime(1.0, now + 0.2); gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.2); osc.start(now); osc2.start(now); osc.stop(now + 1.2); osc2.stop(now + 1.2);
      } else if (['😤', '😡'].includes(extraData)) {
        osc.type = 'sawtooth'; osc2.type = 'square'; osc.frequency.setValueAtTime(150, now); osc2.frequency.setValueAtTime(155, now); gainNode.gain.setValueAtTime(1.0, now); gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.4); osc.start(now); osc2.start(now); osc.stop(now + 0.4); osc2.stop(now + 0.4);
      } else {
        osc.type = 'sine'; osc2.type = 'triangle'; osc.frequency.setValueAtTime(523.25, now); osc2.frequency.setValueAtTime(1046.50, now); osc.frequency.setValueAtTime(659.25, now + 0.1); osc2.frequency.setValueAtTime(1318.51, now + 0.1); osc.frequency.setValueAtTime(783.99, now + 0.2); osc2.frequency.setValueAtTime(1567.98, now + 0.2); osc.frequency.setValueAtTime(1046.50, now + 0.3); osc2.frequency.setValueAtTime(2093.00, now + 0.3); gainNode.gain.setValueAtTime(0, now); gainNode.gain.linearRampToValueAtTime(1.2, now + 0.05); gainNode.gain.setValueAtTime(1.2, now + 0.3); gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.8); osc.start(now); osc2.start(now); osc.stop(now + 0.8); osc2.stop(now + 0.8);
      }
    }
  } catch {
    console.log('Audio tidak didukung');
  }
};
