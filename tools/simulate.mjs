// Denge simülasyonu: node tools/simulate.mjs [oyun sayısı]
// Rastgele kararlar veren oyuncularla oynar; sonların dağılımını ve ulaşılamayan sonları raporlar.
import { newState, drawNext, applyChoice, resolveCard, visibleChoices, electionEnding } from '../src/engine.js';
import { CARDS } from '../data/cards.js';
const VARIABLE = new Set(CARDS.filter(c => c.kind !== 'story').map(c => c.id));
import { ENDINGS, ENDING_ORDER } from '../data/endings.js';

const N = Number(process.argv[2] || 5000);
const counts = Object.fromEntries(ENDING_ORDER.map(k => [k, 0]));
let months = 0, cardsSeen = new Set();

let lastRun = null, history = [], overlapSum = 0, overlapN = 0;
const useMemory = !process.argv.includes('--no-memory');
function play(strategy) {
  const recent = useMemory ? [...new Set(history.flat())] : [];
  const s = newState('Test', Math.random, recent);
  let guard = 0;
  while (!s.ending && guard++ < 200) {
    if (!drawNext(s)) { s.ending = electionEnding(s).ending; break; }
    const card = resolveCard(s.current);
    cardsSeen.add(card.id);
    const ch = visibleChoices(s, card);
    applyChoice(s, strategy(s, card, ch));
  }
  months += Math.min(s.month, 48);
  const varSeen = s.seen.filter(id => VARIABLE.has(id));
  if (lastRun && s.month > 40 && lastRun.length > 20) {
    const a = new Set(lastRun);
    overlapSum += varSeen.filter(x => a.has(x)).length / varSeen.length; overlapN++;
  }
  if (s.month > 40) lastRun = varSeen;
  history.unshift(s.seen); history = history.slice(0, 2);
  return s.ending;
}

// Rastgele ama bariz intihar seçeneklerinden çoğunlukla kaçınan oyuncu
const randomPlayer = (s, card, ch) => {
  const safe = ch.map((c, i) => [c, i]).filter(([c]) => !c.end || Math.random() < 0.15);
  const pool = safe.length ? safe : ch.map((c, i) => [c, i]);
  return pool[Math.floor(Math.random() * pool.length)][1];
};

// Dikkatli oyuncu: en zayıf istatistiği en çok koruyan seçeneği seçer
const carefulPlayer = (s, card, ch) => {
  let best = 0, bestScore = -1e9;
  ch.forEach((c, i) => {
    if (c.end) return;
    const st = { ...s.stats };
    for (const [k, v] of Object.entries(c.fx || {})) st[k] = Math.max(0, Math.min(100, st[k] + v));
    for (const [k, v] of Object.entries(c.setStat || {})) st[k] = v;
    const vals = Object.values(st);
    const score = Math.min(...vals) * 2 + vals.reduce((a, b) => a + b, 0) / 4 - ((c.add || {}).scandal || 0) * 8 - ((c.add || {}).risk || 0) * 5 + Math.random();
    if (score > bestScore) { bestScore = score; best = i; }
  });
  return best;
};
const mode = process.argv[3] || 'random';
const player = mode === 'careful' ? carefulPlayer : randomPlayer;
for (let i = 0; i < N; i++) counts[play(player)]++;

console.log(`\nArdışık iki tam oyunda tekrar eden rastgele kart oranı: %${(100 * overlapSum / Math.max(1, overlapN)).toFixed(0)} (hafıza ${useMemory ? 'açık' : 'kapalı'})`);
console.log(`\n[${mode}] ${N} oyun · ortalama süre: ${(months / N).toFixed(1)} ay · görülen farklı kart: ${cardsSeen.size}\n`);
for (const k of ENDING_ORDER) {
  const pct = (100 * counts[k] / N).toFixed(1).padStart(5);
  console.log(`${k.padEnd(3)} ${ENDINGS[k].title.padEnd(20)} ${pct}%  ${'█'.repeat(Math.round(counts[k] / N * 60))}`);
}
const zero = ENDING_ORDER.filter(k => counts[k] === 0);
console.log(zero.length ? `\nHiç görülmeyen sonlar: ${zero.join(', ')}` : '\nTüm sonlara ulaşıldı.');
