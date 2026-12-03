# Portre Arşivi Değerlendirmesi

> Kullanıcının ürettiği 8 portre sayfası (48 portre) — 2026-12-01, Claude değerlendirdi.
> Ham sayfalar: `assets/raw/arsiv/sayfa-1..8.jpg` · kesilmiş hücreler: `assets/raw/cells/sayfa-N-rXcY.png` (`tools/crop_sheet.py`).
> Ölçüt: `docs/SANAT_REHBERI.md` §2–3 ve `AGENTS.md` §5.

## ✅ Oyuna eklenenler (Parti 4)
| Hücre | Karakter | Neden |
|---|---|---|
| sayfa-4 r0c1 | `fare` Mösyö Kemirgen — Krallık Peynir Müfettişi | Smokin + peynir: Peynir dalına doğal uyar, tek imza detay |
| sayfa-4 r1c1 | `patates` Ziya Yumru — Patates Üreticisi | Maskot dalının "gerçek patates" rakibi; çok komik ve ciddi |
| sayfa-6 r1c2 | `karga` Başdenetçi Kuzgun — Sayıştay | Makam zinciri; bürokrasi hicvine birebir |
| sayfa-7 r0c0 | `zebra` Dr. Çizgili — Sağlık Bakanı | Temiz, okunur; sağlık kartlarına konuşmacı |
| sayfa-6 r0c1 | `rakun` Kaptan Rakun — Tuhafya Havayolları | Jenerik pilot nişanı, gerçek amblem yok |
| sayfa-7 r0c2 | `manda` Rıza Manda — Hayvancılar Birliği | Huysuz ifade, köy/hayvancılık kartları |

## 🗃 Yedekte (ileride kullanılabilir)
| Hücre | Fikir | Not |
|---|---|---|
| sayfa-1 (aşçılar) r0c1 aslan aşçı | Saray aşçısı | Stil daha parlak/pürüzsüz; ton eşleme gerekir |
| sayfa-6 r1c1 su samuru hemşire, sayfa-7 r1c1 dişi aslan hemşire | Hastane kartları | Kâğıttaki çizim sorun değil |
| sayfa-7 r0c1 köpek pilot | Rakun'a alternatif | — |
| sayfa-7 r1c5 güvercin | Mevcut güvercinin alternatifi | Rozette küçük sahte yazı var, boyanmalı |
| `assets/raw/boga-arsiv.png` | Borsa spekülatörü "Boğa" | Lama Borsası'na rakip |
| sayfa-8 (karikatür sayfası) | — | Stil çizgi roman/karikatür, Stil D'den ayrışıyor; yalnızca referans |

## ❌ Kullanılamaz — ve neden (tekrar üretilmesin)
| Sayfa / hücre | Sorun | Kural |
|---|---|---|
| sayfa-2 (futbol) tümü | Gerçek markalar (Nike logosu, Adidas, Şampiyonlar Ligi yıldızlı top), gerçek takım formalarına benzeyen renkler, ünlü bir futbolcuya benzeyen yüz | §5 marka/gerçek kişi |
| sayfa-4 r0c0 | **Gerçek, tanınmış bir kişiye çok benziyor** | §5 gerçek kişi — kesinlikle kullanılmaz |
| sayfa-5 (kafiye, mantilla, matador, kraliyet) tümü | Ulusal/etnik/dinî kıyafet stereotipleri, kutsal kitap çağrışımı, gerçek bayrak renkli kuşak | §5 siyasi tarafsızlık, ayrımcılık yok |
| sayfa-1 r0c0 | Yakada gerçek bir bayrağın renkleri | §5 bayrak |
| sayfa-3 (uzaylılar) çoğu | Parlayan küre/kristal/bitki (hâle efekti), madalyonda sahte yazı, fantastik konsept sanat tarzı | SANAT_REHBERI §3 |
| sayfa-6 r0c0 | Pipo (tütün) — PEGI riski | §5 yaş derecelendirmesi |
| sayfa-6 r1c0, sayfa-7 r1c0 | Rozette/kuşakta bozuk sahte yazı, bayrak renkli kuşak | SANAT_REHBERI §3 |
| sayfa-8 r1c1 | Defterde sahte yazı ("CBEESE") | SANAT_REHBERI §3 |

## Gelecek üretimler için not
Promptta mutlaka: *"No text, no letters, no flags, no national costumes, no real brands or logos, no tobacco, no glowing objects, fictional character not resembling any real person"* — bkz. SANAT_REHBERI §4 ana prompt bloğu.

---

## Parti 5 adayları — `sayfa-9.jpg`, `sayfa-10.jpg` (2026-12-01, kullanıcı ekledi; görsel hakkı yenilenince kullanılacak)
> Hücreler: `assets/raw/cells/sayfa-9-rXcY.png`, `sayfa-10-rXcY.png`. Stil D ile uyumlu (soldan pirinç ayaklı lamba, düz koyu zemin — Nurten portresiyle aynı aile). Çoğu yarım/üç çeyrek boy: oyuna alırken **baş-omuz karesine kırpılmalı** ve `tools/art_pipeline.py` ile ton eşlenmeli.

| Hücre | Durum | Fikir | Not |
|---|---|---|---|
| sayfa-10 r0c1 manav (domates + maydanoz) | ✅ Hazır | Pazar esnafı — domates fiyatı, Nurten'in pazar dünyası | En güçlü aday; tek imza detay (domates) |
| sayfa-10 r1c1 öğretmen (karatahta, bitki çizimi) | ✅ Hazır | Eğitim kartları / Eğitim Bakanı | Tahtada yazı yok |
| sayfa-9 r0c2 çiftçi (yumurta sepeti, çapa) | ✅ Hazır | Tavukçular / yumurta fiyatı, köy kartları | Hatice'den (patates sendikası) farklı karakter |
| sayfa-9 r1c2 zayıf genç (kollar kavuşturulmuş) | ✅ Hazır | İşsiz genç / öğrenci — gençlik kartları | — |
| sayfa-9 r0c0 boksör (kask, eldiven) | 🟡 Küçük rötuş | Spor Federasyonu / "münazara yerine boks maçı" absürt kartı | Eldiven bileğinde yazıya benzer izler → boyanmalı |
| sayfa-10 r0c0 temizlik işçisi (yelek, süpürge) | 🟡 Küçük rötuş | Belediye işçisi — grev / çöp krizi kartları | Göğüsteki küçük yazılı rozet boyanmalı |
| sayfa-10 r1c0 bürokrat kadın (dolma kalem, form) | 🟡 Rötuş şart | Personel Dairesi başkanı — Necla'nın rakibi | Yaka kartında **okunabilir yazı** var (§3 ret listesi) → boyanmalı |
| sayfa-9 r0c1 sporcu kadın (direnç bandı, su şişesi) | 🟡 Dikkat | "Ulusal Sabah Sporu" absürt kartı / Spor Bakanı | Stok-fotoğraf yüzü (§3); ton eşleme sonrası diğerlerinin yanında kontrol edilmeli |
| sayfa-9 r1c1 kilolu adam (oturuyor) | 🟡 Dikkat | Nötr vatandaş / sendika temsilcisi | **Görünüş üzerinden espri yapılmaz**; yalnızca rolüyle kullanılır |
| sayfa-9 r1c0 evsiz adam (karton, teneke kutu) | 🟡 Dikkat | Konut / ekonomik kriz kartı — oyuncunun yardım edebildiği taraf | **Asla espri hedefi olmaz** (hiciv sistemlere yönelik, §5); saygılı kullanım |
| sayfa-10 r0c2 subay (madalyalar, kanatlı rozet) | ❌ Kullanılmaz | — | Kırmızı yaka armaları + meşe yaprakları + kanatlı brövet **gerçek bir ordunun general nişanlarını** andırıyor (§5 gerçek nişan); ayrıca General zaten var |
| sayfa-10 r1c2 din adamı (yaka, haç, kitap) | ❌ Kullanılmaz | — | Gerçek bir dine ait kıyafet ve sembol (§5 siyasi/dinî tarafsızlık) |

---

## ✅ Parti 5 — oyuna eklenenler (2026-12-02)
> Yeni sayfalar: `sayfa-11.jpg` (yaşlı arşivci/kil tablet, gelincik pilot, pabuçgaga, kimyager, samur denizci/havuç, baykuş) ve `sayfa-12.jpg` (aynı kadronun ikinci versiyonu: kitaplı yaşlı, tilki pilot, ibis, usturlaplı bilim insanı, samur/şalgam, baykuş). `sayfa-9-duz.jpg`: sayfa-9'un düz/çizgi roman versiyonu — Stil D'den ayrıştığı için yalnızca arşiv.

| Hücre | Karakter (`id`) | Not |
|---|---|---|
| sayfa-10 r0c1 | `manav` Cevdet Turfanda — Pazar Esnafı | Domates; Nurten'in pazar dünyası |
| sayfa-10 r1c1 | `ogretmen` Zeynep Tebeşir — Öğretmen | Karatahta (yazı yok) |
| sayfa-12 r1c2 | `baykus` Yargıç Peçeli — Yüksek Mahkeme Başkanı | Kadife cüppe + jenerik arma madalyonu |
| sayfa-11 r0c2 (rötuşlu) | `pabucgaga` Pabuçgaga Bey — Protokol Şefi | Yakadaki **devedikeni rozeti (İskoçya ulusal sembolü) boyandı** → `cells/sayfa-11-r0c2-temiz.png` |
| sayfa-12 r0c1 | `tilki` Kurye Tilki — Posta Genel Müdürü | Gelincik versiyonu (sayfa-11) göğüs bandında sahte yazı olduğu için seçilmedi |
| sayfa-12 r1c1 | `samur` Reis Samur — Liman Başkanı | Şalgam çizimi; kol rozeti jenerik |

**Yedekte:** sayfa-12 r0c0 kitaplı yaşlı adam (arşivci / tarihçi — sayfa-11'deki kil tablet gerçek bir yazı sistemine benzediği için kitaplı versiyon tercih edilmeli), sayfa-12 r1c0 usturlaplı bilim insanı (Dal C "gökyüzü" kartları için), sayfa-11/12 r0c2 ibis (yaka rozeti boyanmalı), sayfa-9 çiftçi ve genç (hazır).

## ✅ Parti 6 — ikinci dönem (2026-12-02)
> Mevcut arşiv hücrelerinden, yeni üretim yok. Baş-omuz kırpma + `art_pipeline.py` 0.35.

| Hücre | Karakter (`id`) | Not |
|---|---|---|
| sayfa-9 r0c2 | `kumes` Hayri Kümes — Tavukçular Birliği | Yumurta sepeti + çapa |
| sayfa-9 r1c2 | `genc` Can Bekler — Yeni Mezun | Saygılı kullanım: hiciv iş ilanlarına/sisteme, gence değil |
| sayfa-12 r0c0 | `arsivci` Rüştü Mürekkep — Devlet Arşivi Müdürü | Kitaplı versiyon; yakadaki kitap iğnesinde okunur yazı yok |
| sayfa-12 r1c0 | `gozlemevi` Dr. Leyla Açıölçer — Ulusal Gözlemevi | Usturlap |
| sayfa-10 r1c0 (rötuşlu) | `kase` Saniye Kaşe — Personel Dairesi Başkanı | Yaka rozetindeki okunur yazı ("Bronb") düz plakaya boyandı → `cells/sayfa-10-r1c0-temiz.png` |

**Hâlâ yedekte:** boksör, temizlik işçisi (küçük rötuş), sporcu kadın, kilolu adam, evsiz adam (dikkat notları yukarıda).

---

## 🗃 Yedek Sayfa 13 — `assets/raw/arsiv/sayfa-13.jpg` (2026-12-02, Gemini üretti — kesilmeye hazır)
> 1264×848 px, 3×2 siyah ayraçlı kare ızgara, soldan pirinç lamba, düz koyu kömür zemin (Stil D). AI slop kontrolü yapıldı: yazı/bayrak/marka/parlama yok, eller ve gözler temiz. Claude `tools/crop_sheet.py` + `tools/art_pipeline.py` ile istediklerini kesip oyuna alabilir.

| Hücre | Durum | Önerilen karakter & rol | Hikâye / espri bağı |
|---|---|---|---|
| sayfa-13 r0c0 | ✅ Hazır | **Saray Başaşçısı** (pirinç kepçe) | Salı Çorbası Yasası, saray ziyafetleri, yemek bütçesi |
| sayfa-13 r0c1 | ✅ Hazır | **Meteoroloji Müdürü** (kapalı şemsiye + güneş iğnesi) | Yağmur vergisi, resmî güneşli gün ilanı, lama otlakları kuraklık |
| sayfa-13 r0c2 | ✅ Hazır | **Demiryolları / İstasyon Şefi** (pirinç cep saati) | Peynir Ekspresi, 2. dönem metro miras projesi, gecikme/grev kartları |
| sayfa-13 r1c0 | ✅ Hazır | **Kirpi Vergi Müfettişi** (yuvarlak pirinç gözlük) | Vergi denetimi, bütçe açığı, lama vergisi ("dikenli memur") |
| sayfa-13 r1c1 | ✅ Hazır | **Kaplumbağa Yol & İmar Müdürü** (boş plan rulosu) | Saray önündeki hiç kapanmayan çukur (running gag!), imar/yol kartları |
| sayfa-13 r1c2 | ✅ Hazır | **Kuğu Kültür & Sanat Bakanı** (pirinç opera dürbünü) | Kültür bütçesi, ulusal marş yarışması, "lama heykeli sanat mı?" |

---

## 🗃 Yedek Sayfa 14 — `assets/raw/arsiv/sayfa-14.jpg` (2026-12-02, Gemini üretti — kesilmeye hazır)
> 1264×848 px, 3×2 siyah ayraçlı kare ızgara, Stil D. AI slop kontrolü yapıldı: yazı/bayrak/marka/parlama yok.

| Hücre | Durum | Önerilen karakter & rol | Not / Hikâye bağı |
|---|---|---|---|
| sayfa-14 r0c0 | ✅ Hazır | **Saray Berberi** (pirinç makas) | "Liderin saç modeli krizi", ulusal bıyık modası |
| sayfa-14 r0c1 | ✅ Hazır | **Kütüphane Başmemuru** (deri ciltli kitap, zincirli gözlük) | 2. dönem Kütüphane miras projesi *(topuzu hafif Necla'yı andırabilir, yan yana kontrol önerilir)* |
| sayfa-14 r0c2 | ✅ Hazır | **İtfaiye Şefi** (pirinç kenarlı kask) | Yangın/afet kartları *(saçı hafif Yıldız'ı andırabilir, kask ve ceketle ayrışıyor)* |
| sayfa-14 r1c0 | ✅ Hazır | **Kunduz Baraj & Enerji Mühendisi** (pirinç pergel) | Elektrik kesintisi, baraj/enerji krizi |
| sayfa-14 r1c1 | ✅ Hazır | **Porsuk Maden Sendikası Lideri** (sönük pirinç fener) | Maden, yeraltı metrosu, işçi grevi |
| sayfa-14 r1c2 | ✅ Hazır | **Pelikan Gümrük Müdürü** (damga/kaşe) | Gümrük, lama ithalatı, kaçak peynir *(lamba sağda — keserken yatay çevirip `FLIP_LEFT_RIGHT` ile sola alınabilir)* |

---

## 🗃 Yedek Sayfa 15 — `assets/raw/arsiv/sayfa-15.jpg` (2026-12-03, Gemini üretti — kesilmeye hazır)
> 1264×848 px, 3×2 siyah ayraçlı kare ızgara, 6 panelin tamamında soldan pirinç lamba (Stil D). AI slop kontrolü yapıldı: yazı/bayrak/marka/parlama yok.

| Hücre | Durum | Önerilen karakter & rol | Not / Hikâye bağı |
|---|---|---|---|
| sayfa-15 r0c0 | ✅ Hazır | **Darphane Ustası** (kuyumcu büyüteci + boş altın sikke) | Enflasyon, yeni para basma, lama parası |
| sayfa-15 r0c1 | ✅ Hazır | **Turizm Müdürü** (pirinç pusula) | Tuhafya turizmi, Dünya Lama Fuarı *(saçı hafif Yıldız'ı andırabilir, bordo ceket ve neşeli ifadeyle ayrışıyor)* |
| sayfa-15 r0c2 | ✅ Hazır | **Ulusal Bando Şefi** (orkestra bageti) | General'in geçit töreni bandosu, ulusal marş, reklam müziği skandalı |
| sayfa-15 r1c0 | ✅ Hazır | **Bukalemun Diplomat** (pirinç monokl, adaçayı takım) | Dış politika, ittifaklar, "her tarafa uyan diplomat" hicvi |
| sayfa-15 r1c1 | ✅ Hazır | **Keçi Dağ Köylüleri Temsilcisi** (uzun sakal, kollar kavuşturulmuş) | Dağ yolları, yayla vergisi, "Biz lama değil keçi istiyoruz!" |
| sayfa-15 r1c2 | ✅ Hazır | **Ahtapot Bürokrasi Koordinatörü** (dosya klasörü + dolma kalem) | Çoklu bakanlık bürokrasisi, aynı anda 8 form imzalama |

---

## 🗃 Yedek Sayfa 16 — `assets/raw/arsiv/sayfa-16.jpg` (2026-12-03, Gemini üretti — kesilmeye hazır)
> 1264×848 px, 3×2 siyah ayraçlı kare ızgara, Stil D. AI slop kontrolü yapıldı: yazı/bayrak/marka/parlama yok.

| Hücre | Durum | Önerilen karakter & rol | Not / Hikâye bağı |
|---|---|---|---|
| sayfa-16 r0c0 | ✅ Hazır | **Ulusal Zaman İşleri Müdürü** (masa saati, dişli iğnesi) | Yaz saati uygulaması, Kayıp Salı, G2 zaman döngüsü |
| sayfa-16 r0c1 | ✅ Hazır | **Arkeolog / Müze Müdürü** (antik kil çömlek) | "Saray çukurundan antik lama heykeli çıktı!" |
| sayfa-16 r0c2 | ✅ Hazır | **Ekmek Loncası Fırıncısı** (somun ekmek) | Ekmek fiyatı, bedava ekmek vaadi, temel gıda kartları |
| sayfa-16 r1c0 | ✅ Hazır | **Penguen Kuzey Elçisi** (bordo papyon, kapalı zarf) | Uzak kuzey komşusu, buz dağı diplomasisi |
| sayfa-16 r1c1 | ✅ Hazır | **Geyik Orman & Milli Parklar Bakanı** (tüvit ceket, boynuz) | Orman, çevre, milli park, lama otlakları *(boynuz uçları üst kenara hafif değiyor, doğal duruyor)* |
| sayfa-16 r1c2 | ✅ Hazır | **Tembel Hayvan Pasaport Müdürü** (gözlük + pirinç kaşe) | Pasaport sırası, bürokratik yavaşlık hicvi *(lamba sağda — keserken `FLIP_LEFT_RIGHT` ile sola alınabilir)* |

## ✅ Parti 7 — oyuna eklenenler (2026-12-03)

| Hücre | Karakter (`id`) | Not |
|---|---|---|
| sayfa-13 r1c1 | `kaplumbaga` Müdür Ağırkabuk — Yol ve İmar Müdürü | Çukur zinciri, G6 sonu |
| sayfa-13 r1c0 | `kirpi` Müfettiş Dikenli — Vergi Müfettişi | Yaratıcı vergiler |
| sayfa-13 r0c1 | `meteoroloji` Nimet Parçalıbulut — Meteoroloji Müdürü | Güneşli gün kararnamesi |
| sayfa-13 r1c2 | `kugu` Bakan Kuğu — Kültür Bakanı | Marş, opera |

**Yedekte:** sayfa-13 r0c0 (aşçı), r0c2 (demiryolu); sayfa-14'ün tamamı.

## ✅ Parti 8 — oyuna eklenenler (2026-12-03)

| Hücre | Karakter (`id`) | Not |
|---|---|---|
| sayfa-15 r1c2 | `ahtapot` Koordinatör Sekizkol | Necla Hanım ile form yarışı |
| sayfa-16 r1c2 (çevrildi) | `tembel` Müdür Uykuzade — Pasaport Müdürü | Pasaport sırası, Hız Komisyonu |
| sayfa-16 r0c0 | `zaman` Sabri Dakik — Zaman İşleri | Yaz saati, Kayıp Salı, G2 |
| sayfa-15 r1c1 | `keci` Temsilci İnatçı | Keçi lobisi |
| sayfa-15 r1c0 | `bukalemun` Elçi Alacalı | Çift ittifak |
| sayfa-16 r0c2 | `firinci` Hamdi Usta | Ekmek sözü |

**Yedekte:** sayfa-13 r0c0, r0c2; sayfa-14 (6); sayfa-15 r0c0, r0c1 (Yıldız'a benzeyebilir), r0c2; sayfa-16 r0c1, r1c0, r1c1 (boynuz kesik).

---

## 🎭 Perde Sahneleri — `assets/raw/perde-sayfa-1.png`, `perde-sayfa-2.png` (F5-13, K-046, 2026-12-03, Gemini)
> 2 adet dikey 3×2 Stil D iç mekân/natürmort sayfası (848×1264 px), insan/yazı/bayrak/hâle yok, paneller arası düz kömür ayraç, üst/alt %20 koyu. Kesme ve entegrasyon: Claude (F5-14).
> - **perde-sayfa-1.png (1. dönem):** `r0c0` Perde I İlk Yıl · `r0c1` Dal A Lama Ekonomisi · `r0c2` Dal B Peynir Sınırı · `r1c0` Dal C Gökyüzündeki Işıklar · `r1c1` Dal D Ulusal Maskot Krizi · `r1c2` Perde III Seçime Doğru.
> - **perde-sayfa-2.png (2. dönem):** `r0c0` II. Dönem Perde I Balayı Bitti · `r0c1` II. Dönem Perde II Miras Meselesi · `r0c2` Başkent Metrosu · `r1c0` Lama Heykeli · `r1c1` Ulusal Form Kütüphanesi · `r1c2` II. Dönem Perde III Son Düzlük.
