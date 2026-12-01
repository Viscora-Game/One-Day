// Görsel efektler — Stil D: masadaki fiziksel nesnelerden gelir (kâğıt, mürekkep, mühür, lamba, takvim).
// Kural: parlama/neon/parçacık yağmuru yok; her efekt kısa, tek seferlik ve hikâyeye bağlı.
import { sfx } from './audio.js';

// Ayarlar > Efektler: 'auto' sistem ayarını izler, 'on' her zaman açık, 'reduce' azaltılmış
export function applyMotionSetting(mode = 'auto') {
  const reduce = mode === 'reduce' || (mode === 'auto' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  document.documentElement.dataset.motion = reduce ? 'reduce' : 'full';
}
export const reducedMotion = () => document.documentElement.dataset.motion === 'reduce';
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function layer(root, cls, html = '') {
  const el = document.createElement('div');
  el.className = 'fx ' + cls;
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = html;
  root.appendChild(el);
  return el;
}

// ── Kart girişi: türüne göre küçük bir fiziksel tepki ──
export function cardEnterEffect(kind, card) {
  if (!card || reducedMotion()) return;
  if (kind === 'crisis') card.classList.add('fx-shake');
  else if (kind === 'absurd') card.classList.add('fx-wobble');
}

// ── Mürekkep lekeleri (mühür darbesi) ──
function inkSplatter(host) {
  // Mühür darbesinde kenarlardan sıçrayan küçük damlalar — yüzü kapatmaz, sadece mührün çevresinde
  const blots = Array.from({ length: 9 }, () => {
    const a = Math.random() * Math.PI * 2, d = 24 + Math.random() * 10;
    const rx = 0.6 + Math.random() * 1.6, ry = rx * (0.6 + Math.random() * 0.5);
    return `<ellipse cx="${50 + Math.cos(a) * d}" cy="${62 + Math.sin(a) * d * 0.32}" rx="${rx}" ry="${ry}" />`;
  }).join('');
  layer(host, 'fx-ink', `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${blots}</svg>`);
}

// ── Palet renklerinde kâğıt konfeti (zafer) — az ve ağır düşer ──
function paperConfetti(root) {
  const colors = ['#c8a24a', '#8b2635', '#4e6e58', '#e6e1d6'];
  const bits = Array.from({ length: 28 }, (_, i) => {
    const left = Math.random() * 100, delay = Math.random() * 0.9, dur = 2.4 + Math.random() * 1.4, rot = Math.random() * 360;
    return `<i style="left:${left}%;background:${colors[i % 4]};animation-delay:${delay}s;animation-duration:${dur}s;--r:${rot}deg"></i>`;
  }).join('');
  layer(root, 'fx-confetti', bits);
}

// ── Kedi patisi izleri (G1) ──
function pawTrail(root) {
  const paw = '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="15" rx="5" ry="4.2"/><circle cx="6.5" cy="9" r="2.1"/><circle cx="10" cy="6" r="2.1"/><circle cx="14" cy="6" r="2.1"/><circle cx="17.5" cy="9" r="2.1"/></svg>';
  const steps = Array.from({ length: 9 }, (_, i) => `<span style="left:${8 + i * 10}%;top:${70 - i * 6 + (i % 2) * 7}%;animation-delay:${0.3 + i * 0.22}s">${paw}</span>`).join('');
  layer(root, 'fx-paws', steps);
}

// Sonlara özel efektler
const ENDING_FX = {
  E1: async (root, art) => { art.classList.add('fx-pans'); for (let i = 0; i < 6; i++) { sfx.pan(); await wait(240); } },
  E2: async (root, art) => { sfx.honk(); await wait(380); sfx.honk(); art.classList.add('fx-shake'); },
  E4: async (root, art) => { art.classList.add('fx-sink'); },
  E5: async (root, art) => { layer(art, 'fx-beam'); sfx.whoosh(); art.classList.add('fx-lift'); },
  E6: async (root, art) => { art.classList.add('fx-sold'); for (let i = 0; i < 3; i++) { sfx.coin(); await wait(160); } },
  E7: async (root, art) => { layer(art, 'fx-waves'); },
  E9: async (root, art) => { sfx.glitch(); art.classList.add('fx-glitch'); layer(art, 'fx-scan'); },
  G1: async (root) => { pawTrail(root); },
  G2: async (root, art) => { sfx.rewind(); root.classList.add('fx-rewind'); },
  H4: async (root, art) => { art.classList.add('fx-fade-gray'); },
};
const WINS = new Set(['S1', 'S2', 'H1', 'H2', 'H3', 'H8', 'K1']);

export async function playEndingEffect(id, cat, root) {
  const art = root.querySelector('.ending-art');
  if (!art) return;
  await wait(250);                // mühür inerken
  if (!reducedMotion()) inkSplatter(art);
  if (reducedMotion()) return;
  if (WINS.has(id)) { paperConfetti(document.body); }
  const fx = ENDING_FX[id];
  if (fx) await fx(root, art);
  else if (cat === 'erken') art.classList.add('fx-shake');
}
