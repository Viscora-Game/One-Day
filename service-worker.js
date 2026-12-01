// Service worker — çevrimdışı oyun (AGENTS.md §6)
// Yeni dosya eklenince ASSETS listesini ve VERSION'u güncelle.
const VERSION = 'oneday-v0.8.13';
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
  './assets/art/title.webp',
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
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Önce ağ (test sürecinde güncellemeler hemen görünsün), ağ yoksa önbellek
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }) // her istekte sunucuya "değişti mi?" diye sor (eski sürüm takılmasın)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
