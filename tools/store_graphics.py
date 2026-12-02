"""
Google Play Mağaza Görselleri Üreticisi (F7-05 — Stil D)
Üretir:
  - assets/store/feature-graphic-tr.png (1024x500)
  - assets/store/feature-graphic-en.png (1024x500)
  - assets/store/tr/01-karar.png .. 05-son.png (1080x1920)
  - assets/store/en/01-decision.png .. 05-ending.png (1080x1920)
"""
from pathlib import Path
import math
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "store"
PORTRAITS = ROOT / "assets" / "portraits"
FONTS = ROOT / "assets" / "fonts"

# Stil D paleti (K-019)
COAL = (18, 20, 23)        # #121417
SMOKE = (29, 33, 38)       # #1D2126
SMOKE2 = (38, 43, 49)      # #262B31
BRASS = (200, 162, 74)     # #C8A24A
BRASS_DIM = (143, 117, 54) # #8F7536
BURGUNDY = (139, 38, 53)   # #8B2635
INK_RED = (196, 80, 93)    # #C4505D
SAGE = (78, 110, 88)       # #4E6E58
SAGE_HI = (118, 173, 134)  # #76AD86
IVORY = (230, 225, 214)    # #E6E1D6
IVORY_DIM = (169, 163, 151)# #A9A397
AMBER = (217, 155, 58)     # #D99B3A

PLAYFAIR = str(FONTS / "PlayfairDisplay-Variable.ttf")
COURIER = str(FONTS / "CourierPrime-Bold.ttf")
SANS_REG = r"C:\Windows\Fonts\segoeui.ttf"
SANS_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"


def font_serif(size, bold=True):
    f = ImageFont.truetype(PLAYFAIR, size)
    try:
        f.set_variation_by_axes([700 if bold else 500])
    except Exception:
        pass
    return f


def font_mono(size):
    return ImageFont.truetype(COURIER, size)


def font_sans(size, bold=False):
    path = SANS_BOLD if bold else SANS_REG
    if Path(path).exists():
        return ImageFont.truetype(path, size)
    return font_serif(size, bold)


def make_bg(w, h, lamp_xy=(0.18, 0.16), lamp_r=0.75, lamp_alpha=46):
    """Kömür zemin + soldan sıcak pirinç masa lambası parıltısı + kenar vinyeti."""
    base = Image.new("RGBA", (w, h), COAL + (255,))
    # Küçük ızgarada radyal ışık çizip yumuşak ölçekle (hızlı ve pürüzsüz)
    sw, sh = max(128, w // 4), max(128, h // 4)
    glow = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
    px = glow.load()
    lx, ly = sw * lamp_xy[0], sh * lamp_xy[1]
    rad = max(sw, sh) * lamp_r
    cx, cy = sw * 0.5, sh * 0.5
    vrad = math.hypot(sw * 0.62, sh * 0.62)
    for y in range(sh):
        for x in range(sw):
            d = math.hypot(x - lx, y - ly) / rad
            a_lamp = max(0.0, 1.0 - d) ** 2.1 * lamp_alpha
            dv = math.hypot(x - cx, y - cy) / vrad
            a_vig = max(0.0, (dv - 0.55) / 0.45) ** 1.6 * 125
            if a_lamp > 0.5:
                px[x, y] = (BRASS[0], BRASS[1], BRASS[2], int(min(255, a_lamp)))
            elif a_vig > 0.5:
                px[x, y] = (0, 0, 0, int(min(255, a_vig)))
    glow = glow.resize((w, h), Image.Resampling.BICUBIC)
    base.alpha_composite(glow)
    return base


def draw_frame(img, margin=22, inner=30):
    d = ImageDraw.Draw(img)
    w, h = img.size
    d.rectangle([margin, margin, w - margin, h - margin], outline=BRASS_DIM + (210,), width=2)
    d.rectangle([inner, inner, w - inner, h - inner], outline=BRASS + (85,), width=1)
    # Köşe elmasları
    for x, y in [(margin, margin), (w - margin, margin), (margin, h - margin), (w - margin, h - margin)]:
        r = 5
        d.polygon([(x, y - r), (x + r, y), (x, y + r), (x - r, y)], fill=BRASS + (230,))


def draw_stamp(img, text, cx, cy, angle=-7, size=24, color=INK_RED):
    f = font_mono(size)
    tmp = Image.new("RGBA", (540, 160), (0, 0, 0, 0))
    td = ImageDraw.Draw(tmp)
    bbox = td.textbbox((0, 0), text, font=f)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    pad_x, pad_y = 22, 12
    bw, bh = tw + pad_x * 2, th + pad_y * 2
    ox, oy = (540 - bw) // 2, (160 - bh) // 2
    td.rectangle([ox, oy, ox + bw, oy + bh], fill=(139, 38, 53, 38), outline=color + (235,), width=3)
    td.rectangle([ox - 5, oy - 5, ox + bw + 5, oy + bh + 5], outline=color + (165,), width=1)
    td.text((ox + pad_x - bbox[0], oy + pad_y - bbox[1]), text, font=f, fill=color + (245,))
    rot = tmp.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True)
    img.alpha_composite(rot, (int(cx - rot.width / 2), int(cy - rot.height / 2)))


def rounded_paste(dst, src, box, radius=16, border_col=None, border_w=2):
    x0, y0, x1, y1 = box
    bw, bh = x1 - x0, y1 - y0
    im = src.convert("RGBA").resize((bw, bh), Image.Resampling.LANCZOS)
    mask = Image.new("L", (bw, bh), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, bw, bh], radius=radius, fill=255)
    dst.paste(im, (x0, y0), mask)
    if border_col:
        ImageDraw.Draw(dst).rounded_rectangle([x0, y0, x1, y1], radius=radius, outline=border_col, width=border_w)


def wrap_text(draw, text, font, max_w):
    words = text.split()
    lines, cur = [], ""
    for w in words:
        test = (cur + " " + w).strip()
        if draw.textlength(test, font=font) <= max_w or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def draw_centered_wrapped(draw, text, font, cx, y, max_w, fill, line_gap=10):
    lines = wrap_text(draw, text, font, max_w)
    cur_y = y
    for line in lines:
        bbox = draw.textbbox((0, 0), line, font=font)
        lw = bbox[2] - bbox[0]
        lh = bbox[3] - bbox[1]
        draw.text((cx - lw / 2 - bbox[0], cur_y - bbox[1]), line, font=font, fill=fill)
        cur_y += lh + line_gap
    return cur_y


# ─────────────────── FEATURE GRAPHIC (1024x500) ───────────────────
def build_feature(lang):
    tr = lang == "tr"
    img = make_bg(1024, 500, lamp_xy=(0.24, 0.20), lamp_r=0.72, lamp_alpha=58)

    # Sağ arka planda hafif siluetli makam ofisi dokusu (çok düşük opaklık)
    title_bg = Image.open(ROOT / "assets" / "art" / "title.webp").convert("RGBA")
    bg_w = 540
    bg_h = int(title_bg.height * (bg_w / title_bg.width))
    title_bg = title_bg.resize((bg_w, bg_h), Image.Resampling.LANCZOS)
    title_crop = title_bg.crop((0, 40, bg_w, 540))
    # Sağ tarafa yumuşak fade
    alpha = title_crop.getchannel("A").point(lambda a: int(a * 0.22))
    title_crop.putalpha(alpha)
    img.alpha_composite(title_crop, (484, 0))

    # Sol tarafta yelpaze gibi 2 arka karakter kartı + önde Lama ana portresi
    d = ImageDraw.Draw(img)

    def tilted_card(path, size, angle, pos):
        card = Image.new("RGBA", (size + 16, size + 16), (0, 0, 0, 0))
        cd = ImageDraw.Draw(card)
        cd.rounded_rectangle([0, 0, size + 15, size + 15], radius=14, fill=SMOKE + (255,), outline=BRASS_DIM + (210,), width=2)
        p = Image.open(path).convert("RGBA").resize((size, size), Image.Resampling.LANCZOS)
        card.paste(p, (8, 8))
        rot = card.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True)
        img.alpha_composite(rot, pos)

    tilted_card(PORTRAITS / "necla.webp", 190, -8, (34, 145))
    tilted_card(PORTRAITS / "general.webp", 190, 7, (255, 148))

    # Ana merkez-sol portre: Takım elbiseli Lama
    lama = Image.open(ROOT / "assets" / "icons" / "store" / "play-store-icon-512.png").convert("RGBA")
    # Yumuşak gölge
    shadow = Image.new("RGBA", (310, 310), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle([18, 18, 292, 292], radius=22, fill=(0, 0, 0, 175))
    shadow = shadow.filter(ImageFilter.GaussianBlur(14))
    img.alpha_composite(shadow, (112, 92))
    rounded_paste(img, lama, (124, 96, 404, 376), radius=20, border_col=BRASS + (235,), border_w=3)

    # Sağ blok: tipografi
    d = ImageDraw.Draw(img)
    tx = 468
    kicker = "TUHAFYA CUMHURİYETİ · RESMÎ DOSYA" if tr else "REPUBLIC OF ODDAVIA · OFFICIAL DOSSIER"
    d.text((tx, 86), kicker, font=font_mono(15), fill=BRASS + (230,))

    title_main = "BİR GÜN" if tr else "ONE DAY"
    d.text((tx, 114), title_main, font=font_serif(76, True), fill=IVORY + (255,))

    sub_title = "Sayın Lider" if tr else "The Leader"
    d.text((tx + 2, 206), sub_title, font=font_serif(34, False), fill=BRASS + (245,))

    # İnce pirinç çizgi
    d.line([(tx, 260), (940, 260)], fill=BRASS_DIM + (170,), width=2)

    tagline = (
        "Şaka partinin adayıydın, seçimi kazandın.\nŞimdi ülkeyi 48 ay yönet!"
        if tr else
        "You ran as a joke. You won.\nNow run the country for 48 months!"
    )
    ty = 278
    f_tag = font_sans(22, False)
    for line in tagline.split("\n"):
        d.text((tx, ty), line, font=f_tag, fill=IVORY + (235,))
        ty += 32

    # Alt özellik hapları
    pills = (
        ["37 SON", "2 DÖNEM", "ÇEVRİMDIŞI"]
        if tr else
        ["37 ENDINGS", "2 TERMS", "OFFLINE"]
    )
    px_cur = tx
    f_pill = font_mono(15)
    for pill in pills:
        bb = d.textbbox((0, 0), pill, font=f_pill)
        pw = (bb[2] - bb[0]) + 26
        d.rounded_rectangle([px_cur, 366, px_cur + pw, 400], radius=6, fill=SMOKE + (235,), outline=BRASS_DIM + (185,), width=1)
        d.text((px_cur + 13, 374), pill, font=f_pill, fill=IVORY + (240,))
        px_cur += pw + 12

    # Eğik bordo mühür (sağ üst köşe — resmi dosya damgası, haplarla çakışmaz)
    stamp_txt = "ONAYLANDI" if tr else "APPROVED"
    draw_stamp(img, stamp_txt, 886, 108, angle=-9, size=18, color=INK_RED)

    draw_frame(img, margin=16, inner=23)
    out_path = OUT / f"feature-graphic-{lang}.png"
    img.convert("RGB").save(out_path, "PNG", optimize=True)
    return out_path


# ─────────────────── TELEFON EKRAN GÖRÜNTÜLERİ (1080x1920) ───────────────────
def phone_shell(kicker, headline, lang):
    """1080x1920 mağaza kartı: üstte başlık, altta telefon çerçevesi ve ekran alanı."""
    img = make_bg(1080, 1920, lamp_xy=(0.15, 0.10), lamp_r=0.65, lamp_alpha=50)
    draw_frame(img, margin=26, inner=36)
    d = ImageDraw.Draw(img)

    # Üst etiket
    f_k = font_mono(24)
    kb = d.textbbox((0, 0), kicker, font=f_k)
    kw = kb[2] - kb[0]
    d.text((540 - kw / 2, 82), kicker, font=f_k, fill=BRASS + (235,))

    # Ana başlık (2 satıra kadar)
    f_h = font_serif(60, True)
    draw_centered_wrapped(d, headline, f_h, 540, 134, 920, IVORY + (255,), line_gap=14)

    # Telefon gölgesi & kasası
    px0, py0, px1, py1 = 108, 336, 972, 1848
    shadow = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle([px0 - 6, py0 + 14, px1 + 6, py1 + 26], radius=58, fill=(0, 0, 0, 185))
    shadow = shadow.filter(ImageFilter.GaussianBlur(22))
    img.alpha_composite(shadow)

    # Telefon çerçevesi
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([px0, py0, px1, py1], radius=54, fill=(14, 16, 19, 255), outline=BRASS_DIM + (210,), width=4)
    # Ekran içi
    sx0, sy0, sx1, sy1 = px0 + 18, py0 + 18, px1 - 18, py1 - 18
    d.rounded_rectangle([sx0, sy0, sx1, sy1], radius=40, fill=COAL + (255,), outline=(48, 54, 62, 255), width=2)
    return img, (sx0, sy0, sx1, sy1)


def draw_hud(img, screen_box, stats, month_txt, progress, lang, term2=False):
    sx0, sy0, sx1, _ = screen_box
    d = ImageDraw.Draw(img)
    pad = 26
    hx0, hy0, hx1, hy1 = sx0 + pad, sy0 + 28, sx1 - pad, sy0 + 194
    d.rounded_rectangle([hx0, hy0, hx1, hy1], radius=16, fill=SMOKE + (255,), outline=BRASS_DIM + (120,), width=2)

    labels = ["Halk", "Hazine", "Düzen", "İtibar"] if lang == "tr" else ["People", "Treasury", "Order", "Prestige"]
    col_w = (hx1 - hx0 - 32) / 4
    f_st = font_sans(19, True)
    for i, (lbl, val) in enumerate(zip(labels, stats)):
        cx = hx0 + 16 + col_w * i + col_w / 2
        # İstatistik çubuğu
        bx0, bx1 = int(cx - col_w * 0.38), int(cx + col_w * 0.38)
        by = hy0 + 52
        d.rounded_rectangle([bx0, by, bx1, by + 12], radius=6, fill=(45, 50, 58, 255))
        fill_c = INK_RED if val <= 20 else BRASS
        fw = int((bx1 - bx0) * val / 100)
        d.rounded_rectangle([bx0, by, bx0 + max(8, fw), by + 12], radius=6, fill=fill_c + (255,))
        # Değer ve ad
        vb = d.textbbox((0, 0), str(val), font=font_mono(22))
        d.text((cx - (vb[2] - vb[0]) / 2, hy0 + 18), str(val), font=font_mono(22), fill=fill_c + (255,))
        lb = d.textbbox((0, 0), lbl, font=f_st)
        d.text((cx - (lb[2] - lb[0]) / 2, hy0 + 72), lbl, font=f_st, fill=IVORY_DIM + (255,))

    # Alt satır: Ay + ilerleme + menü
    ry = hy0 + 122
    m_txt = (("II · " if term2 else "") + month_txt)
    d.text((hx0 + 20, ry), m_txt, font=font_mono(20), fill=BRASS + (245,))
    pb0, pb1 = hx0 + 275, hx1 - 76
    d.rounded_rectangle([pb0, ry + 8, pb1, ry + 16], radius=4, fill=(45, 50, 58, 255))
    d.rounded_rectangle([pb0, ry + 8, pb0 + int((pb1 - pb0) * progress), ry + 16], radius=4, fill=BRASS + (255,))
    # Menü simgesi
    for dy in (0, 9, 18):
        d.line([(hx1 - 50, ry + 4 + dy), (hx1 - 22, ry + 4 + dy)], fill=IVORY + (220,), width=3)
    return hy1


def draw_arrow(draw, x, y, up, color):
    """Oyun içi fxArrow ile uyumlu ince çizgi ok."""
    if up:
        draw.line([(x, y + 11), (x, y + 1)], fill=color, width=2)
        draw.line([(x - 4, y + 5), (x, y + 1), (x + 4, y + 5)], fill=color, width=2)
    else:
        draw.line([(x, y + 1), (x, y + 11)], fill=color, width=2)
        draw.line([(x - 4, y + 7), (x, y + 11), (x + 4, y + 7)], fill=color, width=2)


def draw_card_screen(lang, filename, kicker, headline, cfg):
    img, sb = phone_shell(kicker, headline, lang)
    sx0, sy0, sx1, sy1 = sb
    hy1 = draw_hud(img, sb, cfg["stats"], cfg["month"], cfg["prog"], lang)
    d = ImageDraw.Draw(img)

    # Kart kutusu
    cx0, cy0, cx1, cy1 = sx0 + 30, hy1 + 26, sx1 - 30, sy1 - 332
    d.rounded_rectangle([cx0, cy0, cx1, cy1], radius=22, fill=SMOKE + (255,), outline=BRASS + (140,), width=2)

    # Portre karesi (daha dolgun)
    p_size = 520
    px0 = (cx0 + cx1 - p_size) // 2
    py0 = cy0 + 28
    portrait = Image.open(PORTRAITS / cfg["img"])
    rounded_paste(img, portrait, (px0, py0, px0 + p_size, py0 + p_size), radius=16, border_col=BRASS_DIM + (190,), border_w=2)

    # Rozet (varsa)
    if cfg.get("badge"):
        f_b = font_mono(18)
        btxt = cfg["badge"]
        bb = d.textbbox((0, 0), btxt, font=f_b)
        bw = (bb[2] - bb[0]) + 22
        bc = BURGUNDY if cfg.get("badge_type") == "absurd" else BRASS_DIM
        d.rounded_rectangle([px0 + 14, py0 + 14, px0 + 14 + bw, py0 + 48], radius=6, fill=bc + (235,))
        d.text((px0 + 25, py0 + 20), btxt, font=f_b, fill=IVORY + (255,))

    # Konuşmacı adı & unvanı
    sy = py0 + p_size + 24
    f_name = font_serif(38, True)
    nb = d.textbbox((0, 0), cfg["speaker"], font=f_name)
    d.text(((cx0 + cx1) / 2 - (nb[2] - nb[0]) / 2, sy), cfg["speaker"], font=f_name, fill=BRASS + (255,))

    f_role = font_mono(19)
    rb = d.textbbox((0, 0), cfg["role"], font=f_role)
    d.text(((cx0 + cx1) / 2 - (rb[2] - rb[0]) / 2, sy + 50), cfg["role"], font=f_role, fill=IVORY_DIM + (235,))

    # Kart metni
    f_txt = font_sans(29, False)
    draw_centered_wrapped(d, cfg["text"], f_txt, (cx0 + cx1) / 2, sy + 96, cx1 - cx0 - 64, IVORY + (245,), line_gap=12)

    # Seçenek düğmeleri
    by = cy1 + 22
    f_ch = font_sans(26, True)
    f_chip = font_mono(18)
    for choice_txt, chips, special in cfg["choices"]:
        bh = 126
        outline = AMBER + (220,) if special else BRASS_DIM + (165,)
        d.rounded_rectangle([cx0, by, cx1, by + bh], radius=16, fill=SMOKE2 + (255,), outline=outline, width=2)
        d.text((cx0 + 26, by + 20), choice_txt, font=f_ch, fill=IVORY + (255,))
        # Etki ipuçları (vektör oklar — tofu yok)
        chip_x = cx0 + 26
        for c_lbl, c_dir, c_big in chips:
            cc = SAGE_HI if c_dir == "up" else (INK_RED if c_dir == "down" else AMBER)
            cb = d.textbbox((0, 0), c_lbl, font=f_chip)
            tw = cb[2] - cb[0]
            arr_w = 24 if c_big else 14
            cw = tw + arr_w + 26
            d.rounded_rectangle([chip_x, by + 70, chip_x + cw, by + 104], radius=6, fill=(20, 23, 27, 230), outline=cc + (180,), width=1)
            d.text((chip_x + 11, by + 77), c_lbl, font=f_chip, fill=cc + (255,))
            ax = chip_x + 11 + tw + 10
            draw_arrow(d, ax, by + 81, c_dir == "up", cc + (255,))
            if c_big:
                draw_arrow(d, ax + 10, by + 81, c_dir == "up", cc + (255,))
            chip_x += cw + 12
        by += bh + 18

    out_dir = OUT / lang
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / filename
    img.convert("RGB").save(out_path, "PNG", optimize=True)
    return out_path


def draw_ledger_screen(lang, filename, kicker, headline):
    tr = lang == "tr"
    img, sb = phone_shell(kicker, headline, lang)
    sx0, sy0, sx1, sy1 = sb
    d = ImageDraw.Draw(img)

    # Üst başlık
    pad = 36
    x0, x1 = sx0 + pad, sx1 - pad
    title = "Söz Defteri" if tr else "Promise Book"
    sub = "Verilen sözler, açık dosyalar ve yolda olan kararlar." if tr else "Promises made, open dossiers and decisions on the way."
    d.text((x0, sy0 + 48), title, font=font_serif(48, True), fill=BRASS + (255,))
    d.text((x0, sy0 + 114), sub, font=font_sans(22, False), fill=IVORY_DIM + (235,))
    d.line([(x0, sy0 + 158), (x1, sy0 + 158)], fill=BRASS_DIM + (130,), width=2)

    entries = (
        [
            ("pamuk.webp", "YOLDA", AMBER, "BEKLENİYOR", "Pamuk Başbakan Yardımcısı. İlk kararnamesi: mama saatleri."),
            ("nurten.webp", "TUTULDU", SAGE_HI, "YIL 1 · ŞUB", "\"Her vatandaşa bir lama!\" sözü tutuldu. Bakkallar saman satıyor."),
            ("baran.webp", "AÇIK DOSYA", BRASS, "YIL 2 · NİS", "Lama Borsası kuruldu. Grafik hep yukarı bakıyor; lamalar da."),
            ("elci.webp", "BOZULDU", INK_RED, "YIL 2 · EYL", "Peynir anlaşması reddedildi: \"O peynir bizim adımızı taşır.\""),
            ("kase.webp", "AÇIK DOSYA", BRASS, "YIL 5 · MAR", "Saniye Kaşe'nin yeni formu yürürlükte. Necla Hanım bunu unutmadı."),
        ] if tr else [
            ("pamuk.webp", "INCOMING", AMBER, "PENDING", "Pamuk is Deputy PM. First decree: feeding hours."),
            ("nurten.webp", "KEPT", SAGE_HI, "YR 1 · FEB", "\"A llama for every citizen!\" kept. Grocers now sell hay."),
            ("baran.webp", "OPEN FILE", BRASS, "YR 2 · APR", "Llama Stock Exchange opened. Charts go up; so do the llamas."),
            ("elci.webp", "BROKEN", INK_RED, "YR 2 · SEP", "Cheese treaty rejected: \"That cheese bears our name.\""),
            ("kase.webp", "OPEN FILE", BRASS, "YR 5 · MAR", "Saniye's new form is in effect. Necla has not forgotten."),
        ]
    )

    y = sy0 + 184
    for pfile, tag, tcol, when, txt in entries:
        eh = 216
        d.rounded_rectangle([x0, y, x1, y + eh], radius=16, fill=SMOKE + (255,), outline=tcol + (165,), width=2)
        # Sol kenar renk şeridi
        d.rounded_rectangle([x0, y, x0 + 10, y + eh], radius=6, fill=tcol + (255,))
        # Portre
        p = Image.open(PORTRAITS / pfile)
        rounded_paste(img, p, (x0 + 28, y + 36, x0 + 172, y + 180), radius=14, border_col=BRASS_DIM + (160,), border_w=2)
        # Etiket + tarih
        tx = x0 + 196
        f_tag = font_mono(18)
        tb = d.textbbox((0, 0), tag, font=f_tag)
        tw = (tb[2] - tb[0]) + 20
        d.rounded_rectangle([tx, y + 26, tx + tw, y + 58], radius=6, fill=(20, 23, 27, 240), outline=tcol + (210,), width=1)
        d.text((tx + 10, y + 32), tag, font=f_tag, fill=tcol + (255,))
        wb = d.textbbox((0, 0), when, font=f_tag)
        d.text((x1 - 24 - (wb[2] - wb[0]), y + 32), when, font=f_tag, fill=IVORY_DIM + (220,))
        # Metin
        f_body = font_sans(24, False)
        lines = wrap_text(d, txt, f_body, x1 - tx - 26)
        ly = y + 76
        for ln in lines[:3]:
            d.text((tx, ly), ln, font=f_body, fill=IVORY + (245,))
            ly += 34
        y += eh + 22

    # Alt düğme
    btn_txt = "GÖREVE DÖN" if tr else "RESUME DUTY"
    d.rounded_rectangle([x0, sy1 - 116, x1, sy1 - 36], radius=14, fill=BRASS + (255,))
    bb = d.textbbox((0, 0), btn_txt, font=font_mono(24))
    d.text(((x0 + x1) / 2 - (bb[2] - bb[0]) / 2, sy1 - 92), btn_txt, font=font_mono(24), fill=COAL + (255,))

    out_path = OUT / lang / filename
    img.convert("RGB").save(out_path, "PNG", optimize=True)
    return out_path


def draw_election_screen(lang, filename, kicker, headline):
    tr = lang == "tr"
    img, sb = phone_shell(kicker, headline, lang)
    sx0, sy0, sx1, sy1 = sb
    d = ImageDraw.Draw(img)
    x0, x1 = sx0 + 38, sx1 - 38
    cx = (x0 + x1) / 2

    k = "CANLI YAYIN · 4. YIL SONU" if tr else "LIVE BROADCAST · END OF YEAR 4"
    kb = d.textbbox((0, 0), k, font=font_mono(20))
    d.text((cx - (kb[2] - kb[0]) / 2, sy0 + 58), k, font=font_mono(20), fill=INK_RED + (245,))

    ttl = "Seçim Gecesi" if tr else "Election Night"
    tb = d.textbbox((0, 0), ttl, font=font_serif(56, True))
    d.text((cx - (tb[2] - tb[0]) / 2, sy0 + 96), ttl, font=font_serif(56, True), fill=IVORY + (255,))

    # TV kutusu + spiker
    d.rounded_rectangle([x0, sy0 + 196, x1, sy0 + 468], radius=20, fill=SMOKE + (255,), outline=BRASS_DIM + (170,), width=2)
    sp = Image.open(PORTRAITS / "spiker.webp")
    rounded_paste(img, sp, (x0 + 26, sy0 + 226, x0 + 236, sy0 + 436), radius=14, border_col=BRASS + (190,), border_w=2)
    sp_name = "Sunucu:" if tr else "Anchor:"
    sp_line = (
        "\"Son sandıklar açılıyor! Lama Partisi beklenmedik biçimde önde gidiyor!\""
        if tr else
        "\"Final ballot boxes opening! The Llama Party holds a surprise lead!\""
    )
    d.text((x0 + 264, sy0 + 240), sp_name, font=font_mono(21), fill=BRASS + (245,))
    ly = sy0 + 280
    for ln in wrap_text(d, sp_line, font_sans(25, False), x1 - (x0 + 264) - 26):
        d.text((x0 + 264, ly), ln, font=font_sans(25, False), fill=IVORY + (245,))
        ly += 36

    # Oy yarışı kutusu
    ry = sy0 + 514
    d.rounded_rectangle([x0, ry, x1, ry + 410], radius=20, fill=SMOKE + (255,), outline=BRASS_DIM + (150,), width=2)

    you_lbl = "Sayın Lider (Lama Partisi)" if tr else "The Leader (Llama Party)"
    riv_lbl = "Hikmet Kasırga (Muhalefet)" if tr else "Hikmet Kasirga (Opposition)"

    # Aday 1
    d.text((x0 + 30, ry + 36), you_lbl, font=font_sans(26, True), fill=IVORY + (255,))
    d.text((x1 - 140, ry + 32), "%54.2", font=font_mono(32), fill=BRASS + (255,))
    d.rounded_rectangle([x0 + 30, ry + 84, x1 - 30, ry + 132], radius=12, fill=(40, 45, 52, 255))
    bar_w = (x1 - 30) - (x0 + 30)
    d.rounded_rectangle([x0 + 30, ry + 84, x0 + 30 + int(bar_w * 0.542), ry + 132], radius=12, fill=BRASS + (255,))

    # %50 çizgisi
    mid_x = x0 + 30 + bar_w // 2
    d.line([(mid_x, ry + 74), (mid_x, ry + 308)], fill=IVORY_DIM + (110,), width=2)

    # Aday 2
    d.text((x0 + 30, ry + 194), riv_lbl, font=font_sans(26, True), fill=IVORY_DIM + (245,))
    d.text((x1 - 140, ry + 190), "%45.8", font=font_mono(32), fill=INK_RED + (255,))
    d.rounded_rectangle([x0 + 30, ry + 242, x1 - 30, ry + 290], radius=12, fill=(40, 45, 52, 255))
    d.rounded_rectangle([x0 + 30, ry + 242, x0 + 30 + int(bar_w * 0.458), ry + 290], radius=12, fill=BURGUNDY + (255,))

    opened = "Açılan sandık: %94" if tr else "Ballots counted: 94%"
    ob = d.textbbox((0, 0), opened, font=font_mono(22))
    d.text((cx - (ob[2] - ob[0]) / 2, ry + 340), opened, font=font_mono(22), fill=IVORY_DIM + (235,))

    # Alt mini yoklama özeti
    py = ry + 450
    d.rounded_rectangle([x0, py, x1, py + 190], radius=18, fill=SMOKE2 + (235,), outline=BRASS_DIM + (110,), width=1)
    y_title = "YIL SONU YOKLAMALARI" if tr else "YEAR-END POLLS"
    d.text((x0 + 28, py + 24), y_title, font=font_mono(19), fill=BRASS + (230,))
    polls = [("Y1", 44), ("Y2", 49), ("Y3", 52), ("SEÇİM" if tr else "VOTE", 54)]
    step_x = (x1 - x0 - 120) / 3
    pts = []
    for i, (pl, pv) in enumerate(polls):
        px = x0 + 60 + step_x * i
        p_y = py + 145 - int((pv - 35) * 2.5)
        pts.append((px, p_y))
    d.line(pts, fill=BRASS + (255,), width=4)
    for (px, p_y), (pl, pv) in zip(pts, polls):
        d.ellipse([px - 8, p_y - 8, px + 8, p_y + 8], fill=BRASS + (255,), outline=COAL + (255,), width=2)
        d.text((px - 18, py + 150), pl, font=font_mono(16), fill=IVORY_DIM + (220,))

    btn = "SONUCU GÖR" if tr else "SEE RESULT"
    d.rounded_rectangle([x0, sy1 - 116, x1, sy1 - 36], radius=14, fill=BRASS + (255,))
    bb = d.textbbox((0, 0), btn, font=font_mono(24))
    d.text((cx - (bb[2] - bb[0]) / 2, sy1 - 92), btn, font=font_mono(24), fill=COAL + (255,))

    out_path = OUT / lang / filename
    img.convert("RGB").save(out_path, "PNG", optimize=True)
    return out_path


def draw_ending_screen(lang, filename, kicker, headline):
    tr = lang == "tr"
    img, sb = phone_shell(kicker, headline, lang)
    sx0, sy0, sx1, sy1 = sb
    d = ImageDraw.Draw(img)
    x0, x1 = sx0 + 38, sx1 - 38
    cx = (x0 + x1) / 2

    ek = "HİKÂYE SONU · YENİ!" if tr else "STORY ENDING · NEW!"
    eb = d.textbbox((0, 0), ek, font=font_mono(20))
    d.text((cx - (eb[2] - eb[0]) / 2, sy0 + 54), ek, font=font_mono(20), fill=BRASS + (245,))

    # Portre + Mühür
    p_size = 430
    px0 = int(cx - p_size / 2)
    py0 = sy0 + 106
    lama = Image.open(PORTRAITS / "lama.webp")
    rounded_paste(img, lama, (px0, py0, px0 + p_size, py0 + p_size), radius=20, border_col=BRASS + (220,), border_w=3)
    draw_stamp(img, "LAMA KRALI" if tr else "LLAMA KING", px0 + p_size - 70, py0 + p_size - 48, angle=-10, size=24, color=INK_RED)

    # Son başlığı
    et = "Lama Kralı" if tr else "The Llama King"
    tb = d.textbbox((0, 0), et, font=font_serif(54, True))
    d.text((cx - (tb[2] - tb[0]) / 2, py0 + p_size + 24), et, font=font_serif(54, True), fill=IVORY + (255,))

    vt = "Oyunuz: %58.4 · 48 ay görev" if tr else "Your vote: 58.4% · 48 months served"
    vb = d.textbbox((0, 0), vt, font=font_mono(20))
    d.text((cx - (vb[2] - vb[0]) / 2, py0 + p_size + 106), vt, font=font_mono(20), fill=BRASS + (235,))

    desc = (
        "Şaka diye verdiğin sözü tuttun, lama borsasını batırmadan yönettin ve halk seni yeniden seçti. Artık her meydanda bir lama heykeli var."
        if tr else
        "You kept your joke promise, survived the llama stock market, and won re-election. There is now a llama statue in every square."
    )
    end_y = draw_centered_wrapped(d, desc, font_sans(25, False), cx, py0 + p_size + 150, x1 - x0 - 40, IVORY + (240,), line_gap=10)

    # Akılda kalan kararlar kutusu (ekranı zenginleştirir)
    ky = int(end_y) + 26
    d.rounded_rectangle([x0, ky, x1, ky + 148], radius=14, fill=SMOKE + (245,), outline=BRASS_DIM + (130,), width=1)
    k_hdr = "SENİ BURAYA GETİREN KARARLAR" if tr else "DECISIONS THAT BROUGHT YOU HERE"
    d.text((x0 + 22, ky + 18), k_hdr, font=font_mono(17), fill=BRASS + (230,))
    k_lines = (
        ["1. Yıl 1 · Şub — \"Sözü tut, lama ihalesini başlat\"", "2. Yıl 2 · Kas — \"Lama hisselerini zirvede sat\""]
        if tr else
        ["1. Yr 1 · Feb — \"Keep the promise, buy the llamas\"", "2. Yr 2 · Nov — \"Sell the llama shares at the peak\""]
    )
    d.text((x0 + 22, ky + 56), k_lines[0], font=font_sans(22, False), fill=IVORY + (235,))
    d.text((x0 + 22, ky + 96), k_lines[1], font=font_sans(22, False), fill=IVORY + (235,))

    # İkinci dönem & Karne düğmeleri
    by = sy1 - 318
    b1 = "İKİNCİ DÖNEME BAŞLA (YIL 5–8)" if tr else "START SECOND TERM (YR 5–8)"
    b2 = "DÖNEM KARNESİNİ PAYLAŞ" if tr else "SHARE TERM REPORT CARD"
    b3 = "SONLAR GALERİSİ (14/36)" if tr else "ENDINGS GALLERY (14/36)"

    d.rounded_rectangle([x0, by, x1, by + 84], radius=14, fill=BRASS + (255,))
    bb1 = d.textbbox((0, 0), b1, font=font_mono(22))
    d.text((cx - (bb1[2] - bb1[0]) / 2, by + 29), b1, font=font_mono(22), fill=COAL + (255,))

    d.rounded_rectangle([x0, by + 104, x1, by + 184], radius=14, fill=SMOKE2 + (255,), outline=BRASS + (190,), width=2)
    bb2 = d.textbbox((0, 0), b2, font=font_mono(21))
    d.text((cx - (bb2[2] - bb2[0]) / 2, by + 131), b2, font=font_mono(21), fill=BRASS + (245,))

    d.rounded_rectangle([x0, by + 204, x1, by + 280], radius=14, fill=SMOKE + (255,), outline=BRASS_DIM + (140,), width=2)
    bb3 = d.textbbox((0, 0), b3, font=font_mono(20))
    d.text((cx - (bb3[2] - bb3[0]) / 2, by + 230), b3, font=font_mono(20), fill=IVORY + (235,))

    out_path = OUT / lang / filename
    img.convert("RGB").save(out_path, "PNG", optimize=True)
    return out_path


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    produced = []
    produced.append(build_feature("tr"))
    produced.append(build_feature("en"))

    # TR 5 ekran görüntüsü
    produced.append(draw_card_screen(
        "tr", "01-karar.png",
        "BİR GÜN: SAYIN LİDER", "Bir gün uyanırsın ve lider sensin.",
        {
            "stats": [54, 48, 52, 50], "month": "YIL 1 · ŞUBAT", "prog": 0.06,
            "img": "necla.webp", "badge": "HİKÂYE", "badge_type": "story",
            "speaker": "Necla Evraktar", "role": "KIDEMLİ DANIŞMAN",
            "text": "\"Sayın Lider, 'Her vatandaşa bir lama!' vaadiniz için bütçe formu masanızda. Ne yapıyoruz?\"",
            "choices": [
                ("Sözü tut, lama ihalesini başlat", [("Halk", "up", True), ("Hazine", "down", True)], False),
                ("Lama çıkartması dağıt, geçiştir", [("Hazine", "up", False), ("Halk", "down", False)], False),
            ],
        },
    ))
    produced.append(draw_card_screen(
        "tr", "02-absurt.png",
        "ABSÜRT OLAYLAR · KURU HİCİV", "Her kararın bir bedeli var.",
        {
            "stats": [61, 38, 56, 44], "month": "YIL 2 · EKİM", "prog": 0.45,
            "img": "pabucgaga.webp", "badge": "ABSÜRT", "badge_type": "absurd",
            "speaker": "Pabuçgaga Bey", "role": "PROTOKOL ŞEFİ",
            "text": "\"Komşu elçiyi karşılamak için yeni protokol hazır: üç saniye kıpırdamadan göz göze bakışacağız.\"",
            "choices": [
                ("Resmî protokol olarak onayla", [("İtibar", "up", True), ("Düzen", "up", False)], False),
                ("El sıkışmak yetmiyor muydu?", [("Halk", "up", False), ("İtibar", "down", False)], False),
            ],
        },
    ))
    produced.append(draw_ledger_screen("tr", "03-defter.png", "KALICI SEÇİMLER", "Verdiğin sözler geri döner."))
    produced.append(draw_election_screen("tr", "04-secim.png", "48 AYIN HESABI", "Her şey seçim gecesi belli olur."))
    produced.append(draw_ending_screen("tr", "05-son.png", "TEKRAR OYNANABİLİRLİK", "36 farklı son, 2 tam dönem."))

    # EN 5 screenshots
    produced.append(draw_card_screen(
        "en", "01-decision.png",
        "ONE DAY: THE LEADER", "One day you wake up as the leader.",
        {
            "stats": [54, 48, 52, 50], "month": "YEAR 1 · FEB", "prog": 0.06,
            "img": "necla.webp", "badge": "STORY", "badge_type": "story",
            "speaker": "Necla Evraktar", "role": "SENIOR ADVISOR",
            "text": "\"Your Excellency, the budget form for 'A llama for every citizen!' is on your desk. How do we proceed?\"",
            "choices": [
                ("Keep the promise, buy the llamas", [("People", "up", True), ("Treasury", "down", True)], False),
                ("Hand out llama stickers instead", [("Treasury", "up", False), ("People", "down", False)], False),
            ],
        },
    ))
    produced.append(draw_card_screen(
        "en", "02-absurd.png",
        "DEADPAN SATIRE", "Every decision has a price.",
        {
            "stats": [61, 38, 56, 44], "month": "YEAR 2 · OCT", "prog": 0.45,
            "img": "pabucgaga.webp", "badge": "ABSURD", "badge_type": "absurd",
            "speaker": "Mr. Shoebill", "role": "CHIEF OF PROTOCOL",
            "text": "\"Our new diplomatic greeting is ready: three full seconds of unbroken, silent eye contact.\"",
            "choices": [
                ("Approve as official protocol", [("Prestige", "up", True), ("Order", "up", False)], False),
                ("Wasn't a handshake enough?", [("People", "up", False), ("Prestige", "down", False)], False),
            ],
        },
    ))
    produced.append(draw_ledger_screen("en", "03-ledger.png", "CHOICES MATTER", "Your promises always come back."))
    produced.append(draw_election_screen("en", "04-election.png", "48 MONTHS LATER", "Four years decided on election night."))
    produced.append(draw_ending_screen("en", "05-ending.png", "ENDLESS REPLAYABILITY", "36 different endings, 2 full terms."))

    for p in produced:
        im = Image.open(p)
        print(f"OK  {p.relative_to(ROOT)}  ({im.size[0]}x{im.size[1]})")


if __name__ == "__main__":
    main()
