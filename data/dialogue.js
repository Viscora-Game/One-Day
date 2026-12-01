// Kamuoyu yoklaması yorumları — her yıl sonu farklı bir kişi yorum yapar.
// band: high (≥55) | mid (45–55) | low (<45) · trend: up | down (önceki yoklamaya göre ±3) · when(s): koşul
// Aynı oyunda bir satır ve bir konuşmacı tekrar etmez. İngilizce: data/i18n/en.js → POLL[id]
export const POLL_LINES = [
  // ── Yüksek ──
  { id: 'p-h1', band: 'high', who: 'nurten', text: 'Pazarda adın iyi anılıyor evladım. Ama şımarma.' },
  { id: 'p-h2', band: 'high', who: 'spiker', text: 'Son dakika: Lider anketlerde önde! Kasırga stüdyoya uğradı; yüzü pek iyi değildi.' },
  { id: 'p-h3', band: 'high', trend: 'up', who: 'kasirga', text: 'Bu anketlere inanmıyorum. Yine de… biraz kıskandım.' },
  { id: 'p-h4', band: 'high', who: 'baran', text: 'Anketler yükseliyor! Bunu bir yatırım aracına çevirelim: Anket Vadeli İşlemleri!' },
  { id: 'p-h5', band: 'high', who: 'necla', text: 'Memnuniyet formları bu yıl iki kat doldu. Arşivde yer kalmadı. Tebrikler.' },
  { id: 'p-h6', band: 'high', when: s => s.flags.llama === 'kept' || s.flags.llama === 'late', who: 'lama', text: 'Lamalar adına teşekkür ederiz. Saman stokları da teşekkür ediyor.' },
  { id: 'p-h7', band: 'high', who: 'general', text: 'Halk sizi seviyor {lider}! Bunu bir geçit töreniyle kutlayalım mı? Küçük bir tane. Tanklar dahil.' },
  // ── Orta ──
  { id: 'p-m1', band: 'mid', who: 'nurten', text: 'Yarısı seviyor, yarısı söyleniyor. Benim mahalle gibi.' },
  { id: 'p-m2', band: 'mid', who: 'yildiz', text: 'Ülke tam ortadan ikiye bölünmüş. Hangi yarıya ait olduğunuza karar verin {lider}.' },
  { id: 'p-m3', band: 'mid', who: 'vatandas', text: 'Kararsızım. Bir gün "evet" diyorum, ertesi gün domates fiyatına bakıyorum.' },
  { id: 'p-m4', band: 'mid', trend: 'down', who: 'spiker', text: 'Anketlerde hafif düşüş var. Uzmanlar sebebini tartışıyor; biri lamaları suçladı.' },
  { id: 'p-m5', band: 'mid', who: 'necla', text: 'Sonuç yüzde elli civarında. Bürokrasi dilinde bunun karşılığı: "İdare eder."' },
  { id: 'p-m6', band: 'mid', who: 'karga', text: 'Anketi denetledim. Rakamlar doğru. Maalesef.' },
  { id: 'p-m7', band: 'mid', trend: 'up', who: 'nurten', text: 'Geçen yıldan iyisin evladım. Pazarda sesler biraz yumuşadı.' },
  // ── Düşük ──
  { id: 'p-l1', band: 'low', who: 'nurten', text: 'Valla evladım, pazarda seni anan kalmadı.' },
  { id: 'p-l2', band: 'low', who: 'kasirga', text: 'Anket sonuçlarını size çerçeveletip gönderdim. Duvara asarsınız.' },
  { id: 'p-l3', band: 'low', who: 'yildiz', text: 'Bu oranla seçim kazanan son lider… aslında hiç yok. Araştırdım.' },
  { id: 'p-l4', band: 'low', who: 'spiker', text: 'Lider anketlerde dibe vurdu. Stüdyodaki saksı çiçeği bile daha popüler.' },
  { id: 'p-l5', band: 'low', who: 'baran', text: 'Anketler düşüşte ama endişelenmeyin; düşen her grafik bir gün yükselir. Galiba.' },
  { id: 'p-l6', band: 'low', who: 'general', text: 'Askerlerim hâlâ sizi destekliyor. Çoğu. Bazıları. En azından bandocular.' },
  { id: 'p-l7', band: 'low', trend: 'up', who: 'nurten', text: 'Hâlâ az ama geçen yıldan iyi evladım. Domates gibi; yavaş yavaş kızarıyor.' },
  { id: 'p-l8', band: 'low', when: s => s.counters.scandal >= 2, who: 'yildiz', text: 'Dosyalarınız anketlerden daha kalın {lider}.' },
];

export function pickPollLine(s, p, prevP, rng = Math.random) {
  const band = p >= 55 ? 'high' : p >= 45 ? 'mid' : 'low';
  const trend = prevP == null ? null : p - prevP >= 3 ? 'up' : prevP - p >= 3 ? 'down' : null;
  const used = new Set(s.pollLines || []);
  const usedWho = new Set((s.pollLines || []).map(id => POLL_LINES.find(l => l.id === id)?.who));
  const ok = (l, strictWho) => l.band === band && !used.has(l.id) && (!l.trend || l.trend === trend)
    && (!l.when || l.when(s)) && (!strictWho || !usedWho.has(l.who));
  let pool = POLL_LINES.filter(l => ok(l, true));
  if (!pool.length) pool = POLL_LINES.filter(l => ok(l, false));
  if (!pool.length) pool = POLL_LINES.filter(l => l.band === band);
  // Gidişata özel satırlar varsa öncelikli
  const trendy = pool.filter(l => l.trend);
  const list = trendy.length && rng() < 0.6 ? trendy : pool;
  return list[Math.floor(rng() * list.length)];
}
