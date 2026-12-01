# Karar Günlüğü

**Durumlar:** `Önerildi` (kullanıcı onayı bekliyor) · `Onaylandı` · `Reddedildi` · `Değiştirildi → K-xxx`
**Kural:** Kararlar silinmez; değişirse yeni karar eklenir ve eskisi "Değiştirildi" yapılır.

| No | Tarih | Karar | Gerekçe | Öneren | Durum |
|---|---|---|---|---|---|
| K-001 | 2026-11-30 | Oyun Gemini Antigravity ve Claude birlikte çalışarak geliştirilir; ortak kurallar AGENTS.md'de | İki ajanın aynı bağlamla, çakışmadan çalışması | Kullanıcı | Onaylandı |
| K-002 | 2026-11-30 | Adım adım ilerleme: YOL_HARITASI.md görevleri + DEVIR.md devir notları | Ajanlar arası süreklilik, ilerlemenin izlenmesi | Kullanıcı | Onaylandı |
| K-003 | 2026-11-30 | Evren hayali: gerçek ülke/parti/politikacı/kişi yok | Hukuki & etik risk, Play Store uyumu, tarafsızlık | Claude | Onaylandı |
| K-004 | 2026-11-30 | Oyuncu rolü: hayali bir ülkede kampanya müdürü | Hem stratejik hem anlatısal kararlara alan açar | Claude | Değiştirildi → K-008 |
| K-005 | 2026-11-30 | Ton: hafif hiciv | Eğlenceli, paylaşılabilir; gerçek gruplara değil davranışlara yönelik | Claude | Onaylandı |
| K-006 | 2026-11-30 | Platform: tarayıcı, HTML + CSS + vanilla JS, build yok | En hızlı prototip; Antigravity tarayıcı önizlemesiyle uyumlu | Claude | Onaylandı |
| K-007 | 2026-11-30 | Ana mekanik: tur bazlı kart/karar oyunu (1 tur = 1 kampanya haftası) | Basit çekirdek döngü, içerik ölçeklenebilir | Claude | Değiştirildi → K-014 |
| K-008 | 2026-11-30 | Oyuncu rolü: hayali bir ülkenin lideri; ülkeyi ve halkını yönetir | Kullanıcının oyun vizyonu | Kullanıcı | Onaylandı |
| K-009 | 2026-11-30 | Hikâye odaklı: ana hikâye + birden fazla son | Tekrar oynanabilirlik, anlatı derinliği | Kullanıcı | Onaylandı |
| K-010 | 2026-11-30 | Seçimler kalıcıdır: kararlar bayrak (flag) olarak saklanır, ileride olay/son tetikler | "Seçimlerin önemi olmalı" | Kullanıcı | Onaylandı |
| K-011 | 2026-11-30 | Absürt olaylar: koşullara/rastgeleliğe bağlı tetiklenen absürt olay kartları | Hiciv tonu, sürpriz, paylaşılabilir anlar | Kullanıcı | Onaylandı |
| K-012 | 2026-11-30 | Hedef: ileride native Android olarak Play Store'da yayın; içerik ve teknik kurallar buna göre (AGENTS.md §5–6) | Yayın riskini baştan sıfırlamak | Kullanıcı | Onaylandı |
| K-013 | 2026-11-30 | Native paketleme: web kodu Capacitor ile Android'e sarılır (K-006 geçerli kalır) | Tek kod tabanı; Antigravity önizlemesi korunur | Claude | Değiştirildi → K-017 |
| K-014 | 2026-11-30 | Mekanik: kart/karar oyunu; 4 yıllık görev süresi, 1 tur = 1 ay (~48 tur, ~20–30 dk) | Liderlik temasına kampanya haftası uymuyor | Claude | Onaylandı |
| K-015 | 2026-11-30 | Seçim çerçevesi: oyun beklenmedik bir seçim zaferiyle başlar, görev süresi boyunca ülke yönetilir, hikâye bir sonraki seçim gecesinde (veya erken/alternatif bir sonla) biter | Seçim temasını liderlik oyunuyla birleştirir | Claude | Onaylandı |
| K-016 | 2026-11-30 | Erken sonlar: kararlara göre devrilme, darbe, ölüm, uzaylı kaçırması vb. ile oyun erken bitebilir; önce uyarı + kriz zinciri; anlatım ekran dışı, mizahi, grafik değil | Kararların ağırlığı + absürt ton; PEGI 12 uyumu | Kullanıcı | Onaylandı |
| K-017 | 2026-11-30 | Önce PWA (manifest + service worker, çevrimdışı, yüklenebilir); Play Store'a TWA ile çıkılır; native (Capacitor vb.) sonra değerlendirilir | Uzun test süreci için en hızlı dağıtım; tek kod tabanı | Kullanıcı | Onaylandı |
| K-018 | 2026-11-30 | Kod GitHub reposunda tutulur; test sürümleri GitHub Pages'ten (HTTPS) yayınlanır; uzun test süreci, geri bildirimler GitHub Issues'ta | Sürüm geçmişi, test dağıtımı, PWA için HTTPS | Kullanıcı | Onaylandı |
| K-019 | 2026-11-30 | Görsel stil: **D — Loş Devlet Dairesi & Yağlıboya Hiciv** (koyu, sıcak, yarı-gerçekçi dijital yağlıboya; palet #121417 #1D2126 #C8A24A #8B2635 #4E6E58 #E6E1D6) | Ciddi yüzlü hiciv absürt hikâyeyi güçlendirir; koyu tema mobilde göz yormaz | Gemini (öneri D/E), Kullanıcı | Onaylandı |
| K-020 | 2026-12-01 | Oyun verisi `data/*.js` ES modülleri olarak tutulur (JSON değil); kart koşulları `when(s)` fonksiyonu olabilir. Oyun yerel sunucu veya GitHub Pages üzerinden çalışır (`file://` ile ES modülleri tarayıcıda açılmaz) | Koşullu hikâye kartları için esneklik; build adımı yine yok | Claude | Önerildi |
| K-021 | 2026-12-01 | Geçici adlar: oyun "Bir Gün", ülke "Tuhafya Cumhuriyeti", parti "Lama Partisi", Komşu Krallık elçisi "Kont Kaşarovski" (F2-01'de kesinleşecek) | Prototipin oynanabilmesi için | Claude | Önerildi |
| K-022 | 2026-12-01 | Prototip mekanikleri: 4 istatistik (Halk/Hazine/Düzen/İtibar, 0–100, başlangıç 50); her ay 1 kart; her ay rastgele 1 istatistik −1 yıpranma (halk/düzen ağırlıklı); ≤20'de uyarı kartı, 0'da kriz kartı (tek kurtuluş şansı); seçeneklerde etkilenen istatistik simgesi (yön gizli); oy = istatistikler + bayraklar + Nurten güveni | GDD §6–§10'un ilk uygulaması, simülasyonla dengelendi | Claude | Önerildi |
| K-023 | 2026-12-01 | Dil desteği: Türkçe + İngilizce; cihaz diline göre otomatik (tr → TR, diğer → EN), ayarlardan değiştirilebilir. Yer adları yerelleştirilir (EN: *One Day*, *Republic of Oddavia*, *Llama Party*) | Uluslararası test ve Play Store erişimi | Kullanıcı | Onaylandı |
| K-024 | 2026-12-01 | Service worker "önce ağ, yoksa önbellek" stratejisi kullanır (test sürecinde güncellemeler anında görünsün) | Uzun test süreci (K-018) | Claude | Önerildi |
| K-025 | 2026-12-01 | Uygulama / Play Store ikonu: takım elbiseli, kuşaklı lama (oyun içi lama karakteriyle aynı). Ana dosya `assets/icons/store/icon-master-1024.png` | Oyunun yüzü; küçük boyutta yüksek kontrast, akılda kalıcı | Kullanıcı | Onaylandı |
| K-026 | 2026-12-01 | Tüm görseller `docs/SANAT_REHBERI.md`'ye uyar: tek ışık (soldan pirinç lamba), düz koyu zemin, kısıtlı palet, "ciddi resim + tek absürt detay"; AI slop ret listesi; `tools/art_pipeline.py` ile ton eşleme zorunlu | Kartların aynı tonda kalması, "AI slop" görünümünden kaçınma | Kullanıcı | Onaylandı |
| K-027 | 2026-12-01 | Tekrar oynanabilirlik: sabit hikâye omurgası + değişken kart havuzu; oyunlar arası hafıza (son 2 oyunda görülen rutin/absürt kartlar ¼ ağırlık); duruma/geçmişe göre tepki kartları (ağırlık 3). Hedef: havuz ~150 kart, ardışık oyunlarda tekrar ≤%25 | "Her oynanışta farklı sorular" | Claude (kullanıcı onayladı) | Onaylandı |
| K-028 | 2026-12-01 | Son sayısı hedefi 1.0 için ~30 (v0.8'de 32 — hedef aşıldı): dal başarısızlık sonları, karakter sonları, 2–3 gizli son. Her son simülasyonda ≥%0,5 ulaşılabilir olmalı | Kalite > sayı; galeri angaryaya dönmesin | Claude | Önerildi |
| K-029 | 2026-12-01 | Dal ataması: lama sözü tutulduysa A, Profesör dinlendiyse C, ikisi de yoksa %35 C / %65 B (ışıklar kendiliğinden gelir). Lama sözü maliyeti −15→−12 hazine, teleskop −6→−4 hazine +2 itibar | Dikkatli oyuncunun %94 Dal B'ye düşmesi | Claude | Önerildi |
| K-030 | 2026-12-01 | Denge katsayıları `engine.js FX_SCALE` (halk +0.85/−1.2, hazine +1.15/−0.85, düzen +0.6/−1.5, itibar +0.95/−1.15), `VOTE_BASE=3`, ezici zafer ≥58. Kriz kurtuluşları şartlı (`rescueIf`): darbe → General güveni ≥35, iflas kredisi → itibar ≥20, özür turu / General töreni → hazine ≥15 | Hazine her oyunda çöküyordu (ort. en düşük 9), düzen hiç risk değildi (ort. en düşük 44); ayaklanma/darbe ulaşılamazdı | Claude | Önerildi |
| K-031 | 2026-12-01 | 4. kriz dalı: "Ulusal Maskot Krizi" (Dal D). Dal sırası: lama sözü → A, maskot kabul → D, Profesör → C, yoksa %35 C / %65 B. Portresi gelmemiş karakterler `pending: true` ile Stil D yer tutucusu (`_bekliyor.webp`) gösterir | Kullanıcı onayı; görseller beklenirken içerik ilerlesin | Kullanıcı | Onaylandı |
| K-032 | 2026-12-01 | Geliştirici/yayıncı adı: **CyberCore Interactive**; iletişim: viscoragames@gmail.com (gizlilik politikası, mağaza kaydı, oyun künyesi) | Play Store zorunlu bilgileri | Kullanıcı | Onaylandı |
