// Otomatik testler — commit öncesi çalıştır: node tools/test.mjs   (hızlı mod: --quick)
// Bağımlılık yok. Hata varsa çıkış kodu 1.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { CARDS, WARNINGS, CRISES } from '../data/cards.js';
import { ENDINGS, ENDING_ORDER } from '../data/endings.js';
import { CHARACTERS, STATS } from '../data/characters.js';
import * as EN from '../data/i18n/en.js';
import { UI } from '../data/i18n/ui.js';
import { POLL_LINES, ELECTION_LINES, pickElectionLine } from '../data/dialogue.js';
import { LEDGER, ledgerEntries } from '../data/ledger.js';
import { CHALLENGES, earnedChallenges } from '../data/challenges.js';
import { newState, drawNext, applyChoice, resolveCard, visibleChoices, electionEnding, STAT_KEYS, RIVALS, RIVAL_MONTH, canStartSecondTerm, startSecondTerm, absMonth, CONTINUE_ENDINGS, isWin } from '../src/engine.js';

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
check('son yolları: next → sonuç kartı geçerli, her sonuç kartında son + geri dönüş var', () => {
  const byId = Object.fromEntries(CARDS.map(c => [c.id, c]));
  const referenced = new Set();
  for (const c of CARDS) for (const ch of c.choices) if (ch.next) {
    const f = byId[ch.next.id];
    referenced.add(ch.next.id);
    if (!f) fail(`${c.id}: next → tanımsız kart ${ch.next.id}`);
    else if (!f.followup) fail(`${c.id}: next → ${ch.next.id} followup değil (rastgele de çıkar)`);
    if (ch.end) fail(`${c.id}: aynı seçenekte hem end hem next`);
  }
  for (const c of CARDS.filter(c => c.followup)) {
    if (!referenced.has(c.id)) fail(`${c.id}: hiçbir seçenek bu sonuç kartına yol açmıyor`);
    if (!c.choices.some(ch => ch.end)) fail(`${c.id}: son seçeneği yok`);
    if (!c.choices.some(ch => !ch.end)) fail(`${c.id}: geri dönüş seçeneği yok`);
  }
});
check('son yolları: sonuç kartı zamanında gelir (Ay 48\'de açılsa bile seçimden önce)', () => {
  for (const [id, month] of [['x-balik', 20], ['x-pamuk3', 30], ['iptal', 47], ['iptal', 48]]) {
    const card = CARDS.find(c => c.id === id);
    const ci = card.choices.findIndex(ch => ch.next);
    const s = newState('Test'); s.month = month; s.counters.authority = 3; s.counters.pamuk = 2;
    s.stats = { halk: 30, hazine: 50, duzen: 50, itibar: 50 }; s.rel.general = 60;
    s.current = { kind: 'card', id };
    applyChoice(s, ci);
    let got = null;
    for (let i = 0; i < 6 && !got; i++) {
      if (!drawNext(s)) break;
      const c = resolveCard(s.current);
      if (c.id === card.choices[ci].next.id) got = s.month;
      else applyChoice(s, visibleChoices(s, c).findIndex(ch => !ch.end && !ch.next));
    }
    if (!got) fail(`${id} (Ay ${month}): sonuç kartı gelmedi`);
    else if (got - month > card.choices[ci].next.in + 2) fail(`${id}: sonuç kartı geç geldi (Ay ${got})`);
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
check('seçim gecesi yorumları çevrili ve her durum için satır var', () => {
  for (const l of ELECTION_LINES) {
    if (!EN.ELECTION?.[l.id]) fail(`seçim yorumu ${l.id}: EN yok`);
    if (l.who && !CHARACTERS[l.who]) fail(`seçim yorumu ${l.id}: bilinmeyen konuşmacı ${l.who}`);
    if (l.rival && !RIVALS.includes(l.rival)) fail(`seçim yorumu ${l.id}: bilinmeyen rakip ${l.rival}`);
  }
  // Rakipten bağımsız, her aşama/durum için en az 2 satır (tek gecede 1 kullanılır, yedek kalsın)
  const generic = (f) => ELECTION_LINES.filter(l => !l.rival && Object.entries(f).every(([k, v]) => l[k] === v)).length;
  if (generic({ phase: 'open' }) < 2) fail('seçim: açılış satırı az');
  for (const lead of ['you', 'rival', 'tie']) for (const phase of ['mid', 'late']) if (generic({ phase, lead }) < 2) fail(`seçim: ${phase}/${lead} satırı az`);
  for (const result of ['big', 'win', 'close', 'lose', 'rout', 'surprise']) if (generic({ phase: 'end', result }) < 1) fail(`seçim: sonuç ${result} satırı yok`);
  for (const rival of RIVALS) if (!pickElectionLine({ phase: 'open', rival })) fail(`seçim: ${rival} için açılış yok`);
});
check('rakipler: her rakibin kampanya ve münazara kartı var', () => {
  for (const rival of RIVALS) {
    const st = newState('Test'); st.flags.rakip = rival;
    for (const rel of [80, 20]) {
      st.rel[rival] = rel; st.rel.general = rel;
      for (const at of [RIVAL_MONTH, 44]) {
        const n = CARDS.filter(c => c.kind === 'story' && !c.term && c.at === at && (!c.when || c.when(st))).length;
        if (n !== 1) fail(`rakip ${rival}, ay ${at}: ${n} kart uygun (1 olmalı)`);
      }
    }
  }
});
check('rakibe özel son metinleri iki dilde aynı', () => {
  for (const k of ENDING_ORDER) {
    const tr = Object.keys(ENDINGS[k].byRival || {}), en = Object.keys(EN.ENDINGS[k]?.byRival || {});
    for (const r of tr) {
      if (!RIVALS.includes(r)) fail(`son ${k}: bilinmeyen rakip ${r}`);
      if (!en.includes(r)) fail(`son ${k}: EN byRival.${r} yok`);
      const img = ENDINGS[k].byRival[r].img; if (img) portraitOk(img, `son ${k}/${r}`);
    }
    for (const r of en) if (!tr.includes(r)) fail(`son ${k}: TR byRival.${r} yok`);
  }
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
  for (const k of ['helpItems', 'introPages', 'introCollapse', 'months']) if (UI.tr[k].length !== UI.en[k].length) fail(`ui ${k}: dizi uzunluğu farklı`);
});

console.log('\nKod');
check('tüm kod dosyalarının sözdizimi geçerli (DOM gerektirenler dahil)', () => {
  for (const dir of ['src', 'data', 'data/i18n']) for (const f of readdirSync(dir).filter(x => x.endsWith('.js'))) {
    const r = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: readFileSync(`${dir}/${f}`) });
    if (r.status !== 0) fail(`${dir}/${f}: ${String(r.stderr).split('\n').find(l => l.includes('Error')) || 'sözdizimi hatası'}`);
  }
});

console.log('\nNişanlar');
check('nişanlar geçerli: benzersiz id, EN çeviri, simge, denetim işlevi', () => {
  const ids = CHALLENGES.map(c => c.id);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) fail('tekrar eden nişan: ' + dup.join(', '));
  const main = readFileSync('src/main.js', 'utf8');
  for (const c of CHALLENGES) {
    if (!EN.CHALLENGES?.[c.id]?.title || !EN.CHALLENGES[c.id].text) fail(`${c.id}: EN başlık/metin yok`);
    if (!c.title || !c.text) fail(`${c.id}: TR başlık/metin yok`);
    if (typeof c.check !== 'function') fail(`${c.id}: check yok`);
    if (!new RegExp(`\\n  ${c.icon}: '`).test(main)) fail(`${c.id}: main.js MEDAL_ICONS içinde simge yok: ${c.icon}`);
  }
  for (const id of Object.keys(EN.CHALLENGES || {})) if (!ids.includes(id)) warn(`en.js CHALLENGES'ta sahipsiz: ${id}`);
});

console.log('\nSöz Defteri');
check('kayıtlar geçerli: çeviri, portre, etiket, bayrak, bekleyen kart', () => {
  const ids = LEDGER.map(e => e.id);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) fail('tekrar eden kayıt: ' + dup.join(', '));
  const setKeys = new Set(CARDS.flatMap(c => (c.choices || []).flatMap(ch => Object.keys(ch.set || {}))));
  const nextIds = new Set(CARDS.flatMap(c => (c.choices || []).map(ch => ch.next?.id).filter(Boolean)));
  for (const e of LEDGER) {
    const en = EN.LEDGER?.[e.id];
    if (!en) fail(`${e.id}: EN yok`);
    for (const ph of ['{who}', '{b}', '{miras}']) if (e.text.includes(ph) !== !!en?.includes(ph)) fail(`${e.id}: ${ph} TR/EN uyuşmuyor`);
    if (!['path', 'open', 'kept', 'broken'].includes(e.tag)) fail(`${e.id}: bilinmeyen etiket ${e.tag}`);
    if (typeof e.who === 'string') { if (!CHARACTERS[e.who]) fail(`${e.id}: bilinmeyen karakter ${e.who}`); else portraitOk(e.who, 'defter ' + e.id); }
    if (e.flag && !setKeys.has(e.flag) && !['branch', 'rakip'].includes(e.flag)) fail(`${e.id}: hiçbir kartın koymadığı bayrak ${e.flag}`);
    if (e.pending && !CARDS.find(c => c.id === e.pending && c.followup)) fail(`${e.id}: bekleyen kart yok ${e.pending}`);
    if (!e.pending && typeof e.when !== 'function') fail(`${e.id}: when yok`);
  }
  // Her son yolu (next) defterde "yolda" olarak görünmeli
  for (const id of nextIds) if (!LEDGER.find(e => e.pending === id)) fail(`son yolu ${id} defterde yok`);
  for (const id of Object.keys(EN.LEDGER || {})) if (!ids.includes(id)) warn(`en.js LEDGER'da sahipsiz: ${id}`);
  for (const lang of Object.keys(UI)) for (const k of ['path', 'open', 'kept', 'broken']) if (!UI[lang].ledgerTags?.[k]) fail(`ui.js ${lang}: ledgerTags.${k} yok`);
});

console.log('\nPWA');
check('service worker listesindeki tüm dosyalar mevcut', () => {
  const sw = readFileSync('service-worker.js', 'utf8');
  for (const f of sw.match(/'\.\/[^']*'/g).map(x => x.slice(1, -1))) if (f !== './' && !existsSync(f)) fail(`eksik: ${f}`);
});
check('kod ve veri dosyaları service worker listesinde', () => {
  const sw = readFileSync('service-worker.js', 'utf8');
  for (const f of ['./src/main.js', './src/engine.js', './src/i18n.js', './src/audio.js', './src/save.js', './src/effects.js', './src/report.js', './data/dialogue.js', './data/cards.js', './data/endings.js', './data/ledger.js', './data/challenges.js', './data/i18n/en.js', './data/i18n/ui.js']) {
    if (!sw.includes(`'${f}'`)) fail(`listede yok: ${f}`);
  }
});
check('önbellek kırıcı: index.html ?v= sürümü service worker VERSION ile aynı', () => {
  const sw = readFileSync('service-worker.js', 'utf8'), html = readFileSync('index.html', 'utf8');
  const ver = (sw.match(/VERSION = PREFIX \+ 'v([\d.]+)'/) || [])[1];
  if (!ver) return fail('service-worker.js VERSION okunamadı');
  for (const f of ['styles/main.css', 'src/main.js']) {
    const m = html.match(new RegExp(f.replace(/[./]/g, '\\$&') + '\\?v=([\\d.]+)'));
    if (!m) fail(`index.html: ${f} önbellek kırıcısız`);
    else if (m[1] !== ver) fail(`index.html: ${f}?v=${m[1]} ≠ SW ${ver}`);
  }
});
check('aynı köken güvenliği: SW yalnızca kendi kapsamına ve "oneday-" önbelleklerine dokunur', () => {
  const sw = readFileSync('service-worker.js', 'utf8');
  if (!/k\.startsWith\(PREFIX\)/.test(sw)) fail('activate başka projelerin önbelleklerini de silebilir');
  if (!/req\.url\.startsWith\(SCOPE\)/.test(sw)) fail('fetch kapsam dışı istekleri de yakalıyor');
  if (/caches\.match\(/.test(sw)) fail('caches.match tüm kökenin önbelleklerinde arar; kendi önbelleği (caches.open(VERSION)) kullanılmalı');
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
const rivalCounts = {};
const seenCards = new Set();
const ledgerSeen = new Set();
const term2Counts = {};
const badgeCounts = {};
const simMeta = { rivalsBeaten: [] };
let term2Runs = 0;
// Bir dönemi sonuna kadar oynatır. Dönem dışı hikâye kartı gelirse hata verir.
function playTerm(s, i) {
    let steps = 0;
    while (!s.ending) {
      if (++steps > 250) throw new Error('oyun bitmedi (sonsuz döngü?)');
      if (!drawNext(s)) { const r = electionEnding(s); s.ending = r.ending; s.vote = r.vote; break; }
      const card = resolveCard(s.current);
      if (card) seenCards.add(card.id);
      if (!card) throw new Error('kart çözülemedi: ' + JSON.stringify(s.current));
      if ((card.kind === 'story' || card.term) && (card.term || 1) !== (s.term || 1)) throw new Error(`${card.id}: ${s.term || 1}. dönemde yanlış dönem kartı`);
      const ch = visibleChoices(s, card);
      if (!ch.length) throw new Error(`${card.id}: görünür seçenek yok`);
      applyChoice(s, i % 2 ? carefulPick(s, ch) : randomPick(ch));
      for (const k of STAT_KEYS) if (s.stats[k] < 0 || s.stats[k] > 100) throw new Error(`istatistik sınır dışı: ${k}=${s.stats[k]}`);
      for (const e of ledgerEntries(s)) {
        if (!CHARACTERS[e.who]) throw new Error(`defter ${e.id}: bilinmeyen karakter ${e.who}`);
        if (e.m != null && e.m > absMonth(s)) throw new Error(`defter ${e.id}: gelecekteki ay ${e.m}`);
        ledgerSeen.add(e.id);
      }
    }
    if (!ENDINGS[s.ending]) throw new Error('tanımsız son: ' + s.ending);
    counts[s.ending]++;
    for (const c of earnedChallenges(s, simMeta)) badgeCounts[c.id] = (badgeCounts[c.id] || 0) + 1;
    if (isWin(s.ending) && s.vote != null && !simMeta.rivalsBeaten.includes(s.flags.rakip || 'kasirga')) simMeta.rivalsBeaten.push(s.flags.rakip || 'kasirga');
    if (s.flags.rakip) rivalCounts[s.flags.rakip] = (rivalCounts[s.flags.rakip] || 0) + 1;
}
check(`${N} oyun (yarı rastgele, yarı dikkatli) hatasız biter; kazananların çoğu 2. döneme devam eder`, () => {
  for (let i = 0; i < N; i++) {
    const s = newState('Test');
    playTerm(s, i);
    if (ENDINGS[s.ending].cat === 'donem') throw new Error('1. dönemde 2. dönem sonu: ' + s.ending);
    if (canStartSecondTerm(s) && Math.random() < 0.8) {
      startSecondTerm(s);
      term2Runs++;
      playTerm(s, i);
      term2Counts[s.ending] = (term2Counts[s.ending] || 0) + 1;
      if (canStartSecondTerm(s)) throw new Error('2. dönemden sonra 3. döneme geçiş açık kalmış');
    }
  }
});
check('2. dönem: kartları oynanıyor, 4 dönem sonu da çıkıyor', () => {
  const total = term2Runs || 1;
  console.log(`    2. dönem oyunları: ${term2Runs} · sonlar: ` + Object.entries(term2Counts).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} %${(100 * v / total).toFixed(1)}`).join(' · '));
  if (!term2Runs) fail('hiç 2. dönem oynanmadı');
  if (!quick) for (const k of ['T1', 'T2', 'T3', 'T4']) if (!term2Counts[k]) fail(`2. dönem sonu hiç görülmedi: ${k}`);
  const unseen = CARDS.filter(c => c.term === 2 && !c.followup && !seenCards.has(c.id)).map(c => c.id);
  if (!quick && unseen.length) fail('2. dönem kartı hiç gelmedi: ' + unseen.join(', '));
  for (const id of CONTINUE_ENDINGS) if (!ENDINGS[id] || ['erken', 'donem'].includes(ENDINGS[id].cat)) fail(`devam edilebilir son geçersiz: ${id}`);
});
check('seçime kalan oyunlarda rakip çeşitli (Kasırga ≤ %70, her rakip görülür)', () => {
  const total = Object.values(rivalCounts).reduce((a, b) => a + b, 0);
  const pct = (k) => (100 * (rivalCounts[k] || 0) / total).toFixed(0);
  console.log('    rakip dağılımı: ' + RIVALS.map(k => `${k} %${pct(k)}`).join(' · '));
  if ((rivalCounts.kasirga || 0) / total > 0.7) fail('Kasırga çok baskın');
  if (!quick) for (const k of RIVALS) if (!rivalCounts[k]) fail(`rakip hiç görülmedi: ${k}`);
});
check('nişanlar simülasyonda kazanılabiliyor (zor mod hariç; botta bayrak yok)', () => {
  const games = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  console.log('    nişan oranları: ' + CHALLENGES.map(c => `${c.id} %${(100 * (badgeCounts[c.id] || 0) / games).toFixed(1)}`).join(' · '));
  for (const c of CHALLENGES) if (c.id !== 'zor-gazi' && !badgeCounts[c.id]) (quick ? warn : fail)(`nişan hiç kazanılmadı: ${c.id}`);
});

check('Söz Defteri kayıtları oyunda görünüyor', () => {
  const missing = LEDGER.filter(e => !ledgerSeen.has(e.id)).map(e => e.id);
  console.log(`    görülen kayıt: ${ledgerSeen.size}/${LEDGER.length}`);
  if (!quick && missing.length) warn('simülasyonda hiç görülmeyen kayıt: ' + missing.join(', '));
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
