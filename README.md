# Bir Gün — Sayın Lider (çalışma adı)

Hayali bir ülkede geçen, seçim temalı bir tarayıcı oyunu. **Geliştirici: CyberCore Interactive** · iletişim: viscoragames@gmail.com **Gemini Antigravity** ve **Claude** ortak çalışmasıyla geliştiriliyor.

## ▶ Oyna
**https://viscora-game.github.io/One-Day/** (GitHub Pages, `main` dalı kökü — her push'ta otomatik güncellenir)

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
python -I tools/serve.py   (önbelleksiz geliştirme sunucusu)
```
Sonra tarayıcıda: http://localhost:8123 (telefon görünümü için geliştirici araçlarında mobil boyut seçin).

## Testler
```
node tools/test.mjs          # tam (veri, çeviri, PWA, 4000 oyun, son ulaşılabilirliği)
node tools/test.mjs --quick  # hızlı (commit kancası bunu çalıştırır)
git config core.hooksPath .githooks   # yeni klonda bir kez
```

## Denge simülasyonu
```
node tools/simulate.mjs 5000 random    # rastgele oynayan oyuncu
node tools/simulate.mjs 5000 careful   # dikkatli oynayan oyuncu
node tools/simulate.mjs 3000 random --no-memory   # oyunlar arası hafıza kapalıyken tekrar oranı
```
Her sonun ne sıklıkla görüldüğünü ve hiç ulaşılamayan son olup olmadığını raporlar.

## Çeviri doğrulama (yeni kart ekledikten sonra çalıştır)
```
node -e "import('./data/i18n/en.js').then(m=>import('./data/cards.js').then(c=>{const miss=c.CARDS.filter(x=>!m.CARDS[x.id]||m.CARDS[x.id].c.length!==x.choices.length).map(x=>x.id);console.log(miss.length?'Eksik/uyumsuz: '+miss:'Tüm kartlar çevrili')}))"
```

## Kod yapısı
- `src/engine.js` — oyun mantığı (DOM'suz, simüle edilebilir)
- `src/main.js` — ekranlar ve arayüz
- `src/save.js` — localStorage kaydı
- `data/cards.js` — tüm kartlar (hikâye, rutin, absürt, uyarı, kriz)
- `data/endings.js` — 18 son
- `data/characters.js` — karakterler ve istatistikler
- `data/i18n/ui.js` — arayüz metinleri (TR/EN) · `data/i18n/en.js` — İngilizce içerik
- `src/i18n.js` — dil algılama ve metin seçimi · `src/audio.js` — WebAudio ses efektleri
