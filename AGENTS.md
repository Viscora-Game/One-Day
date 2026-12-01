# AGENTS.md — Tüm Yapay Zekâ Ajanları İçin Proje Kuralları

> Bu dosya **Gemini Antigravity** ve **Claude** için ortak kural kaynağıdır.
> `GEMINI.md`, `CLAUDE.md` ve `.agent/rules/` bu dosyaya yönlendirir. Kural değişikliği **yalnızca burada** yapılır.

## 1. Proje Özeti
- **Proje:** Seçim temalı, hikâye odaklı ülke yönetimi oyunu (çalışma adı: *Seçim Temalı Oyun*)
- **Hedef:** Önce PWA (GitHub Pages'te uzun test), sonra TWA ile Play Store; native opsiyonel (K-017)
- **Repo:** https://github.com/Viscora-Game/One-Day (`main`)
- **Canlı test sürümü:** https://viscora-game.github.io/One-Day/ — `main`'e her push yayına girer, bu yüzden `main` her zaman oynanabilir olmalı
- **Geliştirme ekibi:** Kullanıcı (proje sahibi, son karar verici) + Gemini Antigravity + Claude
- **Durum:** Bkz. `docs/DEVIR.md` ve `docs/YOL_HARITASI.md`

## 2. Her Oturumun Başında Okuma Sırası (ZORUNLU)
1. `docs/DEVIR.md` — son durum, yarım kalan iş, sıradaki adım
2. `docs/YOL_HARITASI.md` — fazlar ve görev listesi
3. `docs/GDD.md` — oyun tasarım belgesi (tasarımın tek doğru kaynağı)
4. `docs/KARARLAR.md` — alınmış kararlar ve gerekçeleri

Bu dosyaları okumadan kod yazma, tasarım değiştirme.

## 3. Çalışma Kuralları
1. **Adım adım ilerle.** Her oturumda `YOL_HARITASI.md`'den **tek bir görev** al, bitir, sonra diğerine geç.
2. **Görevi sahiplen.** Başlarken görevin durumunu `[~]` yap ve sahibini yaz (`Gemini` / `Claude`). Bitince `[x]`.
3. **Aynı anda aynı dosyada iki ajan çalışmaz.** Bir görev `[~]` ise ve sahibi sen değilsen o dosyalara dokunma.
4. **Başkasının işini okumadan üzerine yazma.** Değiştireceğin dosyayı önce oku; diğer ajanın kararını bozuyorsan dur ve kullanıcıya sor.
5. **Tasarım kararı = kayıt.** GDD'de bir şeyi değiştiren her karar `docs/KARARLAR.md`'ye yazılır. Kullanıcı onayı olmayan karar "Önerildi" durumunda kalır.
6. **Oyun her adım sonunda çalışır halde kalır.** Yarım/bozuk kodu teslim etme; yarım kalıyorsa DEVIR.md'de açıkça belirt.
7. **Oturum sonunda `docs/DEVIR.md` güncellenir** (şablon dosyanın içinde). Bu atlanamaz.
8. **Kapsam dışına çıkma.** İstenmeyen özellik, kütüphane veya yeniden yapılandırma ekleme; öneriyi DEVIR.md'deki "Öneriler" bölümüne yaz.
9. **Şüphede kullanıcıya sor.** Varsayım yaptıysan DEVIR.md'de belirt.

## 4. Ajan Rolleri (varsayılan — kullanıcı değiştirebilir)
| Alan | Birincil | Destek |
|---|---|---|
| Tasarım kararları, GDD, oyun mantığı & denge | Claude | Gemini |
| Olay/karar kartı metinleri, diyaloglar | Claude | Gemini |
| UI/görsel uygulama, canlı tarayıcı önizleme | Gemini | Claude |
| Görsel üretimi (portre, harita, afiş) | Gemini | — |
| Hızlı prototip / iskelet kod | Gemini | Claude |
| Kod inceleme, hata ayıklama, refactor | Claude | Gemini |
| Test & denge simülasyonu | Claude | Gemini |

## 5. İçerik Kuralları (Play Store uyumu dahil — K-003, K-012)
- **Evren tamamen hayalidir.** Gerçek ülke, şehir, parti, politikacı, ünlü, marka, bayrak, logo, slogan, para birimi kullanılmaz.
- **Gerçek kişilere benzerlik yok:** Karakter adları, portreler ve yapay zekâ ile üretilen görseller tanınabilir gerçek bir kişiye benzememeli. Görsel promptlarında gerçek kişi adı geçmez.
- **Siyasi tarafsızlık:** Hiçbir gerçek ideoloji/parti/din/etnik grup övülmez veya karalanmaz. Hiciv; güç, bürokrasi, popülizm, medya gibi *davranış ve sistemlere* yöneliktir.
- **Yaş derecelendirme hedefi: PEGI 12 / ESRB Teen.** Şiddet çizgi film tarzı ve grafik olmayan; kan, işkence, cinsel içerik, uyuşturucu teşviki yok.
- **Ağır sonlar (darbe, ölüm, devrilme — K-016)** ekran dışında, mizahi/ironik anlatılır; yaralanma/ceset görseli, gerçekçi silah detayı, gerçek tarihî darbe veya suikaste gönderme yok.
- Nefret söylemi, ayrımcılık, gerçek seçimlerle ilgili yanıltıcı bilgi yok.
- **Kumar benzeri mekanik yok** (loot box, şans çarkı ile ödeme vb.).
- **Tüm varlıklar özgün veya lisansı uygun** olmalı; kaynakları `assets/KAYNAKLAR.md`'ye yazılır.
- **Görsel üretmeden önce `docs/SANAT_REHBERI.md` okunur** (Stil D sabitleri, ana prompt bloğu, "AI slop" ret listesi, `tools/art_pipeline.py` ile ton eşleme). Uygulama ikonu lamadır (K-025).
- Tür benzerliği serbesttir, ancak **belirli bir mevcut oyunun adı, karakterleri, görselleri veya birebir sistemi kopyalanmaz.**
- **Oyun dilleri: Türkçe + İngilizce (K-023).** Dil cihaz diline göre otomatik seçilir (`tr*` → Türkçe, diğer → İngilizce), ayarlardan değiştirilebilir.
  - Türkçe kaynak metin `data/cards.js`, `data/endings.js`, `data/characters.js`'te; İngilizce çeviri `data/i18n/en.js`'te (kart id'sine göre, **seçenek sırası birebir aynı**); arayüz metinleri `data/i18n/ui.js`'te.
  - **Yeni kart/son/arayüz metni eklerken iki dili birlikte ekle.** Kontrol: README'deki çeviri doğrulama komutu.
  - Koda sabit (hard-coded) arayüz metni yazma; `t('anahtar')` kullan.

## 6. Teknik Kurallar
> Platform: **K-006** (HTML/CSS/JS) + **K-017** (önce PWA, Play Store'a TWA ile; native sonra). Dağıtım: **K-018** (GitHub + GitHub Pages).
- Tarayıcı oyunu: **HTML + CSS + vanilla JavaScript (ES modules)**, build adımı yok, `index.html` doğrudan açılabilir.
- **Mobil öncelikli:** dikey (portrait) ekran, dokunmatik kontroller, küçük ekranda okunabilir metin; masaüstünde de çalışır.
- **PWA:** `manifest.webmanifest` + `service-worker.js`; oyun yüklenebilir ve **çevrimdışı** çalışır. Yeni dosya eklenince service worker önbellek listesi ve sürüm numarası güncellenir.
- CDN/harici sunucu bağımlılığı yok; tüm dosyalar proje içinde.
- Tüm yollar **göreli** (`./src/...`) — GitHub Pages alt dizininde (`/repo-adi/`) çalışmalı.
- Oyun verisi (kartlar, hikâye, sonlar, karakterler) koddan ayrı, `data/*.json` içinde.
- Kayıt: `localStorage`, tek bir `save` modülü üzerinden (ileride depolama değişirse tek yer değişir).
- Kişisel veri toplanmaz; analitik/reklam SDK'sı kullanıcı onayı olmadan eklenmez.
- Kod tanımlayıcıları İngilizce (`publicMood`), yorumlar ve UI metinleri Türkçe.
- Harici kütüphane eklemek kullanıcı onayı gerektirir.
- Küçük, tek iş yapan modüller; global değişken yok, oyun durumu tek bir `state` nesnesinde.

## 7. Klasör Yapısı
```
Seçim Temalı Oyun/
├─ AGENTS.md            ← ortak kurallar (bu dosya)
├─ GEMINI.md            ← Gemini yönlendirmesi
├─ CLAUDE.md            ← Claude yönlendirmesi
├─ .agent/
│  ├─ rules/            ← Antigravity çalışma alanı kuralları
│  └─ workflows/        ← Antigravity iş akışları (/oturum-baslat vb.)
├─ docs/
│  ├─ GDD.md            ← oyun tasarım belgesi
│  ├─ YOL_HARITASI.md   ← fazlar & görevler
│  ├─ KARARLAR.md       ← karar günlüğü
│  ├─ DEVIR.md          ← oturum devir notları
│  ├─ HIKAYE.md         ← hikâye, karakterler, perdeler, son haritası
│  └─ PROMPTLAR.md      ← prompt kütüphanesi
├─ src/                 ← oyun kodu (prototip fazında oluşturulacak)
├─ data/                ← JSON oyun verisi
└─ assets/              ← görseller, sesler
```

## 8. Git & GitHub Kuralları (K-018)
- İki ajan **aynı yerel klasörde** çalışır → dal (branch) değiştirmek diğer ajanı bozar. Varsayılan: **`main` dalında** çalışılır; deneysel iş için dal açmak kullanıcı onayı gerektirir.
- **Her görev bitince bir commit:** mesaj formatı `F3-02: kısa açıklama [Gemini]` / `[Claude]`.
- **Commit öncesi testler zorunlu:** `node tools/test.mjs` (tam) / `--quick`. `.githooks/pre-commit` kancası hızlı testleri otomatik çalıştırır — yeni klonda bir kez `git config core.hooksPath .githooks`. Testleri atlamak (`--no-verify`) yasak; test bozuksa düzelt.
- `main` her zaman çalışır halde olmalı (bkz. §3.6).
- **Push kullanıcı onayıyla** yapılır; force push, geçmişi yeniden yazma, dal silme yok.
- Gizli bilgi (anahtar, keystore, `.env`) asla commit edilmez; `.gitignore`'a uy. Play Store imzalama anahtarı repoda **tutulmaz**.
- Test geri bildirimleri ve hatalar GitHub Issues'ta; ilgili görev numarası başlıkta yazılır.
