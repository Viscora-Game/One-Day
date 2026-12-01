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

// Yazıyı genişliğe sığdır: önce harf aralığı daralır, sonra punto küçülür (min'e kadar), en son "…" ile kırpılır.
// Hiçbir metin kendi alanından taşmasın diye karnedeki TÜM yazılar bununla çizilir.
function fitText(ctx, text, o) {
  const { x, y, maxW, family, weight = '700', style = '', align = 'left' } = o;
  let size = o.size, sp = o.spacing || 0;
  const min = o.min || Math.round(o.size * 0.6);
  let t = String(text);
  const setFont = () => { ctx.font = `${style} ${weight} ${size}px ${family}`.trim(); };
  const measure = (str) => (sp ? [...str].reduce((a, ch) => a + ctx.measureText(ch).width, 0) + sp * ([...str].length - 1) : ctx.measureText(str).width);
  setFont();
  while (measure(t) > maxW && (sp > 0 || size > min)) {
    if (sp > 0) sp = Math.max(0, sp - 1); else size -= 1;
    setFont();
  }
  if (measure(t) > maxW) {
    while (t.length > 1 && measure(t + '…') > maxW) t = t.slice(0, -1);
    t = t.replace(/[\s,;:.·]+$/, '') + '…';
  }
  if (sp) spaced(ctx, t, x, y, sp, align);
  else { const prev = ctx.textAlign; ctx.textAlign = align; ctx.fillText(t, x, y); ctx.textAlign = prev; }
  return size;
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
  // Uzun mühürler ("GÖREVDEN ALINDI") için punto ve aralık küçülür; kutu en fazla maxBox genişliğinde
  const maxBox = 380;
  let size = 40, sp = 6, w = 0;
  const measure = () => { ctx.font = `700 ${size}px ${TYPE}`; return [...text].reduce((a, ch) => a + ctx.measureText(ch).width, 0) + sp * ([...text].length - 1) + size * 1.1; };
  while ((w = measure()) > maxBox && size > 22) { if (sp > 3) sp -= 1; else size -= 1; }
  const h = size * 1.7;
  ctx.globalAlpha = 0.92;
  ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(3, size / 8); ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = 2; ctx.strokeRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16);
  ctx.fillStyle = C.ink; ctx.textBaseline = 'middle';
  spaced(ctx, text, 0, 2, sp, 'center');
  ctx.restore();
}

function statBar(ctx, x, y, w, label, value) {
  ctx.fillStyle = C.ivoryDim; ctx.textBaseline = 'alphabetic';
  fitText(ctx, label.toLocaleUpperCase(), { x, y, maxW: w - 70, size: 22, family: TYPE, spacing: 3 });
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
    ctx.fillStyle = C.ivoryDim;
    const slot = points.length > 1 ? w / (points.length - 1) - 10 : w;
    fitText(ctx, labels[i] || '', { x: px(i), y: y + h + 30, maxW: slot, size: 18, min: 12, family: TYPE, align: 'center' });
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
  const TW = W - 220;  // başlık/alt yazı için güvenli genişlik (çerçeve + mühür payı)
  ctx.textBaseline = 'alphabetic'; ctx.fillStyle = C.brass;
  fitText(ctx, L.country.toLocaleUpperCase(), { x: W / 2, y: 112, maxW: TW, size: 24, family: TYPE, spacing: 6, align: 'center' });
  ctx.fillStyle = C.ivory;
  fitText(ctx, L.title, { x: W / 2, y: 186, maxW: TW, size: 64, family: SERIF, align: 'center' });
  ctx.fillStyle = C.brass; ctx.fillRect(W / 2 - 40, 208, 80, 3);
  ctx.fillStyle = C.ivoryDim;
  fitText(ctx, `${data.leader} · ${L.served}`, { x: W / 2, y: 258, maxW: TW, size: 30, min: 20, family: SERIF, style: 'italic', weight: '400', align: 'center' });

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
  ctx.fillStyle = C.ivoryDim;
  fitText(ctx, data.category.toLocaleUpperCase(), { x: W / 2, y: 704, maxW: TW, size: 22, family: TYPE, spacing: 5, align: 'center' });
  ctx.fillStyle = C.brass;
  fitText(ctx, `“${data.endingTitle}”`, { x: W / 2, y: 768, maxW: W - 180, size: 58, min: 34, family: SERIF, align: 'center' });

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
    ctx.fillStyle = C.ivoryDim;
    fitText(ctx, k.toLocaleUpperCase(), { x: cx, y: cy + 36, maxW: cw - 20, size: 18, min: 12, family: TYPE, spacing: 3, align: 'center' });
    ctx.fillStyle = C.ivory;
    fitText(ctx, v, { x: cx, y: cy + 80, maxW: cw - 24, size: 34, min: 20, family: SERIF, align: 'center' });
  });

  // ── Göstergeler (sol) + yoklama eğrisi (sağ) ──
  const sy = 952;
  ctx.fillStyle = C.brass; fitText(ctx, L.state.toLocaleUpperCase(), { x: 90, y: sy, maxW: 420, size: 20, min: 14, family: TYPE, spacing: 4 });
  data.stats.forEach((st, i) => statBar(ctx, 90, sy + 42 + i * 48, 400, st.label, st.value));
  ctx.fillStyle = C.brass; fitText(ctx, L.polls.toLocaleUpperCase(), { x: 580, y: sy, maxW: W - 90 - 580, size: 20, min: 14, family: TYPE, spacing: 4 });
  trend(ctx, 680, sy + 56, 300, 112, data.polls, data.pollLabels);

  // ── En akılda kalan karar ──
  if (data.quote) {
    const qy = 1206;
    ctx.fillStyle = C.ivoryDim;
    fitText(ctx, `${L.quote} · ${data.quote.when} · ${data.quote.who}`.toLocaleUpperCase(), { x: 90, y: qy - 8, maxW: W - 180, size: 18, min: 13, family: TYPE, spacing: 2 });
    ctx.fillStyle = C.ivory;
    fitText(ctx, `“${data.quote.text}”`, { x: 90, y: qy + 32, maxW: W - 180, size: 30, min: 22, family: SERIF, style: 'italic', weight: '400' });
  }

  // ── Alt bilgi ──
  ctx.fillStyle = C.brassDim;
  fitText(ctx, `${L.game.toLocaleUpperCase()} · ${data.url}`, { x: W / 2, y: H - 66, maxW: W - 200, size: 18, min: 12, family: TYPE, spacing: 3, align: 'center' });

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
