// Söz Defteri — oyuncunun verdiği sözler, açık dosyalar ve yolda olan kararlar.
// Oyun durumundan türetilir (bayraklar + bekleyen sonuç kartları); yeni durum alanı gerekmez.
// Alanlar:
//   id · who (portre; işlev olabilir) · tag: path (yolda) | open (açık dosya) | kept (tutuldu) | broken (bozuldu)
//   when(s): ne zaman görünür · flag: ayı s.flagAt'ten okunacak bayrak · pending: bekleyen sonuç kartı id'si
//   text: Türkçe metin ({who} = karakter adı, {b} = büyük kriz adı). İngilizce: data/i18n/en.js LEDGER[id]
// İpuçları sonu ele vermez; yalnızca "bu dosya kapanmadı" hissi verir.

const pend = (s, id) => (s.pending || []).some(p => p.id === id);

export const LEDGER = [
  // ── Yolda: birkaç ay içinde sonucu gelecek kararlar ──
  { id: 'uzay', who: 'uzayli', tag: 'path', pending: 'y-uzay', flag: 'uzayTuru',
    text: 'Uzay turundasınız. Ülke sizi bekliyor; galiba.' },
  { id: 'ertele', who: 'general', tag: 'path', pending: 'y-ertele', flag: 'secimErtele',
    text: 'Seçim "teknik nedenlerle" ertelendi. Sandıklar depoda, halk kapıda.' },
  { id: 'balik', who: 'vatandas', tag: 'path', pending: 'y-balik', flag: 'balikta',
    text: 'Balıktasınız. Devleti telefondan yönetiyorsunuz; göl kenarında çekmiyor.' },
  { id: 'pamuk', who: 'pamuk', tag: 'path', pending: 'y-pamuk', flag: 'pamukYardimci',
    text: 'Pamuk Başbakan Yardımcısı. İlk kararnamesi: mama saatleri.' },
  { id: 'robot', who: 'isinsan', tag: 'path', pending: 'y-robot', flag: 'guncelleme',
    text: 'Robot Bakan güncelleniyor… %3. Lütfen cihazı kapatmayın.' },
  { id: 'karantina', who: 'zebra', tag: 'path', pending: 'y-karantina', flag: 'karantina',
    text: 'Sarayda karantinadasınız. Kararnameler kapı altından geçiyor.' },
  { id: 'ekspres', who: 'rakun', tag: 'path', pending: 'y-ekspres', flag: 'ekspreste',
    text: 'Peynir Ekspresi\'ndesiniz. Sonraki durak: bilinmiyor.' },
  { id: 'atasmuze', who: 'karga', tag: 'path', pending: 'y-atas', flag: 'atasMuze',
    text: 'Ulusal Ataş Müzesi açıldı. Müdürlük koltuğu hâlâ boş.' },
  { id: 'cukur', who: 'kaplumbaga', tag: 'path', pending: 'y-cukur', flag: 'cukurTasinma',
    text: 'Saray çukurun dibine taşınıyor. Kutular kolay iniyor.' },

  // ── Çukur, vergi, hava (Parti 7) ──
  { id: 'cukur-muze', who: 'kaplumbaga', tag: 'open', flag: 'cukurMuze', when: s => s.flags.cukurMuze && !s.flags.cukurTasinma,
    text: 'Çukur tarihî ilan edildi. Biletler satılıyor; yara bandı da.' },
  { id: 'cukur-sure', who: 'kaplumbaga', tag: 'open', flag: 'cukurSure', when: s => s.flags.cukurSure && !s.flags.cukurTasinma,
    text: 'Çukur için müdüre dört yıl daha verildi. Çukur daha hızlı.' },
  { id: 'vergi-golge', who: 'kirpi', tag: 'open', flag: 'vergi', when: s => s.flags.vergi === 'golge',
    text: 'Gölge vergisi yürürlükte. Ülke öğlen sokağa çıkıyor.' },
  { id: 'vergi-tuy', who: 'kirpi', tag: 'open', flag: 'vergi', when: s => s.flags.vergi === 'tuy',
    text: 'Lama tüyü vergisi yürürlükte. Lamalar üşüyor.' },
  { id: 'vergi-sikayet', who: 'kirpi', tag: 'open', flag: 'vergi', when: s => s.flags.vergi === 'sikayet',
    text: 'Pazartesi şikâyet vergisi yürürlükte. Herkes salıyı bekliyor.' },
  { id: 'gunesli', who: 'meteoroloji', tag: 'open', flag: 'gunesli', when: s => s.flags.gunesli,
    text: 'Bugün resmen güneşli. Yağmurun haberi yok.' },
  // ── Parti 8 ──
  { id: 'ahtapot-ise', who: 'ahtapot', tag: 'open', flag: 'ahtapot', when: s => s.flags.ahtapot === 'ise',
    text: 'Sekizkol formları imzalıyor. Kimin onayladığı belli değil.' },
  { id: 'ahtapot-bakan', who: 'ahtapot', tag: 'open', flag: 'ahtapot', when: s => s.flags.ahtapot === 'bakan',
    text: 'Bürokrasi Bakanlığı kuruldu. Bakan sekiz kolla çalışıyor.' },
  { id: 'yaz-yarim', who: 'zaman', tag: 'open', flag: 'yazSaati', when: s => s.flags.yazSaati === 'yarim',
    text: 'Ülke yarım saat ileri yaşıyor. Bazı günler iki kez oluyor.' },
  { id: 'alacali', who: 'bukalemun', tag: 'open', flag: 'alacali', when: s => s.flags.alacali === 'ikili',
    text: 'Alacalı iki ittifakı birden sürdürüyor. Perdeler kontrol altında.' },
  { id: 'ekmek-soz', who: 'firinci', tag: 'open', flag: 'ekmek', when: s => s.flags.ekmek === 'soz',
    text: 'Ekmek fiyatı sabit kalacak. Söz verildi; un fiyatının henüz haberi yok.' },
  { id: 'ekmek-tuttu', who: 'firinci', tag: 'kept', flag: 'ekmek', when: s => s.flags.ekmek === 'tutuldu',
    text: 'Ekmek sözü tutuldu. Unun parasını devlet ödedi.' },
  { id: 'ekmek-bozuldu', who: 'firinci', tag: 'broken', flag: 'ekmek', when: s => s.flags.ekmek === 'bozuldu',
    text: 'Ekmek sözü bozuldu. Söz artık bir ekmek tahtası.' },
  { id: 'keci-meclis', who: 'keci', tag: 'kept', flag: 'keciMeclis', when: s => s.flags.keciMeclis,
    text: 'Keçilerin mecliste bir koltuğu var. Vardı; yediler.' },

  // ── Lama sözü ──
  { id: 'lama-kept', who: 'nurten', tag: 'kept', flag: 'llama', when: s => s.flags.llama === 'kept',
    text: '"Her vatandaşa bir lama!" sözü tutuldu. Bakkallar saman satıyor.' },
  { id: 'lama-late', who: 'nurten', tag: 'kept', flag: 'llama', when: s => s.flags.llama === 'late',
    text: 'Lama sözü geç de olsa tutuldu. Nurten Teyze affetti; unutmadı.' },
  { id: 'lama-sticker', who: 'nurten', tag: 'open', flag: 'llama', when: s => s.flags.llama === 'sticker',
    text: 'Lama sözü çıkartmayla geçiştirildi. Çıkartmalar hâlâ buzdolaplarında.' },
  { id: 'lama-broken', who: 'nurten', tag: 'broken', flag: 'llama', when: s => s.flags.llama === 'broken',
    text: '"Hangi lama?" dediniz. Pazarda herkes hatırlıyor.' },

  // ── İlk yıl ──
  { id: 'cember', who: s => s.flags.circle, tag: 'open', flag: 'circle', when: s => !!s.flags.circle,
    text: 'İç çemberiniz: {who}. Kapınızdan ilk o giriyor.' },
  { id: 'prof', who: 'prof', tag: 'open', flag: 'profListened', when: s => s.flags.profListened,
    text: 'Profesöre teleskop bütçesi verildi. Gökyüzü artık izleniyor.' },
  { id: 'maskot', who: 'maskot', tag: 'open', flag: 'maskotKabul', when: s => s.flags.maskotKabul,
    text: 'Ulusal maskot Bilmiyorum Bey oldu. Halk mutlu; patates de.' },
  { id: 'robotbakan', who: 'isinsan', tag: 'open', flag: 'robotBakan', when: s => s.flags.robotBakan && !pend(s, 'y-robot'),
    text: 'Robot Bakan deneme süresinde. Garanti belgesini kimse bulamıyor.' },
  { id: 'cay', who: 'zebra', tag: 'open', flag: 'cayKarari', when: s => s.flags.cayKarari,
    text: 'Grip salgınına resmî tavsiye: "Bol çay için."' },
  { id: 'ekspreshat', who: 'rakun', tag: 'open', flag: 'peynirEkspres', when: s => s.flags.peynirEkspres && !s.flags.ekspreste,
    text: 'Peynir Ekspresi hattı açıldı. Kaptan Rakun bilet kesiyor.' },
  { id: 'atas', who: 'karga', tag: 'open', flag: 'atasKultur', when: s => s.flags.atasKultur && !s.flags.atasMuze,
    text: 'Ataş resmen kültür mirası ilan edildi.' },
  { id: 'seffaf', who: 'karga', tag: 'kept', flag: 'seffaf', when: s => s.flags.seffaf,
    text: 'Sayıştay raporu olduğu gibi yayımlandı. Çekmecede bir şey kalmadı.' },

  // ── Büyük kriz ──
  { id: 'dal', who: s => ({ A: 'lama', B: 'elci', C: 'uzayli', D: 'maskot' }[s.flags.branch]), tag: 'open', flag: 'branch', when: s => !!s.flags.branch,
    text: 'Büyük kriz: {b}.' },
  { id: 'borsa', who: 'baran', tag: 'open', flag: 'lamaBorsa', when: s => s.flags.lamaBorsa === true && s.flags.balonSatti === undefined,
    text: 'Lama Borsası kuruldu. Grafik hep yukarı bakıyor; lamalar da.' },
  { id: 'balon-sat', who: 'necla', tag: 'kept', flag: 'balonSatti', when: s => s.flags.balonSatti === true,
    text: 'Lama hisseleri zirvede satıldı. Hazine gülümsedi.' },
  { id: 'balon-tut', who: 'baran', tag: 'open', flag: 'balonSatti', when: s => s.flags.balonSatti === false,
    text: 'Lama hisseleri satılmadı: "Daha da yükselecek."' },
  { id: 'ihracat', who: 'elci', tag: 'kept', flag: 'lamaIhracat', when: s => s.flags.lamaIhracat,
    text: 'Lama yünü ihracatı başladı. Komşu Krallık kazak örüyor.' },
  { id: 'danisman', who: 'lama', tag: 'open', flag: 'lamaDanisman', when: s => s.flags.lamaDanisman,
    text: 'Sayın Lama danışman koltuğunda. Toplantılarda tükürmüyor; henüz.' },
  { id: 'peynir-diplomasi', who: 'elci', tag: 'open', flag: 'peynirYol', when: s => s.flags.peynirYol === 'diplomasi' && s.flags.peynirAnlasma === undefined,
    text: 'Peynir sınırı için ortak komisyon kuruldu. İlk toplantı: tadım.' },
  { id: 'peynir-sert', who: 'general', tag: 'open', flag: 'peynirYol', when: s => s.flags.peynirYol === 'sert' && s.flags.peynirAnlasma === undefined,
    text: 'Peynir sınırında geçit töreni yapıldı. Komşu Krallık not aldı.' },
  { id: 'peynir-evet', who: 'elci', tag: 'kept', flag: 'peynirAnlasma', when: s => s.flags.peynirAnlasma === true,
    text: 'Peynir anlaşması imzalandı. Ad ortak, tat bizde.' },
  { id: 'peynir-hayir', who: 'elci', tag: 'broken', flag: 'peynirAnlasma', when: s => s.flags.peynirAnlasma === false,
    text: 'Peynir anlaşması reddedildi: "O peynir bizim adımızı taşır."' },
  { id: 'temas', who: 'prof', tag: 'open', flag: 'uzayliTemas', when: s => s.flags.uzayliTemas && s.flags.uzayliDost === undefined,
    text: 'Gökyüzüne cevap gönderildi: "Var."' },
  { id: 'uzayli-dost', who: 'uzayli', tag: 'kept', flag: 'uzayliDost', when: s => s.flags.uzayliDost === true && !pend(s, 'y-uzay'),
    text: 'Uzaylılar sarayda ağırlandı. Ziyaretçi defterine dokunaçla imza attılar.' },
  { id: 'uzayli-saklan', who: 'general', tag: 'broken', flag: 'uzayliDost', when: s => s.flags.uzayliDost === false,
    text: 'Uzaylılardan saklandınız. Onlar da not aldı.' },
  { id: 'maskot-resmi', who: 'maskot', tag: 'kept', flag: 'maskotResmi', when: s => s.flags.maskotResmi === true,
    text: 'Bilmiyorum Bey\'e resmî görev verildi. Kartvizit bastırdı.' },
  { id: 'maskot-cikar', who: 'maskot', tag: 'broken', flag: 'maskotResmi', when: s => s.flags.maskotResmi === false,
    text: 'Maskottan kostümünü çıkarması istendi. Çıkarmadı.' },
  { id: 'maskot-lisans', who: 'reklamci', tag: 'open', flag: 'maskotTicari', when: s => s.flags.maskotTicari === true,
    text: 'Maskotun lisansı satıldı. Yüzü artık deterjan kutularında.' },
  { id: 'maskot-satilmaz', who: 'reklamci', tag: 'kept', flag: 'maskotTicari', when: s => s.flags.maskotTicari === false,
    text: '"Maskot satılık değil." Cem Slogan bunu slogan yaptı.' },
  { id: 'cocuk', who: 'cocuk', tag: 'kept', flag: 'cocukHak', when: s => s.flags.cocukHak,
    text: 'Defne\'ye telif hakkı ve bir bisiklet verildi.' },
  { id: 'ciftci-pay', who: 'ciftci', tag: 'kept', flag: 'ciftciPay', when: s => s.flags.ciftciPay === true,
    text: 'Patates çiftçilerine maskottan pay verildi.' },
  { id: 'ciftci-yok', who: 'ciftci', tag: 'broken', flag: 'ciftciPay', when: s => s.flags.ciftciPay === false,
    text: '"Maskot devletindir." Çiftçiler tarlada toplantı yapıyor.' },
  { id: 'yumru', who: 'patates', tag: 'open', flag: 'yumruYardimci', when: s => s.flags.yumruYardimci,
    text: 'Ziya Yumru maskot yardımcısı oldu. Kendisi doğuştan patates.' },

  // ── Siyaset ──
  { id: 'nurten-aday', who: 'nurten', tag: 'broken', flag: 'nurtenAday', when: s => s.flags.nurtenAday,
    text: 'Nurten Teyze aday oldu. Pazardaki standı sizinkinden kalabalık.' },
  { id: 'koalisyon', who: 'kasirga', tag: 'open', flag: 'koalisyon', when: s => s.flags.koalisyon,
    text: 'Hikmet Kasırga\'ya kapı aralık bırakıldı.' },
  { id: 'rakip', who: s => s.flags.rakip, tag: 'open', flag: 'rakip', when: s => !!s.flags.rakip,
    text: 'Seçimdeki rakibiniz: {who}.' },
  { id: 'vaat-lama', who: 'necla', tag: 'open', flag: 'vaat', when: s => s.flags.vaat === 'lama',
    text: 'Kampanya vaadi: "Herkese bir lama daha!"' },
  { id: 'vaat-is', who: 'necla', tag: 'open', flag: 'vaat', when: s => s.flags.vaat === 'is',
    text: 'Kampanya vaadi: "Daha az vaat, daha çok iş."' },
  { id: 'vaat-tatil', who: 'necla', tag: 'open', flag: 'vaat', when: s => s.flags.vaat === 'tatil',
    text: 'Kampanya vaadi: "Her pazartesi tatil!" Takvimler şimdiden basıldı.' },

  // ── İkinci dönem (K-040) ──
  { id: 'miras', who: 'baran', tag: 'open', flag: 'miras', when: s => !!s.flags.miras && s.flags.mirasOk === undefined,
    text: 'Miras projeniz: {miras}. İnşaat sürüyor; bütçe de.' },
  { id: 'miras-ok', who: 'baran', tag: 'kept', flag: 'mirasOk', when: s => s.flags.mirasOk === true,
    text: '{miras} açıldı. Arkanızda bir eser var.' },
  { id: 'miras-yarim', who: 'yildiz', tag: 'broken', flag: 'mirasOk', when: s => s.flags.mirasOk === false,
    text: '{miras} yarım kaldı. Şimdi bir yürüyüş parkı.' },
  { id: 'ucuncu', who: 'baykus', tag: 'open', flag: 'ucuncu', when: s => s.flags.ucuncu === true,
    text: 'Anayasadaki "iki" kelimesinin üstüne "iki ve fazlası" yazıldı. Yargıç Peçeli not aldı.' },
  { id: 'sinir', who: 'baykus', tag: 'kept', flag: 'ucuncu', when: s => s.flags.ucuncu === false && !s.flags.veliaht,
    text: 'Dönem sınırına uyacağınızı açıkladınız. Veliahtınızı seçmeniz bekleniyor.' },
  { id: 'genc-is', who: 'genc', tag: 'kept', flag: 'gencIs', when: s => s.flags.gencIs,
    text: 'Gençlere ilk iş programı başladı. Can Bekler artık beklemiyor; çoğunlukla.' },
  { id: 'kase-form', who: 'kase', tag: 'open', flag: 'kaseForm', when: s => s.flags.kaseForm,
    text: 'Saniye Kaşe\'nin yeni formu yürürlükte. Necla Hanım bunu unutmadı.' },
  { id: 'veliaht', who: s => s.flags.veliaht, tag: 'open', flag: 'veliaht', when: s => !!s.flags.veliaht,
    text: 'Veliahtınız: {who}. Seçimde sizin yerinize o yarışacak.' },
];

const TAG_ORDER = { path: 0, broken: 1, open: 2, kept: 3 };

// Görünen kayıtlar: önce yolda olanlar, sonra en yeni karar en üstte
export function ledgerEntries(s) {
  const flagAt = s.flagAt || {};
  return LEDGER
    .filter(e => (e.pending ? pend(s, e.pending) : e.when(s)))
    .map(e => ({ ...e, who: typeof e.who === 'function' ? e.who(s) : e.who, m: e.flag ? flagAt[e.flag] : undefined }))
    .filter(e => e.who)
    .sort((a, b) => (a.tag === 'path' ? 0 : 1) - (b.tag === 'path' ? 0 : 1)
      || (b.m ?? 0) - (a.m ?? 0)
      || TAG_ORDER[a.tag] - TAG_ORDER[b.tag]);
}
