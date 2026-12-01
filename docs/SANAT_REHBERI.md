# Sanat Rehberi — Stil D (K-019)

> **Bu belge her görsel üretiminden önce okunur** (Gemini ve Claude). Amaç: bütün kart çizimleri aynı elden çıkmış gibi görünsün ve "yapay zekâ çöplüğü" (AI slop) hissi vermesin.
> Referans görseller: `assets/portraits/` (özellikle **nurten, baran, kasirga, prof, elci, necla** — tonun "altın standardı").

## 1. Stilin özü (tek cümle)
**Gece mesaisindeki bir devlet dairesinde, masa lambası ışığında yapılmış ciddi bir yağlıboya resmî portre; ama resimdeki kişi/şey absürt.** Mizah çizimin abartısından değil, **ciddi resmin içindeki tek tuhaf detaydan** gelir.

## 2. Sabitler (her görselde aynı)
| Öğe | Kural |
|---|---|
| Teknik | Yarı-gerçekçi dijital yağlıboya, **görünür ve kararlı fırça darbeleri**, hafif tuval dokusu |
| Işık | **Tek ışık kaynağı: soldan sıcak pirinç masa lambası.** Sağ taraf gölgede. Arkadan parlama, neon, çoklu ışık yok |
| Arka plan | Düz koyu kömür `#121417`–`#1D2126`; en fazla bir lamba ya da tek bir ofis detayı. Kalabalık arka plan yok |
| Palet | Kömür `#121417` · pirinç `#C8A24A` · bordo `#8B2635` · adaçayı `#4E6E58` · fildişi `#E6E1D6`. Doygun mavi, mor, neon yeşil yok |
| Kadraj | Baş ve omuzlar (portre), kare 1:1, yüz üst üçte birde, karakter ortada, gözler izleyiciye ya da hafif yana |
| İfade | Tek, net, okunur bir duygu (endişe, gurur, öfke, heyecan). Karikatür değil, **"ciddi ama bir şeyler ters"** |
| Absürt detay | Her karakterde **bir** imza detay (Baran'ın altın hesap makinesi, Elçi'nin peynir madalyası, lamanın kuşağı). Birden fazla şaka = dağınıklık |

## 3. "AI slop" kontrol listesi — görsel bunlardan biriyse **reddedilir**
- [ ] Plastik/pürüzsüz cilt, "airbrush" parlaklığı, fırça izi yok
- [ ] Fazla/eksik parmak, eriyen el, simetrik olmayan gözler, kopuk gözlük
- [ ] Anlamsız ya da gerçek dilde **okunabilir yazı** (tabela, kâğıt, rozet) — oyunda tüm yazılar kodla yazılır
- [ ] Gerçek bayrak, arma, rütbe, logo, marka ya da gerçek bir kişiye benzerlik (AGENTS.md §5)
- [ ] Jenerik "epik" ışık: arkadan hâle, lens parlaması, volumetrik ışın, aşırı kontrast
- [ ] Stok-fotoğraf yüzü: ifadesiz, kusursuz, herkese benzeyen
- [ ] Arka planda anlamsız kalabalık, tekrar eden nesneler, bulanık "konsept sanat" sisi
- [ ] Diğer portrelerle yan yana konunca farklı ressamın elinden çıkmış gibi duruyor
- [ ] Mizah sadece abartılı yüz ifadesine dayanıyor (ciddi resim + tek tuhaf detay kuralı ihlali)

## 4. Ana prompt bloğu (kopyala, sadece [KONU]'yu değiştir)
```
Semi-realistic digital oil painting with visible confident brushstrokes and subtle canvas texture.
Formal head-and-shoulders state portrait, square 1:1, subject centered, face in the upper third.
Single warm brass desk-lamp light from the left, right side in soft shadow, dim government office at night,
plain dark charcoal background (#121417). Palette limited to charcoal, aged brass #C8A24A,
burgundy #8B2635, sage green #4E6E58 and ivory. Deadpan satire: the painting is serious,
the subject is slightly absurd.
[KONU: kim, ne giyiyor, tek bir imza detay, tek bir net ifade]
Fictional character, must not resemble any real person. No text, no letters, no flags,
no real insignia or logos, no lens flare, no glow halo, no busy background.
```
- **Tutarlılık için en güçlü araç: referans görsel.** Destekleyen modellerde (Nano Banana, GPT Image) her yeni portreye `assets/portraits/nurten.webp` + `baran.webp` referans olarak verilir.
- **Toplu üretim:** Aynı partide üretilen görseller birbirine daha çok benzer. Yeni karakterler 3×2 portre sayfası olarak üretilip kesilir (prototipte böyle yapıldı).
- Aynı karakterin yeni ifadesi: o karakterin mevcut portresini referans ver, sadece ifadeyi değiştir.

## 4b. fal.ai ile üretim (`tools/fal_generate.py`)
- Model: `fal-ai/nano-banana/edit` (mevcut portrelerle aynı aile, referans görsel alır; ~0,04 $/görsel).
- API anahtarı **yalnızca** Windows kullanıcı ortam değişkeni `FAL_KEY`'de; dosyaya/repoya/sohbete yazılmaz.
- Varsayılan kuru çalıştırmadır; `--yes` olmadan istek gönderilmez. Maliyet her çalıştırmada yazdırılır, kullanıcı onayı alınır.
- Örnek: `python -I tools/fal_generate.py --prompt-file assets/raw/dal-d-prompt.txt --ref assets/moodboard/ornek-portre-sayfasi.png --ref assets/portraits/nurten.webp --ref assets/portraits/baran.webp --out assets/raw/dal-d-sayfa-1.png --aspect 3:2 --n 2 --yes`
- Not: Claude'un komut ortamında fal.ai'ye çıkış için sandbox dışı çalıştırma gerekir.

## 5. Üretim sonrası hat (zorunlu)
1. Gözle kontrol: §3 listesi. Bir madde bile tutuyorsa yeniden üret.
2. Yan yana kontrol: yeni görseli 4 referans portreyle tek sayfada karşılaştır.
3. Ton eşleme ve son dokunuş:
   ```
   python -I tools/art_pipeline.py <ham.png> <karakter-id> [x0 y0 x1 y1] --strength 0.35
   python -I tools/art_pipeline.py --check      # ton raporu
   ```
   Araç; kare kırpma, 512 px, referans portrelere kısmi renk eşleme, vinyet ve hafif tuval greni uygular.
   ⚠ Konusu doğal olarak açık/koyu olan görsellerde (beyaz kedi, siyah takım) `--check` sapma gösterebilir — bu hata değildir; gücü düşük tut (`0.2`).
4. Gerçek bayrak çağrışımlı renk varsa (ör. kırmızı-beyaz-yeşil kuşak) o bölge pirince boyanır (lamada yapıldı).
5. `assets/KAYNAKLAR.md`'ye satır ekle: dosya, model, prompt özeti, tarih.

## 6. Uygulama ikonu — Lama (K-025)
- Oyunun yüzü **takım elbiseli, kuşaklı lama**. Mağaza ikonu, PWA ikonu ve favicon aynı lamadan türetilir.
- Kaynak: `assets/icons/store/icon-master-1024.png` (ana dosya — diğerleri bundan üretilir).
| Dosya | Kullanım |
|---|---|
| `assets/icons/store/play-store-icon-512.png` | **Google Play** (512×512 PNG, tam dolu kare; köşe yuvarlama/gölge **ekleme**, Google kendisi uygular) |
| `assets/icons/store/adaptive-icon-432.png` | Android uyarlanabilir ikon ön planı (TWA/Bubblewrap) |
| `assets/icons/icon-192.png`, `icon-512.png` | PWA "any" |
| `assets/icons/maskable-192.png`, `maskable-512.png` | PWA "maskable" — lama merkezdeki %80 güvenli alanın içinde |
| `assets/icons/favicon-32.png`, `favicon-48.png`, `apple-touch-icon-180.png` | Tarayıcı sekmesi / iOS |
- İkon kuralları: koyu zemin + krem lama = küçük boyutta yüksek kontrast; yazı yok; 32 px'de lama yüzü, 64 px'de kravat ve kuşak okunmalı.
- ⏳ Yayın öncesi: Higgsfield kredisi olunca ikon 1024 px'de **özel olarak** yeniden üretilebilir (şu an 403 px kaynaktan büyütüldü); prompt §4 + "app icon, head and upper chest, large in frame".

## 7. Hareket ve efekt ilkeleri (`src/effects.js`)
- **Kaynak: masadaki fiziksel nesneler.** Kâğıt (sayfa geçişi: masadan kalkar/bırakılır), mühür mürekkebi (son damgası + küçük damlalar), takvim yaprağı (ay değişimi), mum mühür (hikâye kartı köşesi), masa lambası (perde geçişinde yanar).
- **Yasak:** parlama/hâle, neon, parçacık yağmuru, ekranı kaplayan patlamalar, sürekli dönen öğeler. Konfeti yalnızca zafer sonlarında, palet renklerinde kâğıt şeritler, ~28 parça.
- Her efekt **kısa (≤2,5 sn), tek seferlik ve hikâyeye bağlı**: E1 tencere ritmi, E5 ışık huzmesi, E6 renk solması + bozuk para sesi, E9 tarama çizgisi arızası, G1 kedi patisi izleri, G2 geri sarma, H4 griye solma.
- **Erişilebilirlik:** Ayarlar > Efektler (Otomatik = sistemin "hareketi azalt" ayarı / Açık / Azaltılmış). Azaltılmışta tüm animasyon ve `.fx` katmanları kapanır.
- Fontlar: başlık **Playfair Display**, mühür/tarih **Courier Prime** (SIL OFL 1.1, `assets/fonts/`).
