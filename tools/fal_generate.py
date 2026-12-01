# -*- coding: utf-8 -*-
"""fal.ai ile görsel üretimi (Nano Banana — mevcut portrelerle aynı model ailesi).

Güvenlik: API anahtarı YALNIZCA ortam değişkeninden (FAL_KEY) ya da Windows kullanıcı
ayarlarından okunur; hiçbir dosyaya yazılmaz, ekrana basılmaz, repoya girmez.
Varsayılan "kuru çalıştırma"dır: --yes verilmeden hiçbir istek gönderilmez (ücret yok).

Kullanım (proje kökünde):
  python -I tools/fal_generate.py --prompt-file <dosya.txt> --ref <görsel> [--ref ...] \
        --out assets/raw/<ad>.png [--aspect 3:2] [--n 1] [--yes]
  python -I tools/fal_generate.py --check        # anahtar var mı (değeri gösterilmez)

Çıktı ham görseldir; oyuna girmeden önce SANAT_REHBERI §3 kontrolü ve tools/art_pipeline.py zorunlu.
"""
import argparse, base64, io, json, os, sys, time, urllib.request, urllib.error

MODEL = "fal-ai/nano-banana/edit"
PRICE_PER_IMAGE = 0.0398  # USD, fal.ai sayfası 2026-12 (değişebilir)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def get_key():
    key = os.environ.get("FAL_KEY")
    if not key and sys.platform == "win32":
        try:
            import winreg
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as k:
                key, _ = winreg.QueryValueEx(k, "FAL_KEY")
        except OSError:
            key = None
    return key


def data_uri(path, max_side=1024):
    """Referans görseli küçültüp JPEG data URI'ye çevirir (istek boyutunu düşük tutar)."""
    from PIL import Image
    im = Image.open(path).convert("RGB")
    im.thumbnail((max_side, max_side))
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=88)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()


def request(method, url, key, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers={
        "Authorization": "Key " + key, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        detail = e.read().decode(errors="replace")[:500]
        raise SystemExit(f"fal.ai hatası {e.code}: {detail}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--prompt-file"); ap.add_argument("--prompt")
    ap.add_argument("--ref", action="append", default=[])
    ap.add_argument("--out"); ap.add_argument("--aspect", default="auto")
    ap.add_argument("--n", type=int, default=1)
    ap.add_argument("--yes", action="store_true", help="isteği gerçekten gönder (ücretli)")
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()

    key = get_key()
    if a.check:
        print("FAL_KEY:", f"bulundu ({len(key)} karakter)" if key else "YOK")
        return
    if not key:
        raise SystemExit("FAL_KEY bulunamadı. Windows > 'ortam değişkenleri' ile ekleyin.")

    prompt = a.prompt or open(a.prompt_file, encoding="utf-8").read().strip()
    if not a.ref:
        raise SystemExit("En az bir --ref referans görseli verin (stil tutarlılığı için zorunlu).")
    if not a.out:
        raise SystemExit("--out çıktı yolu gerekli (ör. assets/raw/dal-d-sayfa-1.png)")

    cost = PRICE_PER_IMAGE * a.n
    print(f"Model: {MODEL} · görsel: {a.n} · oran: {a.aspect} · referans: {len(a.ref)} · tahmini ücret: ${cost:.2f}")
    if not a.yes:
        print("Kuru çalıştırma — istek gönderilmedi. Göndermek için --yes ekleyin.")
        return

    body = {"prompt": prompt, "image_urls": [data_uri(p) for p in a.ref], "num_images": a.n,
            "aspect_ratio": a.aspect, "output_format": "png"}
    sub = request("POST", f"https://queue.fal.run/{MODEL}", key, body)
    print("Gönderildi, istek:", sub.get("request_id"))
    while True:
        st = request("GET", sub["status_url"], key)
        if st.get("status") == "COMPLETED":
            if st.get("error"):
                raise SystemExit("Üretim başarısız: " + str(st.get("error")))
            break
        time.sleep(3)
    res = request("GET", sub["response_url"], key)
    base, ext = os.path.splitext(a.out)
    os.makedirs(os.path.dirname(os.path.join(ROOT, a.out)) or ".", exist_ok=True)
    for i, img in enumerate(res.get("images", [])):
        path = a.out if a.n == 1 else f"{base}-{i + 1}{ext}"
        with urllib.request.urlopen(img["url"], timeout=120) as r, open(os.path.join(ROOT, path), "wb") as f:
            f.write(r.read())
        print("Kaydedildi:", path, f"({img.get('width')}x{img.get('height')})")


if __name__ == "__main__":
    main()
