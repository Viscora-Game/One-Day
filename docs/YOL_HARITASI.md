# Yol Haritası — Adım Adım Geliştirme

**Durum işaretleri:** `[ ]` bekliyor · `[~] Sahip` devam ediyor · `[x]` bitti · `[!]` engelli (nedeni yanına yazılır)
**Sahip:** `Claude` · `Gemini` · `Kullanıcı`  (Varsayılan sahip parantez içinde önerilir; görevi alan ajan kendini yazar.)

**Kural:** Bir faz bitmeden sonrakine geçilmez (kullanıcı aksini söylemedikçe). Her görev tek oturumda bitebilecek büyüklükte olmalı; değilse böl.

---

## Faz 0 — Kurulum ✅
- [x] F0-01 Proje klasörü ve ortak kural dosyaları (AGENTS.md, GEMINI.md, CLAUDE.md, .agent/) — Claude
- [x] F0-02 Dokümantasyon iskeleti (GDD, YOL_HARITASI, KARARLAR, DEVIR, PROMPTLAR) — Claude
- [x] F0-03 Antigravity'de klasörü aç, kuralların ve iş akışlarının göründüğünü doğrula — Kullanıcı + Gemini
- [x] F0-04 Git deposu + GitHub reposu (Viscora-Game/One-Day) + .gitignore + ilk commit — Claude

## Faz 1 — Temel Kararlar
> Çıktı: KARARLAR.md'de onaylanmış K-003…K-009. GDD'deki `AÇIK` işaretleri kalkar.
- [x] F1-01 Oyuncunun rolü — Kullanıcı → K-004, güncellendi → **K-008 (ülke lideri)**
- [x] F1-02 Ton (ciddi simülasyon / hiciv / eğitici) — Kullanıcı → K-005
- [x] F1-03 Platform & teknoloji (tarayıcı HTML-JS / mobil / Godot / Unity) — Kullanıcı → K-006
- [x] F1-04 Tür & ana mekanik — Kullanıcı → K-007, güncellendi → K-009, K-010, K-011, K-014 (hikâye + çoklu son + kalıcı seçimler + absürt olaylar)
- [x] F1-05 Son yapısı & oyun sonu koşulları — Claude → GDD §7, K-016 (kesin liste F2-08'de)
- [x] F1-06 Görev süresi, tur birimi & oturum uzunluğu — Kullanıcı → K-014 (4 yıl, 1 tur = 1 ay)
- [x] F1-07 Görsel stil yönü — Gemini (A–E alternatifleri) + Claude (D/E görselleri) → **K-019: Stil D**
- [x] F1-08 Hikâye çerçevesi + `docs/HIKAYE.md` iskeleti (öncül, 8 karakter, 3 perde, 3 kriz dalı, son haritası) — Claude · kullanıcı incelemesi bekliyor
- [x] F1-09 K-014 ve K-015 onayı — Kullanıcı (K-013 → K-017 PWA/TWA ile değiştirildi)

## Faz 2 — Tasarım Belgesi (GDD v1)
- [ ] F2-01 Hayali evren: ülke, coğrafya, halk grupları, partiler, rakip — (Claude)
- [ ] F2-02 Temel oyun döngüsü (tur yapısı) + akış şeması — (Claude)
- [ ] F2-03 Ülke istatistikleri, eşikler, kriz zincirleri ve formüller — (Claude)
- [ ] F2-04 Kart, bayrak (flag) ve son veri şeması (JSON) — (Claude)
- [ ] F2-05 Ekran listesi & UI akışı (mobil dikey wireframe) — (Gemini)
- [ ] F2-07 Ana hikâye: perdeler, karakterler, ana kriz dalları (`HIKAYE.md`) — (Claude)
- [ ] F2-08 Son listesi ve tetiklenme koşulları — (Claude)
- [ ] F2-09 Absürt olay sistemi (tetik kuralları, olasılıklar) — (Claude)
- [ ] F2-06 GDD v1 kullanıcı onayı — (Kullanıcı)

## Faz 3 — Oynanabilir Prototip (çekirdek döngü, placeholder görseller)
> ⚡ Kullanıcı talebiyle (2026-12-01) Faz 2'yi beklemeden **Prototip v0.1** Claude tarafından tek seferde yapıldı. Aşağıdaki görevler prototip düzeyinde tamam; Faz 2 tasarım belgeleri prototipe göre geriye dönük yazılacak.
- [x] F3-01 Proje iskeleti: index.html, src/, data/, assets/ (göreli yollar) — Claude
- [x] F3-01b PWA temeli: manifest.webmanifest, service-worker.js, ikonlar — Claude (çevrimdışı test GitHub Pages'te yapılacak)
- [x] F3-02 Oyun durumu (state) ve tur motoru — Claude (`src/engine.js`)
- [x] F3-03 Kart gösterimi ve seçim UI'ı — Claude (`src/main.js`, `styles/main.css`)
- [x] F3-04 Seçimlerin etkisi: istatistik, ilişki, bayrak güncelleme — Claude
- [x] F3-04b Koşullu kart tetikleme (bayrak/eşik/rastgele) — Claude
- [x] F3-05 Kamuoyu yoklaması göstergesi — Claude
- [x] F3-06 Seçim gecesi & son ekranı — Claude
- [x] F3-06b Son seçme mantığı — Claude (18 sonun hepsi)
- [~] Claude F3-07 Baştan sona oynanış testi — otomatik simülasyon + tarayıcı testi yapıldı; **kullanıcı değerlendirmesi bekleniyor**

## Faz 4 — İçerik
- [ ] F4-01 Kart yazım rehberi & şablonu (ton, uzunluk, Play Store uyumu) — (Claude)
- [ ] F4-02 Hikâye kartları — Perde 1/2/3 — (Claude)
- [~] Claude F4-02b Rutin kart havuzu — 50 rutin + 7 tepki kartı (hedef ~110)
- [~] Claude F4-02c Absürt kart havuzu — 27 absürt (hedef ~40)
- [ ] F4-03 Karakterler: ilişki sistemi & karakter kartları — (Claude)
- [ ] F4-04 Tüm son metinleri + sonlar galerisi içeriği — (Claude)
- [x] F4-05 İkinci dönem modu (K-040): 27 kart + 4 son, TR/EN — Claude
- [x] F4-07 İçerik paketi (Parti 7): Kaplumbağa, Kirpi, Meteoroloji, Kuğu + çukur, vergi, hava, marş kartları + Çukur Cumhuriyeti sonu; iki mağaza görseli düzeltmesi
- [x] F4-08 İçerik paketi (Parti 8): Sekizkol, Uykuzade, Sabri Dakik, Temsilci İnatçı, Elçi Alacalı, Hamdi Usta + 14 kart TR/EN, 8 Söz Defteri kaydı (K-043)
- [x] F4-06 Meydan okumalar (nişanlar) + cila: seçim gecesini atlama, ☰ yeni kayıt noktası, HUD "II. Dönem" rozeti, son ekranında ipucu — Gemini fikir turu (DEVIR 2026-12-02)
- [x] F4-05b İkinci dönem içerik paketi (Parti 6): 5 yeni karakter + 15 kart TR/EN, 2. döneme özel kart payı %31 → %49 — Claude

## Faz 5 — Görsel & UI Cilası
- [ ] F5-01 Stil rehberi (renk, font, ikon) — (Gemini)
- [ ] F5-02 Karakter portreleri & hayali ülke amblemleri — (Gemini)
- [x] F5-02b 4. kriz dalı portre sayfası — **kullanıcı fal.ai Playground ile üretti** (`assets/raw/dal-d-*.webp`), Claude kesti/ton eşledi/entegre etti. Gemini'nin üstlenmesi kapatıldı, yeniden üretim gerekmez.
- [ ] F5-03 Son illüstrasyonları & arka planlar — (Gemini)
- [ ] F5-04 Animasyonlar & geçişler — (Gemini)
- [ ] F5-05 Ses & müzik (opsiyonel) — (Gemini)

### Kullanıcı dostu UI geçişi (`docs/ANALIZ_UI_v0.9.md` §C · K-044, K-045)
> Sıra bağlayıcı: bir aşama `[x]` olmadan sonrakine başlanmaz (aynı dosyalar: `src/main.js`, `styles/main.css`). Stil D (K-019) korunur.
- [x] F5-06 **UI-1 Yerleşim:** oyun ekranı `100dvh` grid (HUD / kayan kart / sabit seçenekler), esnek portre, yüzen ipucu notu; 360×640 · 375×667 · 412×915 · masaüstünde seçenekler ilk bakışta görünür — Gemini
- [x] F5-07 **UI-2 Gezinme:** ortak pencere bileşeni (×, aşağı kaydırıp kapatma, Esc, odak), **Android geri tuşu** (`history`/`popstate`), oyun içi onay penceresi (`confirm()` yerine) — Claude
- [x] F5-08 **UI-3 Geri bildirim:** karar sonrası etki notu ("Halk +4 · Düzen −6"), ay etiketi "Devam"da çevrilir, gösterge sayısı dokununca (K-044), telefonda uzun basınca etki önizlemesi — Claude
- [x] F5-09 **UI-4 Bilgiye erişim:** üst barda Defter · Kabine · Menü ikonları ≥44 px (K-045), sadeleşmiş menü, Kabine'de tanışılan tüm kadro — Claude (mantık, v0.8.25) + Gemini (görünüm cilası, v0.8.26)
- [x] F5-10 **UI-5 Ekranlar:** galeri açıklaması pencerede, gruplu ve titremesiz Ayarlar, başlıktaki "Prototip" yazısı Ayarlar'a — Gemini (v0.8.27)
- [x] F5-11 **UI-6 Erişilebilirlik:** `aria-live` yalnızca kart metni/sonuç, ekran değişince odak, kontrast ölçümü — Claude (v0.8.29)
- [x] F5-12 Mağaza ekran görüntülerini yeni arayüzle yenile (F5-09'dan sonra) — Gemini (8 TR + 8 EN, v0.8.29 arayüzü)
- [x] F5-13 **Perde sahneleri — üretim (K-046):** iki 3×2 Stil D sahne sayfası → `assets/raw/perde-sayfa-1.png` (1. dönem) ve `perde-sayfa-2.png` (2. dönem); içerik ve kurallar DEVIR 2026-12-03 (13) — (Gemini)
- [x] F5-14 **Perde sahneleri — entegrasyon (K-046):** sayfaları kes, ton eşle, `assets/art/act/*.webp`; `showAct` arka planı, SW önbellek listesi, `KAYNAKLAR.md` — (Claude, F5-13'ten sonra)

## Faz 6 — Denge & Test
- [ ] F6-01 Otomatik simülasyon: 1000 oyun, hangi son ne sıklıkla, ulaşılamayan son var mı — (Claude)
- [ ] F6-02 Hata taraması & kod incelemesi — (Claude)
- [ ] F6-03 Mobil/farklı ekran testi — (Gemini)
- [~] Kullanıcı F6-04 GitHub Pages test sürümü (yayında: https://viscora-game.github.io/One-Day/) + test kullanıcıları (uzun test süreci, Issues ile geri bildirim) — (Kullanıcı)
- [ ] F6-05 Geri bildirimlere göre düzeltme turları — (Claude + Gemini)

## Faz 7 — Yayın
- [x] F7-01 Başlangıç ekranı, ilk oyun ipuçları, ayarlar (dil, ses, titreşim, efektler, yazı boyutu) — Claude
- [ ] F7-02 Kayıt/yükleme + sonlar galerisi kalıcılığı — (Claude)
- [ ] F7-03 PWA kalıcı yayın (GitHub Pages veya özel alan adı) + Lighthouse PWA kontrolü — (Gemini)
- [ ] F7-04 TWA paketleme (Bubblewrap / PWABuilder) + Digital Asset Links — (Claude + Kullanıcı)
  - ⚠️ Aynı köken: intent-filter **yalnızca** `android:pathPrefix="/One-Day/"` ile; host'un tamamını sahiplenen ikinci filtre (Bubblewrap varsayılanı) eklenmez — yoksa diğer projelerin bağlantılarını da açar (bkz. DEVIR 2026-12-02, Eşle Gitsin 3D örneği).
  - F7-05 görselleri (feature graphic 1024×500, TR/EN 5'er telefon ekran görüntüsü) — ✅ **Gemini** (`assets/store/`, `tools/store_graphics.py`); opsiyonel: yayın öncesi 1024 px özel lama ikon master
  - ✅ 2026-12-02: ekran görüntüleri gerçek oyun yakalamalarıyla yenilendi, 8 TR + 8 EN (Claude, kullanıcı isteği; Gemini'nin çerçeve/başlık tasarımı korundu)
- [~] Kullanıcı F7-05 Play Store hazırlığı — gizlilik politikası (`privacy.html`), mağaza metinleri TR/EN + IARC + Veri güvenliği (`docs/MAGAZA.md`), feature graphic (TR/EN) ve 10 ekran görüntüsü hazır; kalan: Play Console kurulumu (Kullanıcı)
- [ ] F7-06 Play Store kapalı test → yayın — (Kullanıcı)
- [ ] F7-07 (Opsiyonel) Native'e geçiş değerlendirmesi — (Claude)
- [~] Claude F7-08 **Tanıtım videoları / talep testi** (kullanıcı isteği 2026-12-03): 3 kısa video + 1 fragman, TR/EN, gerçek oyun kaydı (`tools/promo/`, çıktı `tanitim-videolari/`); yükleme planı ve "kitle var mı" ölçütü `docs/TANITIM.md` — 8 video YouTube'a Gizli yüklendi (2026-12-04); kalan: kullanıcı yayın günlerini seçer, sonuçları paylaşır
