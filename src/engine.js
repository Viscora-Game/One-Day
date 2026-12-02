// Oyun motoru — DOM'dan bağımsız saf mantık (Node ile simüle edilebilir).
import { CARDS, WARNINGS, CRISES } from '../data/cards.js';

export const TOTAL_MONTHS = 48;
export const STAT_KEYS = ['halk', 'hazine', 'duzen', 'itibar'];
const WARN_AT = 20;
const WARN_COOLDOWN = 8;
const ABSURD_CHANCE = 0.2;
const MONTHLY_WEAR = 1;
// Denge katsayıları (tek ayar noktası): kart etkileri istatistiğe ve yöne göre ölçeklenir.
// Amaç: hazine her oyunda çökmesin, halk ve düzen de gerçek bir risk olsun. Simülasyonla ayarlanır.
export const FX_SCALE = {
  halk:   { pos: 0.85, neg: 1.2 },
  hazine: { pos: 1.15, neg: 0.85 },
  duzen:  { pos: 0.6,  neg: 1.5 },
  itibar: { pos: 0.95, neg: 1.15 },
};
export const VOTE_BASE = 3;
export const LANDSLIDE = 58;
export function scaledFx(k, v) {
  const f = FX_SCALE[k] ? (v >= 0 ? FX_SCALE[k].pos : FX_SCALE[k].neg) : 1;
  return Math.round(v * f);
}
// Halk sabırsızlanır, düzen aşınır: yıpranma bu ikisine daha sık denk gelir
const WEAR_POOL = ['halk', 'halk', 'halk', 'duzen', 'duzen', 'duzen', 'itibar', 'hazine'];
const GENERAL_LIMIT = 10;
export const POLL_MONTHS = [12, 24, 36];

const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));

// recent: önceki oyunlarda görülen kart id'leri (oyunlar arası hafıza)
export function newState(name = 'Sayın Lider', rng = Math.random, recent = []) {
  return {
    v: 1,
    name,
    month: 1,
    stats: { halk: 50, hazine: 50, duzen: 50, itibar: 50 },
    rel: { necla: 50, general: 50, baran: 50, nurten: 50, yildiz: 50, kasirga: 50, prof: 50, isinsan: 50 },
    counters: { scandal: 0, risk: 0, authority: 0, pamuk: 0, loop: 0 },
    flags: {},
    flagAt: {},      // bayrağın son değiştiği ay (Söz Defteri)
    seen: [],
    crisisUsed: {},
    pending: [],     // gecikmeli sonuç kartları: [{ id, at }] (seçenekteki next alanından)
    warnedAt: {},
    log: [],
    current: null,   // { kind, id, key }
    ending: null,
    seed: Math.floor(rng() * 1e9),
    recent,
  };
}

const clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));

// ── İkinci dönem (K-040) ──
// Kazanılan seçim sonlarından sonra aynı ülkeyle 48 ay daha. Bayraklar, ilişkiler ve görülen kartlar taşınır.
export const TERM2_BONUS = 5;
export const CONTINUE_ENDINGS =['S1', 'S2', 'H1', 'H2', 'H3', 'H8', 'H10', 'K1'];
// Kazanılmış sayılan sonlar (nişanlar için): devam edilebilen 1. dönem zaferleri + 2. dönemde kazanılan seçimler
export const WIN_ENDINGS = [...CONTINUE_ENDINGS, 'T1', 'T3'];
export const isWin = (id) => WIN_ENDINGS.includes(id);
export const canStartSecondTerm = (s) => (s.term || 1) === 1 && CONTINUE_ENDINGS.includes(s.ending);
// Mutlak ay (2. dönemin 1. ayı = 49): Söz Defteri ve takvim etiketleri için
export const absMonth = (s, m = s.month) => Math.min(m, TOTAL_MONTHS) + ((s.term || 1) - 1) * TOTAL_MONTHS;
// Döneme özgü bayraklar sıfırlanır (rakip, münazara, kampanya vaadi, büyük kriz sonucu…)
const TERM_RESET_FLAGS = ['rakip', 'munazara', 'vaat', 'nurtenAday', 'branchWin', 'branchFail', 'secimErtele'];
export function startSecondTerm(s) {
  s.prevTerms = [...(s.prevTerms || []), { ending: s.ending, vote: s.vote ?? null }];
  s.term = 2;
  s.month = 1;
  s.act = 0;
  // Balayı bitti: göstergeler yarı yarıya 50'ye döner
  for (const k of STAT_KEYS) s.stats[k] = Math.round((s.stats[k] + 50) / 2);
  s.counters.scandal = Math.max(0, (s.counters.scandal || 0) - 1);
  s.counters.risk = 0;
  for (const k of TERM_RESET_FLAGS) delete s.flags[k];
  s.crisisUsed = {};
  s.crisisSeen = 0;
  s.pending = [];
  s.warnedAt = {};
  s.log = [];
  s.polls = [];
  s.current = null;
  s.ending = null;
  delete s.vote;
  return s;
}

// Bir kartın (veya uyarı/kriz kartının) tanımını döndür
export function resolveCard(cur) {
  if (!cur) return null;
  if (cur.kind === 'warning') {
    const v = cur.v || 0;
    return { id: 'warn-' + cur.key + (v ? '-' + (v + 1) : ''), kind: 'warning', ...WARNINGS[cur.key][v] };
  }
  if (cur.kind === 'crisis') return { id: 'crisis-' + cur.key, kind: 'crisis', ...CRISES[cur.key] };
  return CARD_BY_ID[cur.id];
}

// Krizde kurtuluş seçeneği yalnızca bir kez sunulur (adalet kuralı: önce uyarı, sonra tek şans)
export function visibleChoices(s, card) {
  if (card.kind !== 'crisis') return card.choices;
  const key = card.id.replace('crisis-', '');
  // rescueIf: kurtuluşun şartı (ör. darbede General'in hâlâ biraz güvenmesi gerekir)
  return card.choices.filter(c => !c.rescue || (!s.crisisUsed[key] && (!c.rescueIf || c.rescueIf(s))));
}

function crisisKey(s) {
  for (const k of STAT_KEYS) if (s.stats[k] <= 0) return k;
  if (s.rel.general <= GENERAL_LIMIT) return 'general';
  if (s.counters.scandal >= 4) return 'scandal';
  if (s.counters.risk >= 3) return 'risk';
  return null;
}

function eligible(s, c) {
  if (c.followup) return false;   // sonuç kartları yalnızca sıradan (pending) gelir
  // Dönem: hikâye kartları varsayılan 1. dönemdir; term alanı olan kartlar yalnızca o dönemde gelir
  if ((c.kind === 'story' || c.term) && (c.term || 1) !== (s.term || 1)) return false;
  if (s.seen.includes(c.id) && !c.repeat) return false;
  if (c.from && s.month < c.from) return false;
  if (c.to && s.month > c.to) return false;
  if (c.when && !c.when(s)) return false;
  return true;
}

// Son oyunlarda görülen kartlar daha az çıkar (tekrar hissini azaltır)
const RECENT_FACTOR = 0.25;
function pickWeighted(list, rng, recent = []) {
  const w = (c) => (c.weight || 1) * (recent.includes(c.id) ? RECENT_FACTOR : 1);
  const total = list.reduce((a, c) => a + w(c), 0);
  let r = rng() * total;
  for (const c of list) { r -= w(c); if (r <= 0) return c; }
  return list[list.length - 1];
}

// Perde 2 dalını belirle (Ay 13)
// Lama sözü tutulduysa A, Profesör dinlendiyse C; ikisi de yoksa ışıklar bazen kendiliğinden gelir
const UNPROMPTED_LIGHTS = 0.35;
function assignBranch(s, rng = Math.random) {
  if (s.flags.branch) return;
  if (s.flags.llama === 'kept') s.flags.branch = 'A';
  else if (s.flags.maskotKabul) s.flags.branch = 'D';
  else if (s.flags.profListened) s.flags.branch = 'C';
  else s.flags.branch = rng() < UNPROMPTED_LIGHTS ? 'C' : 'B';
  (s.flagAt ||= {}).branch = absMonth(s);
}

// Seçim rakibi (Ay 40'ta belirlenir): oyun içi olaylara göre değişir.
// Nurten aday olduysa rakip odur (sonradan aday olsa bile). Kasırga ile koalisyon varsa Kasırga aday olmaz.
export const RIVALS = ['kasirga', 'isinsan', 'general', 'lama', 'nurten'];
export const RIVAL_MONTH = 40;
function assignRival(s, rng = Math.random) {
  if (s.flags.rakip && (s.flags.rakip === 'nurten' || !s.flags.nurtenAday)) return;
  (s.flagAt ||= {}).rakip = absMonth(s);
  if (s.flags.nurtenAday) { s.flags.rakip = 'nurten'; return; }
  const opts = [];
  if (!s.flags.koalisyon) opts.push(['kasirga', 3]);
  // Lama sözü inkâr edildiyse (ya da çıkartmayla geçiştirildiyse) Lama Birliği aday çıkarır
  if (s.flags.llama === 'broken') opts.push(['lama', 5]);
  if (s.flags.llama === 'sticker') opts.push(['lama', 1]);
  // General ya çok yakın (kendini popüler sanıyor) ya çok küskün
  const g = s.rel.general ?? 50;
  opts.push(['general', g >= 65 || g <= 30 ? 4 : 0.5]);
  // Kâmil Kasa zenginleştiyse ya da robot bakanı sattıysa; koşul yoksa bile bazen "boşluğu satın alır"
  opts.push(['isinsan', (s.rel.isinsan ?? 50) >= 60 || s.flags.robotBakan ? 4 : s.flags.koalisyon ? 2 : 0.8]);
  const total = opts.reduce((a, o) => a + o[1], 0);
  let r = rng() * total;
  for (const [id, w] of opts) { r -= w; if (r <= 0) { s.flags.rakip = id; return; } }
  s.flags.rakip = opts[opts.length - 1][0];
}
export const rivalOf = (s) => s.flags.rakip || 'kasirga';

// Sıradaki kartı seç ve s.current'a yaz. Seçim zamanı geldiyse null döner.
export function drawNext(s, rng = Math.random) {
  if (s.ending) return null;
  // Seçimden önce bekleyen sonuç kartı kaldıysa (ör. Ay 48'de açılan son yolu) önce o gelir
  if (s.month > TOTAL_MONTHS && s.pending?.length) {
    const p = s.pending.shift();
    s.current = { kind: 'card', id: p.id }; return s.current;
  }
  if (s.month > TOTAL_MONTHS) { s.current = null; return null; }
  if (s.month >= 13) assignBranch(s, rng);
  if (s.month >= RIVAL_MONTH) assignRival(s, rng);

  // 1) Kriz
  const ck = crisisKey(s);
  if (ck) { s.current = { kind: 'crisis', key: ck }; return s.current; }

  // 2) Uyarı
  for (const k of STAT_KEYS) {
    const last = s.warnedAt[k] ?? -99;
    if (s.stats[k] <= WARN_AT && s.month - last >= WARN_COOLDOWN) {
      s.warnedAt[k] = s.month;
      // Arka arkaya aynı uyarı versiyonu gelmesin
      s.warnVariant ??= {};
      const n = WARNINGS[k].length, lastV = s.warnVariant[k] ?? -1;
      let v = Math.floor(rng() * n);
      if (n > 1 && v === lastV) v = (v + 1) % n;
      s.warnVariant[k] = v;
      s.current = { kind: 'warning', key: k, v };
      return s.current;
    }
  }

  // 3) Hikâye kartı (bu ayın)
  let story = CARDS.find(c => c.kind === 'story' && c.at === s.month && eligible(s, c));
  // Zamanı gelen sonuç kartı (son yolu): hikâye kartı yoksa bu ay gelir, varsa bir ay bekler
  const due = !story && (s.pending || []).find(p => p.at <= s.month);
  if (due) {
    s.pending = s.pending.filter(p => p !== due);
    s.current = { kind: 'card', id: due.id }; return s.current;
  }
  // Aynı gruptaki varyantlardan biri seçilir (ör. yemin töreninin farklı versiyonları)
  if (story?.group) story = pickWeighted(CARDS.filter(c => c.kind === 'story' && c.group === story.group && c.at === s.month && eligible(s, c)), rng, s.recent || []);
  if (story) { s.current = { kind: 'card', id: story.id }; return s.current; }

  // 4) Absürt olay (şans + koşullu ağırlıklar)
  const absurd = CARDS.filter(c => c.kind === 'absurd' && eligible(s, c));
  if (absurd.length && rng() < ABSURD_CHANCE) {
    const c = pickWeighted(absurd, rng, s.recent || []);
    s.current = { kind: 'card', id: c.id }; return s.current;
  }

  // 5) Rutin
  let routine = CARDS.filter(c => c.kind === 'routine' && eligible(s, c));
  if (!routine.length) routine = absurd.length ? absurd : CARDS.filter(c => c.kind === 'routine');
  const c = pickWeighted(routine, rng, s.recent || []);
  s.current = { kind: 'card', id: c.id };
  return s.current;
}

// Seçimi uygula. Dönüş: { deltas, res, ending }
export function applyChoice(s, choiceIndex, rng = Math.random) {
  const card = resolveCard(s.current);
  const choice = visibleChoices(s, card)[choiceIndex];
  const before = { ...s.stats };

  for (const [k, v] of Object.entries(choice.fx || {})) s.stats[k] = clamp(s.stats[k] + scaledFx(k, v));
  for (const [k, v] of Object.entries(choice.setStat || {})) s.stats[k] = v;
  for (const [k, v] of Object.entries(choice.rel || {})) s.rel[k] = clamp((s.rel[k] ?? 50) + v);
  for (const [k, v] of Object.entries(choice.setRel || {})) s.rel[k] = v;
  for (const [k, v] of Object.entries(choice.add || {})) s.counters[k] = Math.max(0, (s.counters[k] || 0) + v);
  for (const [k, v] of Object.entries(choice.setCounter || {})) s.counters[k] = v;
  Object.assign(s.flags, choice.set || {});
  // Söz Defteri için: her bayrağın son değiştiği ay
  for (const k of Object.keys(choice.set || {})) (s.flagAt ||= {})[k] = absMonth(s);
  // Son yolu: oyun hemen bitmez; birkaç ay sonra bir sonuç kartı gelir (orada son ya da geri dönüş)
  if (choice.next) (s.pending ||= []).push({ id: choice.next.id, at: s.month + (choice.next.in || 1) });

  if (card.kind === 'crisis' && choice.rescue) s.crisisUsed[card.id.replace('crisis-', '')] = true;
  if (card.kind === 'crisis') s.crisisSeen = (s.crisisSeen || 0) + 1;   // nişan: Sıfır Kriz
  if (card.kind !== 'warning' && card.kind !== 'crisis') s.seen.push(card.id);

  const deltas = {};
  for (const k of STAT_KEYS) if (s.stats[k] !== before[k]) deltas[k] = s.stats[k] - before[k];

  s.log.push({ m: s.month, id: card.id, who: card.who, t: choice.t, ci: card.choices.indexOf(choice), d: deltas, key: !!choice.key });

  if (choice.end) s.ending = choice.end;

  // Uyarı ve kriz kartları zaman harcamaz; diğerleri bir ay ilerletir.
  // Zamanın yıpratması: her ay rastgele bir istatistik 1 puan düşer.
  // Oyunu bitiren seçimde ay ilerlemez (son ekranındaki görev süresi doğru kalsın).
  if (!choice.end && card.kind !== 'warning' && card.kind !== 'crisis') {
    s.month += 1;
    const k = WEAR_POOL[Math.floor(rng() * WEAR_POOL.length)];
    s.stats[k] = clamp(s.stats[k] - MONTHLY_WEAR);
  }
  s.current = null;

  return { deltas, res: choice.res || null, ending: s.ending };
}

// Oy oranı (seçim gecesi ve kamuoyu yoklamaları)
export function voteShare(s) {
  const st = s.stats;
  // +VOTE_BASE: FX_SCALE ile düşen ortalama istatistikleri dengeler
  let v = VOTE_BASE + 0.30 * st.halk + 0.20 * st.hazine + 0.20 * st.duzen + 0.15 * st.itibar + 0.15 * (s.rel.nurten ?? 50);
  if (s.flags.llama === 'kept') v += 4;
  if (s.flags.llama === 'broken') v -= 5;
  if (s.flags.branchWin) v += 4;
  if (s.flags.munazara === 1) v += 3;
  if (s.flags.munazara === -1) v -= 4;
  if (s.flags.munazara === 'rakam') v += st.hazine >= 50 ? 5 : -5;
  if (s.flags.vaat === 'tatil') v += 2;
  // 2. dönem: miras projesi, dönem sınırını kaldırmak, veliaht (sizin kadar tanınmıyor; size yakınlığı kadar oy taşır)
  // Tanınmışlık bonusu, göstergelerin 50'ye dönmesini ve ilk dönem dal bonusunun (branchWin) düşmesini dengeler.
  // Dönem sınırını kaldırmanın bedeli otoriter eğilim sayacından ve kartın kendi etkilerinden gelir.
  if (s.term === 2) {
    v += TERM2_BONUS;
    if (s.flags.mirasOk === true) v += 4;
    if (s.flags.mirasOk === false) v -= 4;
    if (s.flags.veliaht) v += -1 + ((s.rel[s.flags.veliaht] ?? 50) - 50) * 0.1;
  }
  v -= 2 * s.counters.scandal;
  v -= Math.max(0, s.counters.authority - 1) * 1.5;
  // Kasırga en zayıf noktanızı hedef alır
  const weakest = Math.min(...STAT_KEYS.map(k => st[k]));
  v -= Math.max(0, 40 - weakest) * 0.25;
  return clamp(v, 3, 97);
}

export function pollShare(s, rng = Math.random) {
  return clamp(voteShare(s) + (rng() * 6 - 3), 3, 97);
}

// Seçim gecesi sonucu → son id
export function electionEnding(s) {
  const v = voteShare(s);
  if (s.counters.loop >= 1 && Math.abs(v - 50) < 1.5) return { vote: 50, ending: 'G2' };
  const win = v > 50;
  // 2. dönem: dönem sınırına uyduysanız veliahtınız yarışır (T3/T4), kaldırdıysanız siz (T1/T2)
  if (s.term === 2) {
    if (s.flags.veliaht) return { vote: v, ending: win ? 'T3' : 'T4' };
    return { vote: v, ending: win ? 'T1' : 'T2' };
  }
  if (win && s.flags.branchWin) {
    if (s.flags.branch === 'A' && s.flags.llama === 'kept') return { vote: v, ending: 'H1' };
    if (s.flags.branch === 'B') return { vote: v, ending: 'H2' };
    if (s.flags.branch === 'C') return { vote: v, ending: 'H3' };
    if (s.flags.branch === 'D') return { vote: v, ending: 'H8' };
  }
  // Başa baş + Kasırga ile yakınlaşma → koalisyon
  if (s.flags.koalisyon && Math.abs(v - 50) < 5) return { vote: v, ending: 'K1' };
  if (!win) {
    if (s.flags.nurtenAday) return { vote: v, ending: 'N1' };
    if (s.flags.branch === 'A' && s.flags.lamaDanisman && v < 40) return { vote: v, ending: 'G3' };
    if (s.flags.branch === 'D' && s.flags.yumruYardimci) return { vote: v, ending: 'G4' };
    if (s.flags.branchFail) return { vote: v, ending: { A: 'H5', B: 'H6', C: 'H7', D: 'H9' }[s.flags.branch] };
  }
  if (win && s.flags.seffaf && s.counters.scandal === 0) return { vote: v, ending: 'H10' };
  if (v >= LANDSLIDE) return { vote: v, ending: 'S1' };
  if (win) return { vote: v, ending: 'S2' };
  if (v >= 40) return { vote: v, ending: 'S3' };
  return { vote: v, ending: 'S4' };
}

// "Seni buraya getiren kararlar": son ile ilgili en etkili 3 karar
export function blameDecisions(s, statKey) {
  const entries = s.log.filter(e => !e.id.startsWith('warn-') && !e.id.startsWith('crisis-'));
  let ranked;
  if (statKey) ranked = entries.filter(e => (e.d[statKey] || 0) < 0).sort((a, b) => a.d[statKey] - b.d[statKey]);
  else ranked = entries.filter(e => e.key).reverse();
  if (ranked.length < 3) ranked = ranked.concat(entries.filter(e => e.key && !ranked.includes(e)).reverse());
  return ranked.slice(0, 3).sort((a, b) => a.m - b.m);
}

export function fill(text, s, rivalName = '') {
  return text.replaceAll('{lider}', s.name).replaceAll('{rakip}', rivalName);
}
