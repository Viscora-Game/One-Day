# Seçim Temalı Oyun

Hayali bir ülkede geçen, seçim temalı bir tarayıcı oyunu. **Gemini Antigravity** ve **Claude** ortak çalışmasıyla geliştiriliyor.

## Nereden başlamalı?
- Kurallar: [AGENTS.md](AGENTS.md)
- Son durum: [docs/DEVIR.md](docs/DEVIR.md)
- Görevler: [docs/YOL_HARITASI.md](docs/YOL_HARITASI.md)
- Tasarım: [docs/GDD.md](docs/GDD.md)
- Kararlar: [docs/KARARLAR.md](docs/KARARLAR.md)
- Promptlar: [docs/PROMPTLAR.md](docs/PROMPTLAR.md)

## Çalışma döngüsü
1. Ajanı aç → `/oturum-baslat` (Antigravity) ya da "oturumu başlat" (Claude)
2. Tek görev al → bitir
3. `/oturum-bitir` → DEVIR.md güncellenir
4. Sıradaki görev diğer ajana geçebilir
