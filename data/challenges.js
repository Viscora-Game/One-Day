// Nişanlar (meydan okumalar, K-041) — sonlardan ayrı hedefler. Son ekranında denetlenir.
// Alanlar: id · icon (main.js MEDAL_ICONS) · title / text (TR; EN: data/i18n/en.js CHALLENGES[id])
//   check(s, meta): oyun bittiğinde (s.ending dolu) kazanıldı mı · meta: oyunlar arası bilgi { rivalsBeaten: [] }
//   goal(meta): (isteğe bağlı) oyunlar arası hedeflerde ilerleme [şimdiki, hedef]
// Fikirler: Gemini fikir turu (DEVIR 2026-12-02), seçim/uyarlama: Claude.
import { isWin } from '../src/engine.js';
import { ledgerEntries } from './ledger.js';

const atElection = (s) => s.vote != null;           // seçim gecesine ulaşıldı (erken son değil)
const CABINET = ['necla', 'general', 'baran', 'nurten', 'yildiz', 'prof'];

export const CHALLENGES = [
  { id: 'sifir-kriz', icon: 'seal', title: 'Sıfır Kriz',
    text: 'Hiç kriz yaşamadan ve tek bir uyarı almadan seçimi kazan.',
    check: (s) => isWin(s.ending) && !s.crisisSeen && !Object.keys(s.warnedAt || {}).length },
  { id: 'ipte-cambaz', icon: 'scales', title: 'İpte Cambaz',
    text: 'Üç ayrı göstergede uyarı aldığın bir dönemde seçimi kazan.',
    check: (s) => isWin(s.ending) && Object.keys(s.warnedAt || {}).length >= 3 },
  { id: 'burokrasi', icon: 'book', title: 'Bürokrasi Meleği',
    text: 'Necla Hanım\'ın güveni 80 ve üstündeyken, skandal dosyası bomboş seçime gir.',
    check: (s) => atElection(s) && (s.rel.necla ?? 50) >= 80 && !s.counters.scandal },
  { id: 'pazar', icon: 'laurel', title: 'Pazarın Gözdesi',
    text: 'Nurten Teyze\'nin güveni 85, Halk 75 ve üstündeyken seçimi kazan.',
    check: (s) => isWin(s.ending) && (s.rel.nurten ?? 50) >= 85 && s.stats.halk >= 75 },
  { id: 'temiz-sayfa', icon: 'book', title: 'Temiz Sayfa',
    text: 'Söz Defteri\'nde tek bir "Bozuldu" kaydı yokken seçimi kazan.',
    check: (s) => isWin(s.ending) && !ledgerEntries(s).some(e => e.tag === 'broken') },
  { id: 'herkesin-dostu', icon: 'star', title: 'Herkesin Dostu',
    text: 'Kabinedeki herkesin güveni 60 ve üstündeyken seçimi kazan.',
    check: (s) => isWin(s.ending) && CABINET.every(k => (s.rel[k] ?? 50) >= 60) },
  { id: 'zor-gazi', icon: 'star', title: 'Zor Mod Gazisi',
    text: 'Dönemin tamamını zor modda oynayıp seçimi kazan.',
    check: (s) => isWin(s.ending) && s.hardAll === true },
  { id: 'lama-hanedani', icon: 'llama', title: 'Lama Hanedanı',
    text: 'Lama Kral ol, sonra ikinci dönemi de seçim gecesine kadar götür.',
    check: (s) => s.term === 2 && atElection(s) && (s.prevTerms || []).some(p => p.ending === 'H1') },
  { id: 'uc-rakip', icon: 'scales', title: 'Üç Rakip',
    text: 'Oyunlar boyunca üç farklı rakibe karşı seçim kazan.',
    check: (s, meta) => (meta.rivalsBeaten || []).length >= 3,
    goal: (meta) => [Math.min(3, (meta.rivalsBeaten || []).length), 3] },
];

// Bitmiş bir oyunda kazanılan nişanlar (yeni olup olmadığına bakmaz)
export function earnedChallenges(s, meta = {}) {
  return CHALLENGES.filter(c => { try { return !!c.check(s, meta); } catch { return false; } });
}
