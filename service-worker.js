// Service worker — çevrimdışı oyun (AGENTS.md §6)
// Yeni dosya eklenince ASSETS listesini ve VERSION'u güncelle.
const VERSION = 'oneday-v0.1.0';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles/main.css',
  './src/main.js',
  './src/engine.js',
  './src/save.js',
  './data/cards.js',
  './data/characters.js',
  './data/endings.js',
  './assets/art/title.webp',
  './assets/portraits/baran.webp',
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
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/maskable-192.png',
  './assets/icons/maskable-512.png',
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

// Önce önbellek, yoksa ağ
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
