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
