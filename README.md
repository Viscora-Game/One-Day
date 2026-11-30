# Bir Gün — Sayın Lider (çalışma adı)

Hayali bir ülkede geçen, seçim temalı bir tarayıcı oyunu. **Gemini Antigravity** ve **Claude** ortak çalışmasıyla geliştiriliyor.

## Nereden başlamalı?
- Kurallar: [AGENTS.md](AGENTS.md)
- Son durum: [docs/DEVIR.md](docs/DEVIR.md)
- Görevler: [docs/YOL_HARITASI.md](docs/YOL_HARITASI.md)
- Tasarım: [docs/GDD.md](docs/GDD.md)
- Kararlar: [docs/KARARLAR.md](docs/KARARLAR.md)
- Promptlar: [docs/PROMPTLAR.md](docs/PROMPTLAR.md)

## Çalışma döngüsü
1. Ajanı aç → `/oturum-baslat` (Antigravity) ya da "oturumu başlat" (Claude)
2. Tek görev al → bitir
3. `/oturum-bitir` → DEVIR.md güncellenir
4. Sıradaki görev diğer ajana geçebilir

## Oyunu çalıştırma (Prototip v0.1)
ES modülleri `file://` ile açılmadığı için oyun küçük bir yerel sunucuyla çalışır:

```
cd "Seçim Temalı Oyun"
python -m http.server 8123
```
Sonra tarayıcıda: http://localhost:8123 (telefon görünümü için geliştirici araçlarında mobil boyut seçin).

## Denge simülasyonu
```
node tools/simulate.mjs 5000 random    # rastgele oynayan oyuncu
node tools/simulate.mjs 5000 careful   # dikkatli oynayan oyuncu
```
Her sonun ne sıklıkla görüldüğünü ve hiç ulaşılamayan son olup olmadığını raporlar.

## Kod yapısı
- `src/engine.js` — oyun mantığı (DOM'suz, simüle edilebilir)
- `src/main.js` — ekranlar ve arayüz
- `src/save.js` — localStorage kaydı
- `data/cards.js` — tüm kartlar (hikâye, rutin, absürt, uyarı, kriz)
- `data/endings.js` — 18 son
- `data/characters.js` — karakterler ve istatistikler
