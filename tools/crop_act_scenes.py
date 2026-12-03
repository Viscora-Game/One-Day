"""F5-14 (K-046): perde sahnesi sayfalarını (3x2) 12 ayrı webp'ye keser.

Kullanım:  python -I tools/crop_act_scenes.py
Girdi:     assets/raw/perde-sayfa-1.png, assets/raw/perde-sayfa-2.png (848x1264, Gemini F5-13)
Çıktı:     assets/art/act/<ad>.webp

Görseller oyunda ~%30 opaklık + bulanıklık + vinyetle arka plan olarak kullanılır;
bu yüzden ton eşleme/büyütme yapılmaz, yalnızca ayraçlar kırpılır.
Panel sınırları sayfalardaki koyu ayraç çizgilerinden ölçüldü (sütun std < 6).
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets' / 'art' / 'act'
INSET = 4  # ayraç kenarındaki yumuşak geçişi at

SHEETS = {
    'perde-sayfa-1.png': {
        'cols': [(8, 274), (291, 557), (574, 840)],
        'rows': [(6, 623), (642, 1260)],
        'names': ['act-1', 'act-2-A', 'act-2-B', 'act-2-C', 'act-2-D', 'act-3'],
    },
    'perde-sayfa-2.png': {
        'cols': [(18, 276), (295, 554), (571, 830)],
        'rows': [(15, 623), (642, 1249)],
        'names': ['t2-act-1', 't2-act-2', 't2-miras-metro', 't2-miras-heykel', 't2-miras-kutuphane', 't2-act-3'],
    },
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for file, spec in SHEETS.items():
        img = Image.open(ROOT / 'assets' / 'raw' / file).convert('RGB')
        i = 0
        for (y0, y1) in spec['rows']:
            for (x0, x1) in spec['cols']:
                box = (x0 + INSET, y0 + INSET, x1 - INSET, y1 - INSET)
                name = spec['names'][i]
                dst = OUT / f'{name}.webp'
                img.crop(box).save(dst, 'WEBP', quality=78, method=6)
                print(f'{dst.relative_to(ROOT)}  {box[2]-box[0]}x{box[3]-box[1]}  {dst.stat().st_size // 1024} KB')
                i += 1


if __name__ == '__main__':
    main()
