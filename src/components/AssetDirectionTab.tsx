import { useMemo, useState } from 'react';
import { Check, Copy, Download, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { MODEL_SHEET_PATH } from '../data/gddData';
import {
  CORE_MODEL_SHEET_PALETTE,
  INITIAL_ASSET_SPECS,
  type AssetCategory,
  type AssetDirectionSpec,
} from '../data/assetDirectionData';

interface AssetDirectionTabProps {
  assets: AssetDirectionSpec[];
  onChange: (next: AssetDirectionSpec[]) => void;
}

const CATEGORIES: ('Semua' | AssetCategory)[] = [
  'Semua',
  'Teka-Teki & Mekanik',
  'Variasi Kosmetik',
  'Narasi & Jurnal',
  'Museum Basecamp',
];

export default function AssetDirectionTab({ assets, onChange }: AssetDirectionTabProps) {
  const [catFilter, setCatFilter] = useState<'Semua' | AssetCategory>('Semua');
  const [copiedId, setCopiedId] = useState<string>('');
  const [addOpen, setAddOpen] = useState(false);

  // Add form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState<AssetCategory>('Teka-Teki & Mekanik');
  const [shape, setShape] = useState('');
  const [readability, setReadability] = useState('');
  const [domHex, setDomHex] = useState('#6B705C');
  const [secHex, setSecHex] = useState('#C29B48');
  const [accHex, setAccHex] = useState('#2EC4B6');
  const [trisMin, setTrisMin] = useState(400);
  const [trisMax, setTrisMax] = useState(750);
  const [shader, setShader] = useState('Stylized cel-shaded PBR hybrid (3-band toon ramp).');
  const [promptEn, setPromptEn] = useState('');

  const filtered = useMemo(
    () => assets.filter((a) => catFilter === 'Semua' || a.category === catFilter),
    [assets, catFilter]
  );

  const totalMin = filtered.reduce((s, a) => s + a.trisMin, 0);
  const totalMax = filtered.reduce((s, a) => s + a.trisMax, 0);

  const copyString = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(key);
    setTimeout(() => setCopiedId(''), 1700);
  };

  const exportMarkdown = () => {
    const lines = ['# Arahan Aset 3D & Environment Storytelling — Jejak Sang Penjelajah', ''];
    for (const a of assets) {
      lines.push(`## ${a.code} · ${a.name} (${a.category})`);
      lines.push(`- **Bahasa Bentuk & Siluet:** ${a.shapeLanguage} ${a.mobileReadability}`);
      lines.push(
        `- **Palet Hex:** ${a.palette.map((p) => `${p.role}: ${p.name} (${p.hex})`).join(' · ')}`
      );
      lines.push(
        `- **Anggaran Poligon & Shader:** ${a.trisMin}–${a.trisMax} tris · ${a.textureSize} · ${a.shaderSpec}`
      );
      lines.push(`- **Prompt 3D (EN):** \`${a.imagePromptEn}\``);
      lines.push('');
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'arahan-aset-3d-jejak-sang-penjelajah.md';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !shape.trim() || !promptEn.trim()) return;
    const prefix =
      category === 'Teka-Teki & Mekanik'
        ? 'PR'
        : category === 'Variasi Kosmetik'
          ? 'KM'
          : category === 'Narasi & Jurnal'
            ? 'NR'
            : 'ENV';
    const nextNum = assets.filter((a) => a.category === category).length + 1;
    const newSpec: AssetDirectionSpec = {
      id: `ast-custom-${Date.now()}`,
      code: `${prefix}-${String(nextNum).padStart(2, '0')}`,
      name: name.trim(),
      category,
      referenceAnchor: 'Aset tambahan yang diselaraskan dengan 3D Production Model Sheet.',
      shapeLanguage: shape.trim(),
      mobileReadability:
        readability.trim() || 'Siluet tebal dan kontras warna jelas pada kamera isometrik mobile.',
      palette: [
        { role: 'Dominan', name: 'Warna Dominan', hex: domHex },
        { role: 'Sekunder', name: 'Warna Sekunder', hex: secHex },
        { role: 'Aksen Interaktif', name: 'Warna Aksen', hex: accHex },
      ],
      trisMin: Math.max(50, Number(trisMin) || 300),
      trisMax: Math.max(Number(trisMin) || 300, Number(trisMax) || 600),
      textureSize: '512x512 shared atlas',
      shaderSpec: shader.trim(),
      imagePromptEn: promptEn.trim(),
    };
    onChange([...assets, newSpec]);
    setAddOpen(false);
    setName('');
    setShape('');
    setReadability('');
    setPromptEn('');
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#DDD5C7]">
        <div>
          <p className="text-xs text-[#787066]">
            06. Arahan Aset 3D & Environment Storytelling
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1D1A] mt-1">
            Panduan Aset Pelengkap Model Sheet
          </h1>
          <p className="text-sm text-[#5C564E] mt-1.5 max-w-[66ch]">
            Spesifikasi teknis siap pakai untuk objek teka-teki, variasi kostum Leo Aris, halaman jurnal, dan museum basecamp agar tetap selaras dengan lembar model produksi 3D resmi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#146B53] text-[#FBF9F5] rounded-lg hover:bg-[#0E4D3C] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Aset
          </button>
          <button
            type="button"
            onClick={exportMarkdown}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#CFC6B8] text-[#1F1D1A] bg-[#FBF9F5] rounded-lg hover:bg-[#EDE8DE] cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Ekspor .md
          </button>
          <button
            type="button"
            onClick={() => onChange(INITIAL_ASSET_SPECS)}
            title="Reset daftar aset ke bawaan"
            aria-label="Reset daftar aset ke bawaan"
            className="p-2 border border-[#CFC6B8] text-[#5C564E] hover:text-[#1F1D1A] bg-[#FBF9F5] rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Master Reference Anchor & Official Swatches */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl overflow-hidden flex flex-col">
          <div className="aspect-[16/9] bg-[#EAE4D7] overflow-hidden flex-1">
            <img
              src={MODEL_SHEET_PATH}
              alt="Acuan Utama 3D Production Model Sheet Jejak Sang Penjelajah"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="px-4 py-2.5 border-t border-[#E5DEC9] text-xs text-[#5C564E]">
            Acuan visual wajib — lampirkan lembar ini saat menjalankan prompt generasi gambar aset baru.
          </div>
        </div>

        <div className="lg:col-span-7 p-6 bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl flex flex-col justify-between gap-5">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold text-[#1F1D1A]">
              Palet Resmi Model Sheet (Klik Hex untuk Salin)
            </h2>
            <p className="text-xs text-[#5C564E]">
              Aturan konsistensi: dominan batu-alam rendah saturasi, sekunder perunggu/kayu hangat, dan aksen bercahaya hanya pada objek interaktif.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CORE_MODEL_SHEET_PALETTE.map((sw) => (
              <button
                key={sw.hex}
                type="button"
                onClick={() => copyString(sw.hex, `core-${sw.hex}`)}
                className="text-left p-2.5 bg-[#F7F4EE] border border-[#E5DEC9] rounded-lg hover:border-[#146B53] transition-colors cursor-pointer"
              >
                <div
                  className="h-9 w-full rounded-md border border-black/10"
                  style={{ backgroundColor: sw.hex }}
                />
                <p className="font-mono text-xs font-semibold text-[#1F1D1A] mt-2">
                  {copiedId === `core-${sw.hex}` ? 'Tersalin!' : sw.hex}
                </p>
                <p className="text-[11px] text-[#5C564E] truncate">{sw.name}</p>
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E5DEC9] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5C564E]">
            <span>
              Total tampilan aktif: <strong className="font-mono tabular-nums text-[#1F1D1A]">{filtered.length}</strong> aset
            </span>
            <span className="font-mono tabular-nums text-[#146B53] font-semibold">
              Akumulasi budget: {totalMin.toLocaleString('id-ID')} – {totalMax.toLocaleString('id-ID')} tris
            </span>
          </div>
        </div>
      </section>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EDE8DE] rounded-lg w-fit">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCatFilter(c)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              catFilter === c
                ? 'bg-[#FBF9F5] text-[#1F1D1A] shadow-xs'
                : 'text-[#5C564E] hover:text-[#1F1D1A]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Asset Spec Cards (Strict 4-part format_per_asset) */}
      <section className="space-y-6">
        {filtered.map((a) => (
          <article
            key={a.id}
            className="bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#E5DEC9] bg-[#F3EFE6]/60 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[#787066]">
                  <span className="font-mono text-[#8A6528]">{a.code}</span> · {a.category} ·{' '}
                  <span className="font-mono tabular-nums text-[#146B53]">
                    {a.trisMin.toLocaleString('id-ID')}–{a.trisMax.toLocaleString('id-ID')} tris
                  </span>
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#1F1D1A] mt-0.5">
                  {a.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onChange(assets.filter((x) => x.id !== a.id))}
                aria-label={`Hapus ${a.name}`}
                className="p-1.5 text-[#787066] hover:text-[#9E2A2B] hover:bg-[#F8EAE9] rounded-md cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Parts 1, 2, 3 */}
              <div className="lg:col-span-7 space-y-5 text-sm">
                <div>
                  <h3 className="text-xs font-semibold text-[#5C564E]">
                    1. Bahasa Bentuk & Siluet (Readability Mobile)
                  </h3>
                  <p className="text-[#2F2B26] leading-relaxed mt-1">{a.shapeLanguage}</p>
                  <p className="text-xs text-[#5C564E] leading-relaxed mt-1.5">
                    <strong className="text-[#1F1D1A]">Keterbacaan layar kecil:</strong>{' '}
                    {a.mobileReadability}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[#5C564E]">
                    2. Palet Warna Kode Hex
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-2">
                    {a.palette.map((sw) => (
                      <button
                        key={`${a.id}-${sw.role}`}
                        type="button"
                        onClick={() => copyString(sw.hex, `${a.id}-${sw.role}`)}
                        className="flex items-center gap-2.5 p-2 bg-[#F7F4EE] border border-[#E5DEC9] rounded-lg hover:border-[#146B53] text-left cursor-pointer"
                      >
                        <span
                          className="w-7 h-7 rounded-md border border-black/10 shrink-0"
                          style={{ backgroundColor: sw.hex }}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="text-[11px] text-[#787066]">{sw.role}</p>
                          <p className="font-mono text-xs font-semibold text-[#1F1D1A]">
                            {copiedId === `${a.id}-${sw.role}` ? 'Tersalin' : sw.hex}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[#5C564E]">
                    3. Anggaran Poligon & Material Shader
                  </h3>
                  <p className="text-xs leading-relaxed text-[#433F39] mt-1">
                    <span className="font-mono font-semibold tabular-nums text-[#146B53]">
                      {a.trisMin.toLocaleString('id-ID')}–{a.trisMax.toLocaleString('id-ID')} tris
                    </span>{' '}
                    · Tekstur: {a.textureSize} · {a.shaderSpec}
                  </p>
                </div>
              </div>

              {/* Part 4: Ready-to-use English 3D Image Prompt */}
              <div className="lg:col-span-5 flex flex-col justify-between p-4 bg-[#F7F4EE] border border-[#E5DEC9] rounded-xl gap-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold text-[#5C564E]">
                      4. Prompt Generasi 3D (Bahasa Inggris)
                    </h3>
                    <button
                      type="button"
                      onClick={() => copyString(a.imagePromptEn, `pr-${a.id}`)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#146B53] text-[#FBF9F5] rounded-md hover:bg-[#0E4D3C] cursor-pointer whitespace-nowrap"
                    >
                      {copiedId === `pr-${a.id}` ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      {copiedId === `pr-${a.id}` ? 'Tersalin' : 'Salin Prompt'}
                    </button>
                  </div>
                  <p className="font-mono text-xs leading-relaxed text-[#2C2925] whitespace-pre-wrap break-words">
                    {a.imagePromptEn}
                  </p>
                </div>
                <p className="text-[11px] text-[#787066] border-t border-[#E5DEC9] pt-2">
                  Keterkaitan: {a.referenceAnchor}
                </p>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Add New Asset Modal */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1D1A]/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setAddOpen(false)}
        >
          <form
            onSubmit={handleAdd}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5DEC9]">
              <h2 className="font-display text-xl font-semibold text-[#1F1D1A]">
                Tambah Spesifikasi Aset 3D
              </h2>
              <button type="button" onClick={() => setAddOpen(false)} className="p-1.5 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-3 overflow-auto text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama aset"
                  className="px-3 py-2 bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as AssetCategory)}
                  className="px-3 py-2 bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
                >
                  {CATEGORIES.filter((c) => c !== 'Semua').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={2}
                required
                value={shape}
                onChange={(e) => setShape(e.target.value)}
                placeholder="Bahasa bentuk & siluet"
                className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
              />
              <input
                type="text"
                value={readability}
                onChange={(e) => setReadability(e.target.value)}
                placeholder="Catatan keterbacaan di layar mobile"
                className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
              />
              <div className="grid grid-cols-3 gap-3">
                <label className="space-y-1">
                  <span className="text-[#5C564E]">Dominan</span>
                  <input
                    type="text"
                    value={domHex}
                    onChange={(e) => setDomHex(e.target.value)}
                    className="w-full px-2 py-1.5 font-mono bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#5C564E]">Sekunder</span>
                  <input
                    type="text"
                    value={secHex}
                    onChange={(e) => setSecHex(e.target.value)}
                    className="w-full px-2 py-1.5 font-mono bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#5C564E]">Aksen</span>
                  <input
                    type="text"
                    value={accHex}
                    onChange={(e) => setAccHex(e.target.value)}
                    className="w-full px-2 py-1.5 font-mono bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min={50}
                  value={trisMin}
                  onChange={(e) => setTrisMin(Number(e.target.value))}
                  placeholder="Min tris"
                  className="px-3 py-2 font-mono bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
                />
                <input
                  type="number"
                  min={50}
                  value={trisMax}
                  onChange={(e) => setTrisMax(Number(e.target.value))}
                  placeholder="Max tris"
                  className="px-3 py-2 font-mono bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
                />
              </div>
              <input
                type="text"
                value={shader}
                onChange={(e) => setShader(e.target.value)}
                placeholder="Material / shader spec"
                className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
              />
              <textarea
                rows={3}
                required
                value={promptEn}
                onChange={(e) => setPromptEn(e.target.value)}
                placeholder="Prompt generasi gambar 3D (Bahasa Inggris, orthographic/isometric, studio lighting, no watermark)"
                className="w-full px-3 py-2 font-mono bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
              />
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-[#E5DEC9] bg-[#F7F4EE]">
              <button type="button" onClick={() => setAddOpen(false)} className="text-xs text-[#5C564E] cursor-pointer">
                Batal
              </button>
              <button type="submit" className="px-4 py-2 text-xs font-medium bg-[#146B53] text-[#FBF9F5] rounded-lg cursor-pointer">
                Simpan Aset
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
