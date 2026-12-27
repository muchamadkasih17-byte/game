export type NavTab = 'ringkasan' | 'cerita' | 'teka-teki' | 'bos' | 'ekonomi' | 'skema' | 'aset-3d';

export type BiomeId = 'nusa-mistika' | 'rawa-bakau' | 'kawah-obsidian';

export type PuzzleDifficulty = 'Mudah' | 'Sedang' | 'Sulit' | 'Ekstrem';

export type PuzzleStatus = 'Draf' | 'Uji Coba' | 'Final';

export interface StoryChapter {
  id: string;
  order: number;
  actTitle: string;
  subtitle: string;
  biome: BiomeId | 'prolog';
  biomeLabel: string;
  targetDuration: string;
  synopsis: string;
  keyConflict: string;
  environmentalStorytelling: string;
  sampleDialogue: {
    speaker: string;
    line: string;
    tone: string;
  }[];
  loreFragment: {
    title: string;
    inscription: string;
  };
  notes: string;
}

export interface CharacterArc {
  name: string;
  role: string;
  archetype: string;
  motivation: string;
  flaw: string;
  signatureItems: string[];
  arcStages: {
    stage: string;
    summary: string;
  }[];
}

export interface EndingBranch {
  id: string;
  title: string;
  requirement: string;
  outcome: string;
  rewardUnlock: string;
}

export interface PuzzleItem {
  id: string;
  code: string;
  title: string;
  biome: BiomeId;
  category:
    | 'Mekanik Pelat'
    | 'Navigasi Kompas'
    | 'Manipulasi Cahaya'
    | 'Sinkronisasi Air'
    | 'Simbolik & Lore'
    | 'Fisika Bandul';
  difficulty: PuzzleDifficulty;
  solveMinutes: number;
  status: PuzzleStatus;
  layoutNote: string;
  objective: string;
  steps: string[];
  linkedTraps: string[];
  hints: {
    tier: 1 | 2 | 3;
    currency: 'Gratis' | 'Koin' | 'Permata';
    cost: number;
    text: string;
  }[];
  rewardCoins: number;
  rewardGems: number;
  rewardArtifact?: string;
}

export interface BossPhase {
  phase: 1 | 2 | 3;
  name: string;
  hpRange: string;
  minHp: number;
  maxHp: number;
  arenaChange: string;
  weakPointAngle: 'Depan' | 'Belakang' | 'Atas' | 'Bawah' | 'Samping';
  coreMechanic: string;
  compassInteraction: string;
  transitionTrigger: string;
}

export interface BossMove {
  id: string;
  name: string;
  phase: 1 | 2 | 3;
  damage: number;
  telegraphSec: number;
  activeSec: number;
  recoverySec: number;
  cooldownSec: number;
  dodgeType: 'Gulir Samping' | 'Kait Panjat' | 'Pelat Rune' | 'Tangkis Kompas' | 'Lompat Balok';
  visualCue: string;
  audioCue: string;
  counterWindow: string;
}

export interface BossWeakPoint {
  angle: 'Depan' | 'Samping' | 'Belakang' | 'Atas' | 'Bawah';
  anatomy: string;
  multiplier: number;
  exposureRule: string;
  counterTool: string;
}

export interface EconomyParams {
  coinRewardMultiplier: number;
  gemRewardMultiplier: number;
  upgradeCostMultiplier: number;
  hintCostMultiplier: number;
  secretChestRate: number;
  reviveGemCost: number;
  dailyLoginCoins: number;
  dailyLoginGems: number;
}

export interface EconomySinkItem {
  id: string;
  name: string;
  category: 'Perlengkapan' | 'Petunjuk' | 'Kosmetik' | 'Utilitas';
  currency: 'Koin' | 'Permata';
  baseCost: number;
  maxLevel: number;
  expectedPurchasesPerRun: number;
  impactNote: string;
}

export interface GddState {
  logline: string;
  chapters: StoryChapter[];
  puzzles: PuzzleItem[];
  economyParams: EconomyParams;
  sinkItems: EconomySinkItem[];
}

export const MODEL_SHEET_PATH = '/assets/aistudio/Gemini_Generated_Image_2fa15d6a.jpeg';

export const BIOME_LABELS: Record<BiomeId, string> = {
  'nusa-mistika': 'Nusa Mistika',
  'rawa-bakau': 'Rawa Bakau Kabut',
  'kawah-obsidian': 'Kawah Obsidian',
};

export const BIOME_DESCRIPTIONS: Record<BiomeId, string> = {
  'nusa-mistika':
    'Level 1: The Sunken Sun Temple. Reruntuhan candi batu bertingkat, akar beringin raksasa, kanal air dangkal, serta ruang harta karun berporos cahaya matahari.',
  'rawa-bakau':
    'Level 2: Whispering Mangrove. Jembatan kayu rapuh di atas pasang surut rawa, kabut belerang tipis, dan monumen gema yang hanya merespons getaran Kompas Pusaka.',
  'kawah-obsidian':
    'Level 3: Abyssal Sanctum. Panggung batu vulkanik berurat kristal giok di jantung pulau tempat Krag’thor mengunci Harta Karun Utama selama berabad-abad.',
};

export const CHARACTER_ARCS: CharacterArc[] = [
  {
    name: 'Leo Aris',
    role: 'Protagonis · Arkeolog & Penjelajah',
    archetype: 'Pencari Fakta yang Terbebani Warisan',
    motivation:
      'Menemukan kebenaran di balik hilangnya ayahnya saat memetakan Nusa Mistika dua belas tahun silam.',
    flaw: 'Cenderung terobsesi membuktikan hipotesis sendiri hingga mengabaikan peringatan penduduk pesisir.',
    signatureItems: ['Kompas Pusaka', 'Kait Panjat Baja', 'Parang Rimba', 'Peta Kuno', 'Tas Ransel Lapangan'],
    arcStages: [
      {
        stage: 'Awal (Nusa Mistika)',
        summary:
          'Leo memandang reruntuhan sebagai koleksi artefak yang harus diamankan sebelum diburu kolektor gelap.',
      },
      {
        stage: 'Tengah (Rawa Bakau Kabut)',
        summary:
          'Ia menemukan catatan terakhir sang ayah yang mengungkap bahwa segel kuil tidak menjaga emas, melainkan menahan bencana jurang.',
      },
      {
        stage: 'Klimaks (Kawah Obsidian)',
        summary:
          'Leo harus memilih menggunakan Kompas Pusaka untuk menaklukkan Krag’thor sekaligus memutuskan nasib segel giok tersebut.',
      },
    ],
  },
  {
    name: "Krag'thor",
    role: 'Antagonis Utama · The Abyssal Guardian',
    archetype: 'Penjaga Tragedis Berzirah Kristal',
    motivation:
      'Memenuhi sumpah purba untuk menghalau siapa pun yang berniat memecahkan inti giok dari Harta Karun Utama.',
    flaw: 'Kutukan kristal membuatnya kehilangan ingatan manusiawi sehingga menyerang pelindung maupun perusak tanpa pandang bulu.',
    signatureItems: ['Inti Kristal Dada', 'Zirah Bahu Perunggu Kuno', 'Duri Punggung Giok', 'Ekor Penghancur'],
    arcStages: [
      {
        stage: 'Mitos (Nusa Mistika)',
        summary:
          'Hadir melalui relief batu, cakaran raksasa di gerbang kuil, dan getaran tanah saat Leo mengaktifkan pelat rune pertama.',
      },
      {
        stage: 'Konfrontasi Awal (Rawa Bakau)',
        summary:
          'Bayangan duri punggungnya muncul di balik kabut; ia menghancurkan jembatan keluar guna menguji kelayakan sang penjelajah.',
      },
      {
        stage: 'Penentuan (Kawah Obsidian)',
        summary:
          'Pertarungan tiga fase di mana menghancurkan kristal punggungnya justru mengembalikan kilasan suara penjaga sejati sebelum terlepas dari kutukan.',
      },
    ],
  },
];

export const ENDING_BRANCHES: EndingBranch[] = [
  {
    id: 'pemulihan',
    title: 'Akhir A: Pemulihan Segel Surya',
    requirement: 'Kumpulkan seluruh 3 Artefak Kuno & gunakan Kompas Pusaka saat HP Krag’thor < 10%.',
    outcome:
      'Leo menyelaraskan ulang inti giok Krag’thor tanpa mengambil Harta Karun Utama. Kutukan jurang padam dan sang penjaga kembali tertidur dengan damai di bawah sinar candi.',
    rewardUnlock: 'Mode Ekspedisi Baru+ · Gelar Penjaga Pusaka · 300 Permata Giok',
  },
  {
    id: 'pengorbanan',
    title: 'Akhir B: Jejak yang Tertinggal',
    requirement: 'Kalahkan Krag’thor tanpa membuka seluruh rahasia lore atau gagal menjaga stabilitas pelat akhir.',
    outcome:
      'Krag’thor runtuh, namun retakan kawah melebar. Leo berhasil membawa Peta Kuno dan menyelamatkan arca kecil, lalu mengubur pintu masuk Nusa Mistika selamanya.',
    rewardUnlock: 'Pakaian Penjelajah Senja · 150 Permata Giok',
  },
  {
    id: 'keserakahan',
    title: 'Akhir C: Mahkota Jurang',
    requirement: 'Pecahkan peti Harta Karun Utama sebelum menuntaskan segel ketiga dan kalahkan bos dengan agresi penuh.',
    outcome:
      'Leo meraih seluruh emas dan permata, tetapi kristal giok mulai menjalar pada lengan kanannya. Kompas Pusaka kini menunjuk ke dirinya sendiri.',
    rewardUnlock: 'Kosmetik Zirah Retak Giok · Pembuka Teaser Sekuel',
  },
];

export const INITIAL_LOGLINE =
  'Berbekal Kompas Pusaka dan Peta Kuno warisan ayahnya, arkeolog Leo Aris menembus reruntuhan Nusa Mistika untuk memecahkan teka-teki candi yang tenggelam sebelum raksasa berzirah giok, Krag’thor, bangkit dari Kawah Obsidian.';

export const INITIAL_CHAPTERS: StoryChapter[] = [
  {
    id: 'ch-0',
    order: 1,
    actTitle: 'Babak I · Prolog',
    subtitle: 'Surat dari Teluk Senja',
    biome: 'prolog',
    biomeLabel: 'Dermaga Teluk Senja',
    targetDuration: '12–15 menit',
    synopsis:
      'Leo menerima potongan Peta Kuno dan Kunci Kuil perunggu yang ditemukan nelayan di jaring ikan dekat palung pulau. Tutorial pergerakan dasar, memanjat dengan kait baja, serta membaca jarum Kompas Pusaka berlangsung di gudang pelabuhan saat badai mendekat.',
    keyConflict:
      'Leo harus memutuskan berangkat sebelum badai muson menutup selat selama enam bulan atau kehilangan jejak ekspedisi ayahnya.',
    environmentalStorytelling:
      'Dinding gudang dipenuhi foto ekspedisi 2014, tali rami basah, serta sketsa simbol giok berbentuk mata surya yang sama persis dengan gerbang candi.',
    sampleDialogue: [
      {
        speaker: 'Leo Aris',
        line: 'Jarumnya tidak menunjuk utara. Sejak kunci ini menyentuh kaca kompas, ia selalu menarik ke arah pulau karang itu.',
        tone: 'Penuh curiga, tenang',
      },
      {
        speaker: 'Kapten Darga',
        line: 'Ayahmu juga bilang hal yang sama seminggu sebelum kapalnya tidak pernah kembali, Nak.',
        tone: 'Serak, memperingatkan',
      },
    ],
    loreFragment: {
      title: 'Catatan Sobekan #01',
      inscription:
        'Barang siapa membuka pintu matahari tanpa menimbang bayangannya, ia akan membangunkan batu yang bernapas di dasar air.',
    },
    notes: 'Pastikan transisi sinematik dari gudang ke kapal langsung memperkenalkan tekstur air zamrud khas Nusa Mistika.',
  },
  {
    id: 'ch-1',
    order: 2,
    actTitle: 'Babak II · Bioma 1',
    subtitle: 'Nusa Mistika: The Sunken Sun Temple',
    biome: 'nusa-mistika',
    biomeLabel: 'Nusa Mistika',
    targetDuration: '45–60 menit',
    synopsis:
      'Leo tiba di candi bertingkat yang terbelah oleh kanal air jernih dan jembatan batu. Untuk memasuki Ruang Harta Karun Rahasia, ia harus menonaktifkan jebakan bandul kayu berduri, menyalakan tiga pelat tekan rune, dan mengambil Arca Batu serta Piala Emas sebagai pengimbang altar.',
    keyConflict:
      'Jebakan mekanis kuno masih aktif penuh, sementara koridor bawah tanah mulai terisi air pasang setiap beberapa menit.',
    environmentalStorytelling:
      'Sesuai model sheet produksi: akar beringin memeluk gapura utama yang memancarkan cahaya giok hijau, saluran air melintasi pelataran isometris, dan seberkas cahaya emas jatuh tepat di altar ruang rahasia.',
    sampleDialogue: [
      {
        speaker: 'Leo Aris',
        line: 'Pelat rune ini tidak sekadar membuka pintu. Lihat alurnya—setiap batu menyalurkan getaran turun ke dasar lembah.',
        tone: 'Terpukau, analitis',
      },
    ],
    loreFragment: {
      title: 'Prasasti Gapura Surya',
      inscription:
        'Empat penjuru menatap satu cawan emas. Bila cahaya berhenti di tengah, jembatan bagi sang penjelajah akan terangkat.',
    },
    notes: 'Gunakan tata letak overhead map pada model sheet sebagai acuan jalur looping kembali ke altar pusat (hub-and-spoke).',
  },
  {
    id: 'ch-2',
    order: 3,
    actTitle: 'Babak III · Bioma 2',
    subtitle: 'Rawa Bakau Kabut: Whispering Mangrove',
    biome: 'rawa-bakau',
    biomeLabel: 'Rawa Bakau Kabut',
    targetDuration: '50–65 menit',
    synopsis:
      'Selepas gerbang belakang kuil, Leo menembus hutan bakau berkabut yang menghubungkan Nusa Mistika menuju kawah tengah pulau. Di sini Kompas Pusaka diuji lewat teka-teki gema lonceng, jalur pasang surut, dan penemuan Liontin Giok yang menyimpan pesan terakhir ayah Leo.',
    keyConflict:
      'Kabut membatasi jarak pandang dan mengaburkan peta visual sehingga pemain harus mengandalkan bunyi gema serta penunjuk arah kompas.',
    environmentalStorytelling:
      'Rangka perahu ekspedisi lama tersangkut di akar bakau dengan lentera minyak berkarat, menandakan arah perjalanan yang gagal sebelumnya.',
    sampleDialogue: [
      {
        speaker: 'Rekaman Suara Ayah Leo',
        line: 'Jangan kejar Harta Karun Utama, Leo. Peti itu adalah gembok. Jika kau mendengarku, cari celah di punggung sang penjaga.',
        tone: 'Tersendat, penuh penyesalan',
      },
    ],
    loreFragment: {
      title: 'Jurnal Ekspedisi Hal. 44',
      inscription:
        'Setiap lonceng perunggu yang berbunyi selaras meredam amarah kristal di kawah selama beberapa tarikan napas.',
    },
    notes: 'Tambahkan siluet Krag’thor di kejutan tengah babak tanpa memicu pertarungan penuh agar antisipasi bos terbangun.',
  },
  {
    id: 'ch-3',
    order: 4,
    actTitle: 'Babak IV · Bioma 3',
    subtitle: 'Kawah Obsidian: Abyssal Sanctum',
    biome: 'kawah-obsidian',
    biomeLabel: 'Kawah Obsidian',
    targetDuration: '35–45 menit',
    synopsis:
      'Ruang terakhir berupa amfiteater batu gelap yang diterangi retakan kristal giok. Leo menaklukkan teka-teki pelat pelindung terakhir untuk membuka segel, lalu menghadapi Krag’thor - The Abyssal Guardian demi menentukan akhir petualangan.',
    keyConflict:
      'Arena berubah setiap fase HP Krag’thor: dari dataran terbuka menjadi medan pilar runtuh dan lantai bergetar penuh gelombang rune.',
    environmentalStorytelling:
      'Peti Harta Karun Utama diletakkan di panggung tinggi tepat di belakang punggung Krag’thor, mempertegas kontras visual antara hadiah dan ancaman.',
    sampleDialogue: [
      {
        speaker: 'Krag’thor',
        line: 'KAU MEMBAWA JARUM SURYA... TETAPI APAKAH TANGANMU CUKUP RINGAN UNTUK TIDAK MERAMPAS?',
        tone: 'Menggema seperti batu bergesekan',
      },
      {
        speaker: 'Leo Aris',
        line: 'Aku tidak datang untuk merampas. Aku datang mengakhiri apa yang dimulai ayahku.',
        tone: 'Tegas, bertekad',
      },
    ],
    loreFragment: {
      title: 'Ukiran Altar Terakhir',
      inscription:
        'Hancurkan duri di punggungnya ketika langit bergetar, maka dada sang penjaga akan mengingat sinar matahari pertamanya.',
    },
    notes: 'Berikan jeda kamera dramatis 2 detik saat Harta Karun Utama terbuka untuk memperlihatkan pilihan 3 ending.',
  },
];

export const INITIAL_PUZZLES: PuzzleItem[] = [
  {
    id: 'pz-01',
    code: 'NM-01',
    title: 'Gerbang Gapura & Kunci Kuil',
    biome: 'nusa-mistika',
    category: 'Navigasi Kompas',
    difficulty: 'Mudah',
    solveMinutes: 4,
    status: 'Final',
    layoutNote: 'Pelataran luar gapura masuk yang dipeluk akar beringin besar.',
    objective: 'Temukan arah slot tersembunyi pada gapura utama menggunakan getaran Kompas Pusaka.',
    steps: [
      'Arahkan Leo mendekati dinding berlumut di sisi kiri gapura hingga jarum kompas berputar cepat.',
      'Potong akar tipis menggunakan parang rimba untuk menyingkap lubang kunci perunggu.',
      'Masukkan Kunci Kuil dan putar 180 derajat searah jarum matahari untuk membuka pintu giok.',
    ],
    linkedTraps: ['Dinding Tombak (sisi luar salah tekan)'],
    hints: [
      { tier: 1, currency: 'Gratis', cost: 0, text: 'Perhatikan sisi gapura tempat akar pohon menutupi ukiran hijau.' },
      { tier: 2, currency: 'Koin', cost: 40, text: 'Berdiri di ubin batu pucat lalu tekan tombol pindai Kompas Pusaka.' },
      { tier: 3, currency: 'Permata', cost: 5, text: 'Potong sulur kanan-bawah di samping lentera padam untuk menemukan lubang kunci.' },
    ],
    rewardCoins: 60,
    rewardGems: 2,
  },
  {
    id: 'pz-02',
    code: 'NM-02',
    title: 'Tiga Pelat Rune Ruang Rahasia',
    biome: 'nusa-mistika',
    category: 'Mekanik Pelat',
    difficulty: 'Sedang',
    solveMinutes: 8,
    status: 'Final',
    layoutNote: 'Ruang Harta Karun Rahasia dengan poros cahaya matahari tengah dan tiga ubin giok.',
    objective: 'Nyalakan seluruh tiga pelat tekan rune secara berurutan sebelum cahaya matahari tertutup bayangan.',
    steps: [
      'Dorong balok batu kecil ke pelat barat yang berada paling jauh dari pintu keluar.',
      'Berdiri di pelat timur hingga pilar cahaya berpindah menyentuh simbol pusat.',
      'Lompat ke pelat tengah tepat saat ketiga pola lantai menyala hijau bersamaan.',
    ],
    linkedTraps: ['Pelat Tekan Rune', 'Dinding Tombak'],
    hints: [
      { tier: 1, currency: 'Gratis', cost: 0, text: 'Amati urutan redup lampu ubin dari barat menuju pusat ruangan.' },
      { tier: 2, currency: 'Koin', cost: 60, text: 'Satu balok batu di sudut utara dapat digeser untuk menahan pelat terjauh.' },
      { tier: 3, currency: 'Permata', cost: 8, text: 'Urutan tekan benar: Barat (tahan balok) → Timur → Tengah.' },
    ],
    rewardCoins: 110,
    rewardGems: 4,
    rewardArtifact: 'Arca Batu Penjaga',
  },
  {
    id: 'pz-03',
    code: 'NM-03',
    title: 'Koridor Bandul Kayu Berduri',
    biome: 'nusa-mistika',
    category: 'Fisika Bandul',
    difficulty: 'Sedang',
    solveMinutes: 6,
    status: 'Uji Coba',
    layoutNote: 'Jembatan batu sempit di atas kanal air candi dengan tiga bandul berayun bersilangan.',
    objective: 'Hentikan ayunan bandul kedua dengan kait panjat agar celah aman terbentuk.',
    steps: [
      'Tunggu bandul pertama mencapai titik tertinggi lalu gulir ke bawah pilar perlindungan.',
      'Lempar kait panjat ke tuas kayu di langit-langit untuk mengunci bandul kedua sementara (5 detik).',
      'Lari melewati garis dinding tombak sebelum bandul terlepas kembali.',
    ],
    linkedTraps: ['Bandul Kayu Berduri', 'Dinding Tombak'],
    hints: [
      { tier: 1, currency: 'Gratis', cost: 0, text: 'Bandul memiliki ritme 1-2-1 yang berhenti sejenak di tiap ujung ayunan.' },
      { tier: 2, currency: 'Koin', cost: 60, text: 'Cari cincin perunggu di sisi atas tiang tengah untuk mengaitkan tali.' },
      { tier: 3, currency: 'Permata', cost: 8, text: 'Kunci bandul tengah saat berada di sisi kanan agar ruang lari lurus terbuka.' },
    ],
    rewardCoins: 95,
    rewardGems: 3,
  },
  {
    id: 'pz-04',
    code: 'NM-04',
    title: 'Altar Cermin & Piala Emas',
    biome: 'nusa-mistika',
    category: 'Manipulasi Cahaya',
    difficulty: 'Sulit',
    solveMinutes: 11,
    status: 'Final',
    layoutNote: 'Lantai atas piramida berundak pada peta isometris Nusa Mistika.',
    objective: 'Pantulkan berkas sinar surya ke cekungan Piala Emas untuk mengangkat jembatan utama.',
    steps: [
      'Putar cermin timur sebesar 45 derajat ke arah kanal air tengah.',
      'Tumpahkan air dari saluran bendungan kecil agar permukaan kolam memantulkan cahaya ke cermin barat.',
      'Letakkan Piala Emas pada tumpuan altar saat sinar mencapai intensitas penuh.',
    ],
    linkedTraps: ['Pelat Tekan Rune'],
    hints: [
      { tier: 1, currency: 'Gratis', cost: 0, text: 'Air tenang di tengah halaman bertindak sebagai cermin kedua.' },
      { tier: 2, currency: 'Koin', cost: 80, text: 'Buka pintu air di sisi selatan agar kolam tidak beriak.' },
      { tier: 3, currency: 'Permata', cost: 10, text: 'Arah sudut cermin: Timur ke Selatan-Barat, Barat ke Altar Puncak.' },
    ],
    rewardCoins: 160,
    rewardGems: 6,
    rewardArtifact: 'Piala Emas Surya',
  },
  {
    id: 'pz-05',
    code: 'RB-01',
    title: 'Lonceng Gema Kabut',
    biome: 'rawa-bakau',
    category: 'Simbolik & Lore',
    difficulty: 'Mudah',
    solveMinutes: 5,
    status: 'Uji Coba',
    layoutNote: 'Deretan tiga dermaga bakau yang terselimuti kabut tipis.',
    objective: 'Pukul tiga lonceng perunggu berdasarkan nada rendah ke tinggi mengikuti gema rawa.',
    steps: [
      'Berdiri di dermaga tengah dan dengarkan urutan bunyi dari balik kabut.',
      'Pukul lonceng kiri (nada berat), lalu kanan (sedang), dan terakhir tengah (nyaring).',
      'Jembatan akar akan muncul begitu gema ketiga menghilang.',
    ],
    linkedTraps: ['Pelat Tekan Rune'],
    hints: [
      { tier: 1, currency: 'Gratis', cost: 0, text: 'Ukuran lonceng menunjukkan tinggi rendahnya nada yang dihasilkan.' },
      { tier: 2, currency: 'Koin', cost: 50, text: 'Mulai dari lonceng paling besar di sisi dermaga kiri.' },
      { tier: 3, currency: 'Permata', cost: 6, text: 'Urutan pukul benar: Kiri → Kanan → Tengah.' },
    ],
    rewardCoins: 80,
    rewardGems: 2,
  },
  {
    id: 'pz-06',
    code: 'RB-02',
    title: 'Pintu Air Pasang Surut',
    biome: 'rawa-bakau',
    category: 'Sinkronisasi Air',
    difficulty: 'Sedang',
    solveMinutes: 9,
    status: 'Draf',
    layoutNote: 'Dua cekungan kanal berlumpur yang dihubungkan roda kayu tua.',
    objective: 'Seimbangkan ketinggian air antara cekungan utara dan selatan untuk mengapungkan rakit.',
    steps: [
      'Putar katup utara dua kali agar air meluber ke parit samping.',
      'Naiki akar gantung dan tarik pengunci selatan untuk mengisi kanal tengah.',
      'Dorong rakit kayu menuju gerbang perahu sebelum air kembali surut.',
    ],
    linkedTraps: ['Bandul Kayu Berduri'],
    hints: [
      { tier: 1, currency: 'Gratis', cost: 0, text: 'Perhatikan tanda garis lumut hijau pada tiang jembatan sebagai batas tinggi air.' },
      { tier: 2, currency: 'Koin', cost: 70, text: 'Kuras kanal selatan sebagian dulu sebelum membuka katup utara.' },
      { tier: 3, currency: 'Permata', cost: 9, text: 'Posisi akhir katup: Utara (2/3), Selatan (1/3).' },
    ],
    rewardCoins: 130,
    rewardGems: 5,
  },
  {
    id: 'pz-07',
    code: 'RB-03',
    title: 'Labirin Akar & Jarum Utara',
    biome: 'rawa-bakau',
    category: 'Navigasi Kompas',
    difficulty: 'Sulit',
    solveMinutes: 12,
    status: 'Draf',
    layoutNote: 'Kawasan bakau lebat dengan empat percabangan berulang setiap putaran kabut.',
    objective: 'Keluar dari lingkaran kabut hanya dengan mengikuti penyimpangan halus Kompas Pusaka.',
    steps: [
      'Ikuti arah getaran biru-hijau pada kompas di setiap persimpangan lentera.',
      'Hindari lorong dengan nyala obor merah karena selalu memutar kembali ke titik awal.',
      'Potong akar penutup di percabangan keempat untuk menemukan peti Liontin Giok.',
    ],
    linkedTraps: ['Dinding Tombak'],
    hints: [
      { tier: 1, currency: 'Gratis', cost: 0, text: 'Obor asli di rawa ini selalu padam atau bernyala kehijauan.' },
      { tier: 2, currency: 'Koin', cost: 90, text: 'Pola jalan benar adalah Kiri → Lurus → Kanan → Kiri.' },
      { tier: 3, currency: 'Permata', cost: 10, text: 'Di persimpangan ketiga, ikuti bunyi katak yang berhenti saat kompas bergetar.' },
    ],
    rewardCoins: 185,
    rewardGems: 7,
    rewardArtifact: 'Liontin Giok Purba',
  },
  {
    id: 'pz-08',
    code: 'RB-04',
    title: 'Gerbang Jembatan Runtuh',
    biome: 'rawa-bakau',
    category: 'Fisika Bandul',
    difficulty: 'Sulit',
    solveMinutes: 10,
    status: 'Draf',
    layoutNote: 'Perlintasan batu gantung di tepi tebing menuju Kawah Obsidian.',
    objective: 'Ayunkan diri melewati tiga pilar sambil menghindari balok berduri yang melintas.',
    steps: [
      'Lepaskan kait panjat saat balok pertama berada tepat di belakang punggung.',
      'Mendarat di pelat tekan aman tengah untuk menonaktifkan tombak tebing.',
      'Ayunkan tali terakhir menuju panggung batu hitam menuju kawah.',
    ],
    linkedTraps: ['Bandul Kayu Berduri', 'Dinding Tombak'],
    hints: [
      { tier: 1, currency: 'Gratis', cost: 0, text: 'Pilar tengah memiliki pijakan sempit tanpa risiko tombak selama 4 detik.' },
      { tier: 2, currency: 'Koin', cost: 85, text: 'Lompat saat ujung tali berada di sudut sekitar 30 derajat.' },
      { tier: 3, currency: 'Permata', cost: 10, text: 'Gunakan pelat rune kiri sebagai titik istirahat sebelum ayunan ketiga.' },
    ],
    rewardCoins: 170,
    rewardGems: 6,
  },
  {
    id: 'pz-09',
    code: 'KO-01',
    title: 'Segel Empat Kristal Jurang',
    biome: 'kawah-obsidian',
    category: 'Simbolik & Lore',
    difficulty: 'Sedang',
    solveMinutes: 7,
    status: 'Uji Coba',
    layoutNote: 'Koridor masuk amfiteater dengan empat monolit kristal giok.',
    objective: 'Cocokkan simbol pada keempat monolit dengan pola di Peta Kuno.',
    steps: [
      'Buka Peta Kuno dan catat empat lambang sudut (Surya, Gelombang, Akar, Jurang).',
      'Putar monolit searah jarum jam hingga garis energi menyatu di lantai tengah.',
      'Aktifkan tuas utama untuk menurunkan jembatan obsidian.',
    ],
    linkedTraps: ['Pelat Tekan Rune'],
    hints: [
      { tier: 1, currency: 'Gratis', cost: 0, text: 'Lambang Surya selalu menghadap ke gerbang Nusa Mistika di selatan.' },
      { tier: 2, currency: 'Koin', cost: 90, text: 'Setiap monolit yang benar mengeluarkan dengungan nada konstan.' },
      { tier: 3, currency: 'Permata', cost: 12, text: 'Susunan searah jarum jam dari Utara: Jurang → Akar → Surya → Gelombang.' },
    ],
    rewardCoins: 150,
    rewardGems: 5,
  },
  {
    id: 'pz-10',
    code: 'KO-02',
    title: 'Lantai Retak & Resonansi Cahaya',
    biome: 'kawah-obsidian',
    category: 'Manipulasi Cahaya',
    difficulty: 'Sulit',
    solveMinutes: 11,
    status: 'Draf',
    layoutNote: 'Ruang pemanas lava dingin dengan cermin batu hitam di empat sudut.',
    objective: 'Arahkan pantulan cahaya giok ke puncak kubah agar dinding pelindung bos turun.',
    steps: [
      'Tutup celah uap menggunakan batu pengganjal agar berkas cahaya tidak terbiaskan.',
      'Arahkan prisma timur dan barat secara bersilangan ke inti tengah.',
      'Gunakan Kompas Pusaka untuk menstabilkan kilatan selama 3 detik.',
    ],
    linkedTraps: ['Pelat Tekan Rune', 'Dinding Tombak'],
    hints: [
      { tier: 1, currency: 'Gratis', cost: 0, text: 'Uap dari retakan lantai membelokkan garis cahaya giok.' },
      { tier: 2, currency: 'Koin', cost: 100, text: 'Tutup retakan kanan terlebih dahulu menggunakan bongkahan batu bundar.' },
      { tier: 3, currency: 'Permata', cost: 12, text: 'Silangkan berkas cahaya timur ke barat, lalu luruskan ke inti kubah.' },
    ],
    rewardCoins: 210,
    rewardGems: 8,
  },
  {
    id: 'pz-11',
    code: 'KO-03',
    title: 'Pendulum Obsidian Ganda',
    biome: 'kawah-obsidian',
    category: 'Fisika Bandul',
    difficulty: 'Ekstrem',
    solveMinutes: 13,
    status: 'Draf',
    layoutNote: 'Jalur tinggi di pinggir tebing kawah yang menuju peti rahasia sebelum arena bos.',
    objective: 'Lintasi dua lapis bandul berduri berlawanan arah tanpa memicu pelat jatuh.',
    steps: [
      'Perhatikan perbedaan fase 1,5 detik antara bandul atas dan bandul bawah.',
      'Gunakan kait panjat di titik puncak untuk melewati pelat rapuh.',
      'Ambil fragmen permata di ceruk tebing lalu kembali ke jalur utama.',
    ],
    linkedTraps: ['Bandul Kayu Berduri', 'Pelat Tekan Rune'],
    hints: [
      { tier: 1, currency: 'Gratis', cost: 0, text: 'Jangan berdiri lebih dari 1 detik di ubin yang memiliki garis retak hijau.' },
      { tier: 2, currency: 'Koin', cost: 120, text: 'Langkah aman dimulai segera setelah bandul atas melintas ke kiri.' },
      { tier: 3, currency: 'Permata', cost: 15, text: 'Lompat-kait-gulir tepat di tengah pertemuan kedua bandul.' },
    ],
    rewardCoins: 250,
    rewardGems: 12,
  },
  {
    id: 'pz-12',
    code: 'KO-04',
    title: 'Pelat Penyelaras Harta Karun Utama',
    biome: 'kawah-obsidian',
    category: 'Mekanik Pelat',
    difficulty: 'Ekstrem',
    solveMinutes: 10,
    status: 'Final',
    layoutNote: 'Panggung tinggi di belakang tahta Krag’thor tempat Harta Karun Utama bersemayam.',
    objective: 'Tentukan apakah tiga Artefak Kuno diletakkan untuk memulihkan segel atau membuka peti paksa.',
    steps: [
      'Tempatkan Arca Batu, Piala Emas, dan Liontin Giok di lekukan altar sesuai simbol Kompas Pusaka.',
      'Jika ingin Akhir A (Pemulihan), aktifkan kompas saat ketiga lambang menyala lembut.',
      'Jika ingin Akhir C (Keserakahan), potong rantai peti langsung menggunakan parang rimba.',
    ],
    linkedTraps: ['Pelat Tekan Rune'],
    hints: [
      { tier: 1, currency: 'Gratis', cost: 0, text: 'Kompas bergetar hangat jika diarahkan ke tiga slot artefak.' },
      { tier: 2, currency: 'Koin', cost: 100, text: 'Mengambil peti tanpa artefak tetap selesai, tetapi mengubah nasib akhir.' },
      { tier: 3, currency: 'Permata', cost: 15, text: 'Susun artefak urutan kiri→tengah→kanan: Arca, Piala, Liontin.' },
    ],
    rewardCoins: 400,
    rewardGems: 25,
    rewardArtifact: 'Harta Karun Utama',
  },
];

export const BOSS_PHASES: BossPhase[] = [
  {
    phase: 1,
    name: 'Fase 1: Benteng Batu Giok',
    hpRange: '100% – 65%',
    minHp: 65,
    maxHp: 100,
    arenaChange:
      'Amfiteater batu obsidian utuh dengan empat pilar penahan di tepi dan jalur pelat rune yang belum aktif.',
    weakPointAngle: 'Depan',
    coreMechanic:
      'Krag’thor mengandalkan serangan berat jarak dekat (cakar depan dan sapuan ekor). Zirah bahu perunggu menahan 50% kerusakan fisik dari samping.',
    compassInteraction:
      'Gunakan pindai Kompas Pusaka saat inti dada berkedip hijau sebelum serangan Hentakan Ganda untuk membuka celah stagger selama 3,2 detik.',
    transitionTrigger:
      'Saat HP menyentuh 65%, Krag’thor meraung, kristal punggungnya menyala serentak, dan ia melompat ke tengah meruntuhkan dua pilar selatan.',
  },
  {
    phase: 2,
    name: 'Fase 2: Resonansi Kristal',
    hpRange: '65% – 30%',
    minHp: 30,
    maxHp: 65,
    arenaChange:
      'Retakan giok menyebar di lantai; tiga Pelat Tekan Rune aktif di sudut utara, timur, dan barat arena untuk menonaktifkan perisai bos.',
    weakPointAngle: 'Belakang',
    coreMechanic:
      'Duri kristal punggung Krag’thor memancarkan tembakan energi beruntun. Pemain harus memancingnya menghantam pilar atau menginjak pelat rune agar punggungnya terekspos.',
    compassInteraction:
      'Kait panjat dapat diarahkan ke kristal bahu yang retak untuk memanjat cepat ke punggung dan memukul deretan duri giok (multiplier 2,4x).',
    transitionTrigger:
      'Saat HP mencapai 30%, dua duri punggung utama pecah; arena menyala terang dan Krag’thor melompat ke atas keluar pandangan kamera.',
  },
  {
    phase: 3,
    name: 'Fase 3: Murka Jurang Dalam',
    hpRange: '30% – 0%',
    minHp: 0,
    maxHp: 30,
    arenaChange:
      'Lantai tepi retak dan mengeluarkan uap giok; ruang bertarung menyempit 25%, memaksa penggunaan lompatan kait dan tangkisan waktu presisi.',
    weakPointAngle: 'Bawah',
    coreMechanic:
      'Krag’thor mengeksekusi kombo lompatan tinggi (memperlihatkan inti bawah dada saat melayang) disusul gelombang kejut 360 derajat dan semburan energi jarak jauh.',
    compassInteraction:
      'Saat HP di bawah 10%, Kompas Pusaka bergetar terus-menerus memberi opsi akhir alternatif: hentikan serangan untuk memulihkan segel (Akhir A) atau habisi bos sepenuhnya.',
    transitionTrigger:
      'Saat HP 0%, kristal dada retak sempurna dan gerbang Harta Karun Utama di panggung utara terbuka.',
  },
];

export const BOSS_WEAK_POINTS: BossWeakPoint[] = [
  {
    angle: 'Depan',
    anatomy: 'Inti Kristal Dada',
    multiplier: 1.8,
    exposureRule: 'Terbuka penuh 3,2 detik setelah pemain menangkis Cakar Ganda dengan Kompas Pusaka.',
    counterTool: 'Kompas Pusaka + Parang Rimba',
  },
  {
    angle: 'Samping',
    anatomy: 'Sambungan Zirah Bahu Perunggu',
    multiplier: 1.15,
    exposureRule: 'Bahu berkilat pucat sesaat setelah sapuan tangan berat meleset menghantam lantai.',
    counterTool: 'Serangan Samping Cepat',
  },
  {
    angle: 'Belakang',
    anatomy: 'Gugus Duri Kristal Punggung',
    multiplier: 2.4,
    exposureRule: 'Terekspos ketika Krag’thor menabrak pilar arena atau terkena kejut Pelat Tekan Rune.',
    counterTool: 'Kait Panjat Baja + Tebasan Berat',
  },
  {
    angle: 'Atas',
    anatomy: 'Tanduk & Mahkota Tengkorak',
    multiplier: 1.6,
    exposureRule: 'Dapat disambar dari ketinggian saat meluncur dari dinding atau saat Krag’thor merunduk meraung.',
    counterTool: 'Ayunan Kait Udara',
  },
  {
    angle: 'Bawah',
    anatomy: 'Segel Inti Perut Bawah',
    multiplier: 2.1,
    exposureRule: 'Hanya terlihat saat Krag’thor melompat di Fase 3 sebelum membanting tubuh ke arena.',
    counterTool: 'Pindai Kompas & Tembak Kait',
  },
];

export const BOSS_MOVES: BossMove[] = [
  {
    id: 'mv-1',
    name: 'Hantaman Cakar Kembar',
    phase: 1,
    damage: 18,
    telegraphSec: 0.9,
    activeSec: 0.4,
    recoverySec: 1.6,
    cooldownSec: 4.5,
    dodgeType: 'Gulir Samping',
    visualCue: 'Kedua lengan ditarik ke belakang hingga paku giok menyala terang.',
    audioCue: 'Derik batu berat disusul raungan pendek rendah.',
    counterWindow: 'Tangkis Kompas tepat 0,3 detik sebelum cakar menyentuh tanah.',
  },
  {
    id: 'mv-2',
    name: 'Sapuan Ekor Melingkar',
    phase: 1,
    damage: 22,
    telegraphSec: 1.1,
    activeSec: 0.55,
    recoverySec: 1.8,
    cooldownSec: 6.0,
    dodgeType: 'Lompat Balok',
    visualCue: 'Ekor berduri mengangkat kerikil debu dan memutar pinggul 120 derajat.',
    audioCue: 'Suara gesekan kasar melingkari lantai obsidian.',
    counterWindow: 'Lompat ke atas lalu serang bahu saat ekor berhenti.',
  },
  {
    id: 'mv-3',
    name: 'Hujan Duri Giok',
    phase: 2,
    damage: 24,
    telegraphSec: 1.25,
    activeSec: 1.1,
    recoverySec: 2.1,
    cooldownSec: 8.5,
    dodgeType: 'Pelat Rune',
    visualCue: 'Duri punggung menyala berurutan dari leher ke pangkal ekor; titik jatuh ditandai lingkar hijau.',
    audioCue: 'Dengungan resonansi kristal menanjak tinggi.',
    counterWindow: 'Berlari melintasi pelat rune untuk mematikan daya dan menjatuhkannya.',
  },
  {
    id: 'mv-4',
    name: 'Serudukan Zirah Bahu',
    phase: 2,
    damage: 28,
    telegraphSec: 0.85,
    activeSec: 0.7,
    recoverySec: 2.5,
    cooldownSec: 7.5,
    dodgeType: 'Kait Panjat',
    visualCue: 'Tanduk diturunkan sejajar tanah, bahu perunggu memancarkan kilatan putih.',
    audioCue: 'Hentakan kaki tiga kali berturut-turut semakin cepat.',
    counterWindow: 'Pancing ke pilar batu agar tersangkut dan panjat punggungnya.',
  },
  {
    id: 'mv-5',
    name: 'Lompatan Jurang (Meteor)',
    phase: 3,
    damage: 35,
    telegraphSec: 1.35,
    activeSec: 0.5,
    recoverySec: 2.2,
    cooldownSec: 9.0,
    dodgeType: 'Kait Panjat',
    visualCue: 'Krag’thor melompat tinggi (siluet bawah terlihat jelas), bayangan lantai mengecil lalu membesar.',
    audioCue: 'Angin terhisap sesaat sebelum dentuman bass rendah.',
    counterWindow: 'Gunakan kait ke tiang tinggi; inti perut terbuka sesaat sebelum mendarat.',
  },
  {
    id: 'mv-6',
    name: 'Gelombang Kejut 360°',
    phase: 3,
    damage: 30,
    telegraphSec: 1.0,
    activeSec: 0.65,
    recoverySec: 1.9,
    cooldownSec: 7.0,
    dodgeType: 'Tangkis Kompas',
    visualCue: 'Inti dada berdenyut cepat 3 kali lalu memancarkan cincin hijau menyusuri lantai.',
    audioCue: 'Bunyi retakan kaca besar dan gema kawah.',
    counterWindow: 'Tangkis Kompas tepat di tepi cincin pertama untuk memicu stagger akhir.',
  },
];

export const INITIAL_ECONOMY_PARAMS: EconomyParams = {
  coinRewardMultiplier: 1.0,
  gemRewardMultiplier: 1.0,
  upgradeCostMultiplier: 1.0,
  hintCostMultiplier: 1.0,
  secretChestRate: 35,
  reviveGemCost: 25,
  dailyLoginCoins: 120,
  dailyLoginGems: 8,
};

export const INITIAL_SINK_ITEMS: EconomySinkItem[] = [
  {
    id: 'sk-1',
    name: 'Asah Parang Rimba',
    category: 'Perlengkapan',
    currency: 'Koin',
    baseCost: 180,
    maxLevel: 5,
    expectedPurchasesPerRun: 3,
    impactNote: 'Meningkatkan kerusakan jarak dekat (+12% per level) saat melawan penjaga & Krag’thor.',
  },
  {
    id: 'sk-2',
    name: 'Pegas Kait Panjat Baja',
    category: 'Perlengkapan',
    currency: 'Koin',
    baseCost: 240,
    maxLevel: 4,
    expectedPurchasesPerRun: 2.5,
    impactNote: 'Memperpendek jeda tarik tali sehingga manuver bandul dan panjat bos lebih mulus.',
  },
  {
    id: 'sk-3',
    name: 'Kalibrasi Kompas Pusaka',
    category: 'Perlengkapan',
    currency: 'Koin',
    baseCost: 300,
    maxLevel: 3,
    expectedPurchasesPerRun: 2,
    impactNote: 'Memperpanjang jendela tangkis dan radius deteksi rahasia di Rawa Bakau.',
  },
  {
    id: 'sk-4',
    name: 'Lencana Petunjuk Teka-Teki (Tingkat 2)',
    category: 'Petunjuk',
    currency: 'Koin',
    baseCost: 80,
    maxLevel: 12,
    expectedPurchasesPerRun: 4,
    impactNote: 'Menciptakan penyerapan koin sehat bagi pemain kasual di tengah teka-teki.',
  },
  {
    id: 'sk-5',
    name: 'Kunci Petunjuk Utama (Tingkat 3)',
    category: 'Petunjuk',
    currency: 'Permata',
    baseCost: 10,
    maxLevel: 12,
    expectedPurchasesPerRun: 2.2,
    impactNote: 'Solusi penuh tanpa menghilangkan kenikmatan eksplorasi pemain.',
  },
  {
    id: 'sk-6',
    name: 'Bangkit Instan di Arena Bos',
    category: 'Utilitas',
    currency: 'Permata',
    baseCost: 25,
    maxLevel: 99,
    expectedPurchasesPerRun: 1.5,
    impactNote: 'Mencegah frustrasi saat pemain mencapai Fase 3 Krag’thor dengan HP tipis.',
  },
  {
    id: 'sk-7',
    name: 'Setelan Penjelajah Rimba Gelap',
    category: 'Kosmetik',
    currency: 'Permata',
    baseCost: 90,
    maxLevel: 1,
    expectedPurchasesPerRun: 0.4,
    impactNote: 'Kosmetik opsional non-pay-to-win untuk retensi pasca-tamat.',
  },
  {
    id: 'sk-8',
    name: 'Bingkai Kompas Perunggu Antik',
    category: 'Kosmetik',
    currency: 'Permata',
    baseCost: 60,
    maxLevel: 1,
    expectedPurchasesPerRun: 0.5,
    impactNote: 'Perubahan visual kilau jarum kompas di antarmuka eksplorasi.',
  },
];

export const DEFAULT_GDD_STATE: GddState = {
  logline: INITIAL_LOGLINE,
  chapters: INITIAL_CHAPTERS,
  puzzles: INITIAL_PUZZLES,
  economyParams: INITIAL_ECONOMY_PARAMS,
  sinkItems: INITIAL_SINK_ITEMS,
};
