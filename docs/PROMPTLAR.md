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
