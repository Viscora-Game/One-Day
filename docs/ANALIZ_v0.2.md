# Prototip v0.1 → v0.2 Analizi

> Claude, 2026-12-01. Kullanıcı talebi: "görsellerden ana menüye, UI'dan HUD'a detaylı analiz → iyileştir; TR/EN dil desteği, ülkeye göre otomatik dil".
> ✅ = v0.2'de yapıldı · ⏳ = sonraki sürümlere bırakıldı

## 1. Ana menü
| Sorun | Etki | Çözüm |
|---|---|---|
| Dil seçimi yok | Uluslararası test imkânsız | ✅ TR/EN, cihaz diline göre otomatik; başlıkta hızlı TR/EN düğmesi |
| Ayarlar yok (ses, dil, ilerleme sıfırlama) | Kontrol hissi zayıf | ✅ Ayarlar ekranı |
| Başlık görseli durağan | "Canlı" his yok | ✅ Lamba ışığı titremesi + yavaş yakınlaşma (Ken Burns) |
| Jenerik/künye yok | Yayın için gerekli | ✅ Künye satırı |

## 2. Anlatı akışı
| Sorun | Çözüm |
|---|---|
| Perdeler oyuncuya hissettirilmiyor; Perde 2'nin hangi dala girdiği belli değil | ✅ Perde geçiş ekranları (Perde I / II — dal adıyla / III) |
| Giriş ekranı sadece metin | ✅ Giriş arka planında karartılmış başlık görseli |
| Kararların ilişkilere etkisi görünmüyor ("seçimlerin önemi") | ✅ "Kabine Dosyası" paneli: karakter güvenleri, skandal dosyası, güvenlik endişesi, verilen sözler |

## 3. HUD
| Sorun | Çözüm |
|---|---|
| Ay "Yıl 1 · Ay 3" kuru | ✅ Ay adlarıyla takvim etiketi (Yıl 1 · Mart) |
| Masaüstünde seçeneğin üstüne gelince hangi göstergenin etkileneceği HUD'da görünmüyor | ✅ Üzerine gelince/odaklanınca ilgili göstergeler parlıyor |
| Değişim sadece ▲▼ | ✅ Çubukta değişim parlaması (yeşil/kırmızı) |
| Yoklama tek sayı | ✅ Yoklama geçmişi (önceki yoklamalarla karşılaştırma) |

## 4. Kart & seçim hissi
| Sorun | Çözüm |
|---|---|
| Ses yok, dokunma geri bildirimi yok | ✅ WebAudio ile üretilen sesler (mühür, kâğıt, kriz, yoklama, seçim gecesi) — dosya yok, çevrimdışı; mobilde titreşim |
| Kart çıkışı ani | ✅ Mühür → kart masadan kayarak çıkar → yeni kart gelir |
| Metin bir anda beliriyor | ✅ Hızlı daktilo efekti (dokununca tamamlanır) |
| Kriz kartı yeterince dramatik değil | ✅ Kriz sesi + ekran kenarında kırmızı nabız |

## 5. Görseller
| Sorun | Çözüm |
|---|---|
| `vatandas.webp`'de İngilizce "PETITION" yazısı | ✅ Yazı silindi (kâğıt boyandı) |
| Masa/oda hissi zayıf | ✅ Arka planda lamba ışığı + vinyet + ahşap masa gradyanı |
| Son illüstrasyonları portre tekrarı | ⏳ Her son için özel illüstrasyon (görsel kredisi gerekiyor) |
| Karakter ifadeleri tek | ⏳ Karakter başına 2–3 ifade (mutlu/kızgın) |

## 6. Dil desteği (K-023)
- ✅ Dil algılama: kayıtlı tercih → cihaz dili (`tr*` → Türkçe, diğer her şey → İngilizce).
- ✅ Tüm arayüz metinleri `data/i18n/ui.js`; tüm içerik çevirileri `data/i18n/en.js` (kart id'sine göre). Türkçe kaynak metin `data/cards.js`'te kalır; çeviri yoksa Türkçe gösterilir.
- ✅ Yer adları da yerelleştirildi: "Bir Gün" → *One Day*, "Tuhafya Cumhuriyeti" → *Republic of Oddavia*, "Lama Partisi" → *Llama Party*; kelime oyunlu karakter adları İngilizceye uyarlandı.
- Yeni dil eklemek: `data/i18n/<kod>.js` + `ui.js`'e sözlük.

## 7. Sonraki sürümler (⏳)
- Kaydırma (swipe) hareketi · karakter ifadeleri · son illüstrasyonları · müzik
- Denge: E1/E2 nadir; dikkatli oyuncu hep Dal B
- Erişilebilirlik: yazı boyutu ayarı, yüksek kontrast
