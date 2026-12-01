# Varlık Kaynakları ve Lisans Kaydı

> `AGENTS.md` §5 gereği projedeki tüm görsel, ses ve font varlıklarının kaynağı, üretim yöntemi ve lisans durumu burada tutulur.

| Dosya | Tür | Kaynak / Üretim | Lisans / Kullanım | Görev | Tarih |
|---|---|---|---|---|---|
| `assets/moodboard/stil-a-burokrasi.jpg` | Konsept görsel (Moodboard) | Yapay zekâ üretimi (Gemini Antigravity — özgün prompt, gerçek kişi/ülke referansı yok) | Proje içi konsept referansı | F1-07 | 2026-11-30 |
| `assets/moodboard/stil-b-modern-vektor.jpg` | Konsept görsel (Moodboard) | Yapay zekâ üretimi (Gemini Antigravity — özgün prompt, gerçek kişi/ülke referansı yok) | Proje içi konsept referansı | F1-07 | 2026-11-30 |
| `assets/moodboard/stil-c-retro-afis.jpg` | Konsept görsel (Moodboard) | Yapay zekâ üretimi (Gemini Antigravity — özgün prompt, gerçek kişi/ülke referansı yok) | Proje içi konsept referansı | F1-07 | 2026-11-30 |
| `assets/moodboard/koyu-tema-onizleme.html` | İnteraktif koyu tema önizleme | Özgün HTML/CSS/SVG (Gemini Antigravity) | Proje içi konsept referansı | F1-07 | 2026-11-30 |
| `assets/moodboard/stil-d-portre-necla.png` | Konsept görsel (Moodboard, Stil D) | Yapay zekâ üretimi (Claude → Higgsfield, model Nano Banana 2; özgün prompt, gerçek kişi/ülke referansı yok) | Proje içi konsept referansı | F1-07 | 2026-11-30 |
| `assets/moodboard/stil-d-ekran-general.png` | Konsept görsel (Moodboard, Stil D) | Yapay zekâ üretimi (Claude → Higgsfield, model Nano Banana 2; özgün prompt, gerçek kişi/ülke referansı yok) | Proje içi konsept referansı | F1-07 | 2026-11-30 |
| `assets/moodboard/stil-e-portre-general.png` | Konsept görsel (Moodboard, Stil E) | Yapay zekâ üretimi (Claude → Higgsfield, model Nano Banana 2; özgün prompt, gerçek kişi/ülke referansı yok) | Proje içi konsept referansı | F1-07 | 2026-11-30 |
| `assets/moodboard/stil-e-ekran-profesor.png` | Konsept görsel (Moodboard, Stil E) | Yapay zekâ üretimi (Claude → Higgsfield, model Nano Banana 2; özgün prompt, gerçek kişi/ülke referansı yok) | Proje içi konsept referansı | F1-07 | 2026-11-30 |
| `assets/portraits/*.webp` (12 adet: baran, nurten, yildiz, kasirga, prof, elci, lama, koruma, uzayli, vatandas, isinsan, spiker) | Karakter portresi | Yapay zekâ üretimi (Claude → Higgsfield, Nano Banana 2; 2 adet 3×2 portre sayfası üretilip kesildi; özgün prompt, gerçek kişi referansı yok). Lamanın kuşağındaki yeşil renk bayrak çağrışımı olmasın diye pirince çevrildi | Oyun içi kullanım | F3 Prototip | 2026-12-01 |
| `assets/portraits/necla.webp`, `pamuk.webp`, `general.webp`, `assets/art/title.webp` | Karakter portresi / başlık görseli | Stil D moodboard görsellerinden kesildi (bkz. üst satırlar). General'in şapka rozetindeki mavi pirince çevrildi | Oyun içi kullanım | F3 Prototip | 2026-12-01 |
| `assets/icons/*.png` | Uygulama ikonu | `lama.webp` portresinden Python/Pillow ile üretildi | Oyun içi kullanım | F3-01b | 2026-12-01 |
| `assets/icons/**` (v2: store/, maskable, favicon, apple-touch) | Uygulama ikonu | Orijinal lama portre sayfasından (Higgsfield, Nano Banana 2) Pillow ile: kırpma, kuşak + yaka rozeti pirince boyandı, sıcak lamba parıltısı, vinyet | Oyun içi + mağaza | K-025 | 2026-12-01 |
| `assets/portraits/lama.webp`, `general.webp` (v2) | Karakter portresi | `tools/art_pipeline.py` ile ton eşlendi (lama: temiz kaynak, yaka rozeti düzeltildi; general: doygunluk −12%) | Oyun içi | K-026 | 2026-12-01 |
| `assets/fonts/PlayfairDisplay-Variable.ttf` | Font (başlıklar) | Google Fonts GitHub deposu (github.com/google/fonts, ofl/playfairdisplay), değiştirilmeden | SIL OFL 1.1 (`assets/fonts/OFL-PlayfairDisplay.txt`), Reserved Font Name: Playfair Display | Adım 4 | 2026-12-01 |
| `assets/fonts/CourierPrime-Bold.ttf` | Font (mühür/tarih) | Google Fonts GitHub deposu (ofl/courierprime), değiştirilmeden | SIL OFL 1.1 (`assets/fonts/OFL-CourierPrime.txt`) | Adım 4 | 2026-12-01 |
| `assets/portraits/_bekliyor.webp` | Yer tutucu portre | Pillow ile özgün üretim (siluet, mühür, vinyet) | Oyun içi | Adım 3 | 2026-12-01 |
| `assets/portraits/maskot, ciftci, kurul, cocuk, guvercin.webp` | Karakter portresi (Dal D) | fal.ai Playground, Nano Banana edit (kullanıcı üretti, ücretsiz kota) — `assets/raw/dal-d-sayfa-1.webp` kesildi, `art_pipeline` ton eşleme; Hatice'nin hırkası bordodan kahverengiye boyandı | Oyun içi | F5-02b | 2026-12-01 |
| `assets/portraits/reklamci.webp` | Karakter portresi (Dal D) | fal.ai Playground, Nano Banana edit — `assets/raw/dal-d-alternatif.webp` sol panel (1. sayfadaki versiyon Baran'a çok benziyordu) | Oyun içi | F5-02b | 2026-12-01 |
| `assets/portraits/maskot, ciftci, cocuk.webp` (v2) | Karakter portresi (Dal D) | Kullanıcının ürettiği 3. sayfa `assets/raw/dal-d-sayfa-3.webp` (Nano Banana) — kesildi, `art_pipeline` 0.3. Güvercin ve kurul 1. sayfadan kaldı (3. sayfada askeri üniforma / rozette bozuk yazı) | Oyun içi | F5-02b | 2026-12-01 |
| `assets/portraits/fare, patates, karga, zebra, rakun, manda.webp` | Karakter portresi | Kullanıcının portre arşivi (`assets/raw/arsiv/sayfa-4/6/7`, yapay zekâ üretimi) — `tools/crop_sheet.py` + `art_pipeline` 0.3 | Oyun içi | Parti 4 | 2026-12-01 |
| `assets/ui/muhur.svg` | Hikâye kartı mühür mumu (kurdele, bordo mum, kabartma lama silüeti) | Özgün SVG çizim (Claude, elle yazılmış vektör + SVG filtre dokusu) | Oyun içi kullanım | UI cilası | 2026-12-01 |
| `assets/ui/muhur-kriz.svg`, `assets/ui/muhur-absurd.svg` | Kriz (çatlak siyah mum) ve absürt (adaçayı mum) kart mühürleri | `muhur.svg`den renk varyantı + çatlak çizimi (Claude, özgün SVG) | Oyun içi kullanım | UI cilası | 2026-12-01 |
