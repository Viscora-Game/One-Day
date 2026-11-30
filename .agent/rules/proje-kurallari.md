---
trigger: always_on
description: Seçim temalı oyun projesinin temel çalışma kuralları (ayrıntılar AGENTS.md'de)
---

# Proje Kuralları (özet)

Tam kurallar: `AGENTS.md` — her oturumda oku.

1. Oturum başında sırayla oku: `docs/DEVIR.md`, `docs/YOL_HARITASI.md`, `docs/GDD.md`, `docs/KARARLAR.md`.
2. Bu projede **Claude** da çalışıyor. Sahibi Claude olan `[~]` görevlere/dosyalara dokunma; başkasının işini okumadan üzerine yazma.
3. Her oturumda `YOL_HARITASI.md`'den **tek görev** al: başlarken `[~] Gemini`, bitince `[x]`.
4. Tasarımı değiştiren her karar `docs/KARARLAR.md`'ye yazılır; kullanıcı onayı yoksa durum "Önerildi".
5. Oyun her adım sonunda çalışır halde kalmalı.
6. Kapsam dışı özellik/kütüphane ekleme; öneriyi DEVIR.md "Öneriler"e yaz.
7. Evren hayali: gerçek parti, politikacı, logo, ülke yok. Siyasi tarafsızlık.
8. Oturum sonunda `docs/DEVIR.md` güncellenir — atlanamaz.
