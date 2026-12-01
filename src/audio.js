// Ses efektleri — WebAudio ile anında üretilir (ses dosyası yok, çevrimdışı çalışır).
let ctx = null;
let enabled = true;
let haptics = true;

export function configure({ sound = true, vibration = true } = {}) { enabled = sound; haptics = vibration; }

function ac() {
  if (!enabled) return null;
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, { type = 'sine', vol = 0.15, delay = 0, slide = 0 } = {}) {
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

function noise(dur, { vol = 0.12, delay = 0, freq = 1200, q = 0.8 } = {}) {
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const buf = a.createBuffer(1, Math.max(1, Math.floor(a.sampleRate * dur)), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  const g = a.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t0);
}

export function vibrate(ms) { if (haptics && navigator.vibrate) navigator.vibrate(ms); }

export const sfx = {
  tap:    () => tone(520, 0.05, { type: 'triangle', vol: 0.05 }),
  paper:  () => noise(0.18, { vol: 0.08, freq: 3000, q: 0.5 }),
  stamp:  () => { tone(110, 0.16, { type: 'sine', vol: 0.35, slide: -60 }); noise(0.08, { vol: 0.2, freq: 600 }); vibrate(35); },
  up:     () => tone(660, 0.12, { type: 'triangle', vol: 0.06, slide: 120 }),
  down:   () => tone(300, 0.16, { type: 'triangle', vol: 0.06, slide: -90 }),
  crisis: () => { tone(98, 0.7, { type: 'sawtooth', vol: 0.08 }); tone(104, 0.7, { type: 'sawtooth', vol: 0.06 }); vibrate([60, 60, 60]); },
  warn:   () => { tone(440, 0.12, { type: 'square', vol: 0.04 }); tone(440, 0.12, { type: 'square', vol: 0.04, delay: 0.18 }); },
  chime:  () => [523, 659, 784].forEach((f, i) => tone(f, 0.5, { vol: 0.07, delay: i * 0.09 })),
  act:    () => [196, 247, 294].forEach((f, i) => tone(f, 1.2, { type: 'triangle', vol: 0.06, delay: i * 0.18 })),
  roll:   (n = 30) => { for (let i = 0; i < n; i++) noise(0.05, { vol: 0.05 + i * 0.003, freq: 200, q: 1.5, delay: i * 0.09 }); },
  win:    () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.7, { type: 'triangle', vol: 0.09, delay: i * 0.13 })),
  pan:    () => { tone(1400 + Math.random() * 500, 0.09, { type: 'square', vol: 0.05 }); noise(0.06, { vol: 0.12, freq: 4000, q: 2 }); },
  honk:   () => { tone(330, 0.35, { type: 'sawtooth', vol: 0.06 }); tone(415, 0.35, { type: 'sawtooth', vol: 0.05 }); },
  whoosh: () => { noise(1.2, { vol: 0.1, freq: 900, q: 0.4 }); tone(220, 1.4, { vol: 0.05, slide: 500 }); },
  coin:   () => { tone(1975, 0.08, { type: 'square', vol: 0.04 }); tone(2637, 0.18, { type: 'square', vol: 0.04, delay: 0.07 }); },
  glitch: () => { for (let i = 0; i < 8; i++) tone(200 + Math.random() * 1600, 0.04, { type: 'square', vol: 0.04, delay: i * 0.05 }); },
  rewind: () => { tone(900, 0.9, { type: 'triangle', vol: 0.06, slide: -750 }); noise(0.9, { vol: 0.05, freq: 1500, q: 0.6 }); },
  flip:   () => noise(0.07, { vol: 0.06, freq: 2500, q: 0.7 }),
  lose:   () => [392, 349, 311, 262].forEach((f, i) => tone(f, 0.6, { type: 'triangle', vol: 0.07, delay: i * 0.16 })),
};
