// Arayüz denetleyicisi — ekranlar: başlık, giriş, oyun, yoklama, seçim gecesi, son, galeri
import {
  newState, drawNext, applyChoice, resolveCard, visibleChoices, pollShare,
  electionEnding, blameDecisions, fill, TOTAL_MONTHS, STAT_KEYS, POLL_MONTHS,
} from './engine.js';
import { save } from './save.js';
import { CHARACTERS, STATS } from '../data/characters.js';
import { ENDINGS, ENDING_ORDER, CATEGORY_NAMES } from '../data/endings.js';

const app = document.getElementById('app');
let state = null;

// ───────── yardımcılar ─────────
const esc = (t) => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const portrait = (id) => `./assets/portraits/${id}.webp`;
const wait = (ms) => new Promise(r => setTimeout(r, ms));

const ICONS = {
  halk: '<path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 20c0-3.3 2.7-6 6-6s6 2.7 6 6H2Zm12 0c0-1.6-.5-3-1.4-4.2A6 6 0 0 1 22 20h-8Z"/>',
  hazine: '<path d="M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3Zm-8 5.5C5.7 9.9 8.7 10.5 12 10.5s6.3-.6 8-2v3.5c0 1.7-3.6 3-8 3s-8-1.3-8-3V8.5Zm0 6c1.7 1.4 4.7 2 8 2s6.3-.6 8-2V18c0 1.7-3.6 3-8 3s-8-1.3-8-3v-3.5Z"/>',
  duzen: '<path d="M11 3h2v2.1l6 1.6V8h-1.3l2.8 6.2c0 1.8-1.6 3-3.5 3s-3.5-1.2-3.5-3L16.3 8H13v11h4v2H7v-2h4V8H7.7l2.8 6.2c0 1.8-1.6 3-3.5 3S3.5 16 3.5 14.2L6.3 8H5V6.7l6-1.6V3Zm6 6.6-1.6 4.4h3.2L17 9.6Zm-10 0L5.4 14h3.2L7 9.6Z"/>',
  itibar: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.9 9h-3a15 15 0 0 0-1.3-5.5A8 8 0 0 1 18.9 11ZM12 4.1c.9 1.2 1.8 3.5 2 6.9h-4c.2-3.4 1.1-5.7 2-6.9ZM9.4 5.5A15 15 0 0 0 8.1 11h-3a8 8 0 0 1 4.3-5.5ZM5.1 13h3a15 15 0 0 0 1.3 5.5A8 8 0 0 1 5.1 13Zm6.9 6.9c-.9-1.2-1.8-3.5-2-6.9h4c-.2 3.4-1.1 5.7-2 6.9Zm2.6-1.4a15 15 0 0 0 1.3-5.5h3a8 8 0 0 1-4.3 5.5Z"/>',
};
const icon = (k, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;

function monthLabel(m) {
  const y = Math.ceil(m / 12), mm = ((m - 1) % 12) + 1;
  return `Yıl ${y} · Ay ${mm}`;
}

function persist() { if (state) save.saveRun(state); }

// ───────── BAŞLIK EKRANI ─────────
function showTitle() {
  const run = save.loadRun();
  const found = Object.keys(save.loadEndings()).length;
  app.innerHTML = `
    <section class="screen title-screen">
      <div class="title-art" style="background-image:url(./assets/art/title.webp)"></div>
      <div class="title-box">
        <p class="kicker">Tuhafya Cumhuriyeti · Seçim Gecesi</p>
        <h1>Bir Gün</h1>
        <p class="tagline">Bir gün uyanırsın ve ülkenin lideri sensindir.</p>
        <div class="menu">
          ${run && !run.ending ? `<button class="btn primary" data-act="continue">Devam Et <small>${monthLabel(Math.min(run.month, TOTAL_MONTHS))}</small></button>` : ''}
          <button class="btn ${run && !run.ending ? '' : 'primary'}" data-act="new">Yeni Görev Süresi</button>
          <button class="btn" data-act="gallery">Sonlar Galerisi <small>${found}/${ENDING_ORDER.length}</small></button>
          <button class="btn ghost" data-act="help">Nasıl oynanır?</button>
        </div>
        <p class="version">Prototip v0.1 · Tüm kişi ve yerler hayalidir.</p>
      </div>
    </section>`;
  app.querySelector('[data-act="continue"]')?.addEventListener('click', () => { state = run; nextTurn(); });
  app.querySelector('[data-act="new"]').addEventListener('click', showIntro);
  app.querySelector('[data-act="gallery"]').addEventListener('click', () => showGallery(showTitle));
  app.querySelector('[data-act="help"]').addEventListener('click', () => showHelp(showTitle));
}

// ───────── NASIL OYNANIR ─────────
function showHelp(back) {
  app.innerHTML = `
    <section class="screen paper">
      <h2>Nasıl oynanır?</h2>
      <ul class="help">
        <li>Her ay bir kişi kapınızı çalar ve bir karar ister. Seçeneklerden birine dokunun.</li>
        <li>Üstteki dört gösterge ülkenin durumudur: ${icon('halk')} Halk, ${icon('hazine')} Hazine, ${icon('duzen')} Düzen, ${icon('itibar')} İtibar.</li>
        <li>Seçeneklerin altındaki küçük simgeler, o kararın <b>hangi göstergeleri etkileyeceğini</b> söyler. Ne yönde etkileyeceğini söylemez.</li>
        <li>Bir gösterge sıfıra inerse ülke krize girer. Kurtulmak için <b>tek bir şansınız</b> olur.</li>
        <li>Kararlarınız unutulmaz: aylar sonra karşınıza geri dönebilir.</li>
        <li>48 ay sonunda seçim gecesi gelir. Ya da… daha önce bambaşka bir son.</li>
        <li>18 farklı son var. Hepsini bulabilir misiniz?</li>
      </ul>
      <button class="btn primary" data-act="back">Anladım</button>
    </section>`;
  app.querySelector('[data-act="back"]').addEventListener('click', back);
}

// ───────── GİRİŞ / ÖNCÜL ─────────
const INTRO_PAGES = [
  'Sıradan bir vatandaştınız. Arkadaşlarınızla şaka olsun diye bir parti kurdunuz: <b>Lama Partisi</b>.',
  'Tek vaadiniz, bir gece yarısı yazılmış bir slogandı: <b>"Her vatandaşa bir lama!"</b>',
  'Seçim haftasında büyük adaylardan biri canlı yayında yanlışlıkla rakibine oy verdiğini itiraf etti. Diğerinin oy pusulasındaki fotoğrafı bir matbaa hatasıyla patatesle değişti.',
  'Protesto oyları size aktı. Ve bir gün uyandınız…',
];

function showIntro() {
  const settings = save.loadSettings();
  let page = 0;
  const render = () => {
    const last = page === INTRO_PAGES.length;
    app.innerHTML = `
      <section class="screen paper intro">
        <div class="intro-dots">${INTRO_PAGES.map((_, i) => `<span class="${i <= page ? 'on' : ''}"></span>`).join('')}<span class="${last ? 'on' : ''}"></span></div>
        ${last ? `
          <h2>…ve Tuhafya Cumhuriyeti'nin lideri sizsiniz.</h2>
          <label class="name-field">Size nasıl hitap edilsin?
            <input id="name" maxlength="24" autocomplete="off" value="${esc(settings.name)}">
          </label>
          <p class="muted">Önünüzde 48 ay var. Ya da kararlarınıza bağlı olarak… daha az.</p>
          <button class="btn primary" data-act="start">Yemin Et</button>
        ` : `
          <p class="intro-text">${INTRO_PAGES[page]}</p>
          <button class="btn primary" data-act="next">Devam</button>
        `}
        <button class="btn ghost small" data-act="skip">${last ? 'Geri' : 'Atla'}</button>
      </section>`;
    app.querySelector('[data-act="next"]')?.addEventListener('click', () => { page++; render(); });
    app.querySelector('[data-act="skip"]').addEventListener('click', () => { if (last) showTitle(); else { page = INTRO_PAGES.length; render(); } });
    app.querySelector('[data-act="start"]')?.addEventListener('click', () => {
      const name = (app.querySelector('#name').value || '').trim() || 'Sayın Lider';
      save.saveSettings({ ...settings, name });
      state = newState(name);
      persist();
      nextTurn();
    });
  };
  render();
}

// ───────── OYUN EKRANI ─────────
function statBar(k, value, delta) {
  const low = value <= 20 ? 'low' : '';
  const d = delta ? `<span class="delta ${delta > 0 ? 'up' : 'down'}">${delta > 0 ? '▲' : '▼'}</span>` : '';
  return `<div class="stat ${low}" title="${STATS[k].desc}">
      ${icon(k)}${d}
      <div class="bar"><i style="width:${value}%"></i></div>
      <span class="stat-name">${STATS[k].name}</span>
    </div>`;
}

function header(deltas = {}) {
  return `<header class="hud">
      <div class="stats">${STAT_KEYS.map(k => statBar(k, state.stats[k], deltas[k])).join('')}</div>
      <div class="hud-row">
        <span class="month">${monthLabel(Math.min(state.month, TOTAL_MONTHS))}</span>
        <div class="progress"><i style="width:${(Math.min(state.month - 1, TOTAL_MONTHS) / TOTAL_MONTHS) * 100}%"></i></div>
        <button class="icon-btn" data-act="menu" aria-label="Menü">☰</button>
      </div>
    </header>`;
}

function choiceHints(c) {
  const keys = new Set([...Object.keys(c.fx || {}), ...Object.keys(c.setStat || {})]);
  const shown = STAT_KEYS.filter(k => keys.has(k) && ((c.fx || {})[k] !== 0));
  if (c.end) return '<span class="hint-end">Bu kararın geri dönüşü yok</span>';
  return shown.map(k => icon(k, 'mini')).join('');
}

function nextTurn() {
  if (!state) return showTitle();
  if (state.ending) return showEnding();
  if (!state.current) drawNext(state);
  persist();
  if (!state.current) return showElection();
  renderCard();
}

function renderCard(deltas = {}) {
  const card = resolveCard(state.current);
  const who = CHARACTERS[card.who] || { name: '', title: '' };
  const choices = visibleChoices(state, card);
  const badge = card.kind === 'crisis' ? '<span class="badge crisis">KRİZ</span>'
    : card.kind === 'warning' ? '<span class="badge warn">UYARI</span>'
    : card.kind === 'absurd' ? '<span class="badge absurd">BEKLENMEDİK</span>'
    : card.kind === 'story' ? '<span class="badge story">HİKÂYE</span>' : '';

  app.innerHTML = `
    <section class="screen game">
      ${header(deltas)}
      <article class="card ${card.kind}" id="card">
        <div class="frame"><img src="${portrait(card.who)}" alt="${esc(who.name)}" width="512" height="512"></div>
        <div class="speaker">${badge}<b>${esc(who.name)}</b><span>${esc(who.title)}</span></div>
        <p class="card-text">${esc(fill(card.text, state))}</p>
      </article>
      <div class="choices">
        ${choices.map((c, i) => `
          <button class="choice ${c.end ? 'fatal' : ''}" data-i="${i}">
            <span class="choice-label">${esc(fill(c.t, state))}</span>
            <span class="choice-hints">${choiceHints(c)}</span>
          </button>`).join('')}
      </div>
    </section>`;

  app.querySelector('[data-act="menu"]').addEventListener('click', showMenu);
  app.querySelectorAll('.choice').forEach(btn => btn.addEventListener('click', () => choose(Number(btn.dataset.i), btn), { once: true }));
}

async function choose(i, btn) {
  app.querySelectorAll('.choice').forEach(b => b.disabled = true);
  btn.classList.add('stamped');
  const prevMonth = state.month;
  const { deltas, res, ending } = applyChoice(state, i);
  persist();
  await wait(380);

  // Göstergeleri güncelle
  const hud = app.querySelector('.hud');
  hud.outerHTML = header(deltas);
  app.querySelector('[data-act="menu"]').addEventListener('click', showMenu);

  if (res) {
    const cardEl = app.querySelector('#card');
    const choicesEl = app.querySelector('.choices');
    cardEl.insertAdjacentHTML('beforeend', `<p class="result">${esc(fill(res, state))}</p>`);
    choicesEl.innerHTML = '<button class="btn primary" data-act="cont">Devam</button>';
    await new Promise(r => choicesEl.querySelector('[data-act="cont"]').addEventListener('click', r, { once: true }));
  } else {
    await wait(450);
  }

  if (ending) return showEnding();
  const passedPoll = POLL_MONTHS.find(m => prevMonth === m && state.month > m);
  if (passedPoll) return showPoll(passedPoll);
  nextTurn();
}

// ───────── MENÜ ─────────
function showMenu() {
  const overlay = document.createElement('div');
  overlay.className = 'overlay';
  overlay.innerHTML = `
    <div class="sheet">
      <h3>Makam Odası</h3>
      <p class="muted">Oyun otomatik kaydedilir.</p>
      <button class="btn" data-act="resume">Oyuna Dön</button>
      <button class="btn" data-act="gallery">Sonlar Galerisi</button>
      <button class="btn" data-act="help">Nasıl oynanır?</button>
      <button class="btn ghost" data-act="title">Ana Menü</button>
    </div>`;
  document.body.appendChild(overlay);
  const close = () => overlay.remove();
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  overlay.querySelector('[data-act="resume"]').addEventListener('click', close);
  overlay.querySelector('[data-act="gallery"]').addEventListener('click', () => { close(); showGallery(() => nextTurn()); });
  overlay.querySelector('[data-act="help"]').addEventListener('click', () => { close(); showHelp(() => nextTurn()); });
  overlay.querySelector('[data-act="title"]').addEventListener('click', () => { close(); showTitle(); });
}

// ───────── KAMUOYU YOKLAMASI ─────────
function showPoll(m) {
  const p = pollShare(state);
  const year = m / 12;
  const comment = p >= 55 ? 'Pazarda adın iyi anılıyor evladım. Ama şımarma.'
    : p >= 45 ? 'Yarısı seviyor, yarısı söyleniyor. Benim mahalle gibi.'
    : 'Valla evladım, pazarda seni anan kalmadı. Anan da anmıyor.';
  app.innerHTML = `
    <section class="screen paper poll">
      <p class="kicker">${year}. yıl sonu</p>
      <h2>Kamuoyu Yoklaması</h2>
      <div class="gauge"><div class="gauge-fill" style="--p:${p}"></div><span class="gauge-num">%${p.toFixed(0)}</span></div>
      <p class="muted">"Bugün seçim olsa size oy verir miydiniz?" diyenlerin oranı</p>
      <div class="quote"><img src="${portrait('nurten')}" alt=""><p>${comment}<br><small>— Nurten Teyze</small></p></div>
      <button class="btn primary" data-act="cont">Göreve Devam</button>
    </section>`;
  app.querySelector('[data-act="cont"]').addEventListener('click', nextTurn);
}

// ───────── SEÇİM GECESİ ─────────
async function showElection() {
  const { vote, ending } = electionEnding(state);
  app.innerHTML = `
    <section class="screen paper election">
      <p class="kicker">Ay 48 · Seçim Gecesi</p>
      <h2>Sandıklar açılıyor…</h2>
      <div class="tv"><img src="${portrait('spiker')}" alt=""><p>Tufan Haber: "Sayın seyirciler, sonuçlar geliyor!"</p></div>
      <div class="race">
        <div class="cand"><span>${esc(state.name)}</span><div class="bar big"><i id="v-you" style="width:0%"></i></div><b id="n-you">%0</b></div>
        <div class="cand"><span>Hikmet Kasırga</span><div class="bar big rival"><i id="v-rival" style="width:0%"></i></div><b id="n-rival">%0</b></div>
      </div>
      <p class="muted" id="opened">Açılan sandık: %0</p>
      <button class="btn primary hidden" data-act="cont">Sonucu Gör</button>
    </section>`;
  const steps = 40;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const noise = (1 - t) * (Math.sin(i * 1.7) * 6);
    const you = Math.max(0, Math.min(100, vote + noise));
    const rival = 100 - you;
    app.querySelector('#v-you').style.width = `${you}%`;
    app.querySelector('#v-rival').style.width = `${rival}%`;
    app.querySelector('#n-you').textContent = `%${you.toFixed(1)}`;
    app.querySelector('#n-rival').textContent = `%${rival.toFixed(1)}`;
    app.querySelector('#opened').textContent = `Açılan sandık: %${Math.round(t * 100)}`;
    await wait(90);
  }
  state.ending = ending;
  state.vote = vote;
  persist();
  const btn = app.querySelector('[data-act="cont"]');
  btn.classList.remove('hidden');
  btn.addEventListener('click', showEnding);
}

// ───────── SON EKRANI ─────────
function showEnding() {
  const id = state.ending;
  const e = ENDINGS[id];
  const isNew = save.unlockEnding(id);
  const blame = blameDecisions(state, e.stat);
  const found = Object.keys(save.loadEndings()).length;
  save.clearRun();
  app.innerHTML = `
    <section class="screen paper ending">
      <p class="kicker">${CATEGORY_NAMES[e.cat]} sonu${isNew ? ' · <span class="new">YENİ!</span>' : ''}</p>
      <div class="ending-art">
        <img src="${portrait(e.img)}" alt="">
        <span class="stamp">${e.stamp}</span>
      </div>
      <h2>${e.title}</h2>
      ${state.vote ? `<p class="muted">Oy oranınız: %${state.vote.toFixed(1)}</p>` : ''}
      <p class="ending-text">${esc(e.text)}</p>
      ${blame.length ? `
        <div class="blame">
          <h4>${e.cat === 'erken' ? 'Sizi buraya getiren kararlar' : 'Görev sürenizi belirleyen kararlar'}</h4>
          <ol>${blame.map(b => `<li><span>${monthLabel(b.m)} · ${esc(CHARACTERS[b.who]?.name || '')}</span>"${esc(fill(b.t, state))}"</li>`).join('')}</ol>
        </div>` : ''}
      <p class="muted">Bulunan sonlar: ${found}/${ENDING_ORDER.length} · Görevde geçen süre: ${Math.min(state.month, TOTAL_MONTHS)} ay</p>
      <div class="menu">
        <button class="btn primary" data-act="new">Yeniden Başla</button>
        <button class="btn" data-act="gallery">Sonlar Galerisi</button>
        <button class="btn ghost" data-act="title">Ana Menü</button>
      </div>
    </section>`;
  app.querySelector('[data-act="new"]').addEventListener('click', () => { state = newState(save.loadSettings().name); persist(); nextTurn(); });
  app.querySelector('[data-act="gallery"]').addEventListener('click', () => showGallery(showTitle));
  app.querySelector('[data-act="title"]').addEventListener('click', showTitle);
  state = null;
}

// ───────── SONLAR GALERİSİ ─────────
function showGallery(back) {
  const got = save.loadEndings();
  app.innerHTML = `
    <section class="screen paper gallery">
      <h2>Sonlar Galerisi</h2>
      <p class="muted">${Object.keys(got).length} / ${ENDING_ORDER.length} son bulundu</p>
      <div class="grid">
        ${ENDING_ORDER.map(id => {
          const e = ENDINGS[id];
          const open = !!got[id];
          return `<button class="g-item ${open ? 'open' : 'locked'}" data-id="${id}">
              <img src="${portrait(e.img)}" alt="">
              <span class="g-cat">${CATEGORY_NAMES[e.cat]}</span>
              <b>${open ? e.title : '???'}</b>
            </button>`;
        }).join('')}
      </div>
      <p class="g-detail muted" id="detail">Bir sona dokunun.</p>
      <button class="btn primary" data-act="back">Geri</button>
    </section>`;
  app.querySelectorAll('.g-item').forEach(b => b.addEventListener('click', () => {
    const e = ENDINGS[b.dataset.id];
    const open = !!got[b.dataset.id];
    app.querySelector('#detail').innerHTML = open
      ? `<b>${e.title}</b> — ${esc(e.text)}`
      : `<b>İpucu:</b> ${esc(e.hint)}`;
  }));
  app.querySelector('[data-act="back"]').addEventListener('click', back);
}

// ───────── BAŞLAT ─────────
showTitle();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./service-worker.js').catch(() => {});
}
