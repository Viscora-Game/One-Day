// Tanıtım videoları — kayıt (F7-08)
// Kullanım: oyunu yerelde sunun (.claude/launch.json "oyun-test", port 8124), sonra:
//   node tools/promo/record.mjs [video-id ...]        (boşsa hepsi)
// Çıktı: %TEMP%/oneday-promo-frames/<id>/NNNNN.jpg + frames.json (zaman damgaları). Kurgu/ses: tools/promo/encode.py
// Bağımlılık yok: Edge/Chrome başsız açılır, CDP ekran yayını (Page.startScreencast) ile kare toplanır.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { VIDEOS } from './scripts.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const BASE = process.env.PROMO_URL || 'http://localhost:8124/';
const PORT = 9334;
// Kareler OneDrive dışında tutulur (binlerce jpg eşitlenmesin)
export const FRAMES = join(tmpdir(), 'oneday-promo-frames');
const BROWSERS = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
];
const VIEWS = {
  short: { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false, zoom: 3 },
  trailer: { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false, zoom: 1.5 },
};
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const want = process.argv.slice(2);
const list = VIDEOS.filter(v => !want.length || want.includes(v.id));
if (!list.length) { console.error('Video yok. Seçenekler:', VIDEOS.map(v => v.id).join(', ')); process.exit(1); }

const exe = BROWSERS.find(existsSync);
if (!exe) { console.error('Edge/Chrome bulunamadı'); process.exit(1); }
const profile = mkdtempSync(join(tmpdir(), 'oneday-promo-'));
const browser = spawn(exe, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--mute-audio', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required',
  '--force-color-profile=srgb', 'about:blank'], { stdio: 'ignore' });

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
let onFrame = null;
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  if (msg.method === 'Page.screencastFrame') onFrame?.(msg.params);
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

await send('Page.enable');
await send('Runtime.enable');

async function record(video) {
  const view = VIEWS[video.mode];
  const { zoom, ...metrics } = view;
  await send('Emulation.setDeviceMetricsOverride', metrics);
  const l = once('Page.loadEventFired');
  await send('Page.navigate', { url: `${BASE}tools/promo/stage.html?mode=${video.mode}&lang=${video.lang}&zoom=${zoom}` });
  await l; await sleep(600);
  // Ön ısınma: oyunu bir kez yükle (service worker + yazı tipleri önbelleğe girsin)
  await js(`await P.load({ lang: '${video.lang}' }); P.phone(false);`);
  await sleep(500);
  for (const step of video.pre || []) { if (typeof step === 'number') await sleep(step); else await js(step); }

  const dir = join(FRAMES, video.id);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const frames = [];
  let t0 = null;
  onFrame = (p) => {
    const ts = p.metadata.timestamp;
    if (t0 === null) t0 = ts;
    const n = frames.length;
    writeFileSync(join(dir, String(n).padStart(5, '0') + '.jpg'), Buffer.from(p.data, 'base64'));
    frames.push(+(ts - t0).toFixed(4));
    send('Page.screencastFrameAck', { sessionId: p.sessionId }).catch(() => {});
  };
  const W = Math.round(view.width * view.deviceScaleFactor), H = Math.round(view.height * view.deviceScaleFactor);
  await send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
  const start = Date.now();
  // Sahne adımları: her adım sahne sayfasında çalışan bir JS gövdesi (P API'si) ya da bekleme (sayı, ms)
  const marks = [];
  for (const step of video.steps) {
    if (typeof step === 'number') { await sleep(step); continue; }
    if (step.mark) { marks.push({ name: step.mark, at: Date.now() / 1000 }); continue; }
    await js(step);
  }
  const events = await js(`return window.__ev;`);
  const total = (Date.now() - start) / 1000;
  await send('Page.stopScreencast');
  onFrame = null;
  writeFileSync(join(dir, 'frames.json'), JSON.stringify({ id: video.id, mode: video.mode, lang: video.lang, size: [W, H], duration: total, frames, t0, startedAt: start / 1000, marks: [...marks, ...events.map(e => ({ name: 'sfx:' + e.name, at: e.at }))].sort((a, b) => a.at - b.at).map(m => ({ name: m.name, t: +(m.at - (t0 ?? m.at)).toFixed(3) })) }, null, 0));
  const fps = frames.length / Math.max(total, 0.001);
  console.log(`OK ${video.id}: ${frames.length} kare, ${total.toFixed(1)} sn, ~${fps.toFixed(1)} kare/sn`);
}

try {
  for (const v of list) await record(v);
} finally {
  const gone = new Promise(r => browser.once('exit', r));
  await send('Browser.close').catch(() => browser.kill());
  ws.close();
  await Promise.race([gone, sleep(5000)]);
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch {}
}
