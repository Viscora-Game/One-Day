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

// Seçim gecesi yorumları — sayım sırasında TV'de değişir.
// phase: open (açılış) | mid (ilk sandıklar) | late (son sandıklar) | end (sonuç)
// lead: you | rival | tie (o anki ekrandaki sonuca göre) · result: big | win | close | lose | rout | surprise
// rival: yalnızca o rakip varken · who: varsayılan spiker · {lider} oyuncu, {rakip} rakibin adı.
// İngilizce: data/i18n/en.js → ELECTION[id]
export const ELECTION_LINES = [
  // ── Açılış ──
  { id: 'e-o1', phase: 'open', text: 'Sayın seyirciler, sonuçlar geliyor!' },
  { id: 'e-o2', phase: 'open', text: 'İyi akşamlar. Sandıklar açılıyor, kahveler soğuyor, stüdyodaki saksı çiçeği de yerini aldı.' },
  { id: 'e-o3', phase: 'open', text: 'Seçim gecesine hoş geldiniz! Bu gece iki kişi uyuyamayacak: {lider} ve {rakip}. Bir de ben.' },
  { id: 'e-o4', phase: 'open', text: 'Canlı yayındayız. Grafik ekibimiz bu yıl ilk kez çubukları doğru renge boyadığını söylüyor.' },
  { id: 'e-o5', phase: 'open', who: 'yildiz', text: 'Sandık başındayım. Sayım başladı; görevlilerden biri şimdiden parmaklarını yetersiz buldu.' },
  { id: 'e-ok', phase: 'open', rival: 'kasirga', text: 'Hikmet Kasırga oyunu kullanırken sandığa döndü ve "Sana da karşıyım" dedi. Sandık yorum yapmadı.' },
  { id: 'e-oi', phase: 'open', rival: 'isinsan', text: 'Kâmil Kasa oy kullanırken sandığı satın almak istedi. Görevliler kibarca reddetti; pazarlık sürüyor.' },
  { id: 'e-og', phase: 'open', rival: 'general', text: 'General oy kullanırken sandığa selam durdu. Görevli de karşılık verdi; ikisi hâlâ öyle bekliyor.' },
  { id: 'e-ol', phase: 'open', rival: 'lama', text: 'Sayın Lama oy pusulasını yedi. Seçim Kurulu uzun bir tartışmadan sonra bunu geçerli oy saydı.' },
  { id: 'e-on', phase: 'open', rival: 'nurten', text: 'Nurten Teyze sandık başında herkese çay dağıtıyor. Kurul bunun yasal olup olmadığını tartışıyor; çay güzelmiş.' },
  // ── İlk sandıklar ──
  { id: 'e-m1', phase: 'mid', lead: 'you', text: 'İlk sandıklar {lider} diyor! Rakip karargâhta kimse konuşmuyor; biri ağlıyor olabilir.' },
  { id: 'e-m2', phase: 'mid', lead: 'you', who: 'necla', text: 'İlk rakamlar iyi. Lütfen henüz sevinmeyin; sevinç formu daha onaylanmadı.' },
  { id: 'e-m3', phase: 'mid', lead: 'rival', text: 'İlk sandıklarda {rakip} önde. Ama bunlar rakibin mahalleleri, daha çok erken.' },
  { id: 'e-m4', phase: 'mid', lead: 'rival', who: 'yildiz', text: 'Saray karargâhındayım. Ortam gergin. Danışmanlardan biri kalemini yemeye başladı.' },
  { id: 'e-m5', phase: 'mid', lead: 'tie', text: 'Başa baş gidiyor! Grafik ekibimiz iki çubuğu birbirinden ayıramadığı için mola istedi.' },
  { id: 'e-m6', phase: 'mid', lead: 'tie', text: 'Fark yüzde birin altında. Stüdyo nefesini tuttu. Ben de. Aslında nefes almam lazım.' },
  { id: 'e-mk', phase: 'mid', lead: 'rival', rival: 'kasirga', text: 'Kasırga karargâhından ilk açıklama: "Önde olmaya da karşıyız ama katlanacağız."' },
  { id: 'e-mg', phase: 'mid', lead: 'you', rival: 'general', text: 'General karargâhında bando sustu. Davulcu davulunu yavaşça yere bıraktı.' },
  { id: 'e-ml', phase: 'mid', lead: 'rival', rival: 'lama', text: 'Lama karargâhında kutlama hazırlığı: saman balyaları sıraya dizildi.' },
  { id: 'e-mi', phase: 'mid', lead: 'you', rival: 'isinsan', text: 'Kâmil Kasa yeniden sayım istedi. Bu sefer parayla değil, oylarla. Kendisi için yeni bir deneyim.' },
  // ── Son sandıklar ──
  { id: 'e-l1', phase: 'late', lead: 'you', text: 'Sandıkların çoğu açıldı ve {lider} önde. Rakip karargâhta ışıklar söndü; elektrik değil, moral.' },
  { id: 'e-l2', phase: 'late', lead: 'you', who: 'yildiz', text: 'Saray önünde kalabalık toplanıyor. Lama kostümlü biri dans ediyor. Bence gerçek lama.' },
  { id: 'e-l3', phase: 'late', lead: 'rival', text: 'Tablo netleşiyor: {rakip} önde. Saray mutfağında biri sessizce bavul hazırlamaya başladı.' },
  { id: 'e-l4', phase: 'late', lead: 'rival', who: 'necla', text: 'İstifa dilekçenizin taslağını hazırladım. Yalnızca ihtimale karşı. Üç nüsha.' },
  { id: 'e-l5', phase: 'late', lead: 'tie', text: 'Son sandıklar kaldı ve hâlâ başa baş! Bu gece bitmeyecek. Kahve söyledim.' },
  { id: 'e-l6', phase: 'late', lead: 'tie', text: 'Fark birkaç oy. Uzmanlar son kararsız seçmenin bir lama olabileceğini söylüyor.' },
  { id: 'e-ln', phase: 'late', lead: 'rival', rival: 'nurten', text: 'Pazarda kutlama başladı bile. Domatesler havada; şimdilik atılmıyor, dağıtılıyor.' },
  // ── Sonuç ──
  { id: 'e-e1', phase: 'end', result: 'big', text: 'Sonuç kesin: {lider} ezici bir zaferle yeniden seçildi! Rakip karargâhta biri hâlâ yeniden sayım istiyor, tek başına.' },
  { id: 'e-e2', phase: 'end', result: 'big', who: 'yildiz', text: 'Saray önündeki kalabalık o kadar büyük ki havai fişekçiler bile sıra bekliyor. Zafer açık ara {lider} için.' },
  { id: 'e-e3', phase: 'end', result: 'win', text: 'Kıl payı ama kazanan belli: {lider}! Grafik ekibimiz bayıldı; ayılınca haber vereceğiz.' },
  { id: 'e-e4', phase: 'end', result: 'win', who: 'necla', text: 'Kazandınız. Tebrik formunu çoktan doldurdum, yalnızca imzanız eksik.' },
  { id: 'e-e5', phase: 'end', result: 'close', text: 'Ve kazanan… {rakip}. Fark çok az. {lider} için en azından onurlu bir gece.' },
  { id: 'e-e6', phase: 'end', result: 'close', text: 'Sonuç açıklandı: {rakip} kazandı. Saray anahtarlarının nerede olduğu soruluyor; kimse bilmiyor.' },
  { id: 'e-e7', phase: 'end', result: 'lose', text: 'Sonuç kesin: {rakip} kazandı. Saray bahçesindeki lama bile başka tarafa bakıyor.' },
  { id: 'e-e8', phase: 'end', result: 'rout', text: 'Bu bir hezimet. {rakip} açık ara kazandı. Ben gülmüyorum. Tamam, biraz gülüyorum.' },
  { id: 'e-e9', phase: 'end', result: 'rout', who: 'yildiz', text: 'Saray önü bomboş. Yalnızca bir güvercin var; o da gitmek üzere.' },
  { id: 'e-s1', phase: 'end', result: 'surprise', text: 'Sonuçlar geldi… ama bu gece bir sürpriz var. Stüdyo sustu. Yönetmen "devam et" diyor; nasıl, bilmiyorum.' },
  { id: 'e-s2', phase: 'end', result: 'surprise', who: 'yildiz', text: 'Seçim Kurulu sonucu iki kez okudu, sonra bir kez daha. Kimse buna hazır değildi.' },
];

// Sonuç türü: oy oranı ve son id'sine göre (beklenmedik sonlarda "sürpriz")
export function electionResult(vote, endId) {
  if (['G2', 'G3', 'G4', 'K1'].includes(endId)) return 'surprise';
  if (vote > 50) return vote >= 58 ? 'big' : 'win';
  if (vote >= 45) return 'close';
  return vote >= 35 ? 'lose' : 'rout';
}

// ctx: { phase, lead?, result?, rival } · used: bu gece kullanılan id'ler (tekrar yok)
export function pickElectionLine(ctx, used = [], rng = Math.random) {
  const ok = (l) => l.phase === ctx.phase && !used.includes(l.id)
    && (!l.rival || l.rival === ctx.rival)
    && (!l.lead || l.lead === ctx.lead) && (!l.result || l.result === ctx.result);
  const pool = ELECTION_LINES.filter(ok);
  if (!pool.length) return null;
  // Rakibe özel satır varsa yarı yarıya öncelikli
  const special = pool.filter(l => l.rival);
  const list = special.length && rng() < 0.5 ? special : pool;
  return list[Math.floor(rng() * list.length)];
}
