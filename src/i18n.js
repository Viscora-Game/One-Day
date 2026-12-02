// Dil desteği — kayıtlı tercih → cihaz dili (tr* → Türkçe, diğer → İngilizce).
// Türkçe kaynak metin data/*.js'te; diğer diller data/i18n/<kod>.js (yoksa Türkçe gösterilir).
import { UI, LANGUAGES } from '../data/i18n/ui.js';
import * as EN from '../data/i18n/en.js';
import { CHARACTERS as CHARS_TR, STATS as STATS_TR } from '../data/characters.js';
import { ENDINGS as ENDINGS_TR } from '../data/endings.js';

const CONTENT = { en: EN };
let lang = 'tr';

export function detectLang(saved) {
  if (saved && UI[saved]) return saved;
  const prefs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'en'];
  return prefs.some(l => String(l).toLowerCase().startsWith('tr')) ? 'tr' : 'en';
}

export function setLang(code) {
  lang = UI[code] ? code : 'tr';
  document.documentElement.lang = lang;
  document.title = UI[lang].docTitle;
}
export const getLang = () => lang;
export { LANGUAGES };

// Arayüz metni: t('poll.title') veya t('opened', { p: 40 })
export function t(key, vars) {
  let v = key.split('.').reduce((o, k) => (o == null ? o : o[k]), UI[lang]);
  if (v == null) v = key.split('.').reduce((o, k) => (o == null ? o : o[k]), UI.tr);
  if (typeof v === 'string' && vars) v = v.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
  return v;
}

const content = () => CONTENT[lang];

export function character(id) {
  return content()?.CHARACTERS?.[id] || CHARS_TR[id] || { name: '', title: '' };
}
export function stat(k) {
  return content()?.STATS?.[k] || STATS_TR[k];
}

export function cardText(card) {
  return content()?.CARDS?.[card.id]?.text || card.text;
}

// Seçenek etiketi ve sonuç metni (orijinal sıradaki indekse göre)
function choiceEntry(cardId, idx) {
  const c = content()?.CARDS?.[cardId]?.c?.[idx];
  if (c == null) return null;
  return Array.isArray(c) ? { t: c[0], res: c[1] } : { t: c };
}
export function choiceLabel(card, choice) {
  const idx = card.choices.indexOf(choice);
  return choiceEntry(card.id, idx)?.t || choice.t;
}
export function choiceRes(card, choice) {
  const idx = card.choices.indexOf(choice);
  return choiceEntry(card.id, idx)?.res || choice.res;
}
// Kayıt defterindeki bir karar (kart id + seçenek indeksi) için etiket
export function logLabel(entry, cardById) {
  const tr = entry.t;
  if (entry.ci == null) return tr;
  return choiceEntry(entry.id, entry.ci)?.t || tr;
}

export function pollText(line) {
  return content()?.POLL?.[line.id] || line.text;
}

export function electionText(line) {
  return content()?.ELECTION?.[line.id] || line.text;
}

// rival verilirse rakibe özel metin/görsel (byRival) uygulanır; galeride varsayılan metin
export function ending(id, rival) {
  const base = ENDINGS_TR[id];
  const loc = content()?.ENDINGS?.[id] || {};
  const e = { ...base, ...loc };
  if (rival) Object.assign(e, base.byRival?.[rival], loc.byRival?.[rival]);
  return e;
}

// Nişan başlığı ve açıklaması (data/challenges.js) — İngilizcesi en.js CHALLENGES[id]
export function challengeText(c) {
  const e = content()?.CHALLENGES?.[c.id];
  return { title: e?.title || c.title, text: e?.text || c.text };
}

// Söz Defteri kaydı (data/ledger.js) — İngilizcesi en.js LEDGER[id]
export function ledgerText(entry) {
  return content()?.LEDGER?.[entry.id] || entry.text;
}
