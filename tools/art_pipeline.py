# -*- coding: utf-8 -*-
"""Sanat hattı (art pipeline) — üretilen her görseli oyunun ortak tonuna getirir.

Kullanım:
  python -I tools/art_pipeline.py <girdi.png> <çıktı-id> [x0 y0 x1 y1] [--strength 0.5] [--preview]
  python -I tools/art_pipeline.py --check            # tüm portrelerin ton raporu

Adımlar (docs/SANAT_REHBERI.md §5):
  1. Kare kırp (verilirse kutuya göre)  2. 512 px'e ölçekle
  3. Renk dengesini referans portrelere yaklaştır (kanal ortalama/sapma eşleme, kısmi)
  4. Hafif sıcak ton + vinyet + çok hafif tuval grenli doku   5. WebP q82 → assets/portraits/<id>.webp
"""
import sys, os, random
from PIL import Image, ImageDraw, ImageFilter, ImageStat

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORTRAITS = os.path.join(ROOT, "assets", "portraits")
# Ton referansı: aynı üretim partisinden, Stil D'yi en iyi temsil eden portreler
REFERENCE = ["nurten", "baran", "kasirga", "prof", "elci", "vatandas"]
SIZE = 512


def ref_stats():
    means, stds = [[], [], []], [[], [], []]
    for rid in REFERENCE:
        st = ImageStat.Stat(Image.open(os.path.join(PORTRAITS, rid + ".webp")).convert("RGB"))
        for c in range(3):
            means[c].append(st.mean[c]); stds[c].append(st.stddev[c])
    return [sum(m) / len(m) for m in means], [sum(s) / len(s) for s in stds]


def match_tone(im, strength):
    rm, rs = ref_stats()
    st = ImageStat.Stat(im)
    bands = []
    for c, band in enumerate(im.split()):
        m, s = st.mean[c], max(st.stddev[c], 1)
        tm = m + (rm[c] - m) * strength
        ts = s + (rs[c] - s) * strength
        bands.append(band.point(lambda v, m=m, s=s, tm=tm, ts=ts: max(0, min(255, int((v - m) * ts / s + tm)))))
    return Image.merge("RGB", bands)


def finish(im):
    w, h = im.size
    # vinyet
    vig = Image.new("L", (w, h), 0)
    ImageDraw.Draw(vig).ellipse((-w * .2, -h * .2, w * 1.2, h * 1.2), fill=255)
    vig = vig.filter(ImageFilter.GaussianBlur(w / 7))
    im = Image.composite(im, Image.new("RGB", (w, h), (12, 13, 15)), vig)
    # çok hafif tuval greni (tohum sabit → tekrar üretilebilir)
    rnd = random.Random(7)
    grain = Image.new("L", (w, h))
    grain.putdata([128 + int(rnd.gauss(0, 6)) for _ in range(w * h)])
    grain = Image.merge("RGB", (grain, grain, grain))
    return Image.blend(im, Image.blend(im, grain, 0.5), 0.06)


def process(src, out_id, box=None, strength=0.5):
    im = Image.open(src).convert("RGB")
    if box:
        im = im.crop(box)
    s = min(im.size)
    im = im.crop(((im.width - s) // 2, (im.height - s) // 2, (im.width + s) // 2, (im.height + s) // 2))
    im = im.resize((SIZE, SIZE), Image.LANCZOS)
    im = finish(match_tone(im, strength))
    out = os.path.join(PORTRAITS, out_id + ".webp")
    im.save(out, "WEBP", quality=82)
    return out


def check():
    rm, rs = ref_stats()
    print(f"Referans ortalama RGB: {[round(x) for x in rm]}  sapma: {[round(x) for x in rs]}")
    for f in sorted(os.listdir(PORTRAITS)):
        st = ImageStat.Stat(Image.open(os.path.join(PORTRAITS, f)).convert("RGB"))
        d = sum(abs(st.mean[c] - rm[c]) for c in range(3)) / 3
        flag = "  <- tondan sapiyor" if d > 18 else ""
        print(f"{f:16} ort {[round(x) for x in st.mean]}  sapma {d:5.1f}{flag}")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] == "--check":
        check(); sys.exit()
    strength = 0.5
    if "--strength" in a:
        i = a.index("--strength"); strength = float(a[i + 1]); del a[i:i + 2]
    box = tuple(map(int, a[2:6])) if len(a) >= 6 else None
    print(process(a[0], a[1], box, strength))
