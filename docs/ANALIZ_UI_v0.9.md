# v0.8.22 → v0.9 Analizi: İçerik/Mekanik Fırsatları + Kullanıcı Dostu UI'a Geçiş

> Claude, 2026-12-03. Kullanıcı talebi: "Oyuna eklenebilecek veya var olup değiştirilebilecek öğeler neler? Analiz çıkar; sonra daha kullanıcı dostu bir UI'a nasıl geçeriz, onu analiz edelim."
> Yöntem: `docs/*` + `src/main.js` + `styles/main.css` okundu; oyun tarayıcıda 375×812, 360×640 ve masaüstünde oynandı.
> **Bu belge öneridir.** Hiçbir kod değişmedi; seçilen maddeler KARARLAR.md'ye "Önerildi" olarak işlenip YOL_HARITASI'na görev olarak alınır.

**Bugünkü durum:** 273 kart · 37 son · 9 nişan · 49 portre · ~70 Söz Defteri kaydı · 2 dönem · TR/EN · PWA (çevrimdışı).
İçerik hacmi 1.0 hedefini büyük ölçüde geçti. **En zayıf halka artık içerik değil, arayüz ve "oyuncu ne olduğunu anlıyor mu" sorusu.**

---

## A. Eklenebilecek / değiştirilebilecek öğeler

### A1. Yeni mekanikler (motor işi gerektirir)
| # | Öğe | Ne kazandırır | Maliyet |
|---|---|---|---|
| M1 | **"Komisyon kuralım" seçeneği** — anlık etki 0, Söz Defteri'ne "Yolda" düşer, 4–7 ay sonra daha büyük patlar | Bürokrasi hicvinin mekaniğe dönüşmesi; gecikmeli bedel | Orta (`next` altyapısı var, son içermeyen tür eklenmeli) |
| M2 | **Yıllık Halka Sesleniş** (yılda 1) — hangi göstergeyle övüneceğini seç; zayıf olanı översen Yıldız Mikrofon yakalar | Oyuncuya "durumunu oku" anı; yoklamadan önce aktif karar | Düşük–orta |
| M3 | **Bütçe ikilemi** — iki karakter aynı kartta aynı parayı ister | İlişki sistemini görünür kılar | Düşük (kart + iki `rel` etkisi) |
| M4 | **Yeni karakterlere güven değeri** (Parti 6–8 karakterleri Kabine'de yok) | "Seçimlerin önemi" daha geniş kadroya yayılır | Orta (denge ölçümü şart) |
| M5 | **Hızlı Dönem modu** (24 ay, yoklama yılda bir) | 20–30 dk'lık oturum mobilde uzun; kısa mod ilk oyunu bitirme oranını artırır | Orta (perde ayları parametrik olmalı) |
| M6 | **Günün Görevi** — tarihten tohumlanmış rastgelelik; herkes aynı kart dizisini oynar, karne paylaşılır | Tekrar dönüş sebebi; sunucu gerekmez (`newState` zaten `rng` alıyor) | Düşük–orta |
| M7 | **Hayvanlar Kabinesi** gizli sonu (Gemini önerisi) | Lama/Pamuk/hayvan karakter hattına ödül | Düşük (M4'ten sonra) |

### A2. Görsel/işitsel eksikler (ANALIZ_v0.2'den kalanlar)
- **Karakter ifadeleri** (ana 7 karakter için nötr/memnun/kızgın) — kararın etkisi yüzde görünür. Gemini görsel işi.
- **Son illüstrasyonları** — 37 sonun hepsi portre tekrarı; en azından 8 erken son + 4 seçim sonu için özel sahne.
- **Müzik** — yalnızca WebAudio efektleri var; tek bir kısık "makam odası" döngüsü (açılıp kapanabilir).

### A3. Var olup değiştirilmesi önerilenler
| # | Mevcut | Sorun | Öneri |
|---|---|---|---|
| D1 | Karar sonrası HUD'da yalnızca küçük ▲/▼, 1,4 sn sonra kayboluyor | Oyuncu **ne kadar** değiştiğini bilmiyor | Sonuç metninin altında kalıcı etki fişi: "Halk +4 · Düzen −6" (Devam'a kadar) |
| D2 | Sonuç ekranındayken HUD'daki ay zaten bir sonrakine geçmiş (Ocak kartının sonucu "Şubat" altında) | Küçük ama kafa karıştırıcı | Ay etiketini "Devam" basılınca çevir |
| D3 | Göstergelerde sayı yok, ad 10 px | Kriz eşiğine ne kadar kaldığı belirsiz | Dokununca/uzun basınca sayı; ayarlarda "Sayıları göster" |
| D4 | Kabine Dosyası yalnızca 7 sabit karakter | Yeni kadro görünmüyor | Tanışılan herkes, güvene göre sıralı (M4 ile) |
| D5 | Söz Defteri menünün 2. katında | Oyunun en özgün sistemi gizli | HUD'da kendi ikonu (okunmamış noktasıyla) |
| D6 | Galeri: 37 kutu, dokununca açıklama ızgaranın **altında** çıkıyor | Telefonda açıklama ekran dışında kalıyor | Açıklama alt pencere (sheet) olarak açılsın |
| D7 | İlerleme sıfırlamada tarayıcının `confirm()` penceresi | Stil dışı, TWA'da çirkin | Oyun içi onay penceresi |
| D8 | Başlıkta "Prototip v0.8" | Mağaza sürümünde amatör görünür | Sürüm Ayarlar'ın altına |
| D9 | GDD §8, §9, §11, §12 hâlâ "AÇIK"; Faz 2 görevlerinin hepsi işaretsiz | Belge gerçekle uyumsuz; yeni ajan yanlış yönlenir | GDD'yi prototipe göre geriye dönük doldur (F2-02/03/04/05) |

---

## B. Arayüz analizi (tarayıcıda ölçülen)

### B1. Kritik
1. **Seçenekler küçük telefonda ekran dışında.** 360×640'ta B seçeneğinin altı 664 px (ekran 640). İlk 3 kartta "Dahili Not" ipucu kartı aşağı ittiği için **375×812'de bile seçenekler ilk bakışta görünmüyor** — oyuncunun ilk dakikası kaydırmayla başlıyor.
2. **Android geri tuşu desteklenmiyor.** Kodda `history`/`popstate` yok. TWA'da menü açıkken geri tuşu **uygulamadan çıkar**. Play Store öncesi mutlaka düzeltilmeli.
3. **Dokunma hedefleri küçük:** ☰ ve ⚙ düğmeleri 34×30 px (öneri ≥44×44).

### B2. Önemli
4. Pencereler (menü, kabine, defter, karne) yalnızca arka plana dokunarak ya da alttaki düğmeyle kapanıyor; kapat (×), aşağı kaydırarak kapatma, Esc yok.
5. Seçeneğin hangi göstergeyi etkilediğini HUD'da parlatma özelliği yalnızca fareyle (hover) çalışıyor; telefonda karşılığı yok.
6. Menü 7 eşit ağırlıklı düğme: oyun bilgisi (Defter, Kabine) ile sistem (Ayarlar, Ana Menü) karışık.
7. Ayarlar'da her dokunuş sayfayı geçiş animasyonuyla baştan çiziyor (titreme hissi).

### B3. Erişilebilirlik
8. `#app` tamamı `aria-live` — her ekran değişiminde ekran okuyucu bütün sayfayı okuyor; ekran değişince odak yönetimi yok.
9. Renk + ok birlikte kullanılıyor (iyi); ama mini ikonlar ~14 px, "büyük etki" çift oku seçilmesi zor.

### B4. İyi çalışanlar (korunmalı)
Stil D atmosferi, mühür animasyonu, daktilo + dokununca tamamlama, kaydırarak seçme, yazı boyutu ve hareket ayarları, Söz Defteri fikri, seçim gecesi TV sahnesi, karne paylaşımı.

---

## C. Kullanıcı dostu UI'a geçiş planı

**İlke:** Stil D değişmez; değişen *yerleşim ve geri bildirim*. Her aşama kendi başına yayına çıkabilir (`main` hep oynanabilir), tek seferde büyük yeniden yazım yok.

### Hedef yerleşim — oyun ekranı (dikey)
```
┌──────────────────────────────┐
│ ●Halk ●Hazine ●Düzen ●İtibar │  ← HUD: 44px hedefler, dokununca sayı
│ Yıl 1 · Mart ━━●━━━  📖•  ☰  │  ← Defter ikonu HUD'da
├──────────────────────────────┤
│   [portre — yükseklik esnek] │  ← ekran kısa ise küçülür (clamp)
│   ROZET  Ad · Unvan          │
│   Kart metni …               │  ← yalnızca bu bölge kayar
├──────────────────────────────┤
│ [A] Seçenek   👥▲ ⚖▼         │  ← alt bölge SABİT, başparmak alanı
│ [B] Seçenek   💰▲            │
└──────────────────────────────┘
```
- Oyun ekranı `100dvh` CSS grid: `hud / kart (kayar) / seçenekler (sabit)`.
- İpucu notları akışı itmez; kartın üstünde yüzen, kapanabilen not olur.
- Karar sonrası: seçenek bölgesi → etki fişi + "Devam".

### Aşamalar
| Aşama | Kapsam | Dosyalar | Önerilen sahip | Risk |
|---|---|---|---|---|
| **UI-1 Yerleşim** | Oyun ekranı grid'i, sabit seçenekler, esnek portre, yüzen ipucu notu; 360×640 / 375×667 / 412×915 / masaüstü kontrolü | `styles/main.css`, `renderCard`/`showTip` | Gemini (UI) + Claude inceleme | Düşük |
| **UI-2 Gezinme** | Ortak pencere (sheet) bileşeni: × düğmesi, aşağı kaydırıp kapatma, Esc, **Android geri tuşu** (`history.pushState`/`popstate`), odak tuzağı; oyun içi onay penceresi (D7) | `src/main.js` (`sheet`, ekran geçişleri) | Claude | Orta — akış hataları; v0.8.21'deki menü dönüş hatası gibi senaryolar teste eklenmeli |
| **UI-3 Geri bildirim** | Etki fişi (D1), ay çevirme zamanı (D2), gösterge sayıları (D3), telefonda uzun basınca etki önizlemesi | `main.js`, `ui.js`/`en.js` | Claude | Düşük |
| **UI-4 Bilgiye erişim** | Defter ikonu HUD'da (D5), sadeleşmiş menü (Oyun: Defter/Kabine · Sistem: Ayarlar/Yardım/Ana menü), Kabine'de tüm kadro (D4) | `main.js`, `main.css` | Claude (mantık) + Gemini (görsel) | Düşük |
| **UI-5 Ekranlar** | Galeri detayı pencerede (D6), gruplu ve titremesiz Ayarlar, başlıkta sürüm yazısı (D8) | `main.js`, `main.css` | Gemini | Düşük |
| **UI-6 Erişilebilirlik** | 44 px hedefler, `aria-live` yalnızca kart metni/sonuçta, ekran değişince odak başlığa, kontrast ölçümü | `main.js`, `main.css`, `index.html` | Claude | Düşük |

**Sıra önerisi:** UI-1 → UI-2 (Play Store öncesi zorunlu) → UI-3 → UI-4 → UI-5 → UI-6.
**Test:** her aşamada `node tools/test.mjs`; ayrıca `tools/store_capture.mjs` altyapısıyla birkaç ekran boyunda "seçenekler ekranda mı" denetimi eklenebilir. Mağaza ekran görüntüleri UI-1 ve UI-4'ten sonra yenilenmeli.

### Açık sorular (kullanıcı kararı)
1. ~~HUD'da gösterge sayıları her zaman mı, dokununca mı?~~ → **Dokununca** (K-044, kullanıcı onayı 2026-12-03). Zor modda gizli.
2. ~~Alt gezinme çubuğu mu, HUD ikonları mı?~~ → **Üst bar (HUD) ikonları: Defter · Kabine · Menü** (K-045, kullanıcı onayı 2026-12-03).
3. ~~UI işinin bölüşümü?~~ → **Tablodaki bölüşüm onaylandı** (kullanıcı, 2026-12-03). Görevler: YOL_HARITASI F5-06…F5-12.
4. A1'deki mekaniklerden hangileri 1.0'a girsin? Öneri: M1, M3, M6 (düşük maliyet, yüksek etki); M5 sonraya.
