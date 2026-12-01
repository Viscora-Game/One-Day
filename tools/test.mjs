// Otomatik testler — commit öncesi çalıştır: node tools/test.mjs   (hızlı mod: --quick)
// Bağımlılık yok. Hata varsa çıkış kodu 1.
import { existsSync, readFileSync } from 'node:fs';
import { CARDS, WARNINGS, CRISES } from '../data/cards.js';
import { ENDINGS, ENDING_ORDER } from '../data/endings.js';
import { CHARACTERS, STATS } from '../data/characters.js';
import * as EN from '../data/i18n/en.js';
import { UI } from '../data/i18n/ui.js';
import { POLL_LINES } from '../data/dialogue.js';
import { newState, drawNext, applyChoice, resolveCard, visibleChoices, electionEnding, STAT_KEYS } from '../src/engine.js';

const quick = process.argv.includes('--quick');
let failed = 0, warned = 0, passed = 0;
const fail = (msg) => { failed++; console.log('  ✗ ' + msg); };
const warn = (msg) => { warned++; console.log('  ! ' + msg); };
function check(name, fn) {
  const before = failed;
  try { fn(); } catch (e) { fail(`${name}: ${e.message}`); }
  if (failed === before) { passed++; console.log('  ✓ ' + name); }
}

const REL_KEYS = new Set(['necla', 'general', 'baran', 'nurten', 'yildiz', 'kasirga', 'prof', 'isinsan']);
const COUNTER_KEYS = new Set(['scandal', 'risk', 'authority', 'pamuk', 'loop']);
const ALL = [...CARDS,
  ...Object.entries(WARNINGS).flatMap(([k, list]) => list.map((w, i) => ({ id: 'warn-' + k + (i ? '-' + (i + 1) : ''), ...w }))),
  ...Object.entries(CRISES).map(([k, c]) => ({ id: 'crisis-' + k, ...c }))];

console.log('\nVeri bütünlüğü');
check('kart id\'leri benzersiz', () => {
  const ids = CARDS.map(c => c.id); const d = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (d.length) throw new Error('tekrar: ' + d.join(', '));
});
const pendingPortraits = new Set();
// Portresi henüz üretilmemiş karakter (pending: true) hata değil uyarıdır; oyunda yer tutucu gösterilir
const portraitOk = (id, where) => {
  if (existsSync(`assets/portraits/${id}.webp`)) return;
  if (CHARACTERS[id]?.pending) pendingPortraits.add(id);
  else fail(`${where}: portre yok assets/portraits/${id}.webp`);
};
check('her kartın konuşmacısı tanımlı ve portresi var', () => {
  for (const c of ALL) {
    if (!CHARACTERS[c.who]) fail(`${c.id}: bilinmeyen konuşmacı "${c.who}"`);
    else portraitOk(c.who, c.id);
  }
});
check('kart türleri ve seçenekler geçerli', () => {
  const kinds = new Set(['story', 'routine', 'absurd']);
  for (const c of CARDS) {
    if (!kinds.has(c.kind)) fail(`${c.id}: geçersiz tür "${c.kind}"`);
    if (!c.text) fail(`${c.id}: metin yok`);
    if (!c.choices?.length) fail(`${c.id}: seçenek yok`);
    if (c.kind === 'story' && !c.at) fail(`${c.id}: hikâye kartının "at" ayı yok`);
  }
});
check('seçenek etkilerindeki anahtarlar geçerli', () => {
  for (const c of ALL) for (const ch of c.choices) {
    for (const k of Object.keys({ ...ch.fx, ...ch.setStat })) if (!STAT_KEYS.includes(k)) fail(`${c.id}: bilinmeyen istatistik "${k}"`);
    for (const k of Object.keys({ ...ch.rel, ...ch.setRel })) if (!REL_KEYS.has(k)) fail(`${c.id}: bilinmeyen ilişki "${k}"`);
    for (const k of Object.keys({ ...ch.add, ...ch.setCounter })) if (!COUNTER_KEYS.has(k)) fail(`${c.id}: bilinmeyen sayaç "${k}"`);
    if (ch.end && !ENDINGS[ch.end]) fail(`${c.id}: tanımsız son "${ch.end}"`);
  }
});
check('sonlar: sıra listesi ile tanımlar uyumlu, portre var', () => {
  for (const k of ENDING_ORDER) {
    if (!ENDINGS[k]) fail(`ENDING_ORDER içinde tanımsız ${k}`);
    else portraitOk(ENDINGS[k].img, 'son ' + k);
  }
  for (const k of Object.keys(ENDINGS)) if (!ENDING_ORDER.includes(k)) fail(`${k} galeri sırasında yok`);
});
if (pendingPortraits.size) warn('portresi bekleyen (yer tutucu gösteriliyor): ' + [...pendingPortraits].join(', '));

console.log('\nÇeviri (EN)');
check('her kartın İngilizce çevirisi var ve seçenek sayısı aynı', () => {
  for (const c of ALL) {
    const e = EN.CARDS[c.id];
    if (!e) fail(`${c.id}: çeviri yok`);
    else if (e.c.length !== c.choices.length) fail(`${c.id}: seçenek sayısı TR ${c.choices.length} ≠ EN ${e.c.length}`);
  }
  for (const id of Object.keys(EN.CARDS)) if (!ALL.find(c => c.id === id)) warn(`en.js'te sahipsiz çeviri: ${id}`);
});
check('yoklama yorumları çevrili, konuşmacıları tanımlı', () => {
  for (const l of POLL_LINES) {
    if (!EN.POLL?.[l.id]) fail(`yoklama ${l.id}: EN yok`);
    if (!CHARACTERS[l.who]) fail(`yoklama ${l.id}: bilinmeyen konuşmacı ${l.who}`);
  }
  for (const b of ['high', 'mid', 'low']) if (POLL_LINES.filter(l => l.band === b && !l.when && !l.trend).length < 3) fail(`yoklama: ${b} bandında en az 3 koşulsuz satır olmalı`);
});
check('sonlar ve karakterler çevrili', () => {
  for (const k of ENDING_ORDER) for (const f of ['title', 'text', 'hint', 'stamp']) if (!EN.ENDINGS[k]?.[f]) fail(`son ${k}: EN "${f}" yok`);
  for (const k of Object.keys(CHARACTERS)) if (!EN.CHARACTERS[k]) fail(`karakter ${k}: EN yok`);
  for (const k of Object.keys(STATS)) if (!EN.STATS[k]) fail(`istatistik ${k}: EN yok`);
});
check('arayüz metinleri: TR ve EN anahtarları birebir aynı', () => {
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v)) ? keys(v, p + k + '.') : [p + k]);
  const tr = new Set(keys(UI.tr)), en = new Set(keys(UI.en));
  for (const k of tr) if (!en.has(k)) fail(`ui.en eksik: ${k}`);
  for (const k of en) if (!tr.has(k)) fail(`ui.tr eksik: ${k}`);
  for (const k of ['helpItems', 'introPages', 'months']) if (UI.tr[k].length !== UI.en[k].length) fail(`ui ${k}: dizi uzunluğu farklı`);
});

console.log('\nPWA');
check('service worker listesindeki tüm dosyalar mevcut', () => {
  const sw = readFileSync('service-worker.js', 'utf8');
  for (const f of sw.match(/'\.\/[^']*'/g).map(x => x.slice(1, -1))) if (f !== './' && !existsSync(f)) fail(`eksik: ${f}`);
});
check('kod ve veri dosyaları service worker listesinde', () => {
  const sw = readFileSync('service-worker.js', 'utf8');
  for (const f of ['./src/main.js', './src/engine.js', './src/i18n.js', './src/audio.js', './src/save.js', './src/effects.js', './data/dialogue.js', './data/cards.js', './data/endings.js', './data/i18n/en.js', './data/i18n/ui.js']) {
    if (!sw.includes(`'${f}'`)) fail(`listede yok: ${f}`);
  }
});

console.log('\nMotor');
const N = quick ? 600 : 4000;
// Karışık oyuncu nüfusu: yarısı rastgele, yarısı dikkatli (gerçek oyuncular ikisinin arasında)
const randomPick = (ch) => {
  const safe = ch.map((c, j) => j).filter(j => !ch[j].end || Math.random() < 0.15);
  return safe.length ? safe[Math.floor(Math.random() * safe.length)] : 0;
};
const carefulPick = (s, ch) => {
  let best = 0, bestScore = -1e9;
  ch.forEach((c, i) => {
    if (c.end && Math.random() > 0.05) return;
    const st = { ...s.stats };
    for (const [k, v] of Object.entries(c.fx || {})) st[k] = Math.max(0, Math.min(100, st[k] + v));
    for (const [k, v] of Object.entries(c.setStat || {})) st[k] = v;
    const vals = Object.values(st);
    const score = Math.min(...vals) * 2 + vals.reduce((a, b) => a + b, 0) / 4 - ((c.add || {}).scandal || 0) * 8 + Math.random() * 6;
    if (score > bestScore) { bestScore = score; best = i; }
  });
  return best;
};
const counts = Object.fromEntries(ENDING_ORDER.map(k => [k, 0]));
const seenCards = new Set();
check(`${N} oyun (yarı rastgele, yarı dikkatli) hatasız biter`, () => {
  for (let i = 0; i < N; i++) {
    const s = newState('Test');
    let steps = 0;
    while (!s.ending) {
      if (++steps > 250) throw new Error('oyun bitmedi (sonsuz döngü?)');
      if (!drawNext(s)) { s.ending = electionEnding(s).ending; break; }
      const card = resolveCard(s.current);
      if (card) seenCards.add(card.id);
      if (!card) throw new Error('kart çözülemedi: ' + JSON.stringify(s.current));
      const ch = visibleChoices(s, card);
      if (!ch.length) throw new Error(`${card.id}: görünür seçenek yok`);
      applyChoice(s, i % 2 ? carefulPick(s, ch) : randomPick(ch));
      for (const k of STAT_KEYS) if (s.stats[k] < 0 || s.stats[k] > 100) throw new Error(`istatistik sınır dışı: ${k}=${s.stats[k]}`);
    }
    if (!ENDINGS[s.ending]) throw new Error('tanımsız son: ' + s.ending);
    counts[s.ending]++;
  }
});
if (!quick) {
  check('tüm sonlara ulaşılabiliyor', () => {
    // Oyuncunun bilerek seçtiği sonlar (kartta "end" seçeneği): o kart görüldüyse ulaşılabilir sayılır
    const byChoice = (k) => ALL.some(c => seenCards.has(c.id) && c.choices.some(ch => ch.end === k));
    const zero = ENDING_ORDER.filter(k => counts[k] === 0 && !byChoice(k));
    if (zero.length) fail('hiç görülmeyen: ' + zero.join(', '));
    const rare = ENDING_ORDER.filter(k => counts[k] > 0 && counts[k] / N < 0.005);
    if (rare.length) warn('nadir (<%0,5): ' + rare.join(', '));
  });
}

console.log(`\n${passed} geçti · ${failed} hata · ${warned} uyarı\n`);
process.exit(failed ? 1 : 0);
