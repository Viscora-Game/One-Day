# Oyun Tasarım Belgesi (GDD) — v0.3 Taslak

> Tasarımın **tek doğru kaynağı**. `AÇIK` = karar bekliyor. Onaylanan kararlar `KARARLAR.md`'den buraya işlenir.
> Önerilen değerler *italik* ve "(öneri)" etiketlidir.

## 1. Künye
- **Çalışma adı:** AÇIK
- **Tür:** Hikâye odaklı, kart/karar tabanlı ülke yönetimi oyunu (K-008, K-009, K-014)
- **Platform:** PWA — HTML + CSS + vanilla JS, yüklenebilir & çevrimdışı (K-006, K-017). Play Store'a TWA ile (K-012); native sonra değerlendirilir.
- **Hedef kitle:** 12+ yaş (PEGI 12 / Teen hedefi), kısa oturumlu mobil oyuncular
- **Oturum süresi:** 4 yıllık görev süresi, 1 tur = 1 ay (~48 tur) ≈ 20–30 dk; farklı sonlar için tekrar oynanır (K-014)
- **Ton:** Hafif hiciv + absürt olaylar — davranışlarla ve sistemle dalga geçer, gerçek gruplarla değil (K-005, K-011)

## 2. Tek Cümlelik Fikir (Pitch)
AÇIK — *(öneri)* "Kimsenin kazanmasını beklemediği bir seçimi kazandın; şimdi hayali bir ülkeyi ve onun tuhaf halkını bir sonraki seçime kadar yönetmen gerekiyor — her kararın bir gün geri döner."

## 3. Oyuncunun Rolü
**Hayali bir ülkenin lideri** (K-008). Oyuncu ülkeyi ve halkını yönetir; danışmanlar, bakanlar, vatandaşlar ve tuhaf karakterler önüne talepler/krizler getirir, oyuncu karar verir.

## 4. Seçim Çerçevesi
**(K-015)** Oyun beklenmedik bir seçim zaferiyle başlar → görev süresi boyunca ülke yönetilir → hikâye bir sonraki **seçim gecesinde** biter. Kötü yönetim veya bazı hikâye dalları **erken/alternatif sonlara** götürür.

## 5. Hikâye Yapısı
> Detaylı hikâye, karakterler ve son haritası: **`docs/HIKAYE.md`** (v0.1 iskelet — F1-08).

*(öneri)* Üç perde:
1. **Perde 1 — İlk 100 gün:** Göreve alışma, ana karakterlerle tanışma, ilk büyük tercihler (hangi danışmana güveneceksin, hangi vaadi tutacaksın).
2. **Perde 2 — Büyük kriz:** Seçimlere göre farklılaşan ana kriz zinciri (ör. ekonomik çöküş, komşu ülkeyle absürt bir anlaşmazlık, ulusal skandal).
3. **Perde 3 — Seçime doğru:** Geçmiş kararların sonuçları geri döner; seçim kampanyası ve seçim gecesi.

## 6. Seçimlerin Önemi (K-010)
- **Bayraklar (flags):** Önemli kararlar kalıcı olarak kaydedilir (`flags.promisedFreeBread = true`).
- **Geri dönen olaylar:** Bayraklar ileride yeni kartları açar/kapatır ("3 ay önce verdiğin söz…").
- **Söz Defteri (K-038):** Menüdeki defter, oyuncunun verdiği sözleri, açık dosyaları ve yolda olan kararları (son yolları) portre + ay ile listeler; etiketler: Yolda / Açık dosya / Tutuldu / Bozuldu. Durumdan türetilir (`data/ledger.js`). Bir karar yeni kayıt açınca kartın altında "Söz Defteri'ne işlendi" notu çıkar. Sonu ele vermez.
- **Karakter ilişkileri:** Ana karakterlerin sana güveni değişir; kimin yanında kalacağı sonu etkiler.
- **İstatistikler:** Ülkenin durumu (bkz. §8) hem anlık sonuçları hem seçim sonucunu belirler.
- **Sonlar:** Son; bayraklar + ilişkiler + istatistiklerin birleşimiyle seçilir.

## 7. Sonlar (K-009, K-016)
> F1-05 taslağı — kategoriler onaylı (K-016), liste ve koşullar F2-08'de kesinleşecek.

### 7.1 Erken sonlar — görev süresi bitmeden oyun biter (K-016)
Kararlara bağlı tetiklenir; hiçbiri tamamen rastgele değildir.
| # | Son | Tetikleyen (öneri) |
|---|---|---|
| E1 | **Halk ayaklanması → devrilme** | Halk memnuniyeti krizi çözülemez |
| E2 | **Darbe** | Ordu/güvenlik ilişkisi ve düzen çöker |
| E3 | **Görevden alma (meclis/gensoru)** | Skandal bayrakları birikir |
| E4 | **Ölüm** (suikast, aşırı çalışma, absürt kaza) | Güvenlik ihmalleri, riskli kararlar, belirli absürt kart zincirleri |
| E5 | **Uzaylılar kaçırır** | Absürt UFO kart zincirinde belirli cevaplar |
| E6 | **İflas → ülke açık artırmada satılır** | Hazine krizi çözülemez |
| E7 | **İstifa / kaçış** ("her şeyi bırakıp balıkçı oldun") | Oyuncunun kendi seçimi, tükenmişlik zinciri |
| E8 | **Komşu ülkeye ilhak (absürt diplomasi)** | Uluslararası itibar çöker + diplomatik bayraklar |

### 7.2 Seçim sonları — görev süresi tamamlanır
Ezici zafer · Kıl payı zafer · Onurlu yenilgi · Rezil yenilgi

### 7.3 Hikâye sonları
Ana kriz dallarına bağlı özel sonlar (ör. "Halkın kahramanı", "Seçimi iptal eden lider" — otoriterleşmenin bedelini hicveden karanlık son). F2-07'de belirlenecek.

### 7.3b v0.4 ile eklenen sonlar (K-028)
- **Dal yenilgileri:** H5 Patlayan Balon (A), H6 Rende Savaşı (B), H7 Küskün Gökyüzü (C) — dal başarısız + seçim kaybı
- **Karakter sonları:** K1 Büyük Koalisyon (Kasırga ile yakınlaşma + başa baş seçim), N1 Pazardan Gelen Lider (Nurten aday olur + seçim kaybı)
- **Yeni erken/gizli:** E9 Güncelleme (robot bakan zinciri), G3 Halkın Seçimi: Lama (lama danışman + ağır yenilgi)

### 7.4 Gizli/absürt sonlar
Nadir koşullarla açılır (ör. ülkeyi yanlışlıkla danışmanın kedisine devretmek, zaman döngüsü).

- **G6 Çukur Cumhuriyeti (K-042):** Çukur hiç kapatılmaz (müze ya da süre) → büyür → saray dibe taşınır (`y-cukur`) → yeni başkent ilan edilir.

### 7.5 Adalet kuralları (tüm erken sonlar için)
1. **Önce uyarı:** Erken son öncesinde işaretler gelir (danışman uyarısı, yoklama, söylenti kartı).
2. **Kriz zinciri:** Eşik aşılınca 1–3 kartlık kurtulma şansı verilir; başarısız olunursa son gelir.
3. **Neden belli:** Son ekranında hangi kararların buraya götürdüğü kısaca gösterilir ("Şu 3 karar seni buraya getirdi").
4. **Koleksiyon:** Her son "sonlar galerisi"ne eklenir; kilitli sonlar ipucuyla görünür.
5. **Son yolu (K-034):** Kriz kartları dışında hiçbir seçenek oyunu anında bitirmez. Sonu olan bir karar bir *son yolu* açar ("Bu karar her şeyi değiştirebilir"): oyun sürer, 1–3 ay sonra bir sonuç kartı gelir; orada ya son seçilir ya da bedelli geri dönülür. "Bu kararın geri dönüşü yok" etiketi yalnızca son adımda (kriz kartı, sonuç kartı) görünür.

### 7.6 Anlatım kuralı (Play Store / PEGI 12)
Darbe, ölüm, devrilme **ekran dışında, grafik olmayan, mizahi/ironik** anlatılır; kan, yaralanma görseli, gerçekçi silah detayı yok. Gerçek tarihî darbe/suikastlere gönderme yok.
Ör. *"Generaller tanklarla saraya geldi ama park yeri bulamadılar. Yine de devrildin."*

### 7.8 Nişanlar (K-041)
Sonlardan ayrı 9 hedef (`data/challenges.js`), son ekranında denetlenir; yeni kazanılan nişan "★ Yeni nişan" pirinç şeridiyle gösterilir. Galeride "Sonlar / Nişanlar" sekmeleri; nişanlar kilitliyken de açıklamasıyla görünür (hedef olarak). Simge: inline SVG pirinç madalya + bordo kurdele. Nişanlar: Sıfır Kriz, İpte Cambaz, Bürokrasi Meleği, Pazarın Gözdesi, Temiz Sayfa, Herkesin Dostu, Zor Mod Gazisi, Lama Hanedanı, Üç Rakip (oyunlar arası; `oneday.meta.v1`). Son ekranında ayrıca bulunmamış bir sonun ya da nişanın ipucu ("Bir dahaki sefere").

### 7.7 İkinci dönem (K-040)
Kazanılan seçim sonlarından (S1, S2, H1, H2, H3, H8, H10, K1) sonra son ekranında **İkinci Döneme Başla** / **Yeniden Başla** seçeneği çıkar (oyuncu ana menüye dönerse başlık ekranında "İkinci Dönem" düğmesi kalır).
- **Taşınanlar:** bayraklar (Söz Defteri dahil), ilişkiler, görülen kartlar (tekrar yok), otoriter eğilim. **Sıfırlananlar:** rakip, münazara, kampanya vaadi, dal sonucu, kriz kurtuluş hakları, yoklamalar, karar kaydı; göstergeler yarı yarıya 50'ye döner, skandal −1, güvenlik endişesi 0.
- **Yapı:** 48 ay, takvim Yıl 5–8. I. Perde "Balayı Bitti" · II. Perde "Miras Meselesi" (Ay 12'de metro / lama heykeli / form kütüphanesi; Ay 20 ara karar; Ay 28 açılış ya da kriz → oy ±4) · III. Perde "Son Düzlük" (Ay 30 **dönem sınırı**: uyarsanız Ay 36'da veliaht seçersiniz ve seçimde o yarışır; "yazım hatası" düzeltilirse siz yarışırsınız). Ay 40 kampanya, Ay 44 münazara, Ay 47 veda. İlk dönem bayraklarına bağlı 6 geri dönüş kartı + 4 genel kart + Parti 6 (5 yeni karakter: Saniye Kaşe, Can Bekler, Hayri Kümes, Rüştü Mürekkep, Dr. Leyla Açıölçer; 15 kart). 2. dönem rutin/absürt kartları ağırlık 3 → bir 2. dönemdeki kartların ~%49'u o döneme özel. 1. dönemin hikâye kartları 2. dönemde gelmez (kartta `term` alanı).
- **Sonlar (yeni kategori "İkinci Dönem"):** T1 Üçüncü Dönem (sınır kaldırıldı + kazandı), T2 Bir Dönem Fazla (sınır kaldırıldı + kaybetti), T3 Emekli Lider (veliaht kazandı), T4 Neredeyse (veliaht kaybetti). Erken sonlar ve G2 ikinci dönemde de mümkün. Üçüncü dönem yok.
- **Oy:** 2. dönemde +5 tanınmışlık bonusu (göstergelerin 50'ye dönmesini dengeler); veliaht −1 + (ona güven − 50) × 0,1.

## 8. Ülke İstatistikleri
AÇIK — F2-03'te tanımlanacak. *(öneri)* Halk memnuniyeti · Hazine · Düzen/istikrar · Uluslararası itibar · (opsiyonel) Medya. İstatistik uçlarına ulaşmak anında oyun sonu değil, önce **kriz zinciri** başlatır (kendi sistemimiz; mevcut oyunların birebir kopyası değil).

## 9. Temel Oyun Döngüsü
AÇIK — F2-02'de netleşecek. *(öneri)*
1. Tur başı (1 ay): bir karakter bir talep/olay kartı getirir
2. Oyuncu 2–3 seçenekten birini seçer. Her seçeneğin altında etkilediği göstergeler yön okuyla gösterilir (▲ artar, ▼ azalır, çift ok büyük etki ≥8 puan; K-036). İlişki, bayrak ve sayaç etkileri gizli kalır. **Zor mod** (Ayarlar, K-039): yön okları gizlenir, yalnızca etkilenen göstergenin simgesi görünür (eski K-022 davranışı).
3. İstatistikler, ilişkiler ve bayraklar güncellenir
4. Koşullar kontrol edilir → hikâye kartı, absürt olay veya kriz tetiklenebilir
5. Belirli aralıklarla kamuoyu yoklaması gösterilir
6. Görev süresi bitince seçim gecesi → son

## 10. Absürt Olaylar (K-011)
*(öneri)* Ayrı bir olay havuzu. Tetiklenme yolları:
- **Koşullu:** istatistik eşikleri veya bayraklar (ör. hazine çok doluysa "Bakanlık altın heykel siparişi verdi")
- **Rastgele:** düşük olasılıkla her tur (ör. "Ulusal maskot seçiminde bir güvercin parlamentoya girdi")
- **Zincirli:** absürt bir kararın kendi devam kartları olabilir
Absürt olaylar da istatistik/bayrak etkiler; sadece süs değildir.

## 11. Kart Veri Şeması
AÇIK — F2-04'te tanımlanacak (kart türleri: hikâye, rutin, absürt, kriz, seçim).

## 12. Ekranlar & UI Akışı
AÇIK — F2-05'te tanımlanacak. *(öneri)* Başlangıç → Yeni oyun / Devam → Seçim gecesi intro → Ana yönetim ekranı (kart + istatistikler) → Kamuoyu yoklaması → Seçim gecesi → Son ekranı → Sonlar galerisi.

## 13. Görsel & Ses Yönü
**Stil D — Loş Devlet Dairesi & Yağlıboya Hiciv (K-019).** Gece mesaisindeki makam odası; koyu ahşap/antrasit zemin, sıcak masa lambası ışığı, yarı-gerçekçi dijital yağlıboya portreler. Ciddi çizim dili + absürt detaylar (lama portresi, kedi Pamuk) = kuru hiciv.
- **Palet:** kömür `#121417` · dumanlı kart `#1D2126` · eskitilmiş pirinç `#C8A24A` · bordo `#8B2635` · adaçayı yeşili `#4E6E58` · fildişi metin `#E6E1D6`
- **Tipografi:** başlıklar klasik serif, kart metni okunaklı sans-serif.
- **UI:** pirinç çerçeveli mat koyu kartlar, mühür/pul tarzı seçenek butonları, üstte sade pirinç istatistik ikonları.
- **Referans:** `assets/moodboard/stil-d-*.png`, ayrıntılar `docs/GORSEL_STIL_MOODBOARD.md`. Stil rehberi F5-01'de.
- Mobil dikey ekran, karakter odaklı kart görselleri.

## 14. Yayın & Uyum (K-012, K-017, K-018)
- **Aşama 1 — Test:** GitHub Pages üzerinden PWA test sürümü; uzun test süreci, geri bildirim GitHub Issues'ta.
- **Aşama 2 — Play Store:** PWA, TWA olarak paketlenir (Bubblewrap / PWABuilder); Digital Asset Links ile alan adı doğrulanır.
- **Aşama 3 — (opsiyonel) Native:** ihtiyaç olursa değerlendirilir.
- Play Store hedefi: PEGI 12 / Teen; gerçek kişi/ülke/parti yok; kişisel veri toplanmaz.
- Yayın öncesi gerekenler: gizlilik politikası, içerik derecelendirme anketi, uygulama ikonu & mağaza görselleri.

## 15. Kapsam Dışı (şimdilik)
- Çok oyunculu mod
- Gerçek ülkeler/partiler/kişiler
- Sesli diyalog
- Uygulama içi satın alma & reklam (sonradan ayrıca değerlendirilir)
