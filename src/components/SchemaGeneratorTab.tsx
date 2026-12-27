import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  AI_STUDIO_JSON_SCHEMA,
  INITIAL_STRUCTURED_SCHEMA,
  validateFlatSchema,
  type CosmeticCategory,
  type HalamanJurnalItem,
  type KustomisasiKosmetikItem,
  type RelicRarity,
  type RelikMuseumItem,
  type SchemaBiome,
  type StructuredGameSchema,
  type UpgradeAlatItem,
} from '../data/structuredSchemaData';

interface SchemaGeneratorTabProps {
  data: StructuredGameSchema;
  onChange: (next: StructuredGameSchema) => void;
}

type SubView = 'relik' | 'jurnal' | 'upgrade' | 'kosmetik' | 'json';

const BIOMES: SchemaBiome[] = ['Pantai', 'Hutan', 'Kuil', 'Kawah'];
const RARITIES: RelicRarity[] = ['Umum', 'Langka', 'Legendaris'];
const COSMETIC_CATS: CosmeticCategory[] = ['Pakaian', 'Topi', 'Ransel'];

export default function SchemaGeneratorTab({ data, onChange }: SchemaGeneratorTabProps) {
  const [subView, setSubView] = useState<SubView>('relik');
  const [biomeFilter, setBiomeFilter] = useState<'Semua' | SchemaBiome>('Semua');
  const [rarityFilter, setRarityFilter] = useState<'Semua' | RelicRarity>('Semua');
  const [cosmeticFilter, setCosmeticFilter] = useState<'Semua' | CosmeticCategory>('Semua');
  const [copiedMode, setCopiedMode] = useState<'' | 'data' | 'schema'>('');
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');

  // Quick Add Relic Modal
  const [addRelicOpen, setAddRelicOpen] = useState(false);
  const [rName, setRName] = useState('');
  const [rBiome, setRBiome] = useState<SchemaBiome>('Pantai');
  const [rRarity, setRRarity] = useState<RelicRarity>('Langka');
  const [rHint, setRHint] = useState('');
  const [rLore, setRLore] = useState('');
  const [rCoins, setRCoins] = useState(140);

  // Quick Add Journal Page Modal
  const [addJournalOpen, setAddJournalOpen] = useState(false);
  const [jTitle, setJTitle] = useState('');
  const [jBiome, setJBiome] = useState<SchemaBiome>('Kuil');
  const [jHint, setJHint] = useState('');
  const [jSketch, setJSketch] = useState('');

  // Quick Add Cosmetic Modal
  const [addCosmOpen, setAddCosmOpen] = useState(false);
  const [cName, setCName] = useState('');
  const [cCat, setCCat] = useState<CosmeticCategory>('Topi');
  const [cReq, setCReq] = useState('');

  const issues = useMemo(() => validateFlatSchema(data), [data]);
  const prettyJson = useMemo(() => JSON.stringify(data, null, 2), [data]);
  const prettySchema = useMemo(() => JSON.stringify(AI_STUDIO_JSON_SCHEMA, null, 2), []);

  const filteredRelics = useMemo(() => {
    return data.relik_museum.filter((r) => {
      if (biomeFilter !== 'Semua' && r.bioma !== biomeFilter) return false;
      if (rarityFilter !== 'Semua' && r.kelangkaan !== rarityFilter) return false;
      return true;
    });
  }, [data.relik_museum, biomeFilter, rarityFilter]);

  const filteredJournal = useMemo(() => {
    return [...data.halaman_jurnal]
      .sort((a, b) => a.nomor_halaman - b.nomor_halaman)
      .filter((j) => biomeFilter === 'Semua' || j.bioma === biomeFilter);
  }, [data.halaman_jurnal, biomeFilter]);

  const filteredCosmetics = useMemo(() => {
    return data.kustomisasi_kosmetik.filter(
      (k) => cosmeticFilter === 'Semua' || k.kategori === cosmeticFilter
    );
  }, [data.kustomisasi_kosmetik, cosmeticFilter]);

  const copyText = async (text: string, mode: 'data' | 'schema') => {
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
    setCopiedMode(mode);
    setTimeout(() => setCopiedMode(''), 1800);
  };

  const downloadJson = () => {
    const blob = new Blob([prettyJson], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jejak-sang-penjelajah-schema.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setImportError('');
    try {
      const parsed = JSON.parse(importText);
      const found = validateFlatSchema(parsed);
      if (found.length > 0) {
        setImportError(`${found.length} kesalahan skema: ${found[0].path} — ${found[0].message}`);
        return;
      }
      onChange(parsed as StructuredGameSchema);
      setImportOpen(false);
      setImportText('');
    } catch {
      setImportError('Format JSON tidak valid. Periksa tanda kutip atau koma yang hilang.');
    }
  };

  const handleAddRelic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rName.trim() || !rLore.trim()) return;
    const prefix =
      rBiome === 'Pantai' ? 'PT' : rBiome === 'Hutan' ? 'HT' : rBiome === 'Kuil' ? 'KL' : 'KW';
    const nextNum = data.relik_museum.filter((x) => x.bioma === rBiome).length + 1;
    const newItem: RelikMuseumItem = {
      id: `REL-${prefix}-${String(nextNum).padStart(2, '0')}`,
      nama: rName.trim(),
      bioma: rBiome,
      kelangkaan: rRarity,
      petunjuk_lokasi_diegetik:
        rHint.trim() || 'Terdapat pantulan cahaya halus di sudut reruntuhan bioma ini.',
      lore_museum: rLore.trim(),
      nilai_koin: Math.max(0, Math.round(Number(rCoins) || 50)),
    };
    onChange({ ...data, relik_museum: [...data.relik_museum, newItem] });
    setAddRelicOpen(false);
    setRName('');
    setRHint('');
    setRLore('');
  };

  const handleAddJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jTitle.trim() || !jHint.trim()) return;
    const nextPage =
      data.halaman_jurnal.reduce((max, j) => Math.max(max, j.nomor_halaman), 0) + 1;
    const newItem: HalamanJurnalItem = {
      id: `JRN-${String(nextPage).padStart(2, '0')}`,
      nomor_halaman: nextPage,
      bioma: jBiome,
      judul_catatan: jTitle.trim(),
      petunjuk_puzzle: jHint.trim(),
      elemen_visual_sketsa: jSketch.trim() || 'Sketsa pensil simbol kuno dan garis arah kompas.',
    };
    onChange({ ...data, halaman_jurnal: [...data.halaman_jurnal, newItem] });
    setAddJournalOpen(false);
    setJTitle('');
    setJHint('');
    setJSketch('');
  };

  const handleAddCosmetic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim()) return;
    const newItem: KustomisasiKosmetikItem = {
      id: `KOS-${String(data.kustomisasi_kosmetik.length + 1).padStart(2, '0')}`,
      kategori: cCat,
      nama_item: cName.trim(),
      syarat_pencapaian: cReq.trim() || 'Buka setelah menamatkan ekspedisi utama.',
    };
    onChange({ ...data, kustomisasi_kosmetik: [...data.kustomisasi_kosmetik, newItem] });
    setAddCosmOpen(false);
    setCName('');
    setCReq('');
  };

  const updateUpgrade = (idx: number, patch: Partial<UpgradeAlatItem>) => {
    const next = data.upgrade_alat.map((u, i) => (i === idx ? { ...u, ...patch } : u));
    onChange({ ...data, upgrade_alat: next });
  };

  return (
    <div className="space-y-8">
      {/* Header & Quick Export Actions */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#DDD5C7]">
        <div>
          <p className="text-xs text-[#787066]">
            05. Generator Skema JSON Datar · Galeri Relik & Jurnal Kakek
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1D1A] mt-1">
            Galeri Relik, Jurnal & Data Terstruktur
          </h1>
          <p className="text-sm text-[#5C564E] mt-1.5 max-w-[66ch]">
            Koleksi siap impor untuk inventaris, pameran museum ala <em>Animal Crossing</em>, halaman Jurnal Kakek, peningkatan alat, serta kosmetik. Seluruh struktur tervalidasi sesuai aturan JSON datar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => copyText(prettyJson, 'data')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#146B53] text-[#FBF9F5] rounded-lg hover:bg-[#0E4D3C] cursor-pointer whitespace-nowrap"
          >
            {copiedMode === 'data' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedMode === 'data' ? 'JSON Tersalin' : 'Salin JSON Data'}
          </button>
          <button
            type="button"
            onClick={() => copyText(prettySchema, 'schema')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#CFC6B8] text-[#1F1D1A] bg-[#FBF9F5] rounded-lg hover:bg-[#EDE8DE] cursor-pointer whitespace-nowrap"
          >
            {copiedMode === 'schema' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedMode === 'schema' ? 'Skema Tersalin' : 'Salin Structured Schema'}
          </button>
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#CFC6B8] text-[#1F1D1A] bg-[#FBF9F5] rounded-lg hover:bg-[#EDE8DE] cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            Impor
          </button>
          <button
            type="button"
            onClick={downloadJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#CFC6B8] text-[#1F1D1A] bg-[#FBF9F5] rounded-lg hover:bg-[#EDE8DE] cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            .json
          </button>
        </div>
      </section>

      {/* Summary & Live Validation Ribbon */}
      <section className="grid grid-cols-2 lg:grid-cols-5 border-y border-[#DDD5C7] divide-y lg:divide-y-0 lg:divide-x divide-[#DDD5C7]">
        <div className="py-4 px-4 lg:pl-0">
          <p className="text-xs text-[#787066]">Relik Museum</p>
          <p className="font-mono text-xl font-semibold tabular-nums text-[#1F1D1A] mt-0.5">
            {data.relik_museum.length}
          </p>
        </div>
        <div className="py-4 px-4">
          <p className="text-xs text-[#787066]">Halaman Jurnal</p>
          <p className="font-mono text-xl font-semibold tabular-nums text-[#1F1D1A] mt-0.5">
            {data.halaman_jurnal.length}
          </p>
        </div>
        <div className="py-4 px-4">
          <p className="text-xs text-[#787066]">Level Upgrade</p>
          <p className="font-mono text-xl font-semibold tabular-nums text-[#1F1D1A] mt-0.5">
            {data.upgrade_alat.length}
          </p>
        </div>
        <div className="py-4 px-4">
          <p className="text-xs text-[#787066]">Kosmetik</p>
          <p className="font-mono text-xl font-semibold tabular-nums text-[#1F1D1A] mt-0.5">
            {data.kustomisasi_kosmetik.length}
          </p>
        </div>
        <div className="py-4 px-4 lg:pr-0 col-span-2 lg:col-span-1 flex items-center justify-between gap-2">
          <div>
            <p className="text-xs text-[#787066]">Status Skema</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              {issues.length === 0 ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#146B53] shrink-0" />
                  <span className="text-sm font-semibold text-[#146B53]">Valid</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-[#9E2A2B] shrink-0" />
                  <span className="text-sm font-semibold text-[#9E2A2B]">
                    {issues.length} isu
                  </span>
                </>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onChange(INITIAL_STRUCTURED_SCHEMA)}
            title="Reset data skema ke bawaan"
            aria-label="Reset data skema ke bawaan"
            className="p-1.5 text-[#5C564E] hover:text-[#1F1D1A] hover:bg-[#EDE8DE] rounded-md cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Sub-navigation Switcher */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EDE8DE] rounded-lg">
          {([
            ['relik', 'Galeri Relik'],
            ['jurnal', 'Jurnal Kakek'],
            ['upgrade', 'Upgrade Alat'],
            ['kosmetik', 'Kosmetik'],
            ['json', 'JSON Datar'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubView(id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                subView === id
                  ? 'bg-[#FBF9F5] text-[#1F1D1A] shadow-xs'
                  : 'text-[#5C564E] hover:text-[#1F1D1A]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {(subView === 'relik' || subView === 'jurnal') && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={biomeFilter}
              onChange={(e) => setBiomeFilter(e.target.value as 'Semua' | SchemaBiome)}
              aria-label="Filter bioma"
              className="px-3 py-1.5 text-xs bg-[#FBF9F5] border border-[#DDD5C7] rounded-lg cursor-pointer"
            >
              <option value="Semua">Bioma: Semua</option>
              {BIOMES.map((b) => (
                <option key={b} value={b}>
                  Bioma: {b}
                </option>
              ))}
            </select>

            {subView === 'relik' && (
              <>
                <select
                  value={rarityFilter}
                  onChange={(e) => setRarityFilter(e.target.value as 'Semua' | RelicRarity)}
                  aria-label="Filter kelangkaan"
                  className="px-3 py-1.5 text-xs bg-[#FBF9F5] border border-[#DDD5C7] rounded-lg cursor-pointer"
                >
                  <option value="Semua">Kelangkaan: Semua</option>
                  {RARITIES.map((r) => (
                    <option key={r} value={r}>
                      Kelangkaan: {r}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setAddRelicOpen(true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#146B53] text-[#FBF9F5] rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah Relik
                </button>
              </>
            )}

            {subView === 'jurnal' && (
              <button
                type="button"
                onClick={() => setAddJournalOpen(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#146B53] text-[#FBF9F5] rounded-lg cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Halaman
              </button>
            )}
          </div>
        )}

        {subView === 'kosmetik' && (
          <div className="flex items-center gap-2">
            <select
              value={cosmeticFilter}
              onChange={(e) => setCosmeticFilter(e.target.value as 'Semua' | CosmeticCategory)}
              aria-label="Filter kategori kosmetik"
              className="px-3 py-1.5 text-xs bg-[#FBF9F5] border border-[#DDD5C7] rounded-lg cursor-pointer"
            >
              <option value="Semua">Kategori: Semua</option>
              {COSMETIC_CATS.map((c) => (
                <option key={c} value={c}>
                  Kategori: {c}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setAddCosmOpen(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#146B53] text-[#FBF9F5] rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Item
            </button>
          </div>
        )}
      </section>

      {/* SECTION 1: Galeri Relik Museum */}
      {subView === 'relik' && (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRelics.map((r) => (
            <article
              key={r.id}
              className="p-6 bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-[#787066]">
                  <span>
                    <span className="font-mono text-[#8A6528]">{r.id}</span> · {r.bioma} ·{' '}
                    <span className={r.kelangkaan === 'Legendaris' ? 'text-[#8A6528] font-medium' : r.kelangkaan === 'Langka' ? 'text-[#146B53] font-medium' : ''}>
                      {r.kelangkaan}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        relik_museum: data.relik_museum.filter((x) => x.id !== r.id),
                      })
                    }
                    aria-label={`Hapus ${r.nama}`}
                    className="p-1 text-[#787066] hover:text-[#9E2A2B] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h2 className="font-display text-xl font-semibold text-[#1F1D1A]">{r.nama}</h2>
                <p className="text-sm leading-relaxed text-[#2F2B26]">{r.lore_museum}</p>
              </div>

              <div className="pt-4 border-t border-[#E5DEC9] space-y-2">
                <p className="text-xs text-[#5C564E] leading-relaxed">
                  <strong className="text-[#1F1D1A]">Petunjuk diegetik:</strong>{' '}
                  {r.petunjuk_lokasi_diegetik}
                </p>
                <p className="font-mono text-xs font-semibold tabular-nums text-[#146B53]">
                  Nilai museum: {r.nilai_koin} Koin
                </p>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* SECTION 2: Halaman Jurnal Kakek */}
      {subView === 'jurnal' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredJournal.map((j) => (
            <article
              key={j.id}
              className="p-6 bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#787066]">
                  <span>
                    Halaman <span className="font-mono text-[#8A6528]">{String(j.nomor_halaman).padStart(2, '0')}</span> · {j.bioma} · <span className="font-mono">{j.id}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        halaman_jurnal: data.halaman_jurnal.filter((x) => x.id !== j.id),
                      })
                    }
                    aria-label={`Hapus ${j.judul_catatan}`}
                    className="p-1 text-[#787066] hover:text-[#9E2A2B] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h2 className="font-display text-xl font-semibold text-[#1F1D1A]">
                  {j.judul_catatan}
                </h2>
                <p className="text-sm leading-relaxed text-[#2F2B26]">{j.petunjuk_puzzle}</p>
              </div>

              <div className="pt-3 border-t border-[#E5DEC9] text-xs italic text-[#5C564E]">
                Sketsa halaman: {j.elemen_visual_sketsa}
              </div>
            </article>
          ))}
        </section>
      )}

      {/* SECTION 3: Upgrade Alat */}
      {subView === 'upgrade' && (
        <section className="bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-[#DDD5C7] text-xs text-[#5C564E] bg-[#F3EFE6]">
                <th className="py-3 px-4 font-semibold">Alat</th>
                <th className="py-3 px-3 font-semibold text-center">Level</th>
                <th className="py-3 px-4 font-semibold">Efek Peningkatan</th>
                <th className="py-3 px-3 font-semibold text-right">Biaya Koin</th>
                <th className="py-3 px-3 font-semibold text-right">Biaya Permata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DEC9] text-sm">
              {data.upgrade_alat.map((u, idx) => (
                <tr key={`${u.alat}-${u.level}`} className="hover:bg-[#F3EFE6]/60">
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-[#1F1D1A] whitespace-nowrap">
                    {u.alat}
                  </td>
                  <td className="py-3 px-3 text-center font-mono tabular-nums text-[#8A6528]">
                    Lv {u.level}
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="text"
                      value={u.efek_peningkatan}
                      aria-label={`Efek ${u.alat} level ${u.level}`}
                      onChange={(e) => updateUpgrade(idx, { efek_peningkatan: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs bg-[#F7F4EE] border border-[#DDD5C7] rounded-md text-[#2F2B26]"
                    />
                  </td>
                  <td className="py-3 px-3 text-right">
                    <input
                      type="number"
                      min={0}
                      value={u.biaya_koin}
                      aria-label={`Biaya koin ${u.alat} level ${u.level}`}
                      onChange={(e) =>
                        updateUpgrade(idx, {
                          biaya_koin: Math.max(0, Math.round(Number(e.target.value))),
                        })
                      }
                      className="w-20 px-2 py-1 text-right font-mono text-xs tabular-nums bg-[#F7F4EE] border border-[#DDD5C7] rounded-md"
                    />
                  </td>
                  <td className="py-3 px-3 text-right">
                    <input
                      type="number"
                      min={0}
                      value={u.biaya_permata}
                      aria-label={`Biaya permata ${u.alat} level ${u.level}`}
                      onChange={(e) =>
                        updateUpgrade(idx, {
                          biaya_permata: Math.max(0, Math.round(Number(e.target.value))),
                        })
                      }
                      className="w-20 px-2 py-1 text-right font-mono text-xs tabular-nums bg-[#F7F4EE] border border-[#DDD5C7] rounded-md"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* SECTION 4: Kustomisasi Kosmetik */}
      {subView === 'kosmetik' && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredCosmetics.map((k) => (
            <article
              key={k.id}
              className="p-5 bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#787066]">
                  <span>
                    <span className="font-mono text-[#8A6528]">{k.id}</span> · {k.kategori}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        kustomisasi_kosmetik: data.kustomisasi_kosmetik.filter((x) => x.id !== k.id),
                      })
                    }
                    aria-label={`Hapus ${k.nama_item}`}
                    className="p-1 text-[#787066] hover:text-[#9E2A2B] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <h2 className="font-display text-lg font-semibold text-[#1F1D1A]">{k.nama_item}</h2>
              </div>
              <p className="text-xs leading-relaxed text-[#5C564E] pt-3 border-t border-[#E5DEC9]">
                Syarat buka: {k.syarat_pencapaian}
              </p>
            </article>
          ))}
        </section>
      )}

      {/* SECTION 5: Live Flat JSON Output */}
      {subView === 'json' && (
        <section className="space-y-4">
          {issues.length > 0 && (
            <div className="p-4 bg-[#F8EAE9] border border-[#9E2A2B]/30 rounded-xl text-xs text-[#9E2A2B] space-y-1">
              <p className="font-semibold">Ditemukan {issues.length} ketidaksesuaian skema:</p>
              {issues.map((is, i) => (
                <p key={i} className="font-mono">
                  {is.path}: {is.message}
                </p>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[#E5DEC9] bg-[#F3EFE6] flex items-center justify-between text-xs font-medium text-[#1F1D1A]">
                <span>Output JSON Datar (Siap Impor Engine)</span>
                <button
                  type="button"
                  onClick={() => copyText(prettyJson, 'data')}
                  className="text-[#146B53] hover:underline cursor-pointer"
                >
                  {copiedMode === 'data' ? 'Tersalin' : 'Salin'}
                </button>
              </div>
              <pre className="p-4 text-xs font-mono leading-relaxed text-[#2C2925] overflow-auto max-h-[540px]">
                {prettyJson}
              </pre>
            </div>

            <div className="lg:col-span-5 bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[#E5DEC9] bg-[#F3EFE6] flex items-center justify-between text-xs font-medium text-[#1F1D1A]">
                <span>Definisi Structured Output Schema</span>
                <button
                  type="button"
                  onClick={() => copyText(prettySchema, 'schema')}
                  className="text-[#146B53] hover:underline cursor-pointer"
                >
                  {copiedMode === 'schema' ? 'Tersalin' : 'Salin'}
                </button>
              </div>
              <pre className="p-4 text-xs font-mono leading-relaxed text-[#433F39] overflow-auto max-h-[540px]">
                {prettySchema}
              </pre>
            </div>
          </div>
        </section>
      )}

      {/* Import JSON Modal */}
      {importOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1D1A]/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setImportOpen(false)}
        >
          <form
            onSubmit={handleImportSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5DEC9]">
              <h2 className="font-display text-xl font-semibold text-[#1F1D1A]">
                Impor JSON Terstruktur
              </h2>
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                className="p-1.5 text-[#5C564E] hover:bg-[#EDE8DE] rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <textarea
                rows={10}
                required
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder='{"relik_museum":[...],"halaman_jurnal":[...],"upgrade_alat":[...],"kustomisasi_kosmetik":[...]}'
                className="w-full p-3 font-mono text-xs bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
              />
              {importError && <p className="text-xs text-[#9E2A2B]">{importError}</p>}
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-[#E5DEC9] bg-[#F7F4EE]">
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                className="px-4 py-2 text-xs text-[#5C564E] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium bg-[#146B53] text-[#FBF9F5] rounded-lg cursor-pointer"
              >
                Validasi & Muat
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Relic Modal */}
      {addRelicOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1D1A]/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setAddRelicOpen(false)}
        >
          <form
            onSubmit={handleAddRelic}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5DEC9]">
              <h2 className="font-display text-xl font-semibold text-[#1F1D1A]">Tambah Relik Museum</h2>
              <button type="button" onClick={() => setAddRelicOpen(false)} className="p-1.5 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-3 text-sm">
              <input
                type="text"
                required
                value={rName}
                onChange={(e) => setRName(e.target.value)}
                placeholder="Nama relik"
                className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
              />
              <div className="grid grid-cols-3 gap-3">
                <select
                  value={rBiome}
                  onChange={(e) => setRBiome(e.target.value as SchemaBiome)}
                  className="px-2 py-2 bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg text-xs"
                >
                  {BIOMES.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
                <select
                  value={rRarity}
                  onChange={(e) => setRRarity(e.target.value as RelicRarity)}
                  className="px-2 py-2 bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg text-xs"
                >
                  {RARITIES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
                <input
                  type="number"
                  min={0}
                  value={rCoins}
                  onChange={(e) => setRCoins(Number(e.target.value))}
                  placeholder="Koin"
                  className="px-2 py-2 font-mono text-xs bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
                />
              </div>
              <input
                type="text"
                value={rHint}
                onChange={(e) => setRHint(e.target.value)}
                placeholder="Petunjuk lokasi diegetik"
                className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg text-xs"
              />
              <textarea
                required
                rows={3}
                value={rLore}
                onChange={(e) => setRLore(e.target.value)}
                placeholder="Lore museum (maksimal 2 kalimat)"
                className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg text-xs"
              />
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-[#E5DEC9] bg-[#F7F4EE]">
              <button type="button" onClick={() => setAddRelicOpen(false)} className="text-xs text-[#5C564E] cursor-pointer">
                Batal
              </button>
              <button type="submit" className="px-4 py-2 text-xs font-medium bg-[#146B53] text-[#FBF9F5] rounded-lg cursor-pointer">
                Simpan Relik
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Journal Page Modal */}
      {addJournalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1D1A]/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setAddJournalOpen(false)}
        >
          <form
            onSubmit={handleAddJournal}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5DEC9]">
              <h2 className="font-display text-xl font-semibold text-[#1F1D1A]">Tambah Halaman Jurnal</h2>
              <button type="button" onClick={() => setAddJournalOpen(false)} className="p-1.5 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-3 text-sm">
              <div className="grid grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={jTitle}
                  onChange={(e) => setJTitle(e.target.value)}
                  placeholder="Judul catatan"
                  className="col-span-2 px-3 py-2 bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg text-xs"
                />
                <select
                  value={jBiome}
                  onChange={(e) => setJBiome(e.target.value as SchemaBiome)}
                  className="px-2 py-2 bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg text-xs"
                >
                  {BIOMES.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <textarea
                required
                rows={3}
                value={jHint}
                onChange={(e) => setJHint(e.target.value)}
                placeholder="Petunjuk teka-teki..."
                className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg text-xs"
              />
              <input
                type="text"
                value={jSketch}
                onChange={(e) => setJSketch(e.target.value)}
                placeholder="Deskripsi elemen visual sketsa"
                className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg text-xs"
              />
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-[#E5DEC9] bg-[#F7F4EE]">
              <button type="button" onClick={() => setAddJournalOpen(false)} className="text-xs text-[#5C564E] cursor-pointer">
                Batal
              </button>
              <button type="submit" className="px-4 py-2 text-xs font-medium bg-[#146B53] text-[#FBF9F5] rounded-lg cursor-pointer">
                Simpan Halaman
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Cosmetic Modal */}
      {addCosmOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1D1A]/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setAddCosmOpen(false)}
        >
          <form
            onSubmit={handleAddCosmetic}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5DEC9]">
              <h2 className="font-display text-xl font-semibold text-[#1F1D1A]">Tambah Kosmetik</h2>
              <button type="button" onClick={() => setAddCosmOpen(false)} className="p-1.5 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-3 text-sm">
              <input
                type="text"
                required
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                placeholder="Nama item kosmetik"
                className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg text-xs"
              />
              <select
                value={cCat}
                onChange={(e) => setCCat(e.target.value as CosmeticCategory)}
                className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg text-xs"
              >
                {COSMETIC_CATS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input
                type="text"
                value={cReq}
                onChange={(e) => setCReq(e.target.value)}
                placeholder="Syarat pencapaian"
                className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg text-xs"
              />
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-[#E5DEC9] bg-[#F7F4EE]">
              <button type="button" onClick={() => setAddCosmOpen(false)} className="text-xs text-[#5C564E] cursor-pointer">
                Batal
              </button>
              <button type="submit" className="px-4 py-2 text-xs font-medium bg-[#146B53] text-[#FBF9F5] rounded-lg cursor-pointer">
                Simpan Kosmetik
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
