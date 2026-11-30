# Devir Notları

> **En yeni not en üstte.** Her oturum sonunda aşağıdaki şablonla yeni not eklenir. Eski notlar silinmez.

## Şablon (kopyala)
```
### YYYY-AA-GG — Ajan: Claude | Gemini
**Görev(ler):** F?-?? …
**Yapılanlar:**
- …
**Değişen dosyalar:** …
**Yarım kalan / bilinen sorunlar:** …
**Yapılan varsayımlar:** …
**Sıradaki adım:** F?-?? — önerilen sahip: Claude | Gemini | Kullanıcı
**Öneriler (kapsam dışı fikirler):** …
```

---

### 2026-11-30 — Ajan: Claude
**Görev(ler):** F1-07 kapanışı
**Yapılanlar:**
- Kullanıcı **Stil D (Loş Devlet Dairesi & Yağlıboya Hiciv)**'yi seçti → **K-019 Onaylandı**, GDD §13 yazıldı, F1-07 `[x]`. **Faz 1 tamamlandı.**
- Gemini'nin F1-07 dosyaları (moodboard, A/B/C görselleri, koyu tema önizleme, KAYNAKLAR.md) + Claude'un D/E görselleri commit edildi.
- GitHub CLI (`gh` 2.106.0) kuruldu: `C:\Program Files\GitHub CLI\gh.exe`. Kullanıcının `gh auth login` yapması gerekiyor (Issues/PR/Pages için).
**Değişen dosyalar:** docs/KARARLAR.md, docs/GDD.md, docs/YOL_HARITASI.md, docs/GORSEL_STIL_MOODBOARD.md, docs/DEVIR.md, assets/**
**Yarım kalan / bilinen sorunlar:** Push kullanıcı onayı bekliyor olabilir (git log ile origin/main'i kontrol et). HIKAYE.md açık soruları (oyun adı, oyuncu karakteri) hâlâ cevapsız.
**Yapılan varsayımlar:** Yok.
**Sıradaki adım:** Faz 2 — F2-01 hayali evren: ülke, halk grupları, partiler, para birimi adı (Claude). Gemini: F2-05 wireframe'leri Stil D'ye göre hazırlayabilir (F2-01'den bağımsız).
**Öneriler (kapsam dışı fikirler):** —

---

### 2026-11-30 — Ajan: Claude
**Görev(ler):** F1-07 desteği (görev sahibi Gemini — kullanıcı talebiyle)
**Yapılanlar:**
- Gemini'nin görsel kotası dolduğu için kullanıcı onayıyla Stil D ve E örnekleri Higgsfield (Nano Banana 2) ile üretildi: `assets/moodboard/stil-d-*.png`, `stil-e-*.png` (4 görsel, ~6 kredi).
- `docs/GORSEL_STIL_MOODBOARD.md`'de D/E bölümlerine görsel bağlantıları ve "bilinen kusurlar" notu eklendi; `assets/KAYNAKLAR.md`'ye 4 satır eklendi. Gemini'nin metnine başka dokunulmadı.
**Değişen dosyalar:** assets/moodboard/ (4 yeni png), docs/GORSEL_STIL_MOODBOARD.md, assets/KAYNAKLAR.md, docs/DEVIR.md
**Yarım kalan / bilinen sorunlar:** F1-07 hâlâ `[~] Gemini` — kullanıcının stil seçimi bekleniyor. Gemini'nin F1-07 dosyaları + bu eklemeler **henüz commit edilmedi**; stil seçilip F1-07 kapanınca tek commit atılmalı.
**Yapılan varsayımlar:** Yok.
**Sıradaki adım:** Kullanıcı stil seçer → Gemini (veya Claude) kararı KARARLAR.md'ye + GDD §13'e işler, F1-07'yi kapatır, commit atar. Ardından Faz 2 (F2-01 Claude).
**Öneriler (kapsam dışı fikirler):** D ve E karışımı mümkün: D'nin sıcak yağlıboya karakter portreleri + E'nin keskin koyu UI panelleri.

---

### 2026-11-30 — Ajan: Claude
**Görev(ler):** F0-04, F1-08
**Yapılanlar:**
- ⚠️ **Proje taşındı:** yeni konum `C:\Users\Acer\OneDrive\Masaüstü\PROJELER\Seçim Temalı Oyun`. Eski Masaüstü klasörü kilitli olduğu için **kopyalandı**; eski klasöre `TASINDI_BURADA_CALISMA.md` uyarısı bırakıldı. **Gemini: yalnızca yeni klasörde çalış.**
- GitHub remote bağlandı ve push edildi: https://github.com/Viscora-Game/One-Day (`main`).
- `docs/HIKAYE.md` v0.1: öncül ("Bir gün uyanırsın ve liderin sensin" — şaka parti, lama vaadi), 8 karakter (her biri istatistik + sona bağlı), 3 perde / 48 ay, Perde 2'de 3 kriz dalı (Lama Ekonomisi, Peynir Sınırı, Gökyüzündeki Işıklar), tam son haritası (E1–E8, S1–S4, H1–H4, G1–G2).
**Değişen dosyalar:** AGENTS.md, docs/HIKAYE.md, docs/GDD.md, docs/YOL_HARITASI.md, docs/DEVIR.md
**Yarım kalan / bilinen sorunlar:** HIKAYE.md tamamen "öneri"; kullanıcı incelemesi bekliyor. Açık sorular HIKAYE.md §6'da (ülke adı, oyuncu karakteri, kriz dalı sayısı, oyun adı "One Day"?).
**Yapılan varsayımlar:** Repo adı "One-Day" oyun adı olarak kesinleşmedi; yalnızca G2 gizli sonunda olası bağ olarak not edildi.
**Sıradaki adım:** F1-07 görsel stil (Gemini) — karakter tablosu artık HIKAYE.md §2'de, moodboard bu karakterlere örnek portre içerebilir. Ardından Faz 2: F2-01 hayali evren (Claude).
**Öneriler (kapsam dışı fikirler):** —

---

### 2026-11-30 — Ajan: Claude
**Görev(ler):** F0-04 (devam), F1-05, F1-06, F1-09
**Yapılanlar:**
- **K-017:** Önce PWA, Play Store'a TWA ile; native sonra (K-013 Capacitor önerisi değiştirildi). **K-018:** GitHub repo + GitHub Pages test sürümleri + Issues ile geri bildirim; uzun test süreci.
- **K-014** (4 yıl, 1 tur = 1 ay) ve **K-015** (seçimle başla / seçim gecesinde bitir) onaylandı. GDD v0.3.
- AGENTS.md: §6 PWA kuralları (manifest, service worker, göreli yollar), yeni **§8 Git & GitHub kuralları** (main dalı, görev başına commit `F?-??: açıklama [Ajan]`, push kullanıcı onayıyla, gizli bilgi yok).
- `git init -b main`, `.gitignore` eklendi, ilk commit atıldı.
- YOL_HARITASI: F0-04, F3-01b (PWA temeli), F6-04/F6-05 (test süreci), F7-03/F7-04 (PWA yayını, TWA), F7-07 eklendi. **Faz 1'de yalnızca F1-07 (Gemini) ve F1-08 (Claude) kaldı.**
**Değişen dosyalar:** AGENTS.md, .gitignore, docs/GDD.md, docs/KARARLAR.md, docs/YOL_HARITASI.md, docs/DEVIR.md
**Yarım kalan / bilinen sorunlar:** GitHub remote henüz bağlı değil (kullanıcı repo linkini verecek). Proje OneDrive klasöründe: OneDrive senkronu `.git` klasöründe kilitlenme/çakışma yaratabilir — sorun görülürse proje OneDrive dışına taşınmalı.
**Yapılan varsayımlar:** Yok.
**Sıradaki adım:** F1-07 görsel stil (Gemini) ve F1-08 hikâye iskeleti (Claude) paralel. Gemini: görev bitince §8'e göre commit atmalı.
**Öneriler (kapsam dışı fikirler):** —

---

### 2026-11-30 — Ajan: Claude
**Görev(ler):** F1-05 (devam ediyor)
**Yapılanlar:**
- Kullanıcı talebi: kararlara göre devrilme, darbe, ölüm, uzaylı kaçırması gibi erken sonlar → **K-016 Onaylandı**.
- GDD §7 yeniden yazıldı: 8 erken son (E1–E8) + tetikleyiciler, seçim/hikâye/gizli sonlar, adalet kuralları (önce uyarı, kriz zinciri, "seni buraya getiren kararlar" ekranı, sonlar galerisi), PEGI 12 anlatım kuralı.
- AGENTS.md §5: ağır sonların anlatım kuralı eklendi.
**Değişen dosyalar:** docs/GDD.md, docs/KARARLAR.md, AGENTS.md, docs/YOL_HARITASI.md, docs/DEVIR.md
**Yarım kalan / bilinen sorunlar:** F1-05 `[~]` — K-015 (seçim çerçevesi), K-014 (süre), K-013 (Capacitor) kullanıcı onayı bekliyor.
**Yapılan varsayımlar:** Erken son listesi (E1–E8) öneri; F2-08'de kesinleşecek.
**Sıradaki adım:** Kullanıcı onayları (F1-06, F1-09) → F1-05'i kapat → F1-08 hikâye iskeleti (Claude). Gemini F1-07'ye paralel başlayabilir; görsel stil bu sonların mizahi illüstrasyonlarına da uygun olmalı.
**Öneriler (kapsam dışı fikirler):** —

---

### 2026-11-30 — Ajan: Claude
**Görev(ler):** Yön değişikliği (kullanıcı talebi) — F1-01 / F1-04 güncellendi
**Yapılanlar:**
- Kullanıcı vizyonu: oyuncu **ülke lideri** (K-008, K-004'ün yerine); **hikâye + birden fazla son** (K-009); **seçimler kalıcı** (K-010); **absürt olaylar** tetiklenebilir (K-011); ileride **native Android / Play Store** (K-012). K-003 (hayali evren) onaylandı.
- Önerildi (kullanıcı onayı bekliyor): K-013 Capacitor paketleme, K-014 tur birimi (1 tur = 1 ay), K-015 seçim çerçevesi (seçimle başla, seçimle bitir).
- AGENTS.md §5 Play Store uyum kuralları (PEGI 12, gerçek kişi yok, kumar mekaniği yok, lisanslı varlıklar), §6 mobil öncelikli + çevrimdışı teknik kurallar eklendi.
- GDD v0.2: hikâye yapısı, seçimlerin önemi, sonlar, absürt olaylar, yayın bölümleri.
- YOL_HARITASI: F1-08, F1-09, F2-07…F2-09, F7-04…F7-06 ve yeni alt görevler eklendi.
**Değişen dosyalar:** AGENTS.md, docs/GDD.md, docs/KARARLAR.md, docs/YOL_HARITASI.md, docs/DEVIR.md
**Yarım kalan / bilinen sorunlar:** `docs/HIKAYE.md` henüz yok (F1-08).
**Yapılan varsayımlar:** Seçim teması "seçimle başla / seçimle bitir" çerçevesiyle korunuyor (K-015, onay bekliyor).
**Sıradaki adım:** F1-06 + F1-09 (Kullanıcı onayları) → F1-05 ve F1-08 (Claude). F1-07 (Gemini) paralel başlayabilir; moodboard artık **ülke lideri + absürt hiciv + mobil dikey** temasına göre olmalı.
**Öneriler (kapsam dışı fikirler):** —

---

### 2026-11-30 — Ajan: Claude
**Görev(ler):** F1-01, F1-02, F1-03, F1-04
**Yapılanlar:**
- Kullanıcı temel kararları verdi: rol = kampanya müdürü (K-004), ton = hafif hiciv (K-005), platform = tarayıcı HTML/CSS/vanilla JS (K-006), mekanik = kart/karar, 1 tur = 1 hafta (K-007). Hepsi "Onaylandı".
- GDD v0.1: Künye (tür, platform, ton) ve Bölüm 3 (oyuncunun rolü) işlendi.
- AGENTS.md Bölüm 6: teknik kurallar artık öneri değil, K-006'ya bağlı.
**Değişen dosyalar:** docs/KARARLAR.md, docs/YOL_HARITASI.md, docs/GDD.md, AGENTS.md, docs/DEVIR.md
**Yarım kalan / bilinen sorunlar:** K-003 (hayali evren) hâlâ "Önerildi", kullanıcıya açıkça soruldu. F1-05, F1-06, F1-07 açık.
**Yapılan varsayımlar:** Yok.
**Sıradaki adım:** F1-07 görsel stil moodboard'u (Gemini) ile F1-05 kazanma/kaybetme koşulları ve F1-06 oturum süresi (Claude + Kullanıcı) paralel yürüyebilir; farklı dosyalara dokunuyorlar.
**Öneriler (kapsam dışı fikirler):** —

---

### 2026-11-30 — Ajan: Gemini
**Görev(ler):** F0-03
**Yapılanlar:**
- Antigravity'de proje klasörü açıldı; `AGENTS.md`, `GEMINI.md` ve `.agent/rules/proje-kurallari.md` kurallarının oturum başında otomatik yüklendiği doğrulandı.
- `.agent/workflows/oturum-baslat.md` iş akışının `/oturum-baslat` komutuyla çalıştığı doğrulandı.
- `YOL_HARITASI.md`'de `F0-03` tamamlandı (`[x]`) olarak işaretlendi; Faz 0 — Kurulum tamamlandı.
**Değişen dosyalar:** docs/YOL_HARITASI.md, docs/DEVIR.md
**Yarım kalan / bilinen sorunlar:** Henüz kod yok. Faz 1 kararları (`K-003`…`K-007`) `KARARLAR.md`'de "Önerildi" durumunda, kullanıcı onayı bekliyor.
**Yapılan varsayımlar:** Yok (önceki nottaki `.agent/rules/` ve `.agent/workflows/` varsayımı doğrulandı).
**Sıradaki adım:** F1-01…F1-06 temel kararların onaylanması — önerilen sahip: Kullanıcı (öneriler hazır: `KARARLAR.md`, destek: Claude); ardından F1-07 (3 alternatif moodboard) — önerilen sahip: Gemini.
**Öneriler (kapsam dışı fikirler):** —

---

### 2026-11-30 — Ajan: Claude
**Görev(ler):** F0-01, F0-02
**Yapılanlar:**
- Ortak kural dosyası `AGENTS.md` oluşturuldu; `GEMINI.md` ve `CLAUDE.md` buna yönlendiriyor.
- Antigravity için `.agent/rules/proje-kurallari.md` (her zaman açık) ve iş akışları eklendi: `/oturum-baslat`, `/oturum-bitir`, `/karar-kaydet`.
- `docs/` altına GDD taslağı, yol haritası, karar günlüğü, devir notları ve prompt kütüphanesi eklendi.
**Değişen dosyalar:** AGENTS.md, GEMINI.md, CLAUDE.md, .agent/**, docs/**, README.md
**Yarım kalan / bilinen sorunlar:** Henüz kod yok. Faz 1 kararları (K-003…K-007) "Önerildi" durumunda, kullanıcı onayı bekliyor.
**Yapılan varsayımlar:** Antigravity'nin çalışma alanı kurallarını `.agent/rules/`, iş akışlarını `.agent/workflows/` altından okuduğu varsayıldı. F0-03'te doğrulanmalı.
**Sıradaki adım:** F0-03 (Antigravity'de doğrulama: Kullanıcı + Gemini), ardından F1-01…F1-04 kararları — önerilen sahip: Kullanıcı (öneriler hazır: KARARLAR.md)
**Öneriler:** —
