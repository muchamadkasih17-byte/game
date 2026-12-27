export type SchemaBiome = 'Pantai' | 'Hutan' | 'Kuil' | 'Kawah';
export type RelicRarity = 'Umum' | 'Langka' | 'Legendaris';
export type UpgradeTool = 'Kompas_Relik' | 'Obor' | 'Sekop_Lipat';
export type CosmeticCategory = 'Pakaian' | 'Topi' | 'Ransel';

export interface RelikMuseumItem {
  id: string;
  nama: string;
  bioma: SchemaBiome;
  kelangkaan: RelicRarity;
  petunjuk_lokasi_diegetik: string;
  lore_museum: string;
  nilai_koin: number;
}

export interface HalamanJurnalItem {
  id: string;
  nomor_halaman: number;
  bioma: SchemaBiome;
  judul_catatan: string;
  petunjuk_puzzle: string;
  elemen_visual_sketsa: string;
}

export interface UpgradeAlatItem {
  alat: UpgradeTool;
  level: number;
  efek_peningkatan: string;
  biaya_koin: number;
  biaya_permata: number;
}

export interface KustomisasiKosmetikItem {
  id: string;
  kategori: CosmeticCategory;
  nama_item: string;
  syarat_pencapaian: string;
}

export interface StructuredGameSchema {
  relik_museum: RelikMuseumItem[];
  halaman_jurnal: HalamanJurnalItem[];
  upgrade_alat: UpgradeAlatItem[];
  kustomisasi_kosmetik: KustomisasiKosmetikItem[];
}

export interface ValidationIssue {
  path: string;
  message: string;
}

export const INITIAL_STRUCTURED_SCHEMA: StructuredGameSchema = {
  relik_museum: [
    {
      id: 'REL-PT-01',
      nama: 'Koin Perunggu Teluk Senja',
      bioma: 'Pantai',
      kelangkaan: 'Umum',
      petunjuk_lokasi_diegetik:
        'Kilau logam pucat muncul di sela papan lambung bangkai kapal saat ombak surut.',
      lore_museum:
        'Mata uang dagang pelaut Nusantara abad ke-14 yang memuat lambang matahari terbenam. Pinggirannya aus oleh arus laut sehingga hanya tersisa jejak ukiran gelombang.',
      nilai_koin: 45,
    },
    {
      id: 'REL-PT-02',
      nama: 'Botol Pesan Ekspedisi 2014',
      bioma: 'Pantai',
      kelangkaan: 'Langka',
      petunjuk_lokasi_diegetik:
        'Kompas Relik bergetar cepat di dekat gundukan pasir bertanda X di sisi barat dermaga.',
      lore_museum:
        'Botol kaca tebal tertutup lilin lebah yang berisi koordinat awal perjalanan ayah Leo. Kertas di dalamnya menguning tetapi tinta gambar pulau masih terbaca utuh.',
      nilai_koin: 120,
    },
    {
      id: 'REL-PT-03',
      nama: 'Astrolabe Karang Emas',
      bioma: 'Pantai',
      kelangkaan: 'Legendaris',
      petunjuk_lokasi_diegetik:
        'Terkubur tepat di bawah garis bayangan tiang layar kapal ketika cuaca cerah.',
      lore_museum:
        'Alat navigasi bintang berlapis kuningan yang diduga digunakan untuk menemukan celah kabut menuju Nusa Mistika. Cincin dalamnya masih berputar halus tanpa sedikit pun karat.',
      nilai_koin: 320,
    },
    {
      id: 'REL-HT-01',
      nama: 'Peluit Bambu Penjaga Kabut',
      bioma: 'Hutan',
      kelangkaan: 'Umum',
      petunjuk_lokasi_diegetik:
        'Tersangkut di akar bakau dekat dermaga lonceng pertama yang bergema saat hujan.',
      lore_museum:
        'Peluit tiup sederhana yang dipakai warga pesisir untuk menandai jalur aman menembus kabut bakau. Nadanya menyerupai panggilan burung malam agar tidak memicu hewan gua.',
      nilai_koin: 60,
    },
    {
      id: 'REL-HT-02',
      nama: 'Liontin Giok Purba',
      bioma: 'Hutan',
      kelangkaan: 'Langka',
      petunjuk_lokasi_diegetik:
        'Cahaya hijau lembut memantul di dinding gua kelelawar saat Obor dinyalakan.',
      lore_museum:
        'Kalung berukir mata surya dari batu giok alami yang memancarkan hangat tipis ketika berada dekat kristal kawah. Kemungkinan dipakai utusan kuil sebagai tanda izin masuk.',
      nilai_koin: 175,
    },
    {
      id: 'REL-HT-03',
      nama: 'Lentera Kunang Abadi',
      bioma: 'Hutan',
      kelangkaan: 'Legendaris',
      petunjuk_lokasi_diegetik:
        'Menyimpan pendar keemasan di seberang jurang setelah tali kait dikaitkan ke pilar barat laut.',
      lore_museum:
        'Lentera kaca kuno yang memanfaatkan resin fosforesen hutan bakau sebagai sumber cahaya. Sekali tersulut, cahayanya tidak padam meski diterpa hujan lebat.',
      nilai_koin: 360,
    },
    {
      id: 'REL-KL-01',
      nama: 'Arca Batu Penjaga Kecil',
      bioma: 'Kuil',
      kelangkaan: 'Umum',
      petunjuk_lokasi_diegetik:
        'Berada di ceruk dinding utara segera setelah pelat tekan rune pertama menyala hijau.',
      lore_museum:
        'Patung mini setinggi dua jengkal berbahan andesit berlumut yang menggambarkan penjaga gerbang kuil. Masyarakat kuno meletakkannya di tiap sudut sebagai pengingat keseimbangan.',
      nilai_koin: 85,
    },
    {
      id: 'REL-KL-02',
      nama: 'Piala Emas Surya',
      bioma: 'Kuil',
      kelangkaan: 'Langka',
      petunjuk_lokasi_diegetik:
        'Tampak di altar tengah ruang harta rahasia saat berkas sinar matahari tepat menyentuh lantai.',
      lore_museum:
        'Cawan persembahan yang cekungannya dipoles setara cermin untuk memusatkan sinar matahari. Ukiran di tangkainya merekam urutan penyalaan tiga cermin pelataran utama.',
      nilai_koin: 210,
    },
    {
      id: 'REL-KL-03',
      nama: 'Kunci Kuil Gerbang Kembar',
      bioma: 'Kuil',
      kelangkaan: 'Legendaris',
      petunjuk_lokasi_diegetik:
        'Tersimpan dalam peti berukir giok di pulau terpisah yang hanya dapat dijangkau dengan tali kait.',
      lore_museum:
        'Kunci perunggu berpola bunga surya dengan gigi simetris yang membuka segel terdalam Nusa Mistika. Bobotnya mengejutkan karena mengandung inti besi meteorit di bagian kepala.',
      nilai_koin: 420,
    },
    {
      id: 'REL-KW-01',
      nama: 'Pecahan Duri Giok',
      bioma: 'Kawah',
      kelangkaan: 'Umum',
      petunjuk_lokasi_diegetik:
        'Jatuh di lantai obsidian tiap kali hantaman cakar Krag’thor mengenai pilar batu.',
      lore_museum:
        'Serpihan mineral tajam berwarna hijau laut yang tumbuh di punggung sang penjaga kawah. Saat disorot cahaya matahari, serpihan ini mengeluarkan dengungan nada rendah.',
      nilai_koin: 110,
    },
    {
      id: 'REL-KW-02',
      nama: 'Segel Perunggu Krag’thor',
      bioma: 'Kawah',
      kelangkaan: 'Langka',
      petunjuk_lokasi_diegetik:
        'Terselip di retakan zirah bahu sebelah kiri yang terlihat sesaat setelah serudukan meleset.',
      lore_museum:
        'Lempeng penahan mantra yang mengikat kesadaran penjaga kuno ke dalam tubuh batunya. Garis retakan di tengah menunjukkan tekanan jurang yang terus meningkat selama berabad-abad.',
      nilai_koin: 260,
    },
    {
      id: 'REL-KW-03',
      nama: 'Mahkota Giok Jurang Dalam',
      bioma: 'Kawah',
      kelangkaan: 'Legendaris',
      petunjuk_lokasi_diegetik:
        'Terbuka di altar Harta Karun Utama setelah seluruh perisai kristal Krag’thor hancur oleh cahaya.',
      lore_museum:
        'Pusaka tertinggi Nusa Mistika yang memadukan emas tempa dan kristal giok murni dari dasar palung. Museum menempatkannya di balik kaca tebal sebagai lambang berakhirnya kutukan pulau.',
      nilai_koin: 650,
    },
  ],
  halaman_jurnal: [
    {
      id: 'JRN-01',
      nomor_halaman: 1,
      bioma: 'Pantai',
      judul_catatan: 'Jarum yang Tidak Menunjuk Utara',
      petunjuk_puzzle:
        'Ikuti getaran cepat Kompas Relik di barat bangkai kapal dan gali tepat di persilangan tanda X merah-emas.',
      elemen_visual_sketsa:
        'Sketsa pensil kompas dengan panah mengarah ke pulau karang, ditemani coretan lambung kapal pecah.',
    },
    {
      id: 'JRN-02',
      nomor_halaman: 2,
      bioma: 'Pantai',
      judul_catatan: 'Pasang Naik Saat Muson',
      petunjuk_puzzle:
        'Perhatikan bahwa hujan menaikkan permukaan air laut dan membuat pasir basah menjadi lebih licin saat berlari.',
      elemen_visual_sketsa:
        'Diagram garis air laut sebelum dan sesudah hujan dengan tanda panah naik di tepi dermaga.',
    },
    {
      id: 'JRN-03',
      nomor_halaman: 3,
      bioma: 'Hutan',
      judul_catatan: 'Penghuni Gua Timur',
      petunjuk_puzzle:
        'Jangan masuk gua dengan tangan kosong; nyalakan Obor (F) untuk membentuk lingkaran aman yang mengusir kelelawar.',
      elemen_visual_sketsa:
        'Gambar siluet kelelawar bersayap lebar menghindar dari gambar obor menyala di mulut gua.',
    },
    {
      id: 'JRN-04',
      nomor_halaman: 4,
      bioma: 'Hutan',
      judul_catatan: 'Tali Menuju Pulau Terpisah',
      petunjuk_puzzle:
        'Berdirilah di dekat pilar berkalung cincin emas di tepi jurang lalu luncurkan Tali Kait (Space) ke pilar seberang.',
      elemen_visual_sketsa:
        'Skema dua tebing terpisah air pirus dengan garis lintasan tali melengkung di atas jurang.',
    },
    {
      id: 'JRN-05',
      nomor_halaman: 5,
      bioma: 'Kuil',
      judul_catatan: 'Urutan Tiga Pelat Rune',
      petunjuk_puzzle:
        'Tahan pelat terjauh menggunakan balok batu sebelum melompat ke pelat timur lalu tengah saat cahaya berpindah.',
      elemen_visual_sketsa:
        'Denah ruang kotak dengan tiga ubin hijau diberi angka 1, 2, 3 dan panah sinar dari atap.',
    },
    {
      id: 'JRN-06',
      nomor_halaman: 6,
      bioma: 'Kuil',
      judul_catatan: 'Surya Memanggil Gerbang',
      petunjuk_puzzle:
        'Putar tiga cermin kuno (G) mengikuti alur emas di lantai: Barat→Utara, lalu Utara→Timur, terakhir Timur→Utara ke gerbang.',
      elemen_visual_sketsa:
        'Gambar tampak atas tiga pedestal cermin terhubung garis cahaya zig-zag menuju pintu candi kembar.',
    },
    {
      id: 'JRN-07',
      nomor_halaman: 7,
      bioma: 'Kawah',
      judul_catatan: 'Retakan di Perisai Hijau',
      petunjuk_puzzle:
        'Perisai kristal Krag’thor kebal terhadap senjata biasa sampai pantulan cahaya dari ketiga cermin menembus gerbang.',
      elemen_visual_sketsa:
        'Ilustrasi raksasa berzirah dengan kubah kaca retak terkena berkas sinar lurus tepat di dada.',
    },
    {
      id: 'JRN-08',
      nomor_halaman: 8,
      bioma: 'Kawah',
      judul_catatan: 'Catatan Terakhir Ayah',
      petunjuk_puzzle:
        'Waspadai lingkaran gelombang hijau di lantai arena; hindari tepi dalam lalu pukul kristal saat bos berhenti.',
      elemen_visual_sketsa:
        'Coretan buru-buru duri punggung bos yang diberi lingkar peringatan dan tulisan "JANGAN RAMPAS".',
    },
  ],
  upgrade_alat: [
    {
      alat: 'Kompas_Relik',
      level: 1,
      efek_peningkatan: 'Deteksi dasar relik terkubur dalam radius 12 meter dengan denyut cahaya hangat.',
      biaya_koin: 0,
      biaya_permata: 0,
    },
    {
      alat: 'Kompas_Relik',
      level: 2,
      efek_peningkatan: 'Memperluas radius pindai menjadi 20 meter dan menampilkan arah peti rahasia tersembunyi.',
      biaya_koin: 220,
      biaya_permata: 5,
    },
    {
      alat: 'Kompas_Relik',
      level: 3,
      efek_peningkatan: 'Memperpanjang jendela tangkis bos sebesar +0,2 detik dan menyala emas di dekat jebakan.',
      biaya_koin: 420,
      biaya_permata: 15,
    },
    {
      alat: 'Obor',
      level: 1,
      efek_peningkatan: 'Menerangi gua gelap dan mengusir kelelawar dalam radius aman 6 meter.',
      biaya_koin: 0,
      biaya_permata: 0,
    },
    {
      alat: 'Obor',
      level: 2,
      efek_peningkatan: 'Api tahan hujan deras dengan radius aman diperluas menjadi 8,5 meter.',
      biaya_koin: 180,
      biaya_permata: 4,
    },
    {
      alat: 'Obor',
      level: 3,
      efek_peningkatan: 'Panas suar memperlambat serangan bayangan dan menyingkap tulisan prasasti tersembunyi.',
      biaya_koin: 360,
      biaya_permata: 12,
    },
    {
      alat: 'Sekop_Lipat',
      level: 1,
      efek_peningkatan: 'Menggali gundukan tanda X dan memberikan 1 kerusakan per tebasan ke kristal bos.',
      biaya_koin: 0,
      biaya_permata: 0,
    },
    {
      alat: 'Sekop_Lipat',
      level: 2,
      efek_peningkatan: 'Kecepatan gali naik 40% dengan peluang bonus koin ekstra dari setiap peti terkubur.',
      biaya_koin: 200,
      biaya_permata: 5,
    },
    {
      alat: 'Sekop_Lipat',
      level: 3,
      efek_peningkatan: 'Bilah diperkuat kuningan kuno sehingga tebasan kritikal menggandakan retakan kristal Krag’thor.',
      biaya_koin: 450,
      biaya_permata: 18,
    },
  ],
  kustomisasi_kosmetik: [
    {
      id: 'KOS-01',
      kategori: 'Pakaian',
      nama_item: 'Jaket Safari Khaki Klasik',
      syarat_pencapaian: 'Tersedia sejak awal petualangan.',
    },
    {
      id: 'KOS-02',
      kategori: 'Pakaian',
      nama_item: 'Mantel Hujan Pelaut Pirus',
      syarat_pencapaian: 'Selesaikan teka-teki Pantai selama siklus hujan aktif.',
    },
    {
      id: 'KOS-03',
      kategori: 'Pakaian',
      nama_item: 'Zirah Penjelajah Retak Giok',
      syarat_pencapaian: 'Tamatkan Kawah Obsidian dan buka seluruh 3 akhir cerita.',
    },
    {
      id: 'KOS-04',
      kategori: 'Topi',
      nama_item: 'Topi Rimba Tali Kulit',
      syarat_pencapaian: 'Temukan 3 relik berbeda untuk dipamerkan di Galeri Relik.',
    },
    {
      id: 'KOS-05',
      kategori: 'Topi',
      nama_item: 'Ikat Kepala Cahaya Surya',
      syarat_pencapaian: 'Selaraskan ketiga cermin kuno tanpa satu pun kesalahan arah.',
    },
    {
      id: 'KOS-06',
      kategori: 'Topi',
      nama_item: 'Mahkota Daun Beringin Emas',
      syarat_pencapaian: 'Lengkapi koleksi seluruh 12 relik di museum pulau.',
    },
    {
      id: 'KOS-07',
      kategori: 'Ransel',
      nama_item: 'Ransel Kanvas Lapangan',
      syarat_pencapaian: 'Tersedia sejak awal petualangan.',
    },
    {
      id: 'KOS-08',
      kategori: 'Ransel',
      nama_item: 'Tas Ekspedisi Lentera Kunang',
      syarat_pencapaian: 'Buka peti rahasia gua kelelawar tanpa terkena satu serangan pun.',
    },
    {
      id: 'KOS-09',
      kategori: 'Ransel',
      nama_item: 'Peti Mini Perunggu Pusaka',
      syarat_pencapaian: 'Kumpulkan seluruh 8 halaman Jurnal Kakek.',
    },
  ],
};

export const AI_STUDIO_JSON_SCHEMA = {
  type: 'OBJECT',
  required: ['relik_museum', 'halaman_jurnal', 'upgrade_alat', 'kustomisasi_kosmetik'],
  properties: {
    relik_museum: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: [
          'id',
          'nama',
          'bioma',
          'kelangkaan',
          'petunjuk_lokasi_diegetik',
          'lore_museum',
          'nilai_koin',
        ],
        properties: {
          id: { type: 'STRING' },
          nama: { type: 'STRING' },
          bioma: { type: 'STRING', enum: ['Pantai', 'Hutan', 'Kuil', 'Kawah'] },
          kelangkaan: { type: 'STRING', enum: ['Umum', 'Langka', 'Legendaris'] },
          petunjuk_lokasi_diegetik: { type: 'STRING' },
          lore_museum: { type: 'STRING' },
          nilai_koin: { type: 'INTEGER' },
        },
      },
    },
    halaman_jurnal: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: [
          'id',
          'nomor_halaman',
          'bioma',
          'judul_catatan',
          'petunjuk_puzzle',
          'elemen_visual_sketsa',
        ],
        properties: {
          id: { type: 'STRING' },
          nomor_halaman: { type: 'INTEGER' },
          bioma: { type: 'STRING', enum: ['Pantai', 'Hutan', 'Kuil', 'Kawah'] },
          judul_catatan: { type: 'STRING' },
          petunjuk_puzzle: { type: 'STRING' },
          elemen_visual_sketsa: { type: 'STRING' },
        },
      },
    },
    upgrade_alat: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['alat', 'level', 'efek_peningkatan', 'biaya_koin', 'biaya_permata'],
        properties: {
          alat: { type: 'STRING', enum: ['Kompas_Relik', 'Obor', 'Sekop_Lipat'] },
          level: { type: 'INTEGER' },
          efek_peningkatan: { type: 'STRING' },
          biaya_koin: { type: 'INTEGER' },
          biaya_permata: { type: 'INTEGER' },
        },
      },
    },
    kustomisasi_kosmetik: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['id', 'kategori', 'nama_item', 'syarat_pencapaian'],
        properties: {
          id: { type: 'STRING' },
          kategori: { type: 'STRING', enum: ['Pakaian', 'Topi', 'Ransel'] },
          nama_item: { type: 'STRING' },
          syarat_pencapaian: { type: 'STRING' },
        },
      },
    },
  },
};

const VALID_BIOMES = new Set(['Pantai', 'Hutan', 'Kuil', 'Kawah']);
const VALID_RARITY = new Set(['Umum', 'Langka', 'Legendaris']);
const VALID_TOOLS = new Set(['Kompas_Relik', 'Obor', 'Sekop_Lipat']);
const VALID_CATS = new Set(['Pakaian', 'Topi', 'Ransel']);

export function validateFlatSchema(data: unknown): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  if (!data || typeof data !== 'object') {
    return [{ path: 'root', message: 'Data harus berupa objek JSON datar.' }];
  }
  const obj = data as Record<string, unknown>;

  if (!Array.isArray(obj.relik_museum)) {
    issues.push({ path: 'relik_museum', message: 'Harus berupa array.' });
  } else {
    obj.relik_museum.forEach((item, i) => {
      const r = item as Record<string, unknown>;
      if (!r || typeof r !== 'object') {
        issues.push({ path: `relik_museum[${i}]`, message: 'Item harus objek.' });
        return;
      }
      if (typeof r.id !== 'string' || !r.id) issues.push({ path: `relik_museum[${i}].id`, message: 'Wajib string.' });
      if (typeof r.nama !== 'string' || !r.nama) issues.push({ path: `relik_museum[${i}].nama`, message: 'Wajib string.' });
      if (!VALID_BIOMES.has(String(r.bioma))) issues.push({ path: `relik_museum[${i}].bioma`, message: 'Enum tidak valid.' });
      if (!VALID_RARITY.has(String(r.kelangkaan))) issues.push({ path: `relik_museum[${i}].kelangkaan`, message: 'Enum tidak valid.' });
      if (!Number.isInteger(r.nilai_koin)) issues.push({ path: `relik_museum[${i}].nilai_koin`, message: 'Wajib integer.' });
      const sentences = String(r.lore_museum ?? '').split(/[.!?]+/).filter((s) => s.trim().length > 0);
      if (sentences.length > 2) issues.push({ path: `relik_museum[${i}].lore_museum`, message: 'Maksimal 2 kalimat.' });
    });
  }

  if (!Array.isArray(obj.halaman_jurnal)) {
    issues.push({ path: 'halaman_jurnal', message: 'Harus berupa array.' });
  } else {
    obj.halaman_jurnal.forEach((item, i) => {
      const j = item as Record<string, unknown>;
      if (!j || typeof j !== 'object') {
        issues.push({ path: `halaman_jurnal[${i}]`, message: 'Item harus objek.' });
        return;
      }
      if (!Number.isInteger(j.nomor_halaman)) issues.push({ path: `halaman_jurnal[${i}].nomor_halaman`, message: 'Wajib integer.' });
      if (!VALID_BIOMES.has(String(j.bioma))) issues.push({ path: `halaman_jurnal[${i}].bioma`, message: 'Enum tidak valid.' });
    });
  }

  if (!Array.isArray(obj.upgrade_alat)) {
    issues.push({ path: 'upgrade_alat', message: 'Harus berupa array.' });
  } else {
    obj.upgrade_alat.forEach((item, i) => {
      const u = item as Record<string, unknown>;
      if (!u || typeof u !== 'object') {
        issues.push({ path: `upgrade_alat[${i}]`, message: 'Item harus objek.' });
        return;
      }
      if (!VALID_TOOLS.has(String(u.alat))) issues.push({ path: `upgrade_alat[${i}].alat`, message: 'Enum tidak valid.' });
      if (!Number.isInteger(u.level)) issues.push({ path: `upgrade_alat[${i}].level`, message: 'Wajib integer.' });
      if (!Number.isInteger(u.biaya_koin)) issues.push({ path: `upgrade_alat[${i}].biaya_koin`, message: 'Wajib integer.' });
      if (!Number.isInteger(u.biaya_permata)) issues.push({ path: `upgrade_alat[${i}].biaya_permata`, message: 'Wajib integer.' });
    });
  }

  if (!Array.isArray(obj.kustomisasi_kosmetik)) {
    issues.push({ path: 'kustomisasi_kosmetik', message: 'Harus berupa array.' });
  } else {
    obj.kustomisasi_kosmetik.forEach((item, i) => {
      const k = item as Record<string, unknown>;
      if (!k || typeof k !== 'object') {
        issues.push({ path: `kustomisasi_kosmetik[${i}]`, message: 'Item harus objek.' });
        return;
      }
      if (!VALID_CATS.has(String(k.kategori))) issues.push({ path: `kustomisasi_kosmetik[${i}].kategori`, message: 'Enum tidak valid.' });
    });
  }

  return issues;
}
