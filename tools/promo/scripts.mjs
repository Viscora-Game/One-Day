// Tanıtım videolarının senaryoları (F7-08) — record.mjs okur.
// Adım türleri: string → sahne sayfasında çalışan JS (P API'si, stage.html) · sayı → bekleme (ms) · { mark } → kurgu işareti
// Kurgu işaretleri: 'cut' … 'uncut' arası videodan çıkarılır (oyun yüklenirken geçen boş süre).
// Ses efektleri sahne sayfasındaki P.sfx() çağrılarından gelir (encode.py ekler).

const J = JSON.stringify;
const ENDINGS_TR = 'S1,S2,H1,E1,E7';
// Durum kurulumları (store_capture.mjs ile aynı yöntem)
const B = {
  yemin: `s.month = 1; s.act = 1; s.current = { kind: 'card', id: 'yemin-mikrofon' };`,
  lama: `s.month = 2; s.act = 1; s.seen = ['yemin']; s.current = { kind: 'card', id: 'lama-vaadi' };`,
  // Halk krizi (tencere tava) — Düzen krizi (tanklar) tanıtımda kullanılmaz
  kriz: `s.month = 27; s.act = 2; s.flags = { llama: 'kept', branch: 'A', lamaBorsa: true }; s.stats = { halk: 0, hazine: 58, duzen: 51, itibar: 47 }; s.current = { kind: 'crisis', key: 'halk' };`,
  guvercin: `s.month = 9; s.act = 1; s.flags = { llama: 'kept' }; s.stats = { halk: 58, hazine: 50, duzen: 55, itibar: 49 }; s.current = { kind: 'card', id: 'x-guvercin' };`,
  maskot: `s.month = 15; s.act = 2; s.flags = { llama: 'lost', maskotKabul: true, branch: 'D' }; s.stats = { halk: 55, hazine: 47, duzen: 52, itibar: 50 }; s.current = { kind: 'card', id: 'x-maskot' };`,
  rende: `s.month = 26; s.act = 2; s.flags = { llama: 'kept', branch: 'B' }; s.stats = { halk: 52, hazine: 41, duzen: 47, itibar: 44 }; s.rel.general = 60; s.current = { kind: 'card', id: 'B4-kriz' };`,
  pamuk: `s.month = 31; s.act = 2; s.flags = { llama: 'kept', branch: 'A' }; s.stats = { halk: 60, hazine: 55, duzen: 58, itibar: 54 }; s.current = { kind: 'card', id: 'x-pamuk3' };`,
  ledger: `s.month = 22; s.act = 2; s.flags = { llama: 'kept', circle: 'necla', branch: 'A', lamaBorsa: true, balikta: true }; s.flagAt = { llama: 2, circle: 3, branch: 13, lamaBorsa: 14 }; s.pending = [{ id: 'y-balik', at: 23 }]; s.current = { kind: 'card', id: 'r-kopru' };`,
  poll: `s.month = 12; s.act = 1; s.flags = { llama: 'kept' }; s.stats = { halk: 62, hazine: 51, duzen: 55, itibar: 58 }; s.rel.nurten = 70; s.current = { kind: 'card', id: 'r-vergi' };`,
  election: `s.month = 49; s.act = 3; s.polls = [{ m: 12, p: 53 }, { m: 24, p: 55 }, { m: 36, p: 57 }]; s.stats = { halk: 70, hazine: 62, duzen: 64, itibar: 66 }; s.flags = { llama: 'kept', branch: 'B', rakip: 'general' }; s.rel.general = 70;`,
};
const end = (id, extra = '') => `s.month = 30; s.act = 2; s.flags = { llama: 'kept', branch: 'A', rakip: 'kasirga' }; ${extra} s.ending = '${id}';`;
// Daha önce bulunmuş birkaç son: "YENİ!" etiketi ve sayaç doğal görünsün
const FOUND = `localStorage.setItem('oneday.endings.v1', JSON.stringify(Object.fromEntries('${ENDINGS_TR}'.split(',').map(k => [k, '2026-11-20']))));`;

// Bir oyun durumuna geç: telefon kararır → (kurgudan çıkarılan) yükleme → telefon açılır
function scene(lang, build, { cap = null, bg = null, extra = '', settings = {} } = {}) {
  return [
    `P.phone(false);`, 380, { mark: 'cut' },
    `await P.load({ lang: '${lang}', build: ${J(build)}, extra: ${J(extra)}, settings: ${J(settings)} });`,
    { mark: 'uncut' },
    `${bg ? `P.bg('${bg}');` : ''} ${cap !== null ? `P.cap(${J(cap)});` : ''} P.phone(true);`,
  ];
}
const finish = (ms = 1200) => [ms, `P.finishText();`];
const tap = (sel, idx = 0, sfx = 'tap') => `await P.tap('${sel}', { idx: ${idx}, sfx: '${sfx}' });`;

// Son kartı (logo + çağrı)
function outro(lang, line) {
  const soon = lang === 'tr' ? 'YAKINDA · ANDROID & WEB' : 'COMING SOON · ANDROID & WEB';
  const sub = lang === 'tr' ? 'Sayın Lider' : 'Dear Leader';
  const name = lang === 'tr' ? 'Bir Gün' : 'One Day';
  return [
    `P.phone(false); P.cap(''); P.bg('../../assets/art/title.webp');`, 450,
    `P.title(${J(`<img class="icon" src="../../assets/icons/icon-512.png" alt=""><h1>${name}</h1><div class="line"></div><p>${sub}</p>${line ? `<p class="big" style="margin-top:26px">${line}</p>` : ''}<div class="soon">${soon}</div>`)}); P.sfx('chime');`,
  ];
}

// ───────── KISA 1: Şaka parti → kazandın → bedel → son ─────────
function short1(lang) {
  const T = lang === 'tr' ? {
    a: 'Arkadaşlarla şaka diye bir parti kurdum…',
    b: '…ve **seçimi kazandım.**',
    c: 'Seçimde herkese **bir lama** sözü vermiştim.',
    d: 'Her sözün **bir bedeli** var.',
    e: 'Ve her kararın **bir sonu.**',
    out: '37 farklı son.<br><b>Seninki hangisi?</b>',
  } : {
    a: 'My friends and I started a party as a joke…',
    b: '…and **we won the election.**',
    c: 'I promised every citizen **a llama.**',
    d: 'Every promise has **a price.**',
    e: 'And every choice has **an ending.**',
    out: '37 different endings.<br><b>Which one is yours?</b>',
  };
  return [
    `P.bg('act-1'); P.lamp(); P.cap(${J(T.a)});`, 1900,
    `P.cap(${J(T.b)});`, ...finish(300), 1700,
    tap('.choice', 0), 2300,
    ...scene(lang, B.lama, { cap: T.c, bg: 'act-2-A' }), ...finish(1100), 900,
    tap('.choice', 0), 2700,
    ...scene(lang, B.kriz, { cap: T.d, bg: 'act-2-B', extra: `` }), ...finish(1200), 1600,
    ...scene(lang, end('E1'), { cap: T.e, bg: 'act-3', extra: FOUND }), `P.sfx('stamp');`, 3300,
    ...outro(lang, T.out), 3600,
  ];
}

// ───────── KISA 2: Absürt kararlar ─────────
function short2(lang) {
  const T = lang === 'tr' ? {
    a: 'Bir ülke yönetiyorsun. Sorunlar biraz… **farklı.**',
    g: 'Meclise bir **güvercin** girdi.',
    m: 'Ulusal maskot seçildi: **bir patates.**',
    r: 'Komşu sınıra **dev bir rende** koydu.',
    p: 'Kabine, **kedinin** önüne konan dosyaları daha hızlı onaylıyor.',
    out: 'Her karar bir bedel.<br><b>Sen hangisini seçerdin?</b>',
  } : {
    a: 'You run a country. The problems are a bit… **different.**',
    g: 'A **pigeon** got into parliament.',
    m: 'The national mascot is… **a potato.**',
    r: 'The neighbour put **a giant cheese grater** on the border.',
    p: 'The cabinet approves files faster when **the cat** sits on them.',
    out: 'Every choice has a price.<br><b>What would you pick?</b>',
  };
  return [
    `P.bg('act-1'); P.lamp(); P.cap(${J(T.a)});`, 2200,
    ...scene(lang, B.guvercin, { cap: T.g }), ...finish(1100), 1100,
    tap('.choice', 0), 2200,
    ...scene(lang, B.maskot, { cap: T.m, bg: 'act-2-D' }), ...finish(1100), 1100,
    tap('.choice', 0), 2200,
    ...scene(lang, B.rende, { cap: T.r, bg: 'act-2-B' }), ...finish(1100), 1100,
    tap('.choice', 1), 2400,
    ...scene(lang, B.pamuk, { cap: T.p, bg: 'act-3' }), ...finish(1200), 1200,
    tap('.choice', 0), 2600,
    ...outro(lang, T.out), 3600,
  ];
}

// ───────── KISA 3: 37 son ─────────
function short3(lang) {
  const T = lang === 'tr' ? {
    a: 'Bu oyunda görevini kaybetmenin **çok yolu** var.',
    e1: 'Halk tencere çaldı. **Devrildin.**',
    e7: 'Balığa çıktın. **Dönmedin.**',
    g1: 'Kedin **lider** oldu.',
    g4: 'Bir patates seçimi **kazandı.**',
    h1: 'Ya da… **Lama Kral** oldun.',
    out: '37 farklı son.<br><b>Hepsini bulabilir misin?</b>',
  } : {
    a: 'There are **many ways** to lose your job in this game.',
    e1: 'The people banged pots. **You fell.**',
    e7: 'You went fishing. **You never came back.**',
    g1: 'Your cat became **the leader.**',
    g4: 'A potato **won the election.**',
    h1: 'Or… you became **the Llama King.**',
    out: '37 different endings.<br><b>Can you find them all?</b>',
  };
  const e = (id, cap, bg, extra = '') => [...scene(lang, end(id, extra), { cap, bg, extra: FOUND }), `P.sfx('stamp');`, 2500];
  return [
    `P.bg('act-1'); P.lamp(); P.cap(${J(T.a)});`, 2200,
    ...e('E1', T.e1, 'act-2-B'),
    ...e('E7', T.e7, 'act-1'),
    ...e('G1', T.g1, 'act-3'),
    ...e('G4', T.g4, 'act-2-D'),
    ...e('H1', T.h1, 'act-2-A', 's.vote = 64.8;'),
    ...outro(lang, T.out), 3600,
  ];
}

// ───────── FRAGMAN (yatay, ~55 sn) ─────────
function trailer(lang) {
  const T = lang === 'tr' ? {
    t0: 'Bir gün uyanırsın…',
    a: '…ve ülkenin **lideri** sensindir.',
    b: 'Her karar **bir bedel.**',
    c: '**Dört gösterge.**<br>Biri sıfıra inerse kriz.',
    d: 'Absürt bir ülke.<br>**Ciddi** bir görev.',
    e: 'Verdiğin **sözler** unutulmaz.',
    f: 'Her yıl **anket.**',
    g: '48 ay sonra **sandık.**',
    h: '**37 farklı son.**',
    tag: 'Hikâye odaklı, absürt bir ülke yönetimi oyunu.',
  } : {
    t0: 'One day you wake up…',
    a: '…and you are **the leader** of the country.',
    b: 'Every choice has **a price.**',
    c: '**Four gauges.**<br>Let one hit zero and it\'s a crisis.',
    d: 'An absurd country.<br>A **serious** job.',
    e: 'Your **promises** are never forgotten.',
    f: 'Every year, **a poll.**',
    g: 'After 48 months, **the ballot box.**',
    h: '**37 different endings.**',
    tag: 'A story-driven, absurd country management game.',
  };
  const name = lang === 'tr' ? 'Bir Gün' : 'One Day';
  const sub = lang === 'tr' ? 'Sayın Lider' : 'Dear Leader';
  const soon = lang === 'tr' ? 'YAKINDA · ANDROID & WEB' : 'COMING SOON · ANDROID & WEB';
  return [
    1200, `P.lamp(); P.title(${J(`<p class="big">${T.t0}</p>`)});`, 2600, `P.title('');`, 700,
    ...scene(lang, B.yemin, { cap: T.a, bg: 'act-1' }), ...finish(900), 1600, tap('.choice', 0), 1800,
    ...scene(lang, B.lama, { cap: T.b, bg: 'act-2-A' }), ...finish(1000), 900, tap('.choice', 0), 2400,
    ...scene(lang, B.kriz, { cap: T.c, bg: 'act-2-B' }), ...finish(1100), 2200,
    ...scene(lang, B.maskot, { cap: T.d, bg: 'act-2-D' }), ...finish(1000), 900, tap('.choice', 0), 2300,
    ...scene(lang, B.ledger, { cap: T.e, bg: 't2-miras-kutuphane' }), ...finish(500), 500, tap('[data-act="ledger"]', 0), 2600,
    ...scene(lang, B.poll, { cap: T.f, bg: 't2-act-1' }), ...finish(500), 400, tap('.choice', 1), 3400,
    ...scene(lang, B.election, { cap: T.g, bg: 't2-act-3' }), 3200,
    ...scene(lang, end('E1'), { cap: T.h, bg: 'act-3', extra: FOUND }), `P.sfx('stamp');`, 1700,
    ...scene(lang, end('G1'), { bg: 'act-3', extra: FOUND }), `P.sfx('stamp');`, 1700,
    ...scene(lang, end('H1', 's.vote = 64.8;'), { bg: 'act-3', extra: FOUND }), `P.sfx('stamp');`, 2000,
    `P.phone(false); P.cap(''); P.bg('../../assets/art/title.webp');`, 500,
    `P.title(${J(`<img class="icon" src="../../assets/icons/icon-512.png" alt=""><h1>${name}</h1><div class="line"></div><p>${sub}</p><p class="big" style="font-size:.4em;margin-top:22px;font-weight:600">${T.tag}</p><div class="soon">${soon}</div>`)}); P.sfx('chime');`, 5000,
  ];
}

export const VIDEOS = [];
for (const lang of ['tr', 'en']) {
  // pre: kayıt başlamadan çalışır — ilk karede telefon zaten dolu olsun (kanca)
  const titleScreen = `await P.load({ lang: '${lang}', cont: false }); P.phone(true);`;
  VIDEOS.push({ id: `short1-${lang}`, mode: 'short', lang, pre: [`await P.load({ lang: '${lang}', build: ${J(B.yemin)} }); P.phone(true);`, 600], steps: short1(lang) });
  VIDEOS.push({ id: `short2-${lang}`, mode: 'short', lang, pre: [titleScreen, 600], steps: short2(lang) });
  VIDEOS.push({ id: `short3-${lang}`, mode: 'short', lang, pre: [titleScreen, 600], steps: short3(lang) });
  VIDEOS.push({ id: `trailer-${lang}`, mode: 'trailer', lang, steps: trailer(lang) });
}
