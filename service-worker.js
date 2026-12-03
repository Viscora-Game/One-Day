// Service worker — çevrimdışı oyun (AGENTS.md §6)
// Yeni dosya eklenince ASSETS listesini ve VERSION'u güncelle.
// Sürüm iki yerde aynı olmalı: burada ve index.html'deki ?v= önbellek kırıcıda (tools/test.mjs denetler)
const PREFIX = 'oneday-';
const VERSION = PREFIX + 'v0.8.30';
const ASSETS = [
  './assets/icons/apple-touch-icon-180.png',
  './assets/icons/favicon-32.png',
  './assets/icons/favicon-48.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/maskable-192.png',
  './assets/icons/maskable-512.png',
  './',
  './index.html',
  './privacy.html',
  './manifest.webmanifest',
  './styles/main.css',
  './src/main.js',
  './src/engine.js',
  './src/save.js',
  './src/effects.js',
  './src/report.js',
  './assets/fonts/PlayfairDisplay-Variable.ttf',
  './assets/fonts/CourierPrime-Bold.ttf',
  './src/i18n.js',
  './src/audio.js',
  './data/i18n/ui.js',
  './data/i18n/en.js',
  './data/dialogue.js',
  './data/cards.js',
  './data/characters.js',
  './data/endings.js',
  './data/ledger.js',
  './data/challenges.js',
  './assets/art/title.webp',
  './assets/art/act/act-1.webp',
  './assets/art/act/act-2-A.webp',
  './assets/art/act/act-2-B.webp',
  './assets/art/act/act-2-C.webp',
  './assets/art/act/act-2-D.webp',
  './assets/art/act/act-3.webp',
  './assets/art/act/t2-act-1.webp',
  './assets/art/act/t2-act-2.webp',
  './assets/art/act/t2-miras-metro.webp',
  './assets/art/act/t2-miras-heykel.webp',
  './assets/art/act/t2-miras-kutuphane.webp',
  './assets/art/act/t2-act-3.webp',
  './assets/ui/muhur.svg',
  './assets/ui/muhur-kriz.svg',
  './assets/ui/muhur-absurd.svg',
  './assets/portraits/_bekliyor.webp',
  './assets/portraits/baran.webp',
  './assets/portraits/manda.webp',
  './assets/portraits/rakun.webp',
  './assets/portraits/zebra.webp',
  './assets/portraits/karga.webp',
  './assets/portraits/patates.webp',
  './assets/portraits/fare.webp',
  './assets/portraits/guvercin.webp',
  './assets/portraits/cocuk.webp',
  './assets/portraits/kurul.webp',
  './assets/portraits/ciftci.webp',
  './assets/portraits/reklamci.webp',
  './assets/portraits/maskot.webp',
  './assets/portraits/elci.webp',
  './assets/portraits/general.webp',
  './assets/portraits/isinsan.webp',
  './assets/portraits/kasirga.webp',
  './assets/portraits/koruma.webp',
  './assets/portraits/lama.webp',
  './assets/portraits/necla.webp',
  './assets/portraits/nurten.webp',
  './assets/portraits/pamuk.webp',
  './assets/portraits/prof.webp',
  './assets/portraits/spiker.webp',
  './assets/portraits/uzayli.webp',
  './assets/portraits/vatandas.webp',
  './assets/portraits/yildiz.webp',
  './assets/portraits/manav.webp',
  './assets/portraits/ogretmen.webp',
  './assets/portraits/baykus.webp',
  './assets/portraits/pabucgaga.webp',
  './assets/portraits/tilki.webp',
  './assets/portraits/samur.webp',
  './assets/portraits/kumes.webp',
  './assets/portraits/genc.webp',
  './assets/portraits/arsivci.webp',
  './assets/portraits/gozlemevi.webp',
  './assets/portraits/kase.webp',
  './assets/portraits/kaplumbaga.webp',
  './assets/portraits/kirpi.webp',
  './assets/portraits/meteoroloji.webp',
  './assets/portraits/kugu.webp',
  './assets/portraits/ahtapot.webp',
  './assets/portraits/tembel.webp',
  './assets/portraits/zaman.webp',
  './assets/portraits/keci.webp',
  './assets/portraits/bukalemun.webp',
  './assets/portraits/firinci.webp',
];

// ── Aynı köken uyarısı ──
// GitHub Pages'te kullanıcının bütün projeleri aynı kökende (viscora-game.github.io) çalışır:
// önbellekler ve service worker'lar ortak alandadır. Bu yüzden bu dosya YALNIZCA kendi
// kapsamındaki (/One-Day/) isteklere ve YALNIZCA "oneday-" önekli önbelleklere dokunur.
const SCOPE = self.registration.scope;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      // Yalnızca bu oyunun eski önbellekleri silinir; diğer projelerin önbelleklerine dokunulmaz
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Önce ağ (güncellemeler hemen görünsün), ağ yoksa bu oyunun önbelleği.
// Sayfa gezinmesi çevrimdışıysa her zaman BU oyunun index.html'i döner (başka projenin sayfası asla).
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(SCOPE)) return;   // kapsam dışı: hiç karışma
  e.respondWith((async () => {
    try {
      const res = await fetch(req, { cache: 'no-cache' }); // her istekte "değişti mi?" diye sor
      if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    } catch {
      const cache = await caches.open(VERSION);
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === 'navigate') return (await cache.match(new URL('./index.html', SCOPE).href)) || Response.error();
      return Response.error();
    }
  })());
});
