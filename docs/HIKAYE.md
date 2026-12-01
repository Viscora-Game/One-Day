# Hikâye, Karakterler ve Sonlar — v0.1 İskelet

> F1-08 çıktısı. Hikâyenin tek doğru kaynağı. Bağlı kararlar: K-008 (lider), K-009 (çoklu son), K-010 (kalıcı seçimler), K-011 (absürt olaylar), K-015 (seçim çerçevesi), K-016 (erken sonlar).
> `[ÜLKE]`, `[PARTİ]` gibi yer tutucular F2-01'de adlandırılacak. Tüm isimler hayalidir; gerçek kişilerle benzerlik olmamalı (AGENTS.md §5).
> Bu belgedeki her şey **öneri** durumundadır; kullanıcı onaylayınca KARARLAR.md'ye işlenir.

---

## 1. Öncül — "Bir gün…"

Sıradan bir vatandaşsın. Arkadaşlarınla şaka olsun diye kurduğunuz **[PARTİ]**'nin tek adayısın; tek vaadin, bir gece yarısı yazılmış "**Her vatandaşa bir lama!**" sloganı.

Seçim haftasında iki büyük adayın kampanyası absürt biçimde çöker:
- Biri canlı yayında yanlışlıkla rakibine oy verdiğini itiraf eder.
- Diğerinin oy pusulasındaki fotoğrafı bir matbaa hatasıyla bir patates fotoğrafıyla değişir.

Protesto oyları sana akar. **Bir gün uyanırsın ve [ÜLKE]'nin lideri sensindir.**
Önünde 4 yıl (48 ay) var. Ya da daha az — kararlarına bağlı.

---

## 2. Ana Karakterler

Her karakter bir **istatistiğe** ve en az bir **sona** bağlıdır. Her birinin oyuncuya **güven** değeri vardır (K-010).

| Karakter | Rol | Kişilik / mizah | Bağlı istatistik | Bağlı sonlar |
|---|---|---|---|---|
| **Necla Evraktar** | Kıdemli danışman, 30 yıllık bürokrat | Her şeyin bir formu var; kaosun içindeki tek düzenli insan. Kuru espri. | Düzen | Rehber karakter; güveni yüksekse kriz zincirlerinde ipucu verir |
| **General Fırtına Demirdöven** | Ordu komutanı | Geçit törenlerine takıntılı, duygusal, alınganlık seviyesi yüksek | Düzen | **E2 Darbe** |
| **Baran Karatlı** | Hazine bakanı | Sonsuz iyimser, her soruna "yeni bir yatırım aracı" bulur | Hazine | **E6 İflas** |
| **Hikmet Kasırga** | Muhalefet lideri, ana rakip | Her şeye karşı; ama gizlice senin ne yapacağını merak ediyor | (Seçim) | Seçim sonları, **E3 Görevden alma** |
| **Yıldız Mikrofon** | Ünlü gazeteci | Skandal kokusunu kilometrelerce öteden alır | Medya / itibar | **E3**, hikâye sonları |
| **Nurten Teyze** | "Halkın sesi" — pazarda tezgâhı olan vatandaş | Ülkenin nabzı; her ay bir yorum yapar | Halk memnuniyeti | **E1 Ayaklanma** |
| **Prof. Gökçen Yıldızgözü** | Bilim danışmanı | Ciddi bilim insanı… ama gökyüzündeki ışıklardan emin | (Absürt zincir) | **E5 Uzaylılar** |
| **Pamuk** | Necla Hanım'ın kedisi | Toplantılara katılır, masadaki kâğıtlara oturur | — | **Gizli son: Kedi lider** |

> Tekrar eden espriler (running gags): **lamalar**, Necla Hanım'ın formları, saray önündeki hiç kapanmayan çukur, General'in geçit töreni talepleri.

---

## 3. Üç Perde (48 ay)

### Perde 1 — "İlk Yıl" (Ay 1–12)
**Amaç:** Oyunu öğret, karakterleri tanıt, oyuncunun yönünü belirleyen ilk büyük kararları al.
- **Ay 1 (öğretici):** Yemin töreni. Her şey ters gider (kürsü çöker, marş yerine reklam müziği çalar). Necla Hanım temel arayüzü anlatır.
- **Anahtar karar 1 — Lama vaadi:** Şaka vaadini tutacak mısın? → `flags.llamaPromise = kept | delayed | broken`
- **Anahtar karar 2 — Kime güveneceksin?** Necla (düzen), Baran (para) ya da General (güç) yakın çevren olur. → ilk güven değerleri
- **Anahtar karar 3 — Basınla ilişki:** Yıldız Mikrofon'a ilk röportaj: dürüst / kaçamak / yasak.
- **Ay 12:** "İlk yıl karnesi" — Nurten Teyze ve ilk büyük kamuoyu yoklaması.

### Perde 2 — "Büyük Kriz" (Ay 13–36)
**Amaç:** Perde 1 kararlarına göre **üç kriz dalından biri** ana hikâye olur (diğerleri küçük yan olaylar olarak sızabilir).

| Dal | Tetikleyen (öneri) | Özet |
|---|---|---|
| **A — Lama Ekonomisi** | Lama vaadi tutulduysa | Lamalar ülkenin ana ihracat ürünü olur; Baran bir "lama borsası" kurar. Balon büyür… |
| **B — Peynir Sınırı** | Uluslararası itibar düşük / General yakın çevredeyse | Komşu ülkeyle sınırın tam üstündeki tarihî peynir fabrikası yüzünden absürt diplomatik kriz |
| **C — Gökyüzündeki Işıklar** | Prof. Yıldızgözü'nü dinlediysen / rastgele düşük olasılık | Geceleri ülkenin üstünde ışıklar. Halk panikte, Profesör heyecanlı. |

Her dalın **kendi hikâye sonları** ve **kendi erken son riski** vardır (A → E6 iflas, B → E8 ilhak / E2 darbe, C → E5 uzaylılar).

### Perde 3 — "Seçime Doğru" (Ay 37–48)
**Amaç:** Geçmiş kararlar geri döner (K-010); seçim kampanyası.
- **Geri dönen olaylar:** Perde 1–2'deki bayraklara göre ("Lama vaadini hatırlıyor musun?", "General hâlâ geçit törenini bekliyor").
- **Hikmet Kasırga'nın kampanyası:** Rakip, oyuncunun en zayıf istatistiğini hedef alır.
- **Canlı yayın tartışması (Ay 46):** Özel kart zinciri; seçim sonucunu etkiler.
- **Ay 48 — Seçim gecesi:** Bölge bölge sonuçlar → seçim sonu veya hikâye sonu.

---

## 4. Son Haritası (GDD §7 ile uyumlu)

| Son | Kategori | Ana tetik |
|---|---|---|
| E1 Halk ayaklanması | Erken | Halk memnuniyeti krizi + Nurten Teyze güveni çok düşük |
| E2 Darbe | Erken | Düzen krizi + General güveni çok düşük (veya General'e fazla güç verildi) |
| E3 Görevden alma | Erken | Skandal bayrakları + Yıldız Mikrofon'un ifşası + Kasırga'nın gensorusu |
| E4 Ölüm | Erken | Güvenlik ihmali bayrakları / belirli absürt kaza zincirleri |
| E5 Uzaylılar kaçırır | Erken / absürt | Dal C'de "ışıklara gitmek" seçimi |
| E6 İflas, ülke satılır | Erken | Hazine krizi (Dal A'da lama balonu patlarsa riski yüksek) |
| E7 İstifa / balıkçılık | Erken | Oyuncunun kendi seçimi (tükenmişlik zinciri) |
| E8 Komşuya ilhak | Erken | Dal B'de itibar çöküşü |
| S1–S4 Ezici zafer / kıl payı / onurlu yenilgi / rezil yenilgi | Seçim | Ay 48 oy hesabı |
| H1 "Lama Kral" | Hikâye | Dal A başarıyla yönetildi, vaat tutuldu |
| H2 "Peynir Barışı" | Hikâye | Dal B diplomasiyle çözüldü |
| H3 "Temas" | Hikâye | Dal C'de uzaylılarla anlaşma (kaçırılmadan) |
| H4 "Seçimi iptal eden lider" | Hikâye (karanlık hiciv) | Otoriter bayraklar birikti; oyuncu seçimi iptal etmeyi seçer — son, bunun bedelini ironik anlatır |
| G1 Kedi lider | Gizli | Pamuk'a ilişkin gizli kart zinciri |
| G2 Zaman döngüsü | Gizli | Belirli bir koşul: "Bir gün uyanırsın ve…" oyun başa sarar, ama bir şey farklıdır |

> **G2 notu:** Repo adı *One Day* ile bağ kurulabilir: oyunun açılış cümlesi ve gizli son aynı cümleyle oynar.

---

## 5. Yazım Kuralları (kısa — ayrıntı F4-01)
- Kart metni kısa: mobil ekranda en fazla ~3 satır soru + seçenek başına 1 satır.
- Her karakterin sesi tutarlı (Necla: resmî ve kuru; General: ünlemli; Baran: aşırı iyimser; Nurten Teyze: halk ağzı, sıcak).
- Mizah sistemlere ve davranışlara yönelik; gerçek parti/kişi/olaylara gönderme yok.
- Ağır sonlar ekran dışında ve ironik (K-016, AGENTS.md §5).

## 6. Açık Sorular
1. Ülke, parti ve rakip adları (F2-01)
2. Oyuncu karakterinin cinsiyeti/adı seçilebilir mi, yoksa nötr "Sayın Lider" mi? (öneri: nötr + isim girme)
3. Kriz dalları tek mi seçilir, yoksa Perde 2'de iki dal birden açılabilir mi? (öneri: tek ana dal + diğerlerinden sızan yan kartlar)
4. Oyunun adı *One Day* mı olacak? (repo adı)

---

## 7. Perde 2 / Dal D: "Ulusal Maskot Krizi" (v0.5 — kullanıcı onayladı, portreler bekleniyor)
Tetik: 8. ay hikâye kartı `x-maskot`'ta patates "Bilmiyorum" kabul edilirse (lama sözü tutulmadıysa) Perde 2 bu dalda geçer. Kartlar: D1 (14), D2 (20), D-cocuk (23), D3 (26), D4-iyi / D4-kriz (32), D5 (38). Başarı: maskota resmî görev + (çiftçiye pay veya çocuğa telif). Sonlar: **H8 Bilmiyorum Zaferi** (başarı + kazanma), **H9 Gruu** (kurulu dağıtma + kaybetme).
| Karakter (geçici ad) | Portre id | Rol |
|---|---|---|
| Maskot Adam ("Bilmiyorum"un içindeki kişi) | `maskot` | Hareketin isteksiz yüzü |
| Reklamcı Cem Slogan | `reklamci` | Maskotu ticarileştirmek ister |
| Sendika Başkanı Hatice Çuval | `ciftci` | Patates çiftçileri; maskotun gerçek sahibi olduğunu iddia eder |
| Maskot Kurulu Başkanı Saadet Rozet | `kurul` | Kurallara takıntılı, seçimi iptal etmek ister |
| Mahalleden Defne (11) | `cocuk` | Maskotu okul ödevi olarak çizen çocuk; telif hakkı ve bisiklet ister |
| Güvercin Milletvekili | `guvercin` | Meclise giren güvercin (x-guvercin) geri döner, rakip maskot olur |
Portre sayfası promptu: `docs/PROMPTLAR.md` §8.

**Arşiv — gelecek fikir:** `assets/raw/boga-arsiv.png` — takım elbiseli boğa ("boğa piyasası"); Lama Borsası'na rakip bir borsa spekülatörü karakteri olarak kullanılabilir.
