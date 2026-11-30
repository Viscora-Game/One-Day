# Prompt Kütüphanesi

> Gemini Antigravity veya Claude'a verilecek hazır promptlar. `{...}` alanlarını doldur.
> İşe yarayan promptlar buraya eklenir; tarih ve hangi ajanda denendiği yazılır.

## 0. Standart Başlık (her promptun başına)
```
Önce AGENTS.md'yi, sonra docs/DEVIR.md, docs/YOL_HARITASI.md, docs/GDD.md ve docs/KARARLAR.md'yi oku.
Bu projede Gemini Antigravity ve Claude birlikte çalışıyor; kurallara uy.
Görev: {GÖREV_NO} — {görev adı}
Görevi YOL_HARITASI.md'de kendi adınla [~] olarak işaretle, bitince [x] yap ve DEVIR.md'ye not ekle.
```

## 1. Oturum Başlatma
```
/oturum-baslat
```
(Claude'da: "Oturumu başlat: AGENTS.md'deki okuma sırasını uygula, son durumu özetle ve sıradaki görevi öner.")

## 2. Karar Önerisi (Faz 1)
```
[Standart Başlık] Görev: {F1-xx}
{Konu} için 3 seçenek sun. Her seçenek için: kısa açıklama, oyuna etkisi, geliştirme maliyeti (düşük/orta/yüksek), risk.
Bir öneri yap ve gerekçesini yaz. Kararı KARARLAR.md'ye "Önerildi" olarak ekle; kullanıcı onaylamadan GDD'yi değiştirme.
```

## 3. Kod Görevi (Faz 3+)
```
[Standart Başlık] Görev: {F3-xx}
Sadece bu görevin kapsamındaki dosyaları değiştir. AGENTS.md Bölüm 6'daki teknik kurallara uy.
Bitince oyunun tarayıcıda hatasız açıldığını doğrula. Değişen dosyaları DEVIR.md'de listele.
```

## 4. Olay Kartı Üretimi (Faz 4)
```
[Standart Başlık] Görev: {F4-02}
GDD Bölüm 8'deki şemaya uygun {N} adet kart üret.
Değişkenler: konu={konu}, bölge={bölge}, risk={düşük|orta|yüksek}, ton=GDD'deki ton.
Her kartta 2–3 seçenek; her seçeneğin istatistik etkileri dengeli olsun (hiçbir seçenek açıkça en iyi olmasın).
Gerçek kişi/parti/ülke yok. Çıktıyı data/cards.json'a ekle.
```

## 5. Görsel Üretimi (Faz 5) — Gemini
```
[Standart Başlık] Görev: {F5-xx}
Stil bloğu: {GDD Bölüm 10'daki stil tanımı — onaylanınca buraya kopyalanacak}
Konu: {ör. rakip aday portresi — orta yaşlı, karizmatik, abartılı gülümseme}
Gerçek kişiye benzememeli; gerçek logo/bayrak yok. Çıktı: assets/{klasör}/{dosya}.png
```

## 6. Kod İnceleme — Claude
```
[Standart Başlık] Görev: {F6-02}
Gemini'nin son oturumda değiştirdiği dosyaları (DEVIR.md'ye bak) incele: hata, GDD'ye aykırılık, AGENTS.md kural ihlali.
Bulguları önem sırasıyla listele; düzeltmeleri kullanıcı onayıyla yap.
```

## 7. Oturum Bitirme
```
/oturum-bitir
```

## 8. Gemini — 4. Dal portre sayfası (F5-02b)
**Ekle (referans görseller):** `assets/moodboard/ornek-portre-sayfasi.png` (düzen + stil), `assets/portraits/nurten.webp`, `assets/portraits/baran.webp`

**Gemini'ye verilecek görev:**
```
Önce AGENTS.md ve docs/SANAT_REHBERI.md'yi oku. Görev: F5-02b — 4. kriz dalı için 6 karakterlik portre sayfası.
Ekteki referans görsellerin stilini ve düzenini birebir koru. Aşağıdaki görsel promptunu kullan.
Çıktıyı kırpmadan assets/raw/dal-d-sayfa-1.png olarak kaydet (en az 1200 px genişlik).
SANAT_REHBERI §3 "AI slop" listesine göre kendin kontrol et; bir madde bile tutuyorsa yeniden üret (en fazla 3 deneme, en iyisini kaydet).
Kesme, ton eşleme ve oyuna ekleme işini Claude yapacak — sen sadece ham sayfayı kaydet.
assets/KAYNAKLAR.md'ye bir satır ekle, YOL_HARITASI'nda F5-02b'yi [x] yap ve DEVIR.md'ye not düş.
```

**Görsel promptu (İngilizce — modele olduğu gibi ver):**
```
A character portrait sheet in exactly the same style and layout as the attached reference sheet:
a precise 3 columns by 2 rows grid of six separate, equal-sized square portrait panels separated by
thin straight solid black gutters. No text, no labels, no numbers anywhere.

Every panel: semi-realistic digital oil painting with visible confident brushstrokes and subtle canvas
texture; formal head-and-shoulders state portrait, subject centered, face in the upper third; single warm
brass desk-lamp light from the LEFT, right side in soft shadow; plain dark charcoal background (#121417),
at most one brass floor lamp; palette limited to charcoal, aged brass #C8A24A, burgundy #8B2635,
sage green #4E6E58 and ivory. Deadpan satire: the painting is serious, the subject is slightly absurd.
Each character has exactly ONE signature absurd detail and ONE clear expression.

Panel 1 (top left): a tired middle-aged man wearing a giant brown potato mascot costume, only his face
visible through the hole, completely serious dignified expression.
Panel 2 (top middle): a flamboyant advertising executive with a silk scarf and sunglasses pushed up on his
head, holding a tiny potato-shaped trophy, over-confident smile.
Panel 3 (top right): a sturdy potato farmers' union leader, a strong woman in her fifties with a headscarf
and a burlap sack over her shoulder, stern determined look.
Panel 4 (bottom left): an elderly woman, head of the National Mascot Committee, wearing an enormous
ceremonial rosette, peering suspiciously through half-moon glasses.
Panel 5 (bottom middle): a clever 11-year-old girl from the neighbourhood with a crayon drawing of a potato,
proud and slightly smug expression, school uniform cardigan.
Panel 6 (bottom right): a grey city pigeon standing upright like a statesman, wearing a tiny burgundy
parliamentary badge on its chest, solemn expression.

All characters are fictional and must not resemble any real person. No flags, no real insignia,
no logos, no readable text, no lens flare, no glow halo, no busy background, no plastic-looking skin.
```
