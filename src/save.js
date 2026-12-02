// Kayıt modülü — depolama değişirse yalnızca burası değişir (AGENTS.md §6)
const RUN_KEY = 'oneday.run.v1';
const ENDINGS_KEY = 'oneday.endings.v1';
const SETTINGS_KEY = 'oneday.settings.v1';
const RECENT_KEY = 'oneday.recent.v1';
const CHALLENGES_KEY = 'oneday.challenges.v1';
const META_KEY = 'oneday.meta.v1';
const RECENT_RUNS = 2;

function read(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* depolama dolu/kapalı: oyun yine çalışır */ }
}

export const save = {
  loadRun: () => read(RUN_KEY, null),
  saveRun: (state) => write(RUN_KEY, state),
  clearRun: () => { try { localStorage.removeItem(RUN_KEY); } catch {} },

  // Sonlar galerisi: { [endingId]: ilk görüldüğü tarih }
  loadEndings: () => read(ENDINGS_KEY, {}),
  unlockEnding: (id) => {
    const e = read(ENDINGS_KEY, {});
    const isNew = !e[id];
    if (isNew) { e[id] = new Date().toISOString().slice(0, 10); write(ENDINGS_KEY, e); }
    return isNew;
  },

  // Oyunlar arası hafıza: son RECENT_RUNS oyunda görülen kartlar
  loadRecent: () => [...new Set(read(RECENT_KEY, []).flat())],
  pushRecent: (seenIds) => {
    const runs = read(RECENT_KEY, []);
    runs.unshift(seenIds);
    write(RECENT_KEY, runs.slice(0, RECENT_RUNS));
  },

  loadSettings: () => ({ name: null, lang: null, sound: true, vibration: true, ...read(SETTINGS_KEY, {}) }),
  saveSettings: (s) => write(SETTINGS_KEY, s),
  // Nişanlar: { [nişanId]: ilk kazanıldığı tarih } · meta: oyunlar arası bilgi (yenilen rakipler)
  loadChallenges: () => read(CHALLENGES_KEY, {}),
  unlockChallenge: (id) => {
    const c = read(CHALLENGES_KEY, {});
    const isNew = !c[id];
    if (isNew) { c[id] = new Date().toISOString().slice(0, 10); write(CHALLENGES_KEY, c); }
    return isNew;
  },
  loadMeta: () => ({ rivalsBeaten: [], ...read(META_KEY, {}) }),
  saveMeta: (m) => write(META_KEY, m),
  resetEndings: () => { try { localStorage.removeItem(ENDINGS_KEY); localStorage.removeItem(CHALLENGES_KEY); localStorage.removeItem(META_KEY); } catch {} },
};
