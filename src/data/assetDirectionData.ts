export type AssetCategory =
  | 'Teka-Teki & Mekanik'
  | 'Variasi Kosmetik'
  | 'Narasi & Jurnal'
  | 'Museum Basecamp';

export interface HexSwatch {
  role: 'Dominan' | 'Sekunder' | 'Aksen Interaktif';
  name: string;
  hex: string;
}

export interface AssetDirectionSpec {
  id: string;
  code: string;
  name: string;
  category: AssetCategory;
  referenceAnchor: string;
  shapeLanguage: string;
  mobileReadability: string;
  palette: HexSwatch[];
  trisMin: number;
  trisMax: number;
  textureSize: string;
  shaderSpec: string;
  imagePromptEn: string;
}

export const CORE_MODEL_SHEET_PALETTE: HexSwatch[] = [
  { role: 'Dominan', name: 'Batu Candi Berlumut', hex: '#6B705C' },
  { role: 'Dominan', name: 'Batu Jurang Krag’thor', hex: '#3B4240' },
  { role: 'Sekunder', name: 'Perunggu & Zirah Kuno', hex: '#C29B48' },
  { role: 'Sekunder', name: 'Lumut Tropis', hex: '#4A7C59' },
  { role: 'Sekunder', name: 'Jaket Safari Leo', hex: '#B08968' },
  { role: 'Sekunder', name: 'Celana Zaitun Leo', hex: '#588157' },
  { role: 'Aksen Interaktif', name: 'Kristal Giok Aktif', hex: '#2EC4B6' },
  { role: 'Aksen Interaktif', name: 'Sinar Surya & Artefak', hex: '#FFD166' },
];

export const INITIAL_ASSET_SPECS: AssetDirectionSpec[] = [
  {
    id: 'ast-01',
    code: 'PR-01',
    name: 'Cermin Kuno Pemantul Surya',
    category: 'Teka-Teki & Mekanik',
    referenceAnchor: 'Menyelaraskan gaya ornamen Harta Karun Utama & Kompas Pusaka pada model sheet.',
    shapeLanguage:
      'Kombinasi dasar silinder oktagonal berat (stabilitas arsitektur candi) dengan bingkai vertikal persegi bevel dan mahkota segitiga panah penunjuk arah yang tajam di bagian bawah.',
    mobileReadability:
      'Tinggi minimal 1,8x bahu Leo; jarum panah emas menonjol keluar dari siluet tumpuan sehingga arah pantulan terbaca seketika dari kamera isometrik miring.',
    palette: [
      { role: 'Dominan', name: 'Batu Andesit Lumut', hex: '#6B705C' },
      { role: 'Sekunder', name: 'Perunggu Ukiran Tua', hex: '#C29B48' },
      { role: 'Aksen Interaktif', name: 'Kaca Surya Aktif', hex: '#FFD166' },
    ],
    trisMin: 650,
    trisMax: 950,
    textureSize: '512x512 atlas (shared temple trim)',
    shaderSpec:
      'Stylized cel-shaded PBR hybrid (MeshToon / 3-band ramp + metalness 0.85 pada bingkai emas & kaca). Rim emission #FFD166 meningkat saat terkena sinar matahari.',
    imagePromptEn:
      '3D game prop production sheet of an ancient Southeast Asian rotatable sun-reflecting mirror pedestal, stylized low-poly hand-painted aesthetic matching temple ruin style, octagonal mossy carved stone plinth (#6B705C, #4A7C59), ornate antique bronze frame (#C29B48) with directional arrow pointer on rotating base, luminous gold-tinted mirror glass (#FFD166) with faint jade rune ring (#2EC4B6), orthographic front side top and 3/4 isometric views neatly arranged on a neutral light warm gray grid background, even soft studio lighting, crisp silhouette, clean surfaces, no text, no labels, no watermark.',
  },
  {
    id: 'ast-02',
    code: 'PR-02',
    name: 'Pilar Jangkar Tali Kait',
    category: 'Teka-Teki & Mekanik',
    referenceAnchor: 'Mengadopsi pengait baja di tangan kiri Leo Aris & tekstur gerbang Nusa Mistika.',
    shapeLanguage:
      'Silinder batu meruncing ke atas seperti tonggak tambat dermaga kuno, diakhiri cincin torus emas tebal di puncak agar titik kait langsung terpisah dari tebing batu di belakangnya.',
    mobileReadability:
      'Proporsi cincin emas sengaja dibuat 35% lebih besar (chunky stylized scale) sehingga mudah dilihat pemain saat berdiri di tepi jurang pada layar 6 inci.',
    palette: [
      { role: 'Dominan', name: 'Batu Tebing Gelap', hex: '#5A6050' },
      { role: 'Sekunder', name: 'Tali Rami Kuno', hex: '#9C6644' },
      { role: 'Aksen Interaktif', name: 'Cincin Kait Emas', hex: '#FFD166' },
    ],
    trisMin: 320,
    trisMax: 520,
    textureSize: '256x256 trim strip',
    shaderSpec:
      'Matte stone roughness 0.9 berpadu metalness 0.85 pada cincin puncak. Tambahkan subtle specular pulse saat Leo memasuki radius jangkau Grappling Hook.',
    imagePromptEn:
      '3D game environment asset sheet of an ancient grappling hook anchor bollard post, stylized low-poly game art matching mossy jungle temple ruins, tapered carved stone pillar (#5A6050) wrapped with coiled weathered rope (#9C6644), oversized gleaming antique gold torus ring at the top (#FFD166) with subtle glowing turquoise rune notch (#2EC4B6), orthographic front side top and isometric 3/4 view, neutral flat studio background, soft even directional lighting, bold readable mobile silhouette, zero text, zero labels, zero watermark.',
  },
  {
    id: 'ast-03',
    code: 'PR-03',
    name: 'Obor Penjelajah Anti-Hujan',
    category: 'Teka-Teki & Mekanik',
    referenceAnchor: 'Menyesuaikan material kulit, kayu, dan logam pada perlengkapan ransel Leo Aris.',
    shapeLanguage:
      'Tangkai silinder sedikit melengkung ergonomis menuju keranjang besi berbentuk bunga mekar yang melindungi api berbentuk tetesan rendah-poli (teardrop) di tengah.',
    mobileReadability:
      'Pendar api kuning-oranye kontras tinggi di dalam gua gelap; siluet keranjang logam mudah dibedakan dari parang rimba dan sekop lipat.',
    palette: [
      { role: 'Dominan', name: 'Kayu Mahoni & Kulit', hex: '#6F4E37' },
      { role: 'Sekunder', name: 'Besi Tempa Antik', hex: '#4A4E4D' },
      { role: 'Aksen Interaktif', name: 'Api Resin Hangat', hex: '#F4A261' },
    ],
    trisMin: 260,
    trisMax: 420,
    textureSize: '256x256 shared prop map',
    shaderSpec:
      'Unlit additive gradient cone untuk api (#FFD166 inti ke #F4A261 luar) dengan vertex sway sederhana; tanpa shadow casting mahal pada partikel bara.',
    imagePromptEn:
      '3D game handheld prop turntable sheet of a rugged explorer rain-proof resin torch, stylized low-poly hand-painted aesthetic, wrapped leather and dark wood handle (#6F4E37), ornate blackened bronze cage head (#4A4E4D) cradling a bright stylized warm amber-gold teardrop flame (#F4A261, #FFD166), orthographic front side top and 3/4 view, clean neutral warm-gray studio backdrop, soft neutral lighting without heavy glare, crisp chunky silhouette, no text, no watermark.',
  },
  {
    id: 'ast-04',
    code: 'KM-01',
    name: 'Mantel Hujan Pelaut Pirus',
    category: 'Variasi Kosmetik',
    referenceAnchor: 'Menggunakan rig tubuh, proporsi bahu, dan ransel dasar Leo Aris pada model sheet.',
    shapeLanguage:
      'Bentuk trapesium longgar dengan kerah tinggi dan tudung terlipat di punggung atas untuk mempertahankan siluet segitiga terbalik yang lincah.',
    mobileReadability:
      'Warna pirus cerah berpadu kancing kuning emas menonjol jelas di tengah cuaca hujan badai kelabu atau di dalam hutan bakau gelap.',
    palette: [
      { role: 'Dominan', name: 'Kain Lilin Pirus', hex: '#2A9D8F' },
      { role: 'Sekunder', name: 'Tali & Sepatu Kulit', hex: '#5C3D2E' },
      { role: 'Aksen Interaktif', name: 'Kancing & Gesper Emas', hex: '#FFD166' },
    ],
    trisMin: 1450,
    trisMax: 1950,
    textureSize: '1024x1024 character atlas',
    shaderSpec:
      'Shared character toon-PBR shader; roughness mantel diturunkan menjadi 0.35 saat status hujan aktif agar kilau basah terasa alami di mobile.',
    imagePromptEn:
      '3D character costume variation turnaround sheet for an athletic male explorer wearing a stylized weathered turquoise sailor rain poncho coat (#2A9D8F) with rolled hood, dark leather utility belt and boots (#5C3D2E), antique gold clasps and compass strap (#FFD166), olive cargo trousers (#588157), stylized low-poly hand-painted proportions matching adventure game hero, front side back and top orthographic views on neutral light gray grid background, even studio lighting, clean silhouette, no text, no watermark.',
  },
  {
    id: 'ast-05',
    code: 'KM-02',
    name: 'Zirah Penjelajah Retak Giok',
    category: 'Variasi Kosmetik',
    referenceAnchor: 'Fusi langsung antara siluet Leo Aris dan motif zirah bahu perunggu serta kristal Krag’thor.',
    shapeLanguage:
      'Pelindung bahu asimetris bersudut tegas (sebelah kiri lebih besar bertatahkan serpihan kristal) dipadukan jubah pendek compang-camping di bagian pinggang.',
    mobileReadability:
      'Siluet bahu runcing dan urat giok bercahaya membedakan kostum end-game ini secara instan tanpa menambah beban visual di wajah karakter.',
    palette: [
      { role: 'Dominan', name: 'Batu Zirah Obsidian', hex: '#3B4240' },
      { role: 'Sekunder', name: 'Perunggu Kuno Krag’thor', hex: '#C29B48' },
      { role: 'Aksen Interaktif', name: 'Retakan Kristal Giok', hex: '#2EC4B6' },
    ],
    trisMin: 1750,
    trisMax: 2300,
    textureSize: '1024x1024 character + emissive mask',
    shaderSpec:
      'Cel-shaded metal/stone split mask + emissive map tipis (#2EC4B6) pada retakan bahu dan lengan kanan dengan denyut sinus lambat 0.5 Hz.',
    imagePromptEn:
      '3D character cosmetic armor turnaround sheet for an adventure explorer hero, stylized low-poly hand-painted game art combining safari silhouette with ancient guardian stone armor, dark slate obsidian shoulder pauldrons and bracers (#3B4240), antique bronze filigree trim (#C29B48), glowing cracked jade-teal crystal veins running along the right forearm and chest plate (#2EC4B6), orthographic front side back and top views on neutral light gray background, balanced soft studio lighting, no text, no watermark.',
  },
  {
    id: 'ast-06',
    code: 'KM-03',
    name: 'Topi Rimba & Ikat Kepala Surya',
    category: 'Variasi Kosmetik',
    referenceAnchor: 'Aksesori kepala modular yang pas di atas rambut Leo Aris pada model sheet.',
    shapeLanguage:
      'Topi fedora penjelajah bertepi lebar melengkung lembut dengan pita kulit berkancing medali surya bundar di sisi depan.',
    mobileReadability:
      'Lebar tepi topi dibuat proporsional 1,25x lebar kepala agar langsung dikenali bahkan dari sudut kamera top-down isometrik.',
    palette: [
      { role: 'Dominan', name: 'Kanvas Khaki Hangat', hex: '#B08968' },
      { role: 'Sekunder', name: 'Pita Kulit Tua', hex: '#5C3D2E' },
      { role: 'Aksen Interaktif', name: 'Medali Surya Emas', hex: '#FFD166' },
    ],
    trisMin: 240,
    trisMax: 380,
    textureSize: '256x256 accessory sheet',
    shaderSpec:
      'Single-sided solid mesh dengan bevel pada tepi pita; roughness kain 0.85 berpadu specular logam 0.8 pada medali surya.',
    imagePromptEn:
      '3D game modular headgear asset sheet showing a stylized low-poly wide-brim jungle explorer fedora hat (#B08968) with stitched dark leather band (#5C3D2E) and a small embossed golden sun medallion pin (#FFD166), paired beside a golden woven sun headband variation, orthographic front side top and 3/4 isometric views, clean neutral light warm-gray backdrop, soft studio lighting, crisp edges, no text, no watermark.',
  },
  {
    id: 'ast-07',
    code: 'NR-01',
    name: 'Potongan Halaman Jurnal Kakek',
    category: 'Narasi & Jurnal',
    referenceAnchor: 'Serasi dengan prop Peta Kuno berujung sobek pada baris bawah model sheet.',
    shapeLanguage:
      'Lembaran perkamen persegi panjang dengan sudut sobekan diagonal organik serta gulungan pita rami tipis yang sedikit terangkat di atas lantai.',
    mobileReadability:
      'Efek melayang pelan dengan kontras terang kertas krem (#F4E4C1) di atas pasir atau batu lumut gelap sehingga mudah terlihat dari kejauhan.',
    palette: [
      { role: 'Dominan', name: 'Perkamen Tua Hangat', hex: '#F4E4C1' },
      { role: 'Sekunder', name: 'Tinta Cokelat Sepia', hex: '#5C4033' },
      { role: 'Aksen Interaktif', name: 'Segel Lilin & Pendar', hex: '#E76F51' },
    ],
    trisMin: 120,
    trisMax: 220,
    textureSize: '512x512 decal sheet',
    shaderSpec:
      'Double-sided alpha cutout untuk tepi sobekan perkamen + animasi vertex wave halus dan soft golden sparkle billboard di sekelilingnya.',
    imagePromptEn:
      '3D game collectible prop turnaround sheet of a torn ancient explorer journal page, stylized low-poly hand-painted aesthetic matching old parchment treasure map, ragged aged cream paper (#F4E4C1) with sepia ink compass sketches and temple diagram lines (#5C4033), small cracked terracotta wax seal (#E76F51) on corner, subtle curled edges, orthographic flat top side and 3/4 floating view on neutral light gray backdrop, soft even studio lighting, no readable text, no letters, no watermark.',
  },
  {
    id: 'ast-08',
    code: 'ENV-01',
    name: 'Museum Basecamp & Galeri Relik',
    category: 'Museum Basecamp',
    referenceAnchor: 'Menggabungkan arsitektur candi terbuka Nusa Mistika dengan nuansa hangat ruang pamer kayu-batu.',
    shapeLanguage:
      'Komposisi lantai diorama oktagonal bertingkat dua dengan skylight lengkung di tengah atap untuk memfokuskan berkas cahaya alami langsung ke pedestal relik legendaris.',
    mobileReadability:
      'Jalur pejalan kaki melingkar lebar di sekeliling ruang utama mencegah kamera terhalang pilar; tiap pedestal dipisahkan jarak minimal 2,5 meter.',
    palette: [
      { role: 'Dominan', name: 'Dinding Batu Hangat', hex: '#6B705C' },
      { role: 'Sekunder', name: 'Kayu Jati & Kaca Display', hex: '#8B5E3C' },
      { role: 'Aksen Interaktif', name: 'Sorotan Relik & Giok', hex: '#FFD166' },
    ],
    trisMin: 8500,
    trisMax: 13500,
    textureSize: '2x 1024x1024 trim sheets + lightmap',
    shaderSpec:
      'Baked vertex AO + lightmap matahari lembut (sky aperture), kaca lemari memakai translucent fresnel murah (non-refraction) agar stabil 60 FPS di perangkat mobile.',
    imagePromptEn:
      'Isometric 3D architectural diorama cutaway of a cozy tropical relic museum basecamp interior, stylized low-poly hand-painted game art inspired by mossy ancient ruins and warm explorer gallery, octagonal stone floor tiles (#6B705C, #4A7C59), carved teak wood display pedestals (#8B5E3C) under clean glass cases holding golden artifacts and glowing jade crystals (#2EC4B6), circular sun skylight shaft casting warm golden light (#FFD166) onto the centerpiece chest, orthographic isometric 3/4 view floating neatly on neutral warm-gray background, studio lighting, no text, no labels, no watermark.',
  },
];
