// Mağaza ekran görüntüleri — gerçek oyundan yüksek çözünürlüklü yakalama (F7-05)
// Kullanım: önce oyunu yerelde sunun (ör. python tools/serve.py veya .claude/launch.json "oyun-test", port 8124), sonra:
//   node tools/store_capture.mjs [http://localhost:8124/]
// Çıktı: assets/store/raw/<dil>/<sahne>.png (390×694 CSS px, 3× → 1170×2082). Çerçeve/başlık: tools/store_screens.py
// Bağımlılık yok: Edge/Chrome başsız (headless) açılır, Chrome DevTools Protocol'e Node'un yerleşik WebSocket'iyle bağlanılır.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const URL = process.argv[2] || 'http://localhost:8124/';
const PORT = 9333;
const BROWSERS = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
];
const VIEW = { width: 390, height: 694, deviceScaleFactor: 3, mobile: true };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const exe = BROWSERS.find(existsSync);
if (!exe) { console.error('Edge/Chrome bulunamadı'); process.exit(1); }
const profile = mkdtempSync(join(tmpdir(), 'oneday-store-capture-'));
const browser = spawn(exe, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--mute-audio', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });

let page;
for (let i = 0; i < 50 && !page; i++) {
  try { page = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find(t => t.type === 'page'); } catch {}
  if (!page) await sleep(200);
}
if (!page) { console.error('Tarayıcıya bağlanılamadı'); browser.kill(); process.exit(1); }

const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let seq = 0;
const pending = new Map(), waiters = [];
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  if (msg.method) for (const w of [...waiters]) if (w.method === msg.method) { w.resolve(msg.params); waiters.splice(waiters.indexOf(w), 1); }
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++seq;
  pending.set(id, (m) => (m.error ? reject(new Error(method + ': ' + m.error.message)) : resolve(m.result)));
  ws.send(JSON.stringify({ id, method, params }));
});
const once = (method) => new Promise(resolve => waiters.push({ method, resolve }));
async function js(expression) {
  const r = await send('Runtime.evaluate', { expression: `(async () => { ${expression} })()`, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
}
async function load() { const l = once('Page.loadEventFired'); await send('Page.navigate', { url: URL }); await l; await sleep(900); }
async function shot(file) {
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, Buffer.from(data, 'base64'));
  console.log('OK ', file.replace(ROOT, '.'));
}

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', VIEW);

// Oyun durumunu yerel depoya yazıp sayfayı yeniden yükler; "Devam Et" ile oyuna girer.
// build: tarayıcıda çalışan, E (engine.js) ile durumu kuran gövde. ext: ek ayarlar.
async function setup(lang, build, { cont = true, settings = {}, extra = '' } = {}) {
  await load();
  await js(`
    const E = await import('./src/engine.js');
    localStorage.clear();
    const s = E.newState(null, Math.random, []);
    s.name = ${JSON.stringify(lang === 'tr' ? 'Sayın Lider' : 'Leader')};
    ${build}
    localStorage.setItem('oneday.run.v1', JSON.stringify(s));
    localStorage.setItem('oneday.settings.v1', JSON.stringify(Object.assign({ tipsSeen: 3, lang: '${lang}', sound: false, vibration: false }, ${JSON.stringify(settings)})));
    ${extra}
  `);
  await load();
  if (cont) { await js(`document.querySelector('[data-act="continue"]')?.click();`); await sleep(1600); }
}
// Kartın yazı efektini bitir
const finishText = () => js(`document.querySelector('#card')?.click();`);

const LEDGER_FLAGS = `s.flags = { llama: 'kept', circle: 'necla', branch: 'A', lamaBorsa: true, balikta: true };
  s.flagAt = { llama: 2, circle: 3, branch: 13, lamaBorsa: 14 }; s.pending = [{ id: 'y-balik', at: 23 }];`;

const SCENES = [
  ['01', async (lang) => { // Hikâye kartı: lama vaadi (etki okları)
    await setup(lang, `s.month = 2; s.act = 1; s.seen = ['yemin']; s.current = { kind: 'card', id: 'lama-vaadi' };`);
    await finishText(); await sleep(700);
  }],
  ['02', async (lang) => { // Absürt kart: pabuçgaga bakış diplomasisi (adaçayı mühür)
    await setup(lang, `s.month = 14; s.act = 2; s.flags = { llama: 'kept', branch: 'A' }; s.stats = { halk: 61, hazine: 44, duzen: 56, itibar: 47 }; s.current = { kind: 'card', id: 'p5-bakis' };`);
    await finishText(); await sleep(900);
  }],
  ['03', async (lang) => { // Kriz kartı: düzen sıfır (alarm)
    await setup(lang, `s.month = 27; s.act = 2; s.flags = { llama: 'kept', branch: 'B' }; s.stats = { halk: 48, hazine: 39, duzen: 0, itibar: 52 }; s.rel.general = 45; s.current = { kind: 'crisis', key: 'duzen' };`);
    await finishText(); await sleep(1200);
  }],
  ['04', async (lang) => { // Söz Defteri
    await setup(lang, `s.month = 22; s.act = 2; ${LEDGER_FLAGS} s.current = { kind: 'card', id: 'r-kopru' };`);
    await finishText(); await sleep(400);
    await js(`document.querySelector('[data-act="menu"]').click(); await new Promise(r => setTimeout(r, 300)); document.querySelector('.sheet [data-act="ledger"]').click();`);
    await sleep(900);
  }],
  ['05', async (lang) => { // Yıl sonu kamuoyu yoklaması
    await setup(lang, `s.month = 12; s.act = 1; s.flags = { llama: 'kept' }; s.stats = { halk: 62, hazine: 51, duzen: 55, itibar: 58 }; s.rel.nurten = 70; s.current = { kind: 'card', id: 'r-vergi' };`);
    await finishText(); await sleep(300);
    await js(`document.querySelectorAll('.choice')[1].click();`);
    // Seçim sonuç metni yoksa kart kendiliğinden kapanır ve yoklama ekranı gelir; gösterge animasyonunu bekle
    for (let i = 0; i < 30; i++) { if (await js(`return !!document.querySelector('.poll');`)) break; await sleep(200); }
    await sleep(3200);
  }],
  ['06', async (lang) => { // Seçim gecesi: sayım ortasında
    await setup(lang, `s.month = 49; s.act = 3; s.polls = [{ m: 12, p: 53 }, { m: 24, p: 55 }, { m: 36, p: 57 }]; s.stats = { halk: 70, hazine: 62, duzen: 64, itibar: 66 }; s.flags = { llama: 'kept', branch: 'B', rakip: 'general' }; s.rel.general = 70;`);
    await sleep(2400);
  }],
  ['07', async (lang) => { // Son ekranı: Ezici Zafer + yeni nişanlar (EN'de iki: üçü sığmıyor)
    await setup(lang, `s.month = 49; s.act = 3; s.polls = [{ m: 12, p: 56 }, { m: 24, p: 59 }, { m: 36, p: 63 }]; s.stats = { halk: 86, hazine: 74, duzen: 72, itibar: 75 }; s.flags = { llama: 'kept', branch: 'B', peynirAnlasma: true, rakip: 'kasirga' }; ${lang === 'tr' ? 's.rel.necla = 84;' : ''}`);
    // "Bir dahaki sefere" ipucu rastgele; kadraj her üretimde aynı kalsın
    await js(`Math.random = () => ${lang === 'tr' ? 0 : 0.99};`);
    await js(`document.querySelector('.election').click();`);
    await sleep(1400);
    await js(`document.querySelector('[data-act="cont"]').click();`);
    await sleep(2600);
  }],
  ['08', async (lang) => { // Galeri: Nişanlar sekmesi (önceki sahnenin kazandırdıkları + birkaç örnek)
    await setup(lang, ``, { cont: false, extra: `
      localStorage.setItem('oneday.challenges.v1', JSON.stringify({ 'sifir-kriz': '2026-12-02', burokrasi: '2026-12-02', 'temiz-sayfa': '2026-12-02', pazar: '2026-12-02' }));
      localStorage.setItem('oneday.meta.v1', JSON.stringify({ rivalsBeaten: ['kasirga', 'general'] }));
      localStorage.setItem('oneday.endings.v1', JSON.stringify({ S1: '2026-12-02', S2: '2026-12-02', H1: '2026-12-02', E7: '2026-12-02', T3: '2026-12-02', G1: '2026-12-02' }));
      localStorage.removeItem('oneday.run.v1');` });
    await js(`document.querySelector('[data-act="gallery"]').click(); await new Promise(r => setTimeout(r, 500)); document.querySelector('[data-tab="badges"]').click();`);
    await sleep(900);
  }],
];

try {
  for (const lang of ['tr', 'en']) {
    for (const [id, run] of SCENES) {
      await run(lang);
      await shot(join(ROOT, 'assets', 'store', 'raw', lang, `${id}.png`));
    }
  }
} finally {
  // Tüm tarayıcı süreçleri kapansın (yalnızca üst süreci öldürmek alt süreçleri ve profil kilidini bırakıyor)
  const gone = new Promise(r => browser.once('exit', r));
  await send('Browser.close').catch(() => browser.kill());
  ws.close();
  await Promise.race([gone, sleep(5000)]);
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* geçici klasör; sonra silinir */ }
}
