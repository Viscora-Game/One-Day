// Karakterler — portreler assets/portraits/<id>.webp
// Tüm isimler hayalidir (AGENTS.md §5).
export const CHARACTERS = {
  necla:    { name: 'Necla Evraktar',        title: 'Kıdemli Danışman' },
  pamuk:    { name: 'Pamuk',                 title: 'Necla Hanım\'ın kedisi' },
  general:  { name: 'Gen. Fırtına Demirdöven', title: 'Ordu Komutanı' },
  baran:    { name: 'Baran Karatlı',         title: 'Hazine Bakanı' },
  nurten:   { name: 'Nurten Teyze',          title: 'Halkın Sesi' },
  yildiz:   { name: 'Yıldız Mikrofon',       title: 'Gazeteci' },
  kasirga:  { name: 'Hikmet Kasırga',        title: 'Muhalefet Lideri' },
  prof:     { name: 'Prof. Gökçen Yıldızgözü', title: 'Bilim Danışmanı' },
  elci:     { name: 'Kont Kaşarovski',       title: 'Komşu Krallık Büyükelçisi' },
  lama:     { name: 'Sayın Lama',            title: 'Ulusal Lama Birliği' },
  koruma:   { name: 'Sarp Kalkan',           title: 'Koruma Şefi' },
  uzayli:   { name: 'Elçi Zıp',              title: 'Ziyaretçi (Gökyüzünden)' },
  vatandas: { name: 'Hüsnü Usta',            title: 'Vatandaş' },
  isinsan:  { name: 'Kâmil Kasa',            title: 'İş İnsanı' },
  spiker:   { name: 'Tufan Haber',           title: 'Ana Haber Spikeri' },
  // Dal D — Ulusal Maskot Krizi (portreler: fal.ai Nano Banana, assets/raw/dal-d-*)
  maskot:   { name: 'Bilmiyorum',            title: 'Ulusal Maskot' },
  reklamci: { name: 'Cem Slogan',            title: 'Reklamcı' },
  ciftci:   { name: 'Hatice Çuval',          title: 'Patates Çiftçileri Sendikası' },
  kurul:    { name: 'Saadet Rozet',          title: 'Maskot Kurulu Başkanı' },
  cocuk:    { name: 'Defne',                 title: 'Mahalleden, 11 yaşında' },
  guvercin: { name: 'Güvercin Milletvekili', title: 'Gruu' },
  // Parti 4 — kullanıcının portre arşivinden (assets/raw/arsiv)
  fare:     { name: 'Mösyö Kemirgen',        title: 'Krallık Peynir Müfettişi' },
  patates:  { name: 'Ziya Yumru',            title: 'Patates Üreticisi' },
  karga:    { name: 'Başdenetçi Kuzgun',     title: 'Sayıştay' },
  zebra:    { name: 'Dr. Çizgili',           title: 'Sağlık Bakanı' },
  rakun:    { name: 'Kaptan Rakun',          title: 'Tuhafya Havayolları' },
  manda:    { name: 'Rıza Manda',            title: 'Hayvancılar Birliği' },
  // Parti 5 — kullanıcının portre sayfaları (assets/raw/arsiv/sayfa-10/11/12)
  manav:    { name: 'Cevdet Turfanda',       title: 'Pazar Esnafı' },
  ogretmen: { name: 'Zeynep Tebeşir',        title: 'Öğretmen' },
  baykus:   { name: 'Yargıç Peçeli',         title: 'Yüksek Mahkeme Başkanı' },
  pabucgaga:{ name: 'Pabuçgaga Bey',         title: 'Protokol Şefi' },
  tilki:    { name: 'Kurye Tilki',           title: 'Posta Genel Müdürü' },
  samur:    { name: 'Reis Samur',            title: 'Liman Başkanı' },
  // Parti 6 — ikinci dönem (assets/raw/arsiv/sayfa-9/10/12)
  kumes:    { name: 'Hayri Kümes',           title: 'Tavukçular Birliği' },
  genc:     { name: 'Can Bekler',            title: 'Yeni Mezun' },
  arsivci:  { name: 'Rüştü Mürekkep',        title: 'Devlet Arşivi Müdürü' },
  gozlemevi:{ name: 'Dr. Leyla Açıölçer',    title: 'Ulusal Gözlemevi' },
  kase:     { name: 'Saniye Kaşe',           title: 'Personel Dairesi Başkanı' },
  // Parti 7 — Gemini'nin yedek sayfası (assets/raw/arsiv/sayfa-13)
  kaplumbaga: { name: 'Müdür Ağırkabuk',     title: 'Yol ve İmar Müdürü' },
  kirpi:    { name: 'Müfettiş Dikenli',      title: 'Vergi Müfettişi' },
  meteoroloji: { name: 'Nimet Parçalıbulut', title: 'Meteoroloji Müdürü' },
  kugu:     { name: 'Bakan Kuğu',            title: 'Kültür Bakanı' },
  // Parti 8 — Gemini'nin yedek sayfaları (assets/raw/arsiv/sayfa-15, sayfa-16)
  ahtapot:  { name: 'Koordinatör Sekizkol',  title: 'Bürokrasi Koordinatörü' },
  tembel:   { name: 'Müdür Uykuzade',        title: 'Pasaport Müdürü' },
  zaman:    { name: 'Sabri Dakik',           title: 'Ulusal Zaman İşleri Müdürü' },
  keci:     { name: 'Temsilci İnatçı',       title: 'Dağ Köyleri Temsilcisi' },
  bukalemun:{ name: 'Elçi Alacalı',          title: 'Gezici Büyükelçi' },
  firinci:  { name: 'Hamdi Usta',            title: 'Ekmek Loncası Başkanı' },
};

export const STATS = {
  halk:   { name: 'Halk',   desc: 'Halkın memnuniyeti' },
  hazine: { name: 'Hazine', desc: 'Devletin kasası' },
  duzen:  { name: 'Düzen',  desc: 'İstikrar ve kamu düzeni' },
  itibar: { name: 'İtibar', desc: 'Uluslararası itibar' },
};
