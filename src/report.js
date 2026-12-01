// Dönem Karnesi — son ekranından paylaşılabilir görsel (canvas, 1080×1350, Stil D).
// DOM'a yalnızca çizim için dokunur; veri main.js'ten hazır gelir (state'e bağımlı değil).

const W = 1080, H = 1350;
const C = {
  coal: '#121417', smoke: '#1d2126', smoke2: '#262b31', brass: '#c8a24a', brassDim: '#8f7536',
  burgundy: '#8b2635', ink: '#c4505d', sage: '#4e6e58', ivory: '#e6e1d6', ivoryDim: '#a9a397',
};
const SERIF = '"Playfair Display", Georgia, serif';
const TYPE = '"Courier Prime", "Courier New", monospace';
const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

const loadImg = (src) => new Promise((res) => {
  const img = new Image();
  img.onload = () => res(img);
  img.onerror = () => res(null);
  img.src = src;
});

// Harf aralıklı yazı (canvas letterSpacing her tarayıcıda yok)
function spaced(ctx, text, x, y, spacing, align = 'left') {
  const chars = [...text];
  const width = chars.reduce((a, ch) => a + ctx.measureText(ch).width, 0) + spacing * (chars.length - 1);
  let cx = align === 'center' ? x - width / 2 : align === 'right' ? x - width : x;
  const prev = ctx.textAlign; ctx.textAlign = 'left';
  for (const ch of chars) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + spacing; }
  ctx.textAlign = prev;
  return width;
}

// Satır kaydırma: en fazla maxLines satır, taşarsa "…"
function wrap(ctx, text, maxW, maxLines) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width <= maxW) { line = test; continue; }
    if (line) lines.push(line);
    line = w;
    if (lines.length === maxLines) break;
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines && words.join(' ') !== lines.join(' ')) {
    let last = lines[maxLines - 1];
    while (ctx.measureText(last + '…').width > maxW && last.length) last = last.slice(0, -1);
    lines[maxLines - 1] = last.replace(/[\s,;:.]+$/, '') + '…';
  }
  return lines;
}

function frame(ctx) {
  // Arka plan: kömür + soldan sıcak lamba ışığı + vinyet
  ctx.fillStyle = C.coal; ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(180, 120, 40, 180, 120, 900);
  g.addColorStop(0, 'rgba(200,162,74,.16)'); g.addColorStop(1, 'rgba(200,162,74,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.8);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Çift pirinç çerçeve
  ctx.strokeStyle = C.brassDim; ctx.lineWidth = 3; ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.strokeStyle = 'rgba(200,162,74,.35)'; ctx.lineWidth = 1.5; ctx.strokeRect(50, 50, W - 100, H - 100);
  // Köşe süsleri
  ctx.fillStyle = C.brass;
  for (const [x, y] of [[36, 36], [W - 36, 36], [36, H - 36], [W - 36, H - 36]]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-7, -7, 14, 14); ctx.restore();
  }
}

function stamp(ctx, text, x, y, angle) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle);
  ctx.font = `700 40px ${TYPE}`;
  const w = [...text].reduce((a, ch) => a + ctx.measureText(ch).width, 0) + 6 * (text.length - 1) + 44;
  ctx.globalAlpha = 0.92;
  ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, -34, w, 68);
  ctx.lineWidth = 2; ctx.strokeRect(-w / 2 - 8, -42, w + 16, 84);
  ctx.fillStyle = C.ink; ctx.textBaseline = 'middle';
  spaced(ctx, text, 0, 2, 6, 'center');
  ctx.restore();
}

function statBar(ctx, x, y, w, label, value) {
  ctx.font = `700 22px ${TYPE}`; ctx.fillStyle = C.ivoryDim; ctx.textBaseline = 'alphabetic';
  spaced(ctx, label.toLocaleUpperCase(), x, y, 3);
  ctx.font = `700 26px ${SERIF}`; ctx.fillStyle = value <= 20 ? C.ink : C.brass; ctx.textAlign = 'right';
  ctx.fillText(String(Math.round(value)), x + w, y); ctx.textAlign = 'left';
  const by = y + 14;
  ctx.fillStyle = '#2b3036'; ctx.fillRect(x, by, w, 12);
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, value <= 20 ? '#6d1d29' : C.brassDim); g.addColorStop(1, value <= 20 ? '#b33c4b' : C.brass);
  ctx.fillStyle = g; ctx.fillRect(x, by, (w * Math.max(0, Math.min(100, value))) / 100, 12);
}

// Yoklamalar + seçim: küçük eğri
function trend(ctx, x, y, w, h, points, labels) {
  ctx.strokeStyle = 'rgba(230,225,214,.18)'; ctx.lineWidth = 1; ctx.setLineDash([4, 6]);
  ctx.beginPath(); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke(); ctx.setLineDash([]);
  ctx.font = `700 18px ${TYPE}`; ctx.fillStyle = C.ivoryDim; ctx.textAlign = 'right';
  ctx.fillText('%50', x - 26, y + h / 2 + 6); ctx.textAlign = 'left';
  if (!points.length) return;
  const px = (i) => (points.length === 1 ? x + w / 2 : x + (w * i) / (points.length - 1));
  const py = (v) => y + h - ((Math.max(20, Math.min(80, v)) - 20) / 60) * h;
  ctx.strokeStyle = C.brass; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.beginPath(); points.forEach((v, i) => (i ? ctx.lineTo(px(i), py(v)) : ctx.moveTo(px(i), py(v)))); ctx.stroke();
  points.forEach((v, i) => {
    const last = i === points.length - 1;
    ctx.fillStyle = last ? (v > 50 ? C.brass : C.ink) : C.coal;
    ctx.strokeStyle = C.brass; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(px(i), py(v), last ? 10 : 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.font = `700 18px ${TYPE}`; ctx.fillStyle = C.ivoryDim; ctx.textAlign = 'center';
    ctx.fillText(labels[i] || '', px(i), y + h + 30);
    ctx.font = `700 22px ${SERIF}`; ctx.fillStyle = C.ivory;
    ctx.fillText(`%${Math.round(v)}`, px(i), py(v) - 18);
  });
  ctx.textAlign = 'left';
}

/**
 * data: { L (metinler), leader, months, endingTitle, endingStamp, category, isEarly, vote|null,
 *         rivalName|null, found, total, portrait, stats: [{label, value}], polls: [n], pollLabels: [s],
 *         quote: { who, when, text }|null, url }
 */
export async function renderReport(data) {
  const L = data.L;
  try { await Promise.all([document.fonts.load(`700 40px ${SERIF}`), document.fonts.load(`700 24px ${TYPE}`)]); } catch { /* yedek font */ }
  const [portrait, seal] = await Promise.all([loadImg(data.portrait), loadImg('./assets/ui/muhur.svg')]);

  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  frame(ctx);

  // ── Başlık ──
  ctx.textBaseline = 'alphabetic'; ctx.fillStyle = C.brass; ctx.font = `700 24px ${TYPE}`;
  spaced(ctx, L.country.toLocaleUpperCase(), W / 2, 112, 6, 'center');
  ctx.font = `700 64px ${SERIF}`; ctx.fillStyle = C.ivory; ctx.textAlign = 'center';
  ctx.fillText(L.title, W / 2, 186);
  ctx.fillStyle = C.brass; ctx.fillRect(W / 2 - 40, 208, 80, 3);
  ctx.font = `italic 30px ${SERIF}`; ctx.fillStyle = C.ivoryDim;
  ctx.fillText(`${data.leader} · ${L.served}`, W / 2, 258);
  ctx.textAlign = 'left';

  // ── Portre + mühür ──
  const P = 360, px = (W - P) / 2, py = 286;
  ctx.fillStyle = '#0e0f11'; ctx.fillRect(px, py, P, P);
  if (portrait) {
    ctx.save(); ctx.filter = 'sepia(.22) brightness(.88)';
    ctx.drawImage(portrait, px, py, P, P); ctx.restore();
  }
  ctx.strokeStyle = C.brassDim; ctx.lineWidth = 4; ctx.strokeRect(px, py, P, P);
  ctx.strokeStyle = 'rgba(200,162,74,.35)'; ctx.lineWidth = 1.5; ctx.strokeRect(px - 10, py - 10, P + 20, P + 20);
  stamp(ctx, data.endingStamp, px + P - 70, py + P - 40, -0.14);
  if (seal) {
    ctx.save(); ctx.translate(px + P - 14, py + 16); ctx.rotate(0.14);
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    ctx.drawImage(seal, -44, -30, 88, 104); ctx.restore();
  }

  // ── Son adı ──
  ctx.textAlign = 'center';
  ctx.font = `700 22px ${TYPE}`; ctx.fillStyle = C.ivoryDim;
  spaced(ctx, data.category.toLocaleUpperCase(), W / 2, 704, 5, 'center');
  ctx.font = `700 58px ${SERIF}`; ctx.fillStyle = C.brass;
  ctx.fillText(`“${data.endingTitle}”`, W / 2, 768);
  ctx.textAlign = 'left';

  // ── Bilgi şeridi: oy / rakip / sonlar ──
  const cells = [
    [L.vote, data.vote != null ? `%${data.vote.toFixed(1)}` : L.early],
    [L.rival, data.rivalName || '—'],
    [L.endings, `${data.found}/${data.total}`],
  ];
  const cy = 800, cw = (W - 160) / 3;
  ctx.strokeStyle = 'rgba(200,162,74,.3)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(80, cy); ctx.lineTo(W - 80, cy); ctx.moveTo(80, cy + 104); ctx.lineTo(W - 80, cy + 104); ctx.stroke();
  cells.forEach(([k, v], i) => {
    const cx = 80 + cw * i + cw / 2;
    if (i) { ctx.beginPath(); ctx.moveTo(80 + cw * i, cy + 18); ctx.lineTo(80 + cw * i, cy + 86); ctx.stroke(); }
    ctx.font = `700 18px ${TYPE}`; ctx.fillStyle = C.ivoryDim; spaced(ctx, k.toLocaleUpperCase(), cx, cy + 36, 3, 'center');
    ctx.font = `700 ${String(v).length > 16 ? 26 : 34}px ${SERIF}`; ctx.fillStyle = C.ivory; ctx.textAlign = 'center';
    ctx.fillText(wrap(ctx, v, cw - 24, 1)[0], cx, cy + 80); ctx.textAlign = 'left';
  });

  // ── Göstergeler (sol) + yoklama eğrisi (sağ) ──
  const sy = 952;
  ctx.font = `700 20px ${TYPE}`; ctx.fillStyle = C.brass; spaced(ctx, L.state.toLocaleUpperCase(), 90, sy, 4);
  data.stats.forEach((st, i) => statBar(ctx, 90, sy + 42 + i * 48, 400, st.label, st.value));
  ctx.font = `700 20px ${TYPE}`; ctx.fillStyle = C.brass; spaced(ctx, L.polls.toLocaleUpperCase(), 580, sy, 4);
  trend(ctx, 680, sy + 56, 300, 112, data.polls, data.pollLabels);

  // ── En akılda kalan karar ──
  if (data.quote) {
    const qy = 1206;
    ctx.font = `700 18px ${TYPE}`; ctx.fillStyle = C.ivoryDim;
    spaced(ctx, `${L.quote} · ${data.quote.when} · ${data.quote.who}`.toLocaleUpperCase(), 90, qy - 8, 2);
    ctx.font = `italic 30px ${SERIF}`; ctx.fillStyle = C.ivory;
    const lines = wrap(ctx, `“${data.quote.text}”`, W - 180, 1);
    ctx.fillText(lines[0], 90, qy + 32);
  }

  // ── Alt bilgi ──
  ctx.font = `700 18px ${TYPE}`; ctx.fillStyle = C.brassDim; ctx.textAlign = 'center';
  spaced(ctx, `${L.game.toLocaleUpperCase()} · ${data.url}`, W / 2, H - 66, 3, 'center');
  ctx.textAlign = 'left';

  return new Promise((res) => cv.toBlob((b) => res(b), 'image/png'));
}

// Paylaş (destekleniyorsa dosya olarak) — yoksa indir. Dönüş: 'shared' | 'downloaded' | 'cancelled'
// Paylaş: 1) resim dosyası (Web Share) 2) olmazsa bağlantı + metin 3) o da olmazsa indir + metni panoya kopyala.
// Dönüş: { result: 'shared' | 'link' | 'downloaded' | 'cancelled', reason?, copied? } — arayüz kullanıcıya ne olduğunu söyler.
export async function shareReport(blob, fileName, text, url) {
  const file = new File([blob], fileName, { type: 'image/png' });
  let reason;
  let fileOk = false;
  try { fileOk = !!(navigator.canShare && navigator.canShare({ files: [file] })); } catch { fileOk = false; }
  if (fileOk) {
    try { await navigator.share({ files: [file], text, url }); return { result: 'shared' }; }
    catch (e) {
      if (e && e.name === 'AbortError') return { result: 'cancelled' };
      reason = (e && e.name) || 'Error';
    }
  } else {
    reason = navigator.share ? 'NoFileShare' : 'NoShare';
  }
  // Resim paylaşılamıyorsa bağlantıyı paylaş (yalnızca tarayıcı dosya desteklemiyorsa; hata sonrası etkinlik tükenmiş olabilir)
  if (navigator.share && reason === 'NoFileShare') {
    try { await navigator.share({ text, url }); return { result: 'link', reason }; }
    catch (e) { if (e && e.name === 'AbortError') return { result: 'cancelled' }; reason = (e && e.name) || reason; }
  }
  downloadReport(blob, fileName);
  let copied = false;
  try { await navigator.clipboard.writeText(`${text} ${url}`); copied = true; } catch { copied = false; }
  return { result: 'downloaded', reason, copied };
}

// Dosya adı: Türkçe karakterler sadeleşir (bazı paylaşım ekranları ASCII dışı adlarda sorun çıkarır)
export function safeFileName(base, name) {
  const tr = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
  const slug = String(name || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, ch => tr[ch] || ch)
    .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `${base}-${slug || 'lider'}.png`;
}

export function downloadReport(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = fileName;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
