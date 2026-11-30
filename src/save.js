// Kayıt modülü — depolama değişirse yalnızca burası değişir (AGENTS.md §6)
const RUN_KEY = 'oneday.run.v1';
const ENDINGS_KEY = 'oneday.endings.v1';
const SETTINGS_KEY = 'oneday.settings.v1';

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

  loadSettings: () => ({ name: null, lang: null, sound: true, vibration: true, ...read(SETTINGS_KEY, {}) }),
  saveSettings: (s) => write(SETTINGS_KEY, s),
  resetEndings: () => { try { localStorage.removeItem(ENDINGS_KEY); } catch {} },
};
