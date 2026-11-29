// RUST RUMBLE — sound: WebAudio bleeps generated in code, no audio files.
// The context only starts on a real key press, so staged screenshots stay silent.

function makeSfx() {
  let ctx = null;
  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }
  function tone(freq, dur, type, gain, slideTo) {
    const c = ensure();
    if (!c) return;
    try {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, c.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), c.currentTime + dur);
      g.gain.setValueAtTime(gain, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      osc.connect(g).connect(c.destination);
      osc.start();
      osc.stop(c.currentTime + dur + 0.02);
    } catch { /* silent when audio is unavailable */ }
  }
  function noise(dur, gain, low) {
    const c = ensure();
    if (!c) return;
    try {
      const len = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = c.createBufferSource();
      src.buffer = buf;
      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = low;
      const g = c.createGain();
      g.gain.value = gain;
      src.connect(filter).connect(g).connect(c.destination);
      src.start();
    } catch { /* silent when audio is unavailable */ }
  }
  return {
    ensure,
    hit(blocked) { if (blocked) { tone(1400, 0.07, 'square', 0.12); noise(0.06, 0.1, 3000); } else { tone(180, 0.12, 'sawtooth', 0.22, 60); noise(0.1, 0.2, 1200); } },
    whiff() { noise(0.08, 0.06, 2500); },
    jump() { tone(300, 0.12, 'sine', 0.1, 620); },
    thud() { tone(90, 0.14, 'sine', 0.2, 45); },
    smash() { noise(0.18, 0.25, 900); tone(220, 0.1, 'square', 0.1, 90); },
    slam() { tone(70, 0.4, 'sine', 0.35, 30); noise(0.3, 0.3, 500); },
    repair() { tone(520, 0.1, 'sine', 0.12, 880); tone(880, 0.14, 'sine', 0.1, 1240); },
    ko() { tone(55, 0.7, 'sawtooth', 0.3, 28); noise(0.5, 0.3, 400); },
    round() { tone(660, 0.12, 'square', 0.12); tone(990, 0.2, 'square', 0.12); },
  };
}

export const sfx = makeSfx();
