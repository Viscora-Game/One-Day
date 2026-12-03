# Tanıtım Videoları ve Talep Testi (F7-08)

> Claude, 2026-12-03. Amaç: Play Store'a çıkmadan önce oyunun bir kitlesi olup olmadığını ucuza ölçmek.
> Videolar **gerçek oyun ekranından** kaydedilir (yapay zekâ videosu yok); müzik ve efektler kodla sentezlenir, lisans sorunu yoktur.

## 1. Dosyalar (`tanitim-videolari/`, repoya girmez)
| Dosya | Biçim | Süre | İçerik |
|---|---|---|---|
| `short1-tr.mp4` / `short1-en.mp4` | 1080×1920 dikey | ~23 sn | **Kanca: "Şaka diye parti kurdum… ve kazandım."** Yemin → lama sözü → halk krizi → Tencere Senfonisi sonu |
| `short2-tr.mp4` / `short2-en.mp4` | 1080×1920 dikey | ~25 sn | **Absürt kararlar:** güvercin yasası, patates maskot, peynir rendesi, kedi başbakan yardımcısı |
| `short3-tr.mp4` / `short3-en.mp4` | 1080×1920 dikey | ~20 sn | **Sonlar:** tencere, balıkçı, kedi lider, patates cumhuriyeti, Lama Kral |
| `trailer-tr.mp4` / `trailer-en.mp4` | 1920×1080 yatay | ~50 sn | Ana fragman — Play Store tanıtım videosu olarak da kullanılabilir (YouTube bağlantısı) |
| `*-muziksiz.mp4` | aynı | aynı | Yalnızca efekt sesleri. TikTok/Reels'te **platformun popüler sesini** eklemek için |

Yeniden üretmek (oyun değişince): `.claude/launch.json` → "oyun-test" sunucusu açıkken
```
node tools/promo/record.mjs            # kayıt (hepsi; ya da ör. short1-tr)
python -I tools/promo/encode.py        # kurgu + ses → tanitim-videolari/
```
Senaryolar ve altyazılar: `tools/promo/scripts.mjs`. Sahne/yerleşim: `tools/promo/stage.html`. Müzik: `tools/promo/audio_synth.py`.

## 2. Nereye, nasıl yüklenir
- **Aynı videoyu üç platforma:** YouTube Shorts, TikTok, Instagram Reels. Kitle farklı; hangisinin tuttuğu da bir bilgi.
- **TR ve EN ayrı hesaplarda ya da ayrı günlerde.** Aynı hesaba ikisini art arda koymak algoritmayı karıştırır. Öneri: TR'yi Türkçe hesaba, EN'i ayrı (ya da önce TR, bir hafta sonra EN) yükle.
- **Sıra:** 1. gün short1, 3. gün short2, 5. gün short3, 7. gün fragman (YouTube normal video). Her paylaşım akşam 19:00–22:00 arası.
- **İlk saat:** yorumlara cevap ver ("Sen hangisini seçerdin?" sorusu yorum çekmek için videonun sonunda var).
- TikTok/Reels'te müzikli sürüm yerine `-muziksiz` sürüm + o hafta popüler bir ses de denenebilir (A/B).

### Başlık / açıklama önerileri
**short1 — TR**
- Başlık: `Şaka diye parti kurdum, seçimi kazandım 🦙`
- Açıklama: `Bir gün uyanırsın ve ülkenin lideri sensin. Her vatandaşa bir lama sözü verdin… şimdi ne olacak? Hikâye odaklı, absürt bir ülke yönetimi oyunu geliştiriyoruz. Oynamak ister misin?`
- Etiketler: `#oyun #mobiloyun #indiegame #strateji #lama #shorts`

**short1 — EN**
- Title: `We started a party as a joke… and won the election 🦙`
- Description: `One day you wake up as the leader of the country. You promised everyone a llama… now what? We're making a story-driven, absurd country management game. Would you play it?`
- Tags: `#indiegame #mobilegame #gamedev #strategy #llama #shorts`

**short2 — TR:** `Bu ülkede sorunlar biraz farklı 🐦🥔🧀🐈` · **EN:** `Running a country, but the problems are… different 🐦🥔🧀🐈`
Açıklama sonu: `Sen hangisini seçerdin? Yorumlara yaz.` / `What would you pick? Tell us in the comments.`

**short3 — TR:** `Bu oyunda görevini kaybetmenin 37 yolu var` · **EN:** `37 ways to lose your job as a leader`

**Fragman — TR:** `Bir Gün — Sayın Lider | Fragman` · **EN:** `One Day — Dear Leader | Trailer`
Açıklama: oyunun tek cümlelik özeti + "Yakında Android'de. Şimdiden tarayıcıda deneyebilirsin: https://viscora-game.github.io/One-Day/" (bağlantıyı koymak kullanıcının kararı; koyarsan gelen yorumlar doğrudan geri bildirim olur).

## 3. Ne zaman "kitle var" deriz? (karar ölçütü — paylaşmadan önce sabitle)
Takipçisi az yeni bir hesapta, 7–10 gün içinde:
| Sinyal | Zayıf | Umut verici | Güçlü |
|---|---|---|---|
| Kısa video başına izlenme | < 500 | 1.000–10.000 | > 10.000 (en az biri) |
| Ortalama izlenme oranı (YouTube Studio / TikTok analiz) | < %50 | %60–80 | > %80 veya tekrar izleme |
| "Nereden indirilir / adı ne / ne zaman çıkıyor" yorumu | 0 | birkaç | düzenli |
| Kaydetme + paylaşma | ~0 | izlenmenin %1'i | > %2 |
| Takip (yalnızca bu videolardan) | < 10 | 10–100 | > 100 |
- **İzlenme oranı ve "nereden indirilir" yorumu, izlenme sayısından daha önemlidir.** İzlenme şansa bağlı; izleyip soru soran kişi gerçek talep.
- Hiçbiri tutmazsa sorun oyun değil kanca olabilir: önce **ilk 2 saniyeyi** değiştirip (farklı kanca cümlesi) bir tur daha dene; `scripts.mjs`'te tek satır.

## 4. Video fikir havuzu (sonraki seriler)
İlk haftanın verisine göre **en çok izlenme oranı alan formatın** devamı üretilir; aynı araçla her video ~10 dk iş (`scripts.mjs`'e bir senaryo).
| # | Format | Kanca örneği | Neden işe yarar |
|---|---|---|---|
| V1 | **"Sen seç" anketi** — kart gösterilir, karar verilmeden durur | "A mı B mi? Yorumlara yaz, yarın sonucu gösteriyorum." | Yorum + geri dönüş; ikinci video kendiliğinden gelir |
| V2 | **Yorumlar ülkeyi yönetiyor** (seri) — her bölümde en çok beğenilen yorumun kararı oynanır | "Bölüm 3: Ülkeyi siz yönetiyorsunuz. Durum kötü." | Seri takip ettirir; talebin en net ölçüsü |
| V3 | **Karakter tanıtımı** — Necla, Baran, General, Pamuk… tek karakterin en komik 3 kartı | "Danışmanım bir kedi. Ve en iyi danışmanım o." | Karakterlere bağlanma; görseller güçlü |
| V4 | **"48 ay dayanabilir misin?"** hızlandırılmış oyun, göstergeler sürekli değişir, sonunda son | "Bu oyunda kimse 48 ayı bitiremiyor." | Meydan okuma; "ben yaparım" yorumları |
| V5 | **En hızlı kaybetme** — 3 kararda erken son | "Rekor: 3 kararda devrildim." | Kısa, komik, tekrar izlenir |
| V6 | **Nadir son avı** — galeri, kilitli sonlar, sonra nadir bir son açılır | "Oyuncuların %0,5'inin gördüğü son." | Merak; galeri sistemini gösterir |
| V7 | **Söz Defteri intikamı** — erken verilen söz aylar sonra geri döner | "2 yıl önce verdiğim söz bugün kapımı çaldı." | Oyunun en özgün mekaniği |
| V8 | **Seçim gecesi** — sayım, kıl payı sonuç | "Oyların %50,2'si…" | Gerilim; seçim temalı kitleye doğrudan hitap |
| V9 | **Perde sahneleri / atmosfer** — yalnızca sahneler + müzik + tek cümle | "Gece mesaisi. Masada bir patates." | Estetik kitle (Reels) |
| V10 | **Geliştirici günlüğü** — "İki kişi + iki yapay zekâ bir oyun yapıyor" | "Bu oyunun görsellerini nasıl ürettik?" | İndie-dev topluluğu; farklı kitle |

**Kaliteyi yükseltecek eklemeler (ihtiyaç olursa):**
- **Seslendirme:** kartları okuyan bir anlatıcı sesi (izlenme oranını genelde artırır). Seçenekler: kullanıcının kendi sesi (en samimi), ya da bir ses üretim aracı (ücretli; karar kullanıcıda).
- **Portre animasyonu:** karakter portrelerine hafif hareket (göz kırpma, nefes) — Gemini/görsel araçlarıyla, kredi gerektirir.
- **Kanca A/B:** aynı videonun 2 farklı ilk cümleyle iki sürümü; hangisi daha çok tutuyorsa o dil kullanılır.
- **Altyazı dili:** EN videolarda Türkçe ipucu yok; TR videolarda EN yok — karışık kanal açılırsa ikisi ayrı yüklenir.

## 5. İçerik kuralları (AGENTS.md §5)
- Videolarda yalnızca oyunun kendi hayalî evreni var; gerçek ülke/parti/kişi yok.
- Tanıtımda **darbe/tank içeren kartlar ve sonlar kullanılmaz** (Düzen krizi, "Park Yeri Yok" vb.) — bu yüzden kriz sahnesi halk krizi (tencere tava).
- Müzik ve efektler `audio_synth.py` ile üretildi (özgün; telif bildirimi gelmez). Platform müziği eklenirse o platformun lisanslı kütüphanesinden seçilir.
