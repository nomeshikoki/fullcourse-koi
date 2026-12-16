let ctx: AudioContext | null = null;

function tone(freqs: number[], dur = 0.12, type: OscillatorType = 'sine', gain = 0.08) {
  try {
    ctx ??= new AudioContext();
    const now = ctx.currentTime;
    freqs.forEach((f, i) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = type;
      o.frequency.value = f;
      const t0 = now + i * dur;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 1.6);
      o.connect(g).connect(ctx!.destination);
      o.start(t0);
      o.stop(t0 + dur * 1.7);
    });
  } catch { /* 音が出せない環境では無視 */ }
}

export const sfx = {
  good: () => tone([784, 1047], 0.1),
  ok: () => tone([523], 0.14),
  bad: () => tone([311, 233], 0.14, 'triangle', 0.07),
  tap: () => tone([660], 0.05, 'sine', 0.04),
};
