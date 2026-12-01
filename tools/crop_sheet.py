# -*- coding: utf-8 -*-
"""Portre sayfasını (ızgara) hücrelere böler — siyah olukları otomatik bulur.
Kullanım: python -I tools/crop_sheet.py <sayfa.png|jpg|webp> [çıktı_klasörü]
Çıktı: <klasör>/<sayfa-adı>-r<satır>c<sütun>.png   (varsayılan klasör: assets/raw/cells)
Sonra seçilen hücre: python -I tools/art_pipeline.py <hücre.png> <karakter-id> --strength 0.3
"""
import os, sys
from PIL import Image


def gutters(vals, thr=24, min_w=3):
    runs, st = [], None
    for i, v in enumerate(vals):
        if v < thr and st is None:
            st = i
        if v >= thr and st is not None:
            runs.append((st, i - 1)); st = None
    if st is not None:
        runs.append((st, len(vals) - 1))
    return [r for r in runs if r[1] - r[0] + 1 >= min_w]


def spans(runs, size):
    edges = [(-1, -1)] + runs + [(size, size)] if (not runs or runs[0][0] > 0) else runs + ([(size, size)] if runs[-1][1] < size - 1 else [])
    if edges[0] != (-1, -1) and edges[0][0] > 0:
        edges = [(-1, -1)] + edges
    out = []
    for a, b in zip(edges, edges[1:]):
        s, e = a[1] + 1, b[0] - 1
        if e - s > size * 0.15:
            out.append((s, e))
    return out


def crop_sheet(path, out_dir):
    im = Image.open(path).convert("RGB")
    g = im.convert("L"); W, H = g.size; px = g.load()
    cols = [sum(px[x, y] for y in range(0, H, 4)) / len(range(0, H, 4)) for x in range(W)]
    rows = [sum(px[x, y] for x in range(0, W, 4)) / len(range(0, W, 4)) for y in range(H)]
    xs, ys = spans(gutters(cols), W), spans(gutters(rows), H)
    os.makedirs(out_dir, exist_ok=True)
    base = os.path.splitext(os.path.basename(path))[0]
    paths = []
    for r, (y0, y1) in enumerate(ys):
        for c, (x0, x1) in enumerate(xs):
            p = os.path.join(out_dir, f"{base}-r{r}c{c}.png")
            im.crop((x0 + 3, y0 + 3, x1 - 2, y1 - 2)).save(p)
            paths.append(p)
    return xs, ys, paths


if __name__ == "__main__":
    src = sys.argv[1]
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join("assets", "raw", "cells")
    xs, ys, paths = crop_sheet(src, out)
    print(f"{len(ys)} satır × {len(xs)} sütun -> {len(paths)} hücre ({out})")
