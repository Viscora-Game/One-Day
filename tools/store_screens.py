# -*- coding: utf-8 -*-
"""Google Play telefon ekran görüntüleri — GERÇEK oyun yakalamalarından (F7-05).

Akış:
  1. node tools/store_capture.mjs        → assets/store/raw/<dil>/01..08.png (1170×2082, oyunun kendisi)
  2. python -I tools/store_screens.py    → assets/store/<dil>/0N-*.png (1080×1920)
Çerçeve, başlık ve telefon kasası Gemini'nin tools/store_graphics.py tasarımından (phone_shell) gelir;
ekranın içi değiştirilmez, yalnızca yüksek kaliteli küçültme (LANCZOS) ile yerleştirilir.
Google Play: ekran görüntüleri uygulamanın gerçek deneyimini göstermeli — bu yüzden örnek ekran çizilmez.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from store_graphics import (  # noqa: E402
    phone_shell, make_bg, draw_frame, font_mono, font_serif, wrap_text,
    BRASS, BRASS_DIM, IVORY, COAL, ROOT,
)
from PIL import ImageFilter  # noqa: E402


MAX_W = 930


def fit_headline(d, text):
    """Önce tek satır: 66 px'ten 50 px'e küçülterek sığdır. Sığmazsa iki satır, en dengeli kırılımla
    (tek kelimelik yetim satır kalmaz)."""
    for size in range(66, 49, -2):
        f = font_serif(size, True)
        if d.textlength(text, font=f) <= MAX_W:
            return f, [text]
    words = text.split()
    for size in range(62, 43, -2):
        f = font_serif(size, True)
        best = None
        for i in range(1, len(words)):
            a, b = " ".join(words[:i]), " ".join(words[i:])
            wa, wb = d.textlength(a, font=f), d.textlength(b, font=f)
            if max(wa, wb) <= MAX_W and (best is None or abs(wa - wb) < best[0]):
                best = (abs(wa - wb), [a, b])
        if best:
            return f, best[1]
    f = font_serif(44, True)
    return f, wrap_text(d, text, f, MAX_W)


def shell(kicker, headline):
    """phone_shell ile aynı görünüm; başlık bloğu (etiket + 1–2 satır) üst alanda dikeyde ortalanır."""
    img = make_bg(1080, 1920, lamp_xy=(0.15, 0.10), lamp_r=0.65, lamp_alpha=50)
    draw_frame(img, margin=26, inner=36)
    d = ImageDraw.Draw(img)
    f_k = font_mono(26)
    f_h, lines = fit_headline(d, headline)
    kb = d.textbbox((0, 0), kicker, font=f_k)
    lh = [d.textbbox((0, 0), ln, font=f_h) for ln in lines]
    gap_k, gap_l = 26, 16
    block = (kb[3] - kb[1]) + gap_k + sum(b[3] - b[1] for b in lh) + gap_l * (len(lines) - 1)
    top, bottom = 48, 318                      # telefon kasası 336'da başlar
    y = top + (bottom - top - block) / 2
    d.text((540 - (kb[2] - kb[0]) / 2 - kb[0], y - kb[1]), kicker, font=f_k, fill=BRASS + (235,))
    y += (kb[3] - kb[1]) + gap_k
    for ln, b in zip(lines, lh):
        d.text((540 - (b[2] - b[0]) / 2 - b[0], y - b[1]), ln, font=f_h, fill=IVORY + (255,))
        y += (b[3] - b[1]) + gap_l
    px0, py0, px1, py1 = 108, 336, 972, 1848
    sh = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([px0 - 6, py0 + 14, px1 + 6, py1 + 26], radius=58, fill=(0, 0, 0, 185))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(22)))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([px0, py0, px1, py1], radius=54, fill=(14, 16, 19, 255), outline=BRASS_DIM + (210,), width=4)
    sx0, sy0, sx1, sy1 = px0 + 18, py0 + 18, px1 - 18, py1 - 18
    d.rounded_rectangle([sx0, sy0, sx1, sy1], radius=40, fill=COAL + (255,), outline=(48, 54, 62, 255), width=2)
    return img, (sx0, sy0, sx1, sy1)

RAW = ROOT / "assets" / "store" / "raw"
OUT = ROOT / "assets" / "store"

# (ham dosya, çıktı adı, üst etiket, başlık)
SCREENS = {
    "tr": [
        ("01", "01-karar", "BİR GÜN: SAYIN LİDER", "Bir gün uyanırsın ve lider sensin."),
        ("02", "02-absurt", "KURU HİCİV", "Her kararın bir bedeli var."),
        ("03", "03-kriz", "KRİZ MASASI", "Kriz kapıda. Tek bir şansın var."),
        ("04", "04-defter", "SÖZ DEFTERİ", "Verdiğin sözler geri döner."),
        ("05", "05-yoklama", "KAMUOYU YOKLAMASI", "Halk her yıl sonunda not verir."),
        ("06", "06-secim", "48 AYIN HESABI", "Her şey seçim gecesi belli olur."),
        ("07", "07-son", "37 FARKLI SON", "Kazan, kaybet ya da balığa çık."),
        ("08", "08-nisanlar", "2 DÖNEM · 9 NİŞAN", "İkinci dönem seni bekliyor."),
    ],
    "en": [
        ("01", "01-decision", "ONE DAY: THE LEADER", "One day you wake up as the leader."),
        ("02", "02-absurd", "DEADPAN SATIRE", "Every decision has a price."),
        ("03", "03-crisis", "CRISIS ROOM", "Crisis at the door. One chance."),
        ("04", "04-promise-book", "THE PROMISE BOOK", "Your promises always come back."),
        ("05", "05-poll", "OPINION POLL", "The people grade you every year."),
        ("06", "06-election", "48 MONTHS LATER", "It all comes down to election night."),
        ("07", "07-ending", "37 ENDINGS", "Win, lose or go fishing."),
        ("08", "08-badges", "2 TERMS · 9 BADGES", "Win, and a second term awaits."),
    ],
}


def place(lang, raw_id, out_name, kicker, headline):
    img, (sx0, sy0, sx1, sy1) = shell(kicker, headline)
    shot = Image.open(RAW / lang / f"{raw_id}.png").convert("RGB")
    bw, bh = sx1 - sx0, sy1 - sy0
    # En-boy oranını koru: ekran alanını tam doldur, taşan kısmı ortadan değil ALTTAN kırp (üst bar görünür kalsın)
    scale = max(bw / shot.width, bh / shot.height)
    rw, rh = round(shot.width * scale), round(shot.height * scale)
    shot = shot.resize((rw, rh), Image.Resampling.LANCZOS)
    left = (rw - bw) // 2
    shot = shot.crop((left, 0, left + bw, bh))
    mask = Image.new("L", (bw, bh), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, bw - 1, bh - 1], radius=40, fill=255)
    img.paste(shot, (sx0, sy0), mask)
    ImageDraw.Draw(img).rounded_rectangle([sx0, sy0, sx1, sy1], radius=40, outline=BRASS_DIM + (120,), width=2)
    dst = OUT / lang / f"{out_name}.png"
    dst.parent.mkdir(parents=True, exist_ok=True)
    img.convert("RGB").save(dst, optimize=True)
    return dst


def main():
    for lang, items in SCREENS.items():
        # Önceki (örnek çizim) ekran görüntülerini kaldır; yalnızca gerçek yakalamalar kalsın
        for old in (OUT / lang).glob("*.png") if (OUT / lang).exists() else []:
            old.unlink()
        for raw_id, name, kicker, headline in items:
            p = place(lang, raw_id, name, kicker, headline)
            print("OK ", p.relative_to(ROOT), Image.open(p).size)


if __name__ == "__main__":
    main()
