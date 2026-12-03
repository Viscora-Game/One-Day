// Arayüz denetleyicisi — ekranlar: başlık, ayarlar, giriş, perde, oyun, kabine, yoklama, seçim gecesi, son, galeri
import {
  newState, drawNext, applyChoice, resolveCard, visibleChoices, pollShare,
  electionEnding, blameDecisions, rivalOf, scaledFx, TOTAL_MONTHS, STAT_KEYS, POLL_MONTHS,
  canStartSecondTerm, startSecondTerm, absMonth, isWin,
} from './engine.js';
import { CHALLENGES, earnedChallenges } from '../data/challenges.js';
import { save } from './save.js';
import { ENDING_ORDER } from '../data/endings.js';
import { pickPollLine, pickElectionLine, electionResult } from '../data/dialogue.js';
import { CHARACTERS as CHAR_DATA } from '../data/characters.js';
import {
  t, setLang, getLang, detectLang, LANGUAGES, character, stat, cardText, choiceLabel, choiceRes, logLabel, ending, pollText, electionText, ledgerText, challengeText,
} from './i18n.js';
import { ledgerEntries } from '../data/ledger.js';
import { sfx, configure as configureAudio } from './audio.js';
import { renderReport, shareReport, downloadReport, safeFileName } from './report.js';
import { playEndingEffect, cardEnterEffect, reducedMotion, applyMotionSetting } from './effects.js';

const app = document.getElementById('app');
// Sürüm numarası: index.html'deki ?v= önbellek kırıcısından (service-worker.js VERSION ile aynı tutulur) — ayrıca elle yazılmaz
const APP_VERSION = new URL(import.meta.url).searchParams.get('v') || '';
let state = null;
let settings = save.loadSettings();

// ───────── yardımcılar ─────────
const esc = (x) => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Portresi henüz üretilmemiş karakterler (pending) için Stil D yer tutucusu
const PLACEHOLDER = './assets/portraits/_bekliyor.webp';
const portrait = (id) => (CHAR_DATA[id]?.pending ? PLACEHOLDER : `./assets/portraits/${id}.webp`);
document.addEventListener('error', (e) => {
  const img = e.target;
  if (img.tagName === 'IMG' && !img.dataset.fallback) { img.dataset.fallback = '1'; img.src = PLACEHOLDER; }
}, true);
const wait = (ms) => new Promise(r => setTimeout(r, ms));
// s: oyun durumu (son ekranından sonra state boşalır; karne/galeri için verilebilir)
const fill = (text, s = state) => String(text)
  .replaceAll('{lider}', s ? s.name : t('defaultName'))
  .replaceAll('{rakip}', s ? character(rivalOf(s)).name : t('rivalGeneric'))
  .replaceAll('{veliaht}', s?.flags.veliaht ? character(s.flags.veliaht).name : t('heirGeneric'))
  .replaceAll('{miras}', t('mirasNames')[s?.flags.miras] || '');
const on = (sel, fn, root = app) => root.querySelector(sel)?.addEventListener('click', (e) => { sfx.tap(); fn(e); });

const ICONS = {
  halk: '<path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 20c0-3.3 2.7-6 6-6s6 2.7 6 6H2Zm12 0c0-1.6-.5-3-1.4-4.2A6 6 0 0 1 22 20h-8Z"/>',
  hazine: '<path d="M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3Zm-8 5.5C5.7 9.9 8.7 10.5 12 10.5s6.3-.6 8-2v3.5c0 1.7-3.6 3-8 3s-8-1.3-8-3V8.5Zm0 6c1.7 1.4 4.7 2 8 2s6.3-.6 8-2V18c0 1.7-3.6 3-8 3s-8-1.3-8-3v-3.5Z"/>',
  duzen: '<path d="M11 3h2v2.1l6 1.6V8h-1.3l2.8 6.2c0 1.8-1.6 3-3.5 3s-3.5-1.2-3.5-3L16.3 8H13v11h4v2H7v-2h4V8H7.7l2.8 6.2c0 1.8-1.6 3-3.5 3S3.5 16 3.5 14.2L6.3 8H5V6.7l6-1.6V3Zm6 6.6-1.6 4.4h3.2L17 9.6Zm-10 0L5.4 14h3.2L7 9.6Z"/>',
  itibar: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.9 9h-3a15 15 0 0 0-1.3-5.5A8 8 0 0 1 18.9 11ZM12 4.1c.9 1.2 1.8 3.5 2 6.9h-4c.2-3.4 1.1-5.7 2-6.9ZM9.4 5.5A15 15 0 0 0 8.1 11h-3a8 8 0 0 1 4.3-5.5ZM5.1 13h3a15 15 0 0 0 1.3 5.5A8 8 0 0 1 5.1 13Zm6.9 6.9c-.9-1.2-1.8-3.5-2-6.9h4c-.2 3.4-1.1 5.7-2 6.9Zm2.6-1.4a15 15 0 0 0 1.3-5.5h3a8 8 0 0 1-4.3 5.5Z"/>',
};
const icon = (k, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;

// Dönem içi ay → takvim etiketi (2. dönemde yıllar 5–8). Mutlak ay için term = 1 verilir.
const absLabel = (abs) => t('monthLabel', { y: Math.ceil(abs / 12), m: t('months')[(abs - 1) % 12] });
function monthLabel(m, term = state?.term || 1) {
  return absLabel(Math.min(m, TOTAL_MONTHS) + (term - 1) * TOTAL_MONTHS);
}
const actOf = (m) => (m <= 12 ? 1 : m <= 36 ? 2 : 3);

// Sayfa geçişi: eski sayfa masadan kalkar, yenisi bırakılır (oyun → oyun anında; kart animasyonu var)
async function paint(html) {
  const old = app.querySelector('.screen');
  const toGame = html.includes('class="screen game"');
  if (old && !reducedMotion() && !(toGame && old.classList.contains('game'))) {
    old.classList.add('screen-out');
    await wait(170);
  }
  app.innerHTML = html;
  window.scrollTo(0, 0);
  focusScreen();
}

// ───────── ERİŞİLEBİLİRLİK (F5-11) ─────────
// Ekran değişince odak yeni ekranın başına (oyunda kart, diğerlerinde başlık) taşınır; açık pencere varsa dokunulmaz.
function focusScreen() {
  if (document.querySelector('.overlay')) return;
  const target = app.querySelector('.screen #card, .screen h1, .screen h2');
  if (!target) return;
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
}
// Ekran okuyucuya kısa duyuru (yalnızca kart metni ve karar sonucu; tüm sayfa canlı bölge değil)
let liveTimer = null;
function announce(text) {
  const el = document.getElementById('sr-live');
  if (!el) return;
  el.textContent = '';
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => { el.textContent = text; }, 60);
}

function persist() { if (state) save.saveRun(state); }
function applyTextSize(size = 'normal') { document.documentElement.dataset.text = size; }
function saveSettings() { save.saveSettings(settings); configureAudio(settings); applyMotionSetting(settings.motion); applyTextSize(settings.textSize); }
function setAlarm(onOff) { document.body.classList.toggle('alarm', !!onOff); }

// ───────── BAŞLIK EKRANI ─────────
async function showTitle() {
  setAlarm(false);
  const run = save.loadRun();
  const found = Object.keys(save.loadEndings()).length;
  // Son belirlendi ama son ekranı hiç açılmadıysa (uygulama arada kapandı) "Devam Et" son ekranına götürür
  const unseenEnd = run && run.ending && !run.endingShown;
  const canContinue = run && (!run.ending || unseenEnd);
  const canSecond = run && run.ending && !unseenEnd && canStartSecondTerm(run);
  await paint(`
    <section class="screen title-screen">
      <div class="title-art" style="background-image:url(./assets/art/title.webp)"></div>
      <div class="lamp-glow"></div>
      <div class="top-bar">
        <div class="lang-pill" role="group" aria-label="${t('language')}">
          ${LANGUAGES.map(l => `<button data-lang="${l.code}" class="${getLang() === l.code ? 'on' : ''}">${l.code.toUpperCase()}</button>`).join('')}
        </div>
        <button class="icon-btn" data-act="settings" aria-label="${t('settings')}">⚙</button>
      </div>
      <div class="title-box">
        <p class="kicker">${t('kicker')}</p>
        <h1>${t('gameTitle')}</h1>
        <p class="tagline">${t('tagline')}</p>
        <div class="menu">
          ${canContinue ? `<button class="btn primary" data-act="continue">${t('continue')} <small>${monthLabel(run.month, run.term || 1)}</small></button>` : ''}
          ${canSecond ? `<button class="btn primary" data-act="second">${t('secondTermShort')} <small>${esc(run.name)}</small></button>` : ''}
          <button class="btn ${canContinue || canSecond ? '' : 'primary'}" data-act="new">${t('newGame')}</button>
          <button class="btn" data-act="gallery">${t('gallery')} <small>${found}/${ENDING_ORDER.length}</small></button>
          <button class="btn ghost" data-act="help">${t('help')}</button>
        </div>
      </div>
    </section>`);
  app.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { sfx.tap(); changeLang(b.dataset.lang); showTitle(); }));
  on('[data-act="continue"]', () => { state = migrate(run); nextTurn(); });
  on('[data-act="second"]', () => beginSecondTerm(run));
  on('[data-act="new"]', showIntro);
  on('[data-act="gallery"]', () => showGallery(showTitle));
  on('[data-act="help"]', () => showHelp(showTitle));
  on('[data-act="settings"]', () => showSettings(showTitle));
}

function changeLang(code) {
  const oldDefault = t('defaultName');
  setLang(code);
  if (!settings.name || settings.name === oldDefault) settings.name = null;
  settings.lang = code;
  saveSettings();
}

// Eski kayıtlarla uyumluluk
function migrate(s) {
  s.act ??= actOf(s.month);
  s.polls ??= [];
  return s;
}
// 2. dönemde yıl numaraları 4 kayar (yoklama "5. yıl sonu" vb.)
const yearOffset = (s = state) => ((s?.term || 1) - 1) * (TOTAL_MONTHS / 12);

// Kazanılmış 1. dönemden ikinci döneme geçiş (K-040)
function beginSecondTerm(run) {
  state = startSecondTerm(migrate(run));
  delete state.endingShown;
  state.hardAll = !!settings.hard;   // nişan: Zor Mod Gazisi (dönem başında açık olmalı)
  lastMonthShown = null;
  persist();
  nextTurn();
}

// ───────── AYARLAR (F5-10: gruplu, titremesiz yerinde güncelleme, sürüm burada) ─────────
async function showSettings(back, instant = false) {
  const toggle = (key, label) => `
    <div class="setting-row"><span>${label}</span>
      <button class="switch ${settings[key] ? 'on' : ''}" data-toggle="${key}" aria-pressed="${settings[key]}">${settings[key] ? t('on') : t('off')}</button>
    </div>`;
  const html = `
    <section class="screen paper settings${instant ? ' no-anim' : ''}">
      <h2>${t('settingsTitle')}</h2>
      <div class="setting-group">
        <h3>${t('settingsGroupGame')}</h3>
        <div class="setting-row"><span>${t('language')}</span>
          <div class="lang-pill big">${LANGUAGES.map(l => `<button data-lang="${l.code}" class="${getLang() === l.code ? 'on' : ''}">${l.label}</button>`).join('')}</div>
        </div>
        ${toggle('hard', t('hardMode'))}
        <p class="setting-note">${t('hardModeSub')}</p>
      </div>
      <div class="setting-group">
        <h3>${t('settingsGroupDisplay')}</h3>
        ${toggle('sound', t('sound'))}
        ${toggle('vibration', t('vibration'))}
        <div class="setting-row"><span>${t('textSize')}</span>
          <div class="lang-pill big">${['normal', 'large', 'xlarge'].map(z => `<button data-textsize="${z}" class="${(settings.textSize || 'normal') === z ? 'on' : ''}">${t('textSizeOpts')[z]}</button>`).join('')}</div>
        </div>
        <div class="setting-row"><span>${t('motion')}</span>
          <div class="lang-pill big">${['auto', 'on', 'reduce'].map(m => `<button data-motion="${m}" class="${(settings.motion || 'auto') === m ? 'on' : ''}">${t('motionOpts')[m]}</button>`).join('')}</div>
        </div>
      </div>
      <div class="setting-group">
        <h3>${t('settingsGroupData')}</h3>
        <a class="btn ghost" href="./privacy.html#${getLang()}">${t('privacy')}</a>
        <button class="btn danger" data-act="reset">${t('resetProgress')}</button>
        <p class="muted" id="msg"></p>
      </div>
      <p class="version">${t('version', { v: APP_VERSION })}<br>${t('credits')}</p>
      <button class="btn primary" data-act="back">${t('back')}</button>
    </section>`;
  if (instant) { app.innerHTML = html; focusScreen(); } else { await paint(html); }
  // Dil değişiminde tüm metinler değişir — animasyonsuz anında yenile (titreme yok)
  app.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { changeLang(b.dataset.lang); sfx.tap(); showSettings(back, true); }));
  // Diğer ayarlar sayfayı yeniden çizmeden yerinde güncellenir (sıfır titreme)
  app.querySelectorAll('[data-motion]').forEach(b => b.addEventListener('click', () => {
    settings.motion = b.dataset.motion; saveSettings(); sfx.tap();
    app.querySelectorAll('[data-motion]').forEach(x => x.classList.toggle('on', x === b));
  }));
  app.querySelectorAll('[data-textsize]').forEach(b => b.addEventListener('click', () => {
    settings.textSize = b.dataset.textsize; saveSettings(); sfx.tap();
    app.querySelectorAll('[data-textsize]').forEach(x => x.classList.toggle('on', x === b));
  }));
  app.querySelectorAll('[data-toggle]').forEach(b => b.addEventListener('click', () => {
    const key = b.dataset.toggle;
    settings[key] = !settings[key];
    // Zor mod oyun ortasında kapatılırsa bu dönem "tamamı zor modda" sayılmaz
    if (key === 'hard' && !settings.hard && state) { state.hardAll = false; persist(); }
    saveSettings(); sfx.tap();
    b.classList.toggle('on', settings[key]);
    b.setAttribute('aria-pressed', String(settings[key]));
    b.textContent = settings[key] ? t('on') : t('off');
  }));
  on('[data-act="reset"]', async () => {
    if (!await confirmDialog({ title: t('resetProgress'), text: t('resetConfirm'), ok: t('resetOk') })) return;
    save.resetEndings();
    const msg = app.querySelector('#msg');
    if (msg) msg.textContent = t('resetDone');
  });
  on('[data-act="back"]', back);
}

// ───────── NASIL OYNANIR ─────────
async function showHelp(back) {
  // Zor modda 3. madde (ok açıklaması) yön gizli versiyonuyla değişir
  const items = t('helpItems').map((x, i) => (i === 2 && settings.hard ? t('helpHard') : x)).map(x => x.replace(/\{(halk|hazine|duzen|itibar)\}/g, (_, k) => icon(k)));
  await paint(`
    <section class="screen paper">
      <h2>${t('helpTitle')}</h2>
      <ul class="help">${items.map(i => `<li>${i}</li>`).join('')}</ul>
      <button class="btn primary" data-act="back">${t('understood')}</button>
    </section>`);
  on('[data-act="back"]', back);
}

// ───────── GİRİŞ / ÖNCÜL ─────────
async function showIntro() {
  const collapse = t('introCollapse');
  let ci = Math.floor(Math.random() * collapse.length);
  if (collapse.length > 1 && ci === settings.introLast) ci = (ci + 1) % collapse.length;
  settings.introLast = ci; saveSettings();
  const pages = [...t('introPages')];
  pages.splice(2, 0, collapse[ci]);
  let page = 0;
  const render = async () => {
    const last = page === pages.length;
    await paint(`
      <section class="screen paper intro">
        <div class="intro-bg" style="background-image:url(./assets/art/title.webp)"></div>
        <div class="intro-dots">${pages.map((_, i) => `<span class="${i <= page ? 'on' : ''}"></span>`).join('')}<span class="${last ? 'on' : ''}"></span></div>
        ${last ? `
          <h2>${t('introFinal')}</h2>
          <label class="name-field">${t('nameLabel')}
            <input id="name" maxlength="24" autocomplete="off" value="${esc(settings.name || t('defaultName'))}">
          </label>
          <p class="muted">${t('introNote')}</p>
          <button class="btn primary" data-act="start">${t('swear')}</button>
        ` : `
          <p class="intro-text">${pages[page]}</p>
          <button class="btn primary" data-act="next">${t('next')}</button>
        `}
        <button class="btn ghost small" data-act="skip">${last ? t('back') : t('skip')}</button>
      </section>`);
    on('[data-act="next"]', () => { sfx.paper(); page++; render(); });
    on('[data-act="skip"]', () => { if (last) showTitle(); else { page = pages.length; render(); } });
    on('[data-act="start"]', () => {
      const name = (app.querySelector('#name').value || '').trim() || t('defaultName');
      settings.name = name === t('defaultName') ? null : name;
      saveSettings();
      state = newState(name, Math.random, save.loadRecent());
      state.hardAll = !!settings.hard;
      state.act = 0; state.polls = [];
      sfx.stamp();
      persist();
      nextTurn();
    });
  };
  render();
}

// ───────── PERDE GEÇİŞİ ─────────
// K-046: perde arka plan sahnesi (assets/art/act/*.webp, F5-13/F5-14). Bilinmeyen durumda null → düz ekran
function actScene(n, second, branch, miras) {
  if (second) {
    if (n === 2) return ['metro', 'heykel', 'kutuphane'].includes(miras) ? `t2-miras-${miras}` : 't2-act-2';
    return n === 1 || n === 3 ? `t2-act-${n}` : null;
  }
  if (n === 2) return ['A', 'B', 'C', 'D'].includes(branch) ? `act-2-${branch}` : null;
  return n === 1 || n === 3 ? `act-${n}` : null;
}

async function showAct(n) {
  const second = state.term === 2;
  const a = t(second ? 'acts2' : 'acts')[n];
  const b = second ? null : state.flags.branch;
  const mi = second && n === 2 ? state.flags.miras : null;
  const title = n === 2 && b ? t('branches')[b] : mi ? t('mirasNames')[mi] : a.t;
  const sub = n === 2 && b ? t('branchSub')[b] : mi ? t('mirasSub')[mi] : a.s;
  const scene = actScene(n, second, b, mi);
  await paint(`
    <section class="screen act-screen" data-act-n="${n}">
      ${scene ? `<div class="act-bg" aria-hidden="true" style="background-image:url('./assets/art/act/${scene}.webp')"></div>` : ''}
      <p class="act-num">${a.n}</p>
      <h2 class="act-title">${title}</h2>
      ${n === 2 && (b || mi) ? `<p class="kicker">${a.t}</p>` : ''}
      <p class="act-sub">${sub}</p>
      <button class="btn primary" data-act="cont">${t('cont')}</button>
    </section>`);
  sfx.act();
  on('[data-act="cont"]', () => { state.act = n; persist(); nextTurn(); });
}

// ───────── OYUN EKRANI ─────────
function statBar(k, value, delta) {
  const s = stat(k);
  const low = value <= 20 ? 'low' : '';
  const flash = delta ? (delta > 0 ? 'flash-up' : 'flash-down') : '';
  const d = delta ? `<span class="delta ${delta > 0 ? 'up' : 'down'}">${delta > 0 ? '▲' : '▼'}</span>` : '';
  // K-044: sayı yalnızca dokununca görünür (adın yerine); zor modda hiç yazılmaz
  const num = settings.hard ? '' : `<span class="stat-num">${Math.round(value)}</span>`;
  const label = settings.hard ? s.name : `${s.name} ${Math.round(value)}`;
  return `<div class="stat ${low} ${flash}" data-stat="${k}" title="${s.desc}" role="button" tabindex="0" aria-label="${esc(label)}">
      ${icon(k)}${d}
      <div class="bar"><i style="width:${value}%"></i></div>
      <span class="stat-name">${s.name}</span>${num}
    </div>`;
}

// Üst bar araçları (K-045): Söz Defteri · Kabine Dosyası · Menü — simgeler Gemini'nin önerisi (DEVIR 2026-12-03 (5))
const CABINET_ICON = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Zm9 4a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Zm-4 7.5c0-1.9 1.8-3 4-3s4 1.1 4 3H8Z"/></svg>';
const MENU_ICON = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v2H4V6Zm0 5h16v2H4v-2Zm0 5h16v2H4v-2Z"/></svg>';
function bindHud() {
  on('[data-act="menu"]', showMenu);
  on('[data-act="ledger"]', showLedger);
  on('[data-act="cabinet"]', showCabinet);
}

let lastMonthShown = null;
// shown: HUD'da gösterilecek ay. Karar sonucu ekrandayken önceki ay gösterilir; ay sıradaki kartta çevrilir.
function header(deltas = {}, shown = state.month) {
  const flip = lastMonthShown !== null && lastMonthShown !== shown;
  if (flip) sfx.flip();
  lastMonthShown = shown;
  const done = (Math.min(shown - 1, TOTAL_MONTHS) / TOTAL_MONTHS) * 100;
  return `<header class="hud">
      <div class="stats">${STAT_KEYS.map(k => statBar(k, state.stats[k], deltas[k])).join('')}</div>
      <div class="hud-row">
        ${state.term === 2 ? `<span class="term-badge" title="${t('termTag')}">II</span>` : ''}<span class="month ${flip ? 'flip' : ''}">${monthLabel(shown)}</span>
        <div class="progress" title="${shown}/${TOTAL_MONTHS}"><i style="width:${done}%"></i><b style="left:${done}%"></b></div>
        <div class="hud-tools">
          <button class="icon-btn${unreadLedger() ? ' has-dot' : ''}" data-act="ledger" aria-label="${t('ledger')}" title="${t('ledger')}">${BOOK_ICON}</button>
          <button class="icon-btn" data-act="cabinet" aria-label="${t('cabinet')}" title="${t('cabinet')}">${CABINET_ICON}</button>
          <button class="icon-btn" data-act="menu" aria-label="${t('menu')}" title="${t('menu')}">${MENU_ICON}</button>
        </div>
      </div>
    </header>`;
}

function affected(c) {
  const keys = new Set([...Object.keys(c.fx || {}).filter(k => c.fx[k] !== 0), ...Object.keys(c.setStat || {})]);
  return STAT_KEYS.filter(k => keys.has(k));
}

// Seçenek etkisi: simge + yön oku (K-036). Değer motorun gerçek hesabıyla (scaledFx / setStat) bulunur.
const BIG_FX = 8;
// İnce çizgi ok (büyük etkide yan yana iki ok)
function fxArrow(up, big) {
  const one = (x) => up ? `<path d="M${x} 10.5V2M${x - 3.2} 5.2 ${x} 2l3.2 3.2"/>` : `<path d="M${x} 1.5V10M${x - 3.2} 6.8 ${x} 10l3.2-3.2"/>`;
  return `<svg class="arr" viewBox="0 0 ${big ? 16 : 10} 12" aria-hidden="true">${big ? one(4.5) + one(11.5) : one(5)}</svg>`;
}
function fxChips(c) {
  // Zor mod: yalnızca etkilenen göstergenin simgesi, yön gizli (K-022'deki eski davranış)
  if (settings.hard) return affected(c).map(k => `<span class="fx-chip hidden-dir" role="img" aria-label="${esc(stat(k).name)}" title="${esc(stat(k).name)}">${icon(k, 'mini')}</span>`).join('');
  return affected(c).map(k => {
    const d = c.setStat?.[k] != null ? c.setStat[k] - state.stats[k] : scaledFx(k, c.fx[k]);
    if (!d) return '';
    const up = d > 0, big = Math.abs(d) >= BIG_FX;
    const label = t(up ? 'fxUp' : 'fxDown', { s: stat(k).name }) + (big ? ` (${t('fxBig')})` : '');
    return `<span class="fx-chip ${up ? 'up' : 'down'}${big ? ' big' : ''}" role="img" aria-label="${esc(label)}" title="${esc(label)}">${icon(k, 'mini')}${fxArrow(up, big)}</span>`;
  }).join('');
}

// Karar sonrası etki notu: "Halk +4 · Düzen −6" (zor modda yalnızca yön). Aylık yıpranma dahil değildir.
function fxNote(deltas) {
  const keys = STAT_KEYS.filter(k => deltas[k]);
  if (!keys.length) return '';
  return `<p class="fx-note">${keys.map(k => {
    const d = deltas[k], up = d > 0, name = stat(k).name;
    const val = settings.hard ? fxArrow(up, false) : `<b>${up ? '+' : '−'}${Math.abs(d)}</b>`;
    const label = settings.hard ? t(up ? 'fxUp' : 'fxDown', { s: name }) : `${name} ${up ? '+' : '−'}${Math.abs(d)}`;
    return `<span class="fx-out ${up ? 'up' : 'down'}" role="img" aria-label="${esc(label)}">${icon(k, 'mini')}<span>${esc(name)}</span>${val}</span>`;
  }).join('')}</p>`;
}

function nextTurn() {
  if (!state) return showTitle();
  if (state.ending) return showEnding();
  // Yıl sonu yoklaması atlanmasın (sonuç ekranından menüyle çıkıldı ya da uygulama kapandıysa)
  const missedPoll = !state.current && POLL_MONTHS.find(m => state.month === m + 1 && !(state.polls || []).some(p => p.m === m));
  if (missedPoll) return showPoll(missedPoll);
  if (!state.current) drawNext(state);
  persist();
  if (!state.current) return showElection();
  const act = actOf(state.month);
  if ((state.act || 0) < act) return showAct(act);
  renderCard();
}

let typer = null;
function typewrite(el, text) {
  clearInterval(typer);
  if (reducedMotion()) { el.textContent = text; return; }
  let i = 0;
  el.textContent = '';
  el.classList.add('typing');
  typer = setInterval(() => {
    i += 2;
    el.textContent = text.slice(0, i);
    if (i >= text.length) { clearInterval(typer); el.classList.remove('typing'); }
  }, 14);
  el.closest('.card').addEventListener('click', () => { clearInterval(typer); el.textContent = text; el.classList.remove('typing'); }, { once: true });
}

async function renderCard() {
  const card = resolveCard(state.current);
  const who = character(card.who);
  const choices = visibleChoices(state, card);
  const kind = card.kind;
  const badgeKey = { crisis: 'crisis', warning: 'warning', absurd: 'absurd', story: 'story' }[kind];
  const badge = badgeKey ? `<span class="badge ${badgeKey}">${t('badge')[badgeKey]}</span>` : '';

  await paint(`
    <section class="screen game" data-choices="${choices.length}">
      ${header()}
      <div class="card-stage">
        <article class="card ${kind}" id="card" aria-labelledby="card-who"${kind === 'warning' ? ` data-urgent="${t('urgent')}"` : ''}>
          <div class="frame"><img src="${portrait(card.who)}" alt="${esc(who.name)}" width="512" height="512"></div>
          <div class="speaker">${badge}<b id="card-who">${esc(who.name)}</b><span>${esc(who.title)}</span></div>
          <p class="card-text" id="text"></p>
        </article>
      </div>
      <div class="choices">
        ${choices.map((c, i) => {
          const aff = affected(c);
          // end: oyunu bitirir · next: son yolunu açar (birkaç ay sonra sonuç kartı gelir)
          const hint = c.end ? `<span class="hint-end">${t('noReturn')}</span>`
            : c.next ? `${fxChips(c)}<span class="hint-path">${t('mayChange')}</span>`
            : fxChips(c);
          return `<button class="choice ${c.end ? 'fatal' : c.next ? 'path' : ''}" data-i="${i}" data-aff="${aff.join(' ')}" data-stamp="${t('approved')}">
            <span class="choice-label">${esc(fill(choiceLabel(card, c)))}</span>
            <span class="choice-hints">${hint}</span>
          </button>`;
        }).join('')}
      </div>
    </section>`);

  setAlarm(kind === 'crisis');
  cardEnterEffect(kind, app.querySelector('#card'));
  if (kind === 'crisis') sfx.crisis(); else if (kind === 'warning') sfx.warn(); else sfx.paper();
  typewrite(app.querySelector('#text'), fill(cardText(card)));
  announce(`${who.name}, ${who.title}. ${fill(cardText(card))}`);

  bindHud();
  showTip(choices.length);
  if (choices.length === 2) enableSwipe(app.querySelector('#card'), card);
  app.querySelectorAll('.choice').forEach(btn => {
    const preview = (onOff) => btn.dataset.aff.split(' ').filter(Boolean).forEach(k => app.querySelector(`.stat[data-stat="${k}"]`)?.classList.toggle('preview', onOff));
    btn.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') preview(true); });
    btn.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') preview(false); });
    btn.addEventListener('focus', () => preview(true));
    btn.addEventListener('blur', () => preview(false));
    // Telefonda basılı tutunca: etkilenen göstergeler parlar ve sayılar görünür (bırakınca seçilmez)
    let pressTimer = null, longPress = false;
    btn.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' || btn.disabled) return;
      longPress = false;
      clearTimeout(pressTimer);
      pressTimer = setTimeout(() => {
        longPress = true;
        preview(true);
        btn.classList.add('peek');
        showStatNumbers(true);
        if (settings.vibration && navigator.vibrate) navigator.vibrate(8);
      }, 380);
    });
    const release = () => {
      clearTimeout(pressTimer);
      if (!longPress) return;
      preview(false);
      btn.classList.remove('peek');
      showStatNumbers(false);
    };
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', () => { release(); longPress = false; });
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    btn.addEventListener('click', () => {
      if (longPress) { longPress = false; btn.blur(); return; }
      if (!btn.disabled) choose(Number(btn.dataset.i), btn, card);
    });
  });
}

// ── İlk oyun ipuçları: ilk üç kartta birer not kâğıdı (akışı itmez, kart üstünde yüzer) ──
function showTip(choiceCount) {
  const seen = settings.tipsSeen || 0;
  const tips = t('tips');
  if (seen >= tips.length) return;
  if (seen === 2 && choiceCount !== 2) return;          // kaydırma ipucu iki seçenekli kartta gösterilir
  const stage = app.querySelector('.card-stage');
  if (!stage) return;
  const note = document.createElement('div');
  note.className = `tip tip-float ${seen === 0 ? 'tip-top' : 'tip-bottom'}`;
  note.setAttribute('role', 'note');
  // Necla Hanım'ın ataşlı dahili notu
  note.innerHTML = `
    <svg class="tip-clip" viewBox="0 0 24 56" aria-hidden="true"><path d="M8 40V10a5 5 0 0 1 10 0v34a8 8 0 0 1-16 0V14" /></svg>
    <div class="tip-head"><span>${t('tipHead')}</span><span>No. ${seen + 1}/${tips.length}</span></div>
    <p>${seen === 1 && settings.hard ? t('tipHard') : tips[seen]}</p>
    <div class="tip-foot"><span class="tip-sign">${t('tipSign')}</span><button class="tip-ok">${t('tipOk')}</button></div>`;
  stage.appendChild(note);
  note.querySelector('.tip-ok').addEventListener('click', () => { sfx.tap(); note.remove(); });
  settings.tipsSeen = seen + 1;
  saveSettings();
}

// ── Kaydırarak seçme (yalnızca iki seçenekli kartlar): sol = üst seçenek, sağ = alt seçenek ──
function enableSwipe(cardEl, card) {
  if (!cardEl) return;
  const buttons = [...app.querySelectorAll('.choice')];
  const label = document.createElement('div');
  label.className = 'swipe-label';
  cardEl.appendChild(label);
  let startX = null, startY = 0, dx = 0, dragging = false;
  const threshold = () => Math.min(110, cardEl.offsetWidth * 0.28);
  const reset = () => {
    cardEl.style.transform = ''; cardEl.classList.remove('dragging');
    label.className = 'swipe-label'; buttons.forEach(b => b.classList.remove('swipe-target'));
    startX = null; dragging = false; dx = 0;
  };
  cardEl.addEventListener('pointerdown', (e) => { if (e.button !== 0 || buttons[0].disabled) return; startX = e.clientX; startY = e.clientY; });
  cardEl.addEventListener('pointermove', (e) => {
    if (startX === null) return;
    dx = e.clientX - startX;
    if (!dragging && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(e.clientY - startY)) { dragging = true; try { cardEl.setPointerCapture(e.pointerId); } catch { /* bazı tarayıcılarda desteklenmez */ } cardEl.classList.add('dragging'); }
    if (!dragging) return;
    cardEl.style.transform = `translateX(${dx}px) rotate(${dx / 30}deg)`;
    const idx = dx < 0 ? 0 : 1;
    const strong = Math.abs(dx) > threshold();
    buttons.forEach((b, i) => b.classList.toggle('swipe-target', strong && i === idx));
    label.textContent = (dx < 0 ? '← ' : '') + buttons[idx].querySelector('.choice-label').textContent + (dx > 0 ? ' →' : '');
    label.className = `swipe-label show ${dx < 0 ? 'left' : 'right'} ${strong ? 'strong' : ''}`;
  });
  const end = () => {
    if (startX === null) return;
    const go = dragging && Math.abs(dx) > threshold();
    const idx = dx < 0 ? 0 : 1;
    reset();
    if (go) choose(idx, buttons[idx], card);
  };
  cardEl.addEventListener('pointerup', end);
  cardEl.addEventListener('pointercancel', reset);
}

async function choose(i, btn, card) {
  if (btn.disabled) return;
  clearInterval(typer);
  const textEl = app.querySelector('#text');
  textEl.textContent = fill(cardText(card)); textEl.classList.remove('typing');
  app.querySelectorAll('.choice').forEach(b => { b.disabled = true; if (b !== btn) b.classList.add('dim'); });
  btn.classList.add('stamped');
  sfx.stamp();
  const choice = visibleChoices(state, card)[i];
  const res = choiceRes(card, choice);
  const ledgerBefore = new Set(ledgerEntries(state).map(e => e.id));
  const monthBefore = state.month;
  const { deltas, ending } = applyChoice(state, i);
  // Karar Söz Defteri'ne yeni bir kayıt açtıysa sonuç metninin altında küçük bir not
  const newEntry = !ending && ledgerEntries(state).some(e => !ledgerBefore.has(e.id));
  const ledgerNote = newEntry ? `<p class="ledger-note">${BOOK_ICON}<span>${t('ledgerNew')}</span></p>` : '';
  persist();
  await wait(380);
  // Bu arada menüden başka bir sayfaya geçildiyse akış oradan "Geri" ile sürer (resumeGame)
  if (!app.querySelector('.screen.game')) return;

  app.querySelector('.hud').outerHTML = header(deltas, monthBefore);
  bindHud();
  const vals = Object.values(deltas);
  if (vals.some(v => v > 0) && !vals.some(v => v < 0)) sfx.up(); else if (vals.some(v => v < 0)) sfx.down();

  const note = fxNote(deltas);
  // Ekran okuyucu: sonuç metni + etkiler (zor modda yalnızca yön)
  const fxSpoken = STAT_KEYS.filter(k => deltas[k]).map(k => settings.hard
    ? t(deltas[k] > 0 ? 'fxUp' : 'fxDown', { s: stat(k).name })
    : `${stat(k).name} ${deltas[k] > 0 ? '+' : '−'}${Math.abs(deltas[k])}`).join(', ');
  announce([res ? fill(res) : '', fxSpoken, ledgerNote ? t('ledgerNew') : ''].filter(Boolean)
    .map(x => (/[.!?…"”]$/.test(x) ? x : `${x}.`)).join(' '));
  const cardEl = app.querySelector('#card');
  const reveal = () => cardEl.lastElementChild?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  if (res || ledgerNote) {
    cardEl.insertAdjacentHTML('beforeend', (res ? `<p class="result">${esc(fill(res))}</p>` : '') + note + ledgerNote);
    reveal();
    const choicesEl = app.querySelector('.choices');
    choicesEl.innerHTML = `<button class="btn primary" data-act="cont">${t('cont')}</button>`;
    choicesEl.querySelector('[data-act="cont"]').focus({ preventScroll: true });
    await new Promise(r => choicesEl.querySelector('[data-act="cont"]').addEventListener('click', () => { sfx.tap(); r(); }, { once: true }));
  } else {
    // Sonuç metni olmayan kararlar: etki notu kısa bir süre görünür, sonra kart kendiliğinden kalkar
    if (note) { cardEl.insertAdjacentHTML('beforeend', note); reveal(); }
    await wait(note ? 1100 : 520);
    if (!app.querySelector('.screen.game')) return;
  }

  // Kart masadan kayarak çıkar
  app.querySelector('#card')?.classList.add('leave');
  app.querySelector('.choices')?.classList.add('leave');
  await wait(260);

  // Son ekranı, kaçan yıl sonu yoklaması ya da sıradaki kart (nextTurn hepsini sırayla ele alır)
  nextTurn();
}

// ───────── MENÜ ─────────
// Menüden oyuna dönüş: kart hâlâ açıksa onu çiz; karar verilmiş (sonuç ekranındayken çıkılmış) ise sıradaki adıma geç
const resumeGame = () => (state?.current ? renderCard() : nextTurn());

// ───────── PENCERELER (F5-07) ─────────
// Ortak alt pencere: × düğmesi, tutamaçtan aşağı sürükleyerek kapatma, Esc / Android geri tuşu (backAction),
// odak pencerenin içinde kalır, kapanınca önceki öğeye döner. onClose: pencere nasıl kapanırsa kapansın bir kez çağrılır.
let sheetSeq = 0;
function sheet(html, { onClose } = {}) {
  const prevFocus = document.activeElement;
  const overlay = document.createElement('div');
  overlay.className = 'overlay';
  overlay.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" tabindex="-1">
      <div class="sheet-grab" aria-hidden="true"><i></i></div>
      <button class="sheet-x" data-sheet-close aria-label="${t('close')}" title="${t('close')}">×</button>
      ${html}</div>`;
  document.body.appendChild(overlay);
  const box = overlay.querySelector('.sheet');
  const head = box.querySelector('h3');
  if (head) { head.id = `sheet-h-${++sheetSeq}`; box.setAttribute('aria-labelledby', head.id); }
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    overlay.remove();
    onClose?.();
    // Odak pencereyi açan öğeye döner; o da kapanmış bir pencerenin içindeyse oyundaki menü düğmesine
    if (document.querySelector('.overlay')) return;
    const back = prevFocus?.isConnected ? prevFocus : app.querySelector('[data-act="menu"]');
    back?.focus({ preventScroll: true });
  };
  overlay.closeSheet = close;
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  box.querySelector('[data-sheet-close]').addEventListener('click', () => { sfx.tap(); close(); });
  enableSheetDrag(box, close);
  box.focus({ preventScroll: true });
  return { overlay, close };
}

// Tutamaçtan aşağı sürükle: yeterince çekilirse kapanır, yoksa yerine oturur
function enableSheetDrag(box, close) {
  const grab = box.querySelector('.sheet-grab');
  let y0 = null, dy = 0;
  grab.addEventListener('pointerdown', (e) => {
    y0 = e.clientY; dy = 0;
    box.classList.add('dragging');
    try { grab.setPointerCapture(e.pointerId); } catch { /* bazı tarayıcılarda desteklenmez */ }
  });
  grab.addEventListener('pointermove', (e) => {
    if (y0 === null) return;
    dy = Math.max(0, e.clientY - y0);
    box.style.transform = `translateY(${dy}px)`;
  });
  const end = () => {
    if (y0 === null) return;
    y0 = null;
    box.classList.remove('dragging');
    if (dy > Math.min(120, box.offsetHeight * 0.25)) { sfx.tap(); close(); return; }
    box.classList.add('settling');
    box.style.transform = '';
    setTimeout(() => box.classList.remove('settling'), 220);
  };
  grab.addEventListener('pointerup', end);
  grab.addEventListener('pointercancel', end);
}

// Oyun içi onay penceresi (tarayıcının confirm() yerine). Varsayılan odak "Vazgeç"te.
function confirmDialog({ title, text, ok }) {
  return new Promise((resolve) => {
    let answer = false;
    const { overlay, close } = sheet(`
        <h3>${esc(title)}</h3>
        <p class="confirm-text">${esc(text)}</p>
        <button class="btn danger" data-act="ok">${esc(ok)}</button>
        <button class="btn primary" data-act="cancel">${t('cancel')}</button>`, { onClose: () => resolve(answer) });
    on('[data-act="ok"]', () => { answer = true; close(); }, overlay);
    on('[data-act="cancel"]', close, overlay);
    overlay.querySelector('[data-act="cancel"]').focus({ preventScroll: true });
  });
}

// ───────── GERİ TUŞU (Android / tarayıcı) & Esc ─────────
// Bir adım geri: açık pencere → kapat; ekranın "Geri" düğmesi → ona bas; oyun → menüyü aç; son ekranı → ana menü.
// Perde, yoklama ve seçim gecesinde geri yok sayılır. Başlık ekranında false döner (allowExit: uygulamadan çıkılır).
function backAction(allowExit) {
  const ov = [...document.querySelectorAll('.overlay')].pop();
  if (ov) { ov.closeSheet?.(); return true; }
  const scr = app.querySelector('.screen');
  if (!scr || scr.classList.contains('screen-out')) return true;
  const backBtn = scr.querySelector('[data-act="back"]');
  if (backBtn) { backBtn.click(); return true; }
  if (scr.classList.contains('intro')) { sfx.tap(); showTitle(); return true; }
  if (scr.classList.contains('game')) { if (state && scr.querySelector('[data-act="menu"]')) { sfx.tap(); showMenu(); } return true; }
  if (scr.classList.contains('ending')) { scr.querySelector('[data-act="title"]')?.click(); return true; }
  if (scr.classList.contains('title-screen')) return !allowExit;
  return true;
}
// Geçmişte tek bir "tuzak" kaydı tutulur; geri basılınca oyun içi geri adımı yapılır ve tuzak yeniden kurulur.
// Kayıt kullanıcı dokunuşuyla kurulur (Chrome, dokunuşsuz eklenen geçmiş kayıtlarını geri tuşunda atlar).
const TRAP = 'oneday-back';
const armBack = () => { if (history.state?.[TRAP] !== true) history.pushState({ [TRAP]: true }, ''); };
document.addEventListener('pointerdown', armBack, true);
window.addEventListener('popstate', () => {
  if (backAction(true)) armBack();
  else history.back();   // başlık ekranı: TWA'da uygulama kapanır, tarayıcıda önceki sayfaya dönülür
});
document.addEventListener('keydown', (e) => {
  armBack();
  if (e.key === 'Escape') { e.preventDefault(); backAction(false); return; }
  // Odak açık pencerenin içinde döner
  const ov = [...document.querySelectorAll('.overlay')].pop();
  if (e.key !== 'Tab' || !ov) return;
  const box = ov.querySelector('.sheet');
  const items = [...box.querySelectorAll('button, a[href], input, [tabindex]:not([tabindex="-1"])')].filter(x => !x.disabled && x.offsetParent !== null);
  if (!items.length) return;
  const first = items[0], last = items[items.length - 1], cur = document.activeElement;
  if (!box.contains(cur)) { e.preventDefault(); first.focus(); }
  else if (e.shiftKey && (cur === first || cur === box)) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && cur === last) { e.preventDefault(); first.focus(); }
});

function showMenu() {
  const { overlay, close } = sheet(`
      <h3>${t('menuTitle')}</h3>
      <p class="muted">${t('autosave')}</p>
      <button class="btn primary" data-act="resume">${t('resume')}</button>
      <button class="btn" data-act="gallery">${t('gallery')}</button>
      <button class="btn" data-act="help">${t('help')}</button>
      <button class="btn" data-act="settings">${t('settings')}</button>
      <button class="btn ghost" data-act="title">${t('mainMenu')}</button>`);
  on('[data-act="resume"]', close, overlay);
  on('[data-act="gallery"]', () => { close(); showGallery(resumeGame); }, overlay);
  on('[data-act="help"]', () => { close(); showHelp(resumeGame); }, overlay);
  on('[data-act="settings"]', () => { close(); showSettings(resumeGame); }, overlay);
  on('[data-act="title"]', () => { close(); showTitle(); }, overlay);
}

// ───────── KABİNE DOSYASI ─────────
function showCabinet() {
  // Güven değeri olan kişiler: ana kadro her zaman; diğerleri (ör. rakip) tanışıldıysa. Güvene göre sıralı.
  const met = metCharacters(state);
  const people = ['necla', 'general', 'baran', 'nurten', 'yildiz', 'prof', 'kasirga'];
  for (const id of Object.keys(state.rel)) if (!people.includes(id) && (met.has(id) || id === state.flags.rakip)) people.push(id);
  people.sort((a, b) => (state.rel[b] ?? 50) - (state.rel[a] ?? 50));
  const others = [...met].filter(id => !people.includes(id) && CHAR_DATA[id]);
  const dots = (n, max) => Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
  const { overlay, close } = sheet(`
      <h3>${t('cabinet')}</h3>
      <h4 class="sub">${t('cabinetTrust')}</h4>
      <div class="trust-list">
        ${people.map(id => {
          const c = character(id); const v = state.rel[id] ?? 50;
          return `<div class="trust"><img src="${portrait(id)}" alt=""><div><b>${esc(c.name)}</b><div class="bar"><i class="${v <= 25 ? 'bad' : v >= 70 ? 'good' : ''}" style="width:${v}%"></i></div></div></div>`;
        }).join('')}
      </div>
      ${others.length ? `
        <h4 class="sub">${t('cabinetMet', { n: others.length })}</h4>
        <div class="met-list">${others.map(id => `<figure><img src="${portrait(id)}" alt=""><figcaption>${esc(character(id).name)}</figcaption></figure>`).join('')}</div>` : ''}
      <h4 class="sub">${t('cabinetFiles')}</h4>
      <div class="files">
        <div><span>${t('scandal')}</span><span class="dots">${dots(state.counters.scandal, 4)}</span></div>
        <div><span>${t('risk')}</span><span class="dots">${dots(state.counters.risk, 3)}</span></div>
        <div><span>${t('authority')}</span><span class="dots">${dots(state.counters.authority, 3)}</span></div>
      </div>
      <button class="btn" data-act="ledger">${t('ledger')}</button>
      <button class="btn primary" data-act="close">${t('resume')}</button>`);
  on('[data-act="ledger"]', () => { close(); showLedger(); }, overlay);
  on('[data-act="close"]', close, overlay);
}

// Karşılaşılan karakterler: görülen kartlar (dönemler arası) + bu dönemin karar kaydı, karşılaşma sırasıyla
function metCharacters(s) {
  const ids = [...(s.seen || []).map(id => resolveCard({ kind: 'card', id })?.who), ...(s.log || []).map(x => x.who)];
  return new Set(ids.filter(Boolean));
}

// ───────── SÖZ DEFTERİ ─────────
// Verilen sözler, açık dosyalar ve yolda olan kararlar (data/ledger.js). Durumdan türetilir.
const BOOK_ICON = '<svg class="ic book" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h11a3 3 0 0 1 3 3v15H7a2 2 0 0 1-2-2V3Zm2 2v12.2c.3-.1.6-.2 1-.2h9V6a1 1 0 0 0-1-1H7Zm1 14h9v-1H8a.5.5 0 0 0 0 1Zm2-11h5v1.5h-5V8Zm0 3h5v1.5h-5V11Z"/></svg>';
// Okunmamış kayıt: deftere en son bakıldığından beri yeni bir kayıt açıldıysa ☰ düğmesinde pirinç nokta
function unreadLedger() {
  if (!state) return false;
  const read = state.ledgerRead || [];
  return ledgerEntries(state).some(e => !read.includes(e.id));
}
function showLedger() {
  const entries = ledgerEntries(state);
  state.ledgerRead = entries.map(e => e.id);
  persist();
  app.querySelector('.hud [data-act="ledger"]')?.classList.remove('has-dot');
  const text = (e) => fill(ledgerText(e)
    .replaceAll('{who}', character(e.who).name)
    .replaceAll('{b}', t('branches')[state.flags.branch] || ''));
  const when = (e) => (e.tag === 'path' ? t('ledgerWaiting') : e.m ? absLabel(e.m) : '');
  const { overlay, close } = sheet(`
      <h3>${t('ledger')}</h3>
      <p class="muted ledger-sub">${t('ledgerSub')}</p>
      <ol class="ledger">
        ${entries.length ? entries.map(e => `
          <li class="entry ${e.tag}">
            <img src="${portrait(e.who)}" alt="${esc(character(e.who).name)}">
            <div>
              <div class="entry-head"><span class="entry-tag">${t('ledgerTags')[e.tag]}</span><span class="entry-when">${esc(when(e))}</span></div>
              <p>${esc(text(e))}</p>
            </div>
          </li>`).join('') : `<li class="muted empty">${t('ledgerEmpty')}</li>`}
      </ol>
      <button class="btn primary" data-act="close">${t('resume')}</button>`);
  on('[data-act="close"]', close, overlay);
}

// ───────── KAMUOYU YOKLAMASI ─────────
async function showPoll(m) {
  setAlarm(false);
  const p = pollShare(state);
  state.polls = state.polls || [];
  const prev = [...state.polls];
  state.polls.push({ m, p });
  persist();
  const line = pickPollLine(state, p, prev.length ? prev[prev.length - 1].p : null);
  state.pollLines = [...(state.pollLines || []), line.id];
  persist();
  const comment = esc(fill(pollText(line)));
  await paint(`
    <section class="screen paper poll">
      <p class="kicker">${t('yearEnd', { y: m / 12 + yearOffset() })}</p>
      <h2>${t('pollTitle')}</h2>
      <div class="gauge"><div class="gauge-fill" style="--p:${p}"></div><span class="gauge-num">%${p.toFixed(0)}</span></div>
      <p class="muted">${t('pollQ')}</p>
      ${prev.length ? `<div class="poll-hist"><span class="muted">${t('pollPrev')}:</span>${prev.map(x => `<b>${t('yearEnd', { y: x.m / 12 + yearOffset() })}: %${x.p.toFixed(0)}</b>`).join('')}</div>` : ''}
      <div class="quote"><img src="${portrait(line.who)}" alt=""><p>${comment}<br><small>— ${esc(character(line.who).name)}</small></p></div>
      <button class="btn primary" data-act="cont">${t('continueDuty')}</button>
    </section>`);
  sfx.chime();
  const num = app.querySelector('.gauge-num');
  if (num && !reducedMotion()) { for (let i = 0; i <= 20; i++) { num.textContent = `%${Math.round(p * i / 20)}`; await wait(28); } }
  on('[data-act="cont"]', nextTurn);
}

// ───────── SEÇİM GECESİ ─────────
async function showElection() {
  setAlarm(false);
  const { vote, ending: endId } = electionEnding(state);
  const rival = rivalOf(state);
  const used = [];
  await paint(`
    <section class="screen paper election">
      <p class="kicker">${t('electionKicker')}</p>
      <h2>${t('electionTitle')}</h2>
      <div class="tv"><img id="tv-img" src="${portrait('spiker')}" alt=""><p id="tv-line"></p></div>
      <div class="race">
        <div class="cand"><span>${esc(state.flags.veliaht ? character(state.flags.veliaht).name : state.name)}</span><div class="bar big"><i id="v-you" style="width:0%"></i></div><b id="n-you">%0</b></div>
        <div class="cand"><span>${esc(character(rival).name)}</span><div class="bar big rival"><i id="v-rival" style="width:0%"></i></div><b id="n-rival">%0</b></div>
      </div>
      <p class="muted" id="opened">${t('opened', { p: 0 })}</p>
      <p class="skip-hint" id="skip-hint">${t('skipCount')}</p>
      <button class="btn primary hidden" data-act="cont">${t('seeResult')}</button>
    </section>`);
  // Ekrana dokununca sayım hızlanır (tekrar oynayanlar için); yorum satırları yine gösterilir
  let fast = false;
  app.querySelector('.election').addEventListener('click', () => { fast = true; app.querySelector('#skip-hint')?.remove(); }, { once: true });
  // TV yorumu: açılış → ilk sandıklar → son sandıklar → sonuç (o anki ekrana göre)
  const say = (ctx) => {
    const l = pickElectionLine({ ...ctx, rival }, used);
    if (!l) return;
    used.push(l.id);
    const who = l.who || 'spiker';
    const img = app.querySelector('#tv-img'), p = app.querySelector('#tv-line');
    if (!img || !p) return;
    img.src = portrait(who);
    p.textContent = `${character(who).name}: "${fill(electionText(l))}"`;
    p.classList.remove('tv-say'); void p.offsetWidth; p.classList.add('tv-say');
  };
  const leadOf = (you) => (Math.abs(you - 50) < 1.5 ? 'tie' : you > 50 ? 'you' : 'rival');
  say({ phase: 'open' });
  const steps = 48;
  sfx.roll(steps);
  for (let i = 1; i <= steps; i++) {
    const k = i / steps;
    const noise = (1 - k) * (Math.sin(i * 1.7) * 6);
    const you = Math.max(0, Math.min(100, vote + noise));
    if (i === 16) say({ phase: 'mid', lead: leadOf(you) });
    if (i === 34) say({ phase: 'late', lead: leadOf(you) });
    app.querySelector('#v-you').style.width = `${you}%`;
    app.querySelector('#v-rival').style.width = `${100 - you}%`;
    app.querySelector('#n-you').textContent = `%${you.toFixed(1)}`;
    app.querySelector('#n-rival').textContent = `%${(100 - you).toFixed(1)}`;
    app.querySelector('#opened').textContent = t('opened', { p: Math.round(k * 100) });
    await wait(fast ? 12 : 110);
  }
  app.querySelector('#skip-hint')?.remove();
  say({ phase: 'end', result: electionResult(vote, endId) });
  state.ending = endId;
  state.vote = vote;
  persist();
  if (vote > 50) sfx.win(); else sfx.lose();
  const btn = app.querySelector('[data-act="cont"]');
  btn.classList.remove('hidden');
  btn.addEventListener('click', () => { sfx.tap(); showEnding(); });
}

// ───────── SON EKRANI ─────────
async function showEnding() {
  setAlarm(false);
  const id = state.ending;
  const e = ending(id, state.flags.rakip);
  const isNew = save.unlockEnding(id);
  const blame = blameDecisions(state, e.stat);
  const found = Object.keys(save.loadEndings()).length;
  const s = state;
  const canSecond = canStartSecondTerm(s);
  save.pushRecent(s.seen);
  // Nişanlar (K-041): yenilen rakip oyunlar arası kaydedilir, sonra bu oyunda kazanılan yeni nişanlar
  const meta = save.loadMeta();
  if (isWin(id) && s.vote != null) {
    const r = rivalOf(s);
    if (!meta.rivalsBeaten.includes(r)) { meta.rivalsBeaten.push(r); save.saveMeta(meta); }
  }
  const newBadges = earnedChallenges(s, meta).filter(c => save.unlockChallenge(c.id));
  // Bir dahaki sefere: bulunmamış bir sonun ya da kazanılmamış bir nişanın ipucu
  const gotEnds = save.loadEndings(), gotBadges = save.loadChallenges();
  const teasers = [
    ...ENDING_ORDER.filter(k => !gotEnds[k]).map(k => ending(k).hint),
    ...CHALLENGES.filter(c => !gotBadges[c.id]).map(c => challengeText(c).text),
  ];
  const teaser = teasers.length ? teasers[Math.floor(Math.random() * teasers.length)] : '';
  // İkinci döneme geçilebiliyorsa kayıt silinmez: oyuncu ana menüden de devam edebilir
  s.endingShown = true;
  if (canSecond) save.saveRun(s); else save.clearRun();
  await paint(`
    <section class="screen paper ending">
      <p class="kicker">${s.term === 2 && e.cat !== 'donem' ? t('termTag') + ' · ' : ''}${t('endingOf', { c: t('categories')[e.cat] })}${isNew ? ` · <span class="new">${t('newBadge')}</span>` : ''}</p>
      <div class="ending-art">
        <img src="${portrait(e.img)}" alt="">
        <span class="stamp">${esc(e.stamp)}</span>
      </div>
      <h2>${esc(e.title)}</h2>
      ${newBadges.length ? `<div class="badge-strips">${newBadges.map(c => `<div class="badge-strip">${medal(c.icon, true)}<span><small>★ ${t('badgeNew')}</small><b>${esc(challengeText(c).title)}</b></span></div>`).join('')}</div>` : ''}
      ${s.vote != null ? `<p class="muted">${s.flags.veliaht ? t('yourHeir', { h: esc(character(s.flags.veliaht).name) }) + ' · %' + s.vote.toFixed(1) : t('yourVote', { v: s.vote.toFixed(1) })}</p>` : ''}
      <p class="ending-text">${esc(fill(e.text))}</p>
      ${blame.length ? `
        <div class="blame">
          <h4>${e.cat === 'erken' ? t('blameEarly') : t('blameOther')}</h4>
          <ol>${blame.map(b => `<li><span>${monthLabel(b.m, s.term || 1)} · ${esc(character(b.who).name)}</span>"${esc(fill(logLabel(b), s))}"</li>`).join('')}</ol>
        </div>` : ''}
      <p class="muted">${t('foundServed', { f: found, t: ENDING_ORDER.length, m: absMonth(s) })}</p>
      ${teaser ? `<p class="next-hint"><b>${t('nextTime')}:</b> ${esc(teaser)}</p>` : ''}
      ${canSecond ? `<p class="second-note">${t('secondTermNote')}</p>` : ''}
      <div class="menu">
        ${canSecond ? `<button class="btn primary" data-act="second">${t('secondTerm')}</button>` : ''}
        <button class="btn report-btn" data-act="report">${t('report.button')}</button>
        <button class="btn ${canSecond ? '' : 'primary'}" data-act="new">${t('restart')}</button>
        <button class="btn" data-act="gallery">${t('gallery')}</button>
        <button class="btn ghost" data-act="title">${t('mainMenu')}</button>
      </div>
    </section>`);
  if (e.cat === 'erken') sfx.lose(); else sfx.chime();
  playEndingEffect(id, e.cat, app.querySelector('.ending'));
  on('[data-act="report"]', () => showReport(s, e, found));
  on('[data-act="second"]', () => beginSecondTerm(s));
  on('[data-act="new"]', () => { state = null; showIntro(); });
  on('[data-act="gallery"]', () => showGallery(showTitle));
  on('[data-act="title"]', showTitle);
  state = null;
}

// ───────── DÖNEM KARNESİ (paylaşılabilir görsel) ─────────
const GAME_URL = 'viscora-game.github.io/One-Day';
function reportData(s, e, found) {
  const entries = s.log.filter(x => !x.id.startsWith('warn-') && !x.id.startsWith('crisis-'));
  const kindOf = (x) => resolveCard({ kind: 'card', id: x.id })?.kind;
  // Akılda kalan karar: önce absürt kartta verilmiş önemli karar, sonra absürt, sonra son önemli karar
  const pick = [...entries].reverse().find(x => x.key && kindOf(x) === 'absurd')
    || [...entries].reverse().find(x => kindOf(x) === 'absurd')
    || [...entries].reverse().find(x => x.key) || entries[entries.length - 1];
  const polls = (s.polls || []).map(p => p.p);
  const pollLabels = (s.polls || []).map(p => t('report.yearShort', { y: p.m / 12 + yearOffset(s) }));
  if (s.vote != null) { polls.push(s.vote); pollLabels.push(t('report.election')); }
  const months = absMonth(s);
  return {
    L: { ...t('report'), served: t('report.served', { m: months }) },
    leader: s.name, months,
    endingTitle: e.title, endingStamp: e.stamp,
    category: (s.term === 2 && e.cat !== 'donem' ? t('termTag') + ' · ' : '') + t('endingOf', { c: t('categories')[e.cat] }),
    vote: s.vote ?? null,
    rivalName: s.vote != null ? character(rivalOf(s)).name : null,
    found, total: ENDING_ORDER.length,
    portrait: portrait(e.img),
    stats: STAT_KEYS.map(k => ({ label: stat(k).name, value: s.stats[k] })),
    polls, pollLabels,
    quote: pick ? { who: character(pick.who).name, when: monthLabel(pick.m, s.term || 1), text: fill(logLabel(pick), s).replace(/^"|"$/g, '') } : null,
    url: GAME_URL,
  };
}

async function showReport(s, e, found) {
  // Pencere hangi yolla kapanırsa kapansın (×, sürükleme, geri tuşu) görsel adresi bırakılır
  let url = null, closed = false;
  const { overlay, close } = sheet(`
      <h3>${t('report.title')}</h3>
      <div class="report-preview"><p class="muted">${t('report.making')}</p></div>
      <div class="report-actions hidden">
        <button class="btn primary" data-act="share">${t('report.share')}</button>
        <button class="btn" data-act="download">${t('report.download')}</button>
      </div>
      <p class="report-status muted" role="status"></p>
      <button class="btn ghost" data-act="close">${t('report.close')}</button>`, {
    onClose: () => { closed = true; if (url) URL.revokeObjectURL(url); },
  });
  on('[data-act="close"]', close, overlay);
  let blob = null;
  try { blob = await renderReport(reportData(s, e, found)); } catch { blob = null; }
  const box = overlay.querySelector('.report-preview');
  if (closed) return;
  if (!blob) { box.innerHTML = `<p class="muted">${t('report.failed')}</p>`; return; }
  url = URL.createObjectURL(blob);
  box.innerHTML = `<img src="${url}" alt="${esc(t('report.title'))}">`;
  overlay.querySelector('.report-actions').classList.remove('hidden');
  const name = safeFileName(t('report.file'), s.name);
  const status = overlay.querySelector('.report-status');
  // Paylaşımın sonucunu kullanıcıya söyle (sessizce indirmek kafa karıştırıyordu)
  on('[data-act="share"]', async () => {
    const r = await shareReport(blob, name, t('report.shareText', { e: e.title }), `https://${GAME_URL}/`);
    const msg = { shared: '', cancelled: '', link: t('report.sharedLink'),
      downloaded: r.copied ? t('report.downloadedCopied') : t('report.downloadedOnly') }[r.result];
    status.textContent = msg ? `${msg}${r.reason ? ` (${t('report.code')}: ${r.reason})` : ''}` : '';
  }, overlay);
  on('[data-act="download"]', () => { downloadReport(blob, name); status.textContent = t('report.saved'); }, overlay);
}

// ───────── NİŞAN MADALYASI (K-041) ─────────
// Eskitilmiş pirinç devlet nişanı: bordo kurdele + pirinç madalyon + ortada koyu kabartma simge (inline SVG, ek dosya yok).
// Kilitliyken kurşuni boş yuva.
const MEDAL_ICONS = {
  star: '<path d="M12 6.4l1.7 3.4 3.7.5-2.7 2.6.6 3.7L12 14.9l-3.3 1.7.6-3.7-2.7-2.6 3.7-.5z"/>',
  scales: '<path d="M11.4 6h1.2v1.3l3.2.9-.1.7h-.5l1.7 3.6c0 1-.9 1.7-2 1.7s-2-.7-2-1.7l1.6-3.6h-1.9V15h2.2v.9H9.2V15h2.2V9.1H9.5l1.6 3.6c0 1-.9 1.7-2 1.7s-2-.7-2-1.7l1.7-3.6h-.5l-.1-.7 3.2-.9zM8 9.9l-1 2.6h2zm8 0-1 2.6h2z"/>',
  llama: '<path d="M14.2 6.2l.5-.9.4 1 .9.2.1 1.1-.9.4v4.9c0 .5-.3.9-.7 1.1l.4 2.6h-1l-.5-2.3h-3.2l-.5 2.3h-1l.4-2.7c-.6-.3-1-.9-1-1.6 0-1.1.9-1.8 2-1.8h3V7.4z"/>',
  seal: '<path d="M12 6.6a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 1.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8zm0 1.5 1.1 2.2-1.1-.5-1.1.5z"/>',
  book: '<path d="M6.6 7.6c1.9-.7 3.7-.5 5.4.6 1.7-1.1 3.5-1.3 5.4-.6v8.2c-1.9-.6-3.7-.4-5.4.7-1.7-1.1-3.5-1.3-5.4-.7zm5 1.3c-1.2-.7-2.5-.9-3.9-.6v6.1c1.4-.3 2.7-.1 3.9.5z"/>',
  laurel: '<path d="M8.3 15.9c-1.8-1.9-2.2-4.8-.9-7.1l.8.4c-1.1 2-.8 4.5.7 6.1zm7.4 0-.6-.6c1.5-1.6 1.8-4.1.7-6.1l.8-.4c1.3 2.3.9 5.2-.9 7.1zM6.9 12.4c-.9-.4-1.4-1.3-1.2-2.2 1 .3 1.5 1.2 1.2 2.2zm10.2 0c-.3-1 .2-1.9 1.2-2.2.2.9-.3 1.8-1.2 2.2zm-9.4 2.6c-1 .1-1.8-.5-2-1.4 1-.1 1.8.5 2 1.4zm8.6 0c.2-.9 1-1.5 2-1.4-.2.9-1 1.5-2 1.4zM12 8.6l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z"/>',
};
function medal(icon, open) {
  return `<svg class="medal ${open ? 'open' : 'locked'}" viewBox="0 0 24 30" aria-hidden="true">
    <path class="ribbon" d="M7 0h4.2l1.6 9.5-2.9 1.7zM17 0h-4.2l-1.6 9.5 2.9 1.7z"/>
    <circle class="disc" cx="12" cy="19" r="9"/><circle class="rim" cx="12" cy="19" r="7.4"/>
    <g class="glyph" transform="translate(0 7.4)">${MEDAL_ICONS[icon] || MEDAL_ICONS.star}</g>
  </svg>`;
}

// ───────── SONLAR GALERİSİ (sekmeler: Sonlar / Nişanlar) ─────────
async function showGallery(back, tab = 'endings') {
  const got = save.loadEndings();
  const gotBadges = save.loadChallenges();
  const meta = save.loadMeta();
  const tabs = `<div class="lang-pill big g-tabs" role="tablist">
      <button data-tab="endings" class="${tab === 'endings' ? 'on' : ''}" role="tab">${t('tabEndings')}</button>
      <button data-tab="badges" class="${tab === 'badges' ? 'on' : ''}" role="tab">${t('tabBadges')}</button>
    </div>`;
  if (tab === 'badges') {
    await paint(`
      <section class="screen paper gallery">
        <h2>${t('gallery')}</h2>
        ${tabs}
        <p class="muted">${t('badgesFound', { f: CHALLENGES.filter(c => gotBadges[c.id]).length, t: CHALLENGES.length })}</p>
        <ul class="badges">
          ${CHALLENGES.map(c => {
            const open = !!gotBadges[c.id];
            const { title, text } = challengeText(c);
            const goal = !open && c.goal ? ` · ${c.goal(meta).join('/')}` : '';
            return `<li class="badge-item ${open ? 'open' : 'locked'}">
                ${medal(c.icon, open)}
                <div><b>${esc(title)}</b><p>${esc(text)}</p>
                <small>${open ? t('badgeEarnedOn', { d: gotBadges[c.id] }) : t('badgeLocked') + goal}</small></div>
              </li>`;
          }).join('')}
        </ul>
        <button class="btn primary" data-act="back">${t('back')}</button>
      </section>`);
    app.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { sfx.tap(); showGallery(back, b.dataset.tab); }));
    on('[data-act="back"]', back);
    return;
  }
  await paint(`
    <section class="screen paper gallery">
      <h2>${t('gallery')}</h2>
      ${tabs}
      <p class="muted">${t('galleryFound', { f: Object.keys(got).length, t: ENDING_ORDER.length })}</p>
      <div class="grid">
        ${ENDING_ORDER.map(id => {
          const e = ending(id);
          const open = !!got[id];
          return `<button class="g-item ${open ? 'open' : 'locked'}" data-id="${id}">
              <img src="${portrait(e.img)}" alt="">
              <span class="g-cat">${t('categories')[e.cat]}</span>
              <b>${open ? esc(e.title) : '???'}</b>
            </button>`;
        }).join('')}
      </div>
      <button class="btn primary" data-act="back">${t('back')}</button>
    </section>`);
  app.querySelectorAll('.g-item').forEach(b => b.addEventListener('click', () => {
    sfx.tap();
    const id = b.dataset.id;
    const e = ending(id);
    const open = !!got[id];
    const cat = t('categories')[e.cat];
    const { overlay, close } = sheet(`
      <h3>${open ? esc(e.title) : '???'}</h3>
      <div class="g-sheet-head ${open ? 'open' : 'locked'}">
        <img src="${portrait(e.img)}" alt="">
        <div>
          <span class="g-cat">${esc(cat)}</span>
          <p class="g-sheet-date">${open ? esc(t('endingFoundOn', { d: got[id] })) : esc(t('endingLocked'))}</p>
        </div>
      </div>
      <p class="g-sheet-text">${open ? esc(fill(e.text)) : `<b>${t('hint')}:</b> ${esc(e.hint)}`}</p>
      <button class="btn primary" data-act="close">${t('close')}</button>`);
    on('[data-act="close"]', close, overlay);
  }));
  app.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { sfx.tap(); showGallery(back, b.dataset.tab); }));
  on('[data-act="back"]', back);
}

// ───────── GÖSTERGE SAYILARI (K-044) ─────────
// Göstergeye dokununca dört göstergenin sayısı ~2 sn görünür (masaüstünde üzerine gelince). Zor modda sayı yok.
let numTimer = null;
function showStatNumbers(onOff, ms = 0) {
  const stats = app.querySelector('.stats');
  if (!stats || settings.hard) return;
  clearTimeout(numTimer);
  stats.classList.toggle('show-num', onOff);
  if (onOff && ms) numTimer = setTimeout(() => app.querySelector('.stats')?.classList.remove('show-num'), ms);
}
app.addEventListener('click', (e) => {
  if (!e.target.closest('.stat') || settings.hard) return;
  sfx.tap();
  showStatNumbers(true, 2200);
});
app.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('.stat')) { e.preventDefault(); e.target.click(); }
});

// ───────── BAŞLAT ─────────
setLang(detectLang(settings.lang));
configureAudio(settings);
applyMotionSetting(settings.motion);
applyTextSize(settings.textSize);
showTitle();

// Service worker: yalnızca bu oyunun klasörünü kapsar (aynı kökendeki diğer projelere karışmaz).
// Yeni sürüm devreye girince oyuncuya "Yenile" bildirimi gösterilir (oyun ortasında zorla yenilenmez).
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || document.querySelector('.update-toast')) return;
    const toast = document.createElement('div');
    toast.className = 'update-toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML = `<span>${t('updateReady')}</span><button>${t('updateNow')}</button>`;
    toast.querySelector('button').addEventListener('click', () => location.reload());
    document.body.appendChild(toast);
  });
  navigator.serviceWorker.register('./service-worker.js', { scope: './' })
    .then((reg) => reg.update())
    .catch(() => {});
}
