import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Search, Trash2, X } from 'lucide-react';
import {
  BIOME_LABELS,
  type BiomeId,
  type PuzzleDifficulty,
  type PuzzleItem,
  type PuzzleStatus,
} from '../data/gddData';

interface PuzzlesTabProps {
  puzzles: PuzzleItem[];
  onAddPuzzle: (puzzle: PuzzleItem) => void;
  onUpdateStatus: (id: string, status: PuzzleStatus) => void;
  onDeletePuzzle: (id: string) => void;
}

const DIFFICULTIES: ('Semua' | PuzzleDifficulty)[] = ['Semua', 'Mudah', 'Sedang', 'Sulit', 'Ekstrem'];
const CATEGORIES: PuzzleItem['category'][] = [
  'Mekanik Pelat',
  'Navigasi Kompas',
  'Manipulasi Cahaya',
  'Sinkronisasi Air',
  'Simbolik & Lore',
  'Fisika Bandul',
];

export default function PuzzlesTab({
  puzzles,
  onAddPuzzle,
  onUpdateStatus,
  onDeletePuzzle,
}: PuzzlesTabProps) {
  const [biomeFilter, setBiomeFilter] = useState<'all' | BiomeId>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'Semua' | PuzzleDifficulty>('Semua');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string>(puzzles[1]?.id ?? puzzles[0]?.id ?? '');
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Add form state
  const [newTitle, setNewTitle] = useState('');
  const [newBiome, setNewBiome] = useState<BiomeId>('nusa-mistika');
  const [newCategory, setNewCategory] = useState<PuzzleItem['category']>('Mekanik Pelat');
  const [newDifficulty, setNewDifficulty] = useState<PuzzleDifficulty>('Sedang');
  const [newObjective, setNewObjective] = useState('');
  const [newSteps, setNewSteps] = useState('');
  const [newCoins, setNewCoins] = useState(100);
  const [newGems, setNewGems] = useState(4);
  const [newMinutes, setNewMinutes] = useState(7);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return puzzles.filter((pz) => {
      if (biomeFilter !== 'all' && pz.biome !== biomeFilter) return false;
      if (difficultyFilter !== 'Semua' && pz.difficulty !== difficultyFilter) return false;
      if (!q) return true;
      return (
        pz.title.toLowerCase().includes(q) ||
        pz.code.toLowerCase().includes(q) ||
        pz.objective.toLowerCase().includes(q) ||
        pz.category.toLowerCase().includes(q) ||
        pz.linkedTraps.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [puzzles, biomeFilter, difficultyFilter, search]);

  const handleRevealNextHint = (puzzleId: string, tier: number) => {
    setRevealedHints((prev) => ({
      ...prev,
      [puzzleId]: Math.max(prev[puzzleId] ?? 0, tier),
    }));
  };

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newObjective.trim()) return;
    const prefix =
      newBiome === 'nusa-mistika' ? 'NM' : newBiome === 'rawa-bakau' ? 'RB' : 'KO';
    const count = puzzles.filter((p) => p.biome === newBiome).length + 1;
    const stepsArr = newSteps
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const created: PuzzleItem = {
      id: `pz-custom-${Date.now()}`,
      code: `${prefix}-${String(count).padStart(2, '0')}`,
      title: newTitle.trim(),
      biome: newBiome,
      category: newCategory,
      difficulty: newDifficulty,
      solveMinutes: Number(newMinutes) || 6,
      status: 'Draf',
      layoutNote: 'Rancangan ruang tambahan yang masih dapat disempurnakan pada tahap greybox.',
      objective: newObjective.trim(),
      steps:
        stepsArr.length > 0
          ? stepsArr
          : [
              'Amati sinyal lingkungan dan arah jarum Kompas Pusaka.',
              'Aktifkan mekanisme utama sesuai urutan simbolik.',
              'Ambil hadiah dan buka jalur keluar bioma.',
            ],
      linkedTraps: ['Pelat Tekan Rune'],
      hints: [
        { tier: 1, currency: 'Gratis', cost: 0, text: 'Perhatikan tanda visual di dekat pintu atau altar utama.' },
        { tier: 2, currency: 'Koin', cost: 60, text: 'Gunakan Kompas Pusaka untuk memindai objek yang dapat digeser.' },
        { tier: 3, currency: 'Permata', cost: 8, text: 'Ikuti langkah solusi dari titik terjauh menuju altar pusat.' },
      ],
      rewardCoins: Number(newCoins) || 80,
      rewardGems: Number(newGems) || 3,
    };

    onAddPuzzle(created);
    setExpandedId(created.id);
    setAddModalOpen(false);
    setNewTitle('');
    setNewObjective('');
    setNewSteps('');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DDD5C7]">
        <div>
          <p className="text-xs text-[#787066]">02. Daftar Teka-Teki Spesifik per Bioma</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1D1A] mt-1">
            Katalog Teka-Teki & Sistem Petunjuk
          </h1>
          <p className="text-sm text-[#5C564E] mt-1.5 max-w-[60ch]">
            Setiap teka-teki memadukan mekanik lingkungan, jebakan dari lembar model produksi, serta 3 tingkat petunjuk untuk mencegah pemain macet.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#146B53] text-[#FBF9F5] rounded-lg hover:bg-[#0E4D3C] transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Tambah Teka-Teki
        </button>
      </section>

      {/* Filter Toolbar */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EDE8DE] rounded-lg w-fit">
          {([
            ['all', 'Semua Bioma'],
            ['nusa-mistika', 'Nusa Mistika'],
            ['rawa-bakau', 'Rawa Bakau Kabut'],
            ['kawah-obsidian', 'Kawah Obsidian'],
          ] as const).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setBiomeFilter(val)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                biomeFilter === val
                  ? 'bg-[#FBF9F5] text-[#1F1D1A] shadow-xs'
                  : 'text-[#5C564E] hover:text-[#1F1D1A]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:flex-initial sm:w-64">
            <Search className="w-4 h-4 text-[#787066] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul, kode, jebakan..."
              aria-label="Cari teka-teki"
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FBF9F5] border border-[#DDD5C7] rounded-lg text-[#1F1D1A] placeholder:text-[#8E867B] focus:outline-none focus:border-[#146B53]"
            />
          </div>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as 'Semua' | PuzzleDifficulty)}
            aria-label="Filter tingkat kesulitan"
            className="px-3 py-2 text-sm bg-[#FBF9F5] border border-[#DDD5C7] rounded-lg text-[#1F1D1A] focus:outline-none focus:border-[#146B53] cursor-pointer"
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                Kesulitan: {d}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs text-[#787066]">
        <span>
          Menampilkan <strong className="font-mono tabular-nums text-[#1F1D1A]">{filtered.length}</strong> dari{' '}
          <span className="font-mono tabular-nums">{puzzles.length}</span> teka-teki
        </span>
        {(biomeFilter !== 'all' || difficultyFilter !== 'Semua' || search) && (
          <button
            type="button"
            onClick={() => {
              setBiomeFilter('all');
              setDifficultyFilter('Semua');
              setSearch('');
            }}
            className="text-[#146B53] hover:underline underline-offset-4 cursor-pointer"
          >
            Atur ulang filter
          </button>
        )}
      </div>

      {/* Puzzle Accordion List */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl space-y-3">
          <p className="font-display text-xl text-[#1F1D1A]">
            Tidak ada teka-teki yang cocok
          </p>
          <p className="text-sm text-[#5C564E]">
            Ubah kata kunci pencarian atau tambahkan rancangan teka-teki baru untuk bioma ini.
          </p>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="px-4 py-2 text-xs font-medium bg-[#146B53] text-[#FBF9F5] rounded-lg cursor-pointer"
          >
            Tambah Teka-Teki Baru
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((pz) => {
            const isOpen = expandedId === pz.id;
            const hintLevel = revealedHints[pz.id] ?? 1;
            return (
              <article
                key={pz.id}
                className="bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl overflow-hidden transition-colors"
              >
                {/* Row Header */}
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? '' : pz.id)}
                  className="w-full px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-[#F3EFE6] transition-colors cursor-pointer"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs text-[#787066]">
                      <span className="font-mono text-[#8A6528]">{pz.code}</span> · {BIOME_LABELS[pz.biome]} · {pz.category} · {pz.difficulty} · {pz.solveMinutes} mnt
                    </p>
                    <h2 className="font-display text-lg sm:text-xl font-semibold text-[#1F1D1A] truncate">
                      {pz.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-4 shrink-0 text-xs text-[#5C564E]">
                    <span className="font-mono tabular-nums whitespace-nowrap">
                      {pz.rewardCoins} Koin · {pz.rewardGems} Permata
                    </span>
                    <span className="whitespace-nowrap font-medium text-[#1F1D1A]">
                      {pz.status}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#5C564E]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#5C564E]" />
                    )}
                  </div>
                </button>

                {/* Expanded Detail */}
                {isOpen && (
                  <div className="px-5 py-6 border-t border-[#E5DEC9] grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-7 space-y-5">
                      <div>
                        <h3 className="text-xs font-semibold text-[#5C564E]">Tujuan Pemain</h3>
                        <p className="text-sm leading-relaxed text-[#2F2B26] mt-1">{pz.objective}</p>
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold text-[#5C564E]">Tata Letak Ruang</h3>
                        <p className="text-sm leading-relaxed text-[#433F39] mt-1">{pz.layoutNote}</p>
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold text-[#5C564E]">Urutan Solusi</h3>
                        <ol className="mt-2 space-y-2">
                          {pz.steps.map((step, idx) => (
                            <li key={`${pz.id}-st-${idx}`} className="grid grid-cols-[24px_1fr] gap-2 text-sm text-[#2F2B26]">
                              <span className="font-mono text-xs text-[#8A6528] pt-0.5">
                                {idx + 1}.
                              </span>
                              <span className="leading-relaxed">{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E5DEC9] text-xs">
                        <div className="text-[#5C564E]">
                          Jebakan terkait:{' '}
                          <span className="text-[#1F1D1A] font-medium">
                            {pz.linkedTraps.join(', ')}
                          </span>
                          {pz.rewardArtifact && (
                            <>
                              {' '}
                              · Artefak:{' '}
                              <span className="text-[#146B53] font-medium">
                                {pz.rewardArtifact}
                              </span>
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <label htmlFor={`status-${pz.id}`} className="sr-only">
                            Status teka-teki
                          </label>
                          <select
                            id={`status-${pz.id}`}
                            value={pz.status}
                            onChange={(e) => onUpdateStatus(pz.id, e.target.value as PuzzleStatus)}
                            className="px-2.5 py-1.5 text-xs bg-[#F7F4EE] border border-[#DDD5C7] rounded-md text-[#1F1D1A] cursor-pointer"
                          >
                            <option value="Draf">Status: Draf</option>
                            <option value="Uji Coba">Status: Uji Coba</option>
                            <option value="Final">Status: Final</option>
                          </select>

                          <button
                            type="button"
                            onClick={() => onDeletePuzzle(pz.id)}
                            aria-label={`Hapus ${pz.title}`}
                            className="p-1.5 text-[#9E2A2B] hover:bg-[#F8EAE9] rounded-md transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Interactive 3-Tier Hint Ladder */}
                    <div className="lg:col-span-5 space-y-3">
                      <h3 className="text-xs font-semibold text-[#5C564E]">
                        Pratinjau 3 Tingkat Petunjuk
                      </h3>
                      <div className="space-y-2.5">
                        {pz.hints.map((hint) => {
                          const unlocked = hint.tier <= hintLevel;
                          return (
                            <div
                              key={hint.tier}
                              className="p-4 bg-[#F7F4EE] border border-[#E5DEC9] rounded-lg space-y-1.5"
                            >
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-medium text-[#1F1D1A]">
                                  Petunjuk Tingkat {hint.tier}
                                </span>
                                <span className="font-mono tabular-nums text-[#8A6528]">
                                  {hint.cost === 0 ? 'Gratis' : `${hint.cost} ${hint.currency}`}
                                </span>
                              </div>
                              {unlocked ? (
                                <p className="text-xs leading-relaxed text-[#433F39]">
                                  {hint.text}
                                </p>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleRevealNextHint(pz.id, hint.tier)}
                                  className="text-xs font-medium text-[#146B53] hover:underline underline-offset-4 cursor-pointer"
                                >
                                  Buka pratinjau petunjuk ini
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Add Puzzle Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1D1A]/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Tambah Teka-Teki Baru"
          onClick={() => setAddModalOpen(false)}
        >
          <form
            onSubmit={handleSubmitNew}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5DEC9]">
              <h2 className="font-display text-xl font-semibold text-[#1F1D1A]">
                Tambah Teka-Teki Baru
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Tutup formulir"
                className="p-1.5 text-[#5C564E] hover:bg-[#EDE8DE] rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-auto">
              <div>
                <label className="block text-xs font-medium text-[#5C564E] mb-1">
                  Judul Teka-Teki
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Contoh: Gerbang Cermin Bulan"
                  className="w-full px-3 py-2 text-sm bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg focus:outline-none focus:border-[#146B53]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#5C564E] mb-1">Bioma</label>
                  <select
                    value={newBiome}
                    onChange={(e) => setNewBiome(e.target.value as BiomeId)}
                    className="w-full px-3 py-2 text-sm bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
                  >
                    <option value="nusa-mistika">Nusa Mistika</option>
                    <option value="rawa-bakau">Rawa Bakau Kabut</option>
                    <option value="kawah-obsidian">Kawah Obsidian</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C564E] mb-1">Kategori</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as PuzzleItem['category'])}
                    className="w-full px-3 py-2 text-sm bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C564E] mb-1">Kesulitan</label>
                  <select
                    value={newDifficulty}
                    onChange={(e) => setNewDifficulty(e.target.value as PuzzleDifficulty)}
                    className="w-full px-3 py-2 text-sm bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
                  >
                    {(['Mudah', 'Sedang', 'Sulit', 'Ekstrem'] as PuzzleDifficulty[]).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C564E] mb-1">
                  Tujuan Pemain
                </label>
                <textarea
                  required
                  rows={2}
                  value={newObjective}
                  onChange={(e) => setNewObjective(e.target.value)}
                  placeholder="Jelaskan apa yang harus dicapai pemain untuk membuka gerbang/hadiah..."
                  className="w-full px-3 py-2 text-sm bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg focus:outline-none focus:border-[#146B53]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C564E] mb-1">
                  Langkah Solusi (1 baris per langkah)
                </label>
                <textarea
                  rows={3}
                  value={newSteps}
                  onChange={(e) => setNewSteps(e.target.value)}
                  placeholder={'Pindai dinding barat dengan Kompas Pusaka\nGeser balok batu ke pelat hijau\nAmbil kunci sebelum air naik'}
                  className="w-full px-3 py-2 text-sm bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg focus:outline-none focus:border-[#146B53]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#5C564E] mb-1">Hadiah Koin</label>
                  <input
                    type="number"
                    min={0}
                    value={newCoins}
                    onChange={(e) => setNewCoins(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C564E] mb-1">Hadiah Permata</label>
                  <input
                    type="number"
                    min={0}
                    value={newGems}
                    onChange={(e) => setNewGems(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C564E] mb-1">Estimasi (mnt)</label>
                  <input
                    type="number"
                    min={1}
                    value={newMinutes}
                    onChange={(e) => setNewMinutes(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#E5DEC9] bg-[#F7F4EE]">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-[#5C564E] hover:text-[#1F1D1A] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium bg-[#146B53] text-[#FBF9F5] rounded-lg hover:bg-[#0E4D3C] cursor-pointer"
              >
                Simpan Teka-Teki
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
