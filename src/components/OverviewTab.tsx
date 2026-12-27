import { useState } from 'react';
import { ArrowRight, Maximize2, X } from 'lucide-react';
import {
  BIOME_DESCRIPTIONS,
  BIOME_LABELS,
  MODEL_SHEET_PATH,
  type GddState,
  type NavTab,
} from '../data/gddData';
import { computeEconomyMetrics } from '../utils/exportGdd';

interface OverviewTabProps {
  state: GddState;
  onNavigate: (tab: NavTab) => void;
  onOpenExport: () => void;
}

type SheetFocus = 'all' | 'kragthor' | 'leo' | 'nusa' | 'assets';

const FOCUS_PRESETS: Record<
  SheetFocus,
  {
    label: string;
    caption: string;
    detail: string;
    className: string;
  }
> = {
  all: {
    label: 'Lembar Utuh',
    caption: 'Fig. 1 — Lembar Model Produksi 3D lengkap: Jejak Sang Penjelajah',
    detail:
      'Referensi utama untuk konsistensi siluet, palet batu-giok-perunggu, proporsi karakter, serta tata letak level pertama Nusa Mistika.',
    className: 'object-contain object-center scale-100',
  },
  kragthor: {
    label: 'Bos Krag’thor',
    caption: 'Fig. 1a — Krag’thor: The Abyssal Guardian (5 Sudut Pandang)',
    detail:
      'Tampak depan, samping, belakang, atas, dan bawah menjadi dasar desain titik lemah: inti dada (depan), duri giok (belakang), dan segel perut (bawah saat melompat).',
    className: 'object-cover object-[50%_14%] scale-[1.55] origin-[50%_14%]',
  },
  leo: {
    label: 'Leo Aris',
    caption: 'Fig. 1b — Protagonis Leo Aris (Multi-Sudut & Perlengkapan)',
    detail:
      'Siluet khaki-zaitun yang kontras terhadap lumut dan batu gelap. Kompas Pusaka di tangan kanan, kait panjat di sisi kiri, dan parang rimba di punggung.',
    className: 'object-cover object-[18%_56%] scale-[2.25] origin-[18%_56%]',
  },
  nusa: {
    label: 'Nusa Mistika',
    caption: 'Fig. 1c — Level 1: The Sunken Sun Temple',
    detail:
      'Tiga acuan lingkungan: gerbang candi berakar beringin, ruang harta karun dengan poros cahaya tengah, dan peta isometris berkanal air.',
    className: 'object-cover object-[76%_56%] scale-[2.0] origin-[76%_56%]',
  },
  assets: {
    label: 'Aset & Jebakan',
    caption: 'Fig. 1d — Komponen 3D, Artefak Kuno, & Rintangan',
    detail:
      'Harta Karun Utama, Kompas Pusaka, Peta Kuno, Kunci Kuil, tiga Artefak Kuno (Arca, Piala, Liontin), serta jebakan Bandul Kayu, Pelat Rune, dan Dinding Tombak.',
    className: 'object-cover object-[50%_92%] scale-[2.0] origin-[50%_92%]',
  },
};

export default function OverviewTab({ state, onNavigate, onOpenExport }: OverviewTabProps) {
  const [focus, setFocus] = useState<SheetFocus>('all');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const econ = computeEconomyMetrics(state);
  const finalizedPuzzles = state.puzzles.filter((p) => p.status === 'Final').length;
  const totalMinutes = state.puzzles.reduce((s, p) => s + p.solveMinutes, 0);
  const activeFocus = FOCUS_PRESETS[focus];

  return (
    <div className="space-y-12">
      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch pt-4">
        <div className="lg:col-span-5 flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <p className="text-xs font-medium tracking-wider text-[#5C564E]">
              Arsip Desain Gim · Edisi Ekspansi Lengkap
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[#1F1D1A]">
              Jejak Sang Penjelajah
            </h1>
            <p className="text-base leading-relaxed text-[#433F39] max-w-[54ch]">
              {state.logline}
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('teka-teki')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#146B53] text-[#FBF9F5] rounded-lg hover:bg-[#0E4D3C] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B53]"
              >
                Buka Daftar Teka-Teki
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenExport}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium border border-[#CFC6B8] text-[#1F1D1A] bg-[#FBF9F5] rounded-lg hover:bg-[#EDE8DE] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B53]"
              >
                Salin System Prompt
              </button>
            </div>
            <p className="text-xs text-[#787066]">
              Seluruh perubahan narasi, teka-teki, dan parameter ekonomi tersimpan otomatis di peramban Anda.
            </p>
          </div>
        </div>

        {/* Interactive Model Sheet Viewer */}
        <div className="lg:col-span-7 flex flex-col justify-between bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl overflow-hidden">
          <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-[#E5DEC9]">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {(Object.keys(FOCUS_PRESETS) as SheetFocus[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFocus(key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    focus === key
                      ? 'bg-[#146B53] text-[#FBF9F5]'
                      : 'text-[#5C564E] hover:text-[#1F1D1A] hover:bg-[#EDE8DE]'
                  }`}
                >
                  {FOCUS_PRESETS[key].label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Perbesar lembar model produksi"
              className="p-1.5 text-[#5C564E] hover:text-[#1F1D1A] hover:bg-[#EDE8DE] rounded-md transition-colors cursor-pointer shrink-0"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          <div className="relative aspect-[16/9] w-full bg-[#EAE4D7] overflow-hidden">
            {imageError ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#EAE4D7] to-[#D8CFC0]">
                <p className="font-display text-lg text-[#1F1D1A]">
                  Lembar Model Produksi 3D — Jejak Sang Penjelajah
                </p>
                <p className="text-xs text-[#5C564E] mt-1">
                  Gambar referensi tidak dapat dimuat pada jalur ini.
                </p>
              </div>
            ) : (
              <img
                src={MODEL_SHEET_PATH}
                alt="3D Production Model Sheet Jejak Sang Penjelajah menampilkan Krag'thor, Leo Aris, Nusa Mistika, dan aset gim"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className={`w-full h-full transition-transform duration-300 ease-out cursor-zoom-in ${activeFocus.className}`}
                onClick={() => setLightboxOpen(true)}
              />
            )}
          </div>

          <div className="px-4 py-3 border-t border-[#E5DEC9] bg-[#FBF9F5]">
            <p className="text-xs font-medium text-[#1F1D1A]">{activeFocus.caption}</p>
            <p className="text-xs text-[#5C564E] mt-1 leading-relaxed">{activeFocus.detail}</p>
          </div>
        </div>
      </section>

      {/* Full-width 4-Column Summary Strip below Hero Split */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#DDD5C7] divide-y lg:divide-y-0 lg:divide-x divide-[#DDD5C7]">
        <div className="py-5 px-4 lg:pl-0">
          <p className="text-xs text-[#787066]">Babak & Akhir Cerita</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#1F1D1A] mt-1">
            {state.chapters.length} · 3
          </p>
          <p className="text-xs text-[#5C564E] mt-1">4 babak naratif · 3 cabang akhir</p>
        </div>
        <div className="py-5 px-4">
          <p className="text-xs text-[#787066]">Teka-Teki Terpetakan</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#1F1D1A] mt-1">
            {state.puzzles.length}
          </p>
          <p className="text-xs text-[#5C564E] mt-1">
            {finalizedPuzzles} final · ~{totalMinutes} menit eksplorasi
          </p>
        </div>
        <div className="py-5 px-4">
          <p className="text-xs text-[#787066]">Fase Bos Krag’thor</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#1F1D1A] mt-1">
            3 · 5
          </p>
          <p className="text-xs text-[#5C564E] mt-1">3 fase HP · 5 sudut titik lemah</p>
        </div>
        <div className="py-5 px-4 lg:pr-0">
          <p className="text-xs text-[#787066]">Rasio Koin & Permata</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#146B53] mt-1">
            {econ.coinRatio.toFixed(2)}x · {econ.gemRatio.toFixed(2)}x
          </p>
          <p className="text-xs text-[#5C564E] mt-1">
            Koin: {econ.coinHealth.level} · Permata: {econ.gemHealth.level}
          </p>
        </div>
      </section>

      {/* 3-Biome Overview Grid */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1D1A]">
              01. Peta Bioma & Alur Produksi
            </h2>
            <p className="text-sm text-[#5C564E] mt-1">
              Tiga kawasan utama yang merangkai eksplorasi, teka-teki lingkungan, dan puncak pertarungan bos.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('cerita')}
            className="text-sm font-medium text-[#146B53] hover:text-[#0E4D3C] underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Baca rancangan narasi lengkap
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(['nusa-mistika', 'rawa-bakau', 'kawah-obsidian'] as const).map((biomeId, i) => {
            const biomePuzzles = state.puzzles.filter((p) => p.biome === biomeId);
            const coins = biomePuzzles.reduce((s, p) => s + p.rewardCoins, 0);
            const gems = biomePuzzles.reduce((s, p) => s + p.rewardGems, 0);
            return (
              <article
                key={biomeId}
                className="flex flex-col justify-between p-6 bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl"
              >
                <div className="space-y-3">
                  <p className="text-xs text-[#787066]">
                    Bioma 0{i + 1} · {biomePuzzles.length} teka-teki
                  </p>
                  <h3 className="font-display text-xl font-semibold text-[#1F1D1A]">
                    {BIOME_LABELS[biomeId]}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#433F39]">
                    {BIOME_DESCRIPTIONS[biomeId]}
                  </p>
                </div>

                <div className="pt-5 mt-6 border-t border-[#E5DEC9] flex items-center justify-between text-xs text-[#5C564E]">
                  <span className="font-mono tabular-nums">
                    {coins} Koin · {gems} Permata
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate(biomeId === 'kawah-obsidian' ? 'bos' : 'teka-teki')}
                    className="font-medium text-[#146B53] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    {biomeId === 'kawah-obsidian' ? 'Lihat Bos' : 'Lihat Teka-Teki'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Core pillars directory */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
        {[
          {
            idx: '01',
            title: 'Cerita & Lore',
            desc: 'Logline, busur karakter Leo & Krag’thor, 4 babak berprasasti, cuplikan dialog, dan 3 akhir berbeda.',
            tab: 'cerita' as NavTab,
          },
          {
            idx: '02',
            title: 'Teka-Teki Spesifik',
            desc: '12 rancangan teka-teki lintas bioma lengkap dengan 3 tingkat petunjuk, jebakan terkait, dan editor tambah baru.',
            tab: 'teka-teki' as NavTab,
          },
          {
            idx: '03',
            title: 'Mekanik Bos Krag’thor',
            desc: 'Simulasi ambang HP 3 fase, peta titik lemah 5 sudut model sheet, tabel telegraph, dan latihan tangkis kompas.',
            tab: 'bos' as NavTab,
          },
          {
            idx: '04',
            title: 'Ekonomi Koin & Permata',
            desc: 'Pengatur faucet vs sink interaktif, grafik saldo 14 hari, kurva per bioma, dan editor biaya upgrade langsung.',
            tab: 'ekonomi' as NavTab,
          },
        ].map((item) => (
          <button
            key={item.tab}
            type="button"
            onClick={() => onNavigate(item.tab)}
            className="text-left p-5 bg-[#EDE8DE]/60 border border-[#DDD5C7] rounded-xl hover:bg-[#FBF9F5] hover:border-[#C5BBA8] transition-colors cursor-pointer group"
          >
            <p className="font-mono text-xs text-[#8A6528]">{item.idx}</p>
            <h3 className="font-display text-lg font-semibold text-[#1F1D1A] mt-2 group-hover:text-[#146B53] transition-colors">
              {item.title}
            </h3>
            <p className="text-xs leading-relaxed text-[#5C564E] mt-2">{item.desc}</p>
          </button>
        ))}
      </section>

      {/* Lightbox Modal for full model sheet inspection */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1D1A]/85 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Lembar Model Produksi 3D"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-6xl w-full bg-[#FBF9F5] rounded-xl overflow-hidden border border-[#DDD5C7]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#E5DEC9]">
              <p className="font-display text-base font-semibold text-[#1F1D1A]">
                3D Production Model Sheet — Jejak Sang Penjelajah
              </p>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Tutup pratinjau"
                className="p-1.5 rounded-md text-[#5C564E] hover:text-[#1F1D1A] hover:bg-[#EDE8DE] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-[#EAE4D7] max-h-[82vh] overflow-auto">
              <img
                src={MODEL_SHEET_PATH}
                alt="3D Production Model Sheet Jejak Sang Penjelajah"
                referrerPolicy="no-referrer"
                className="w-full h-auto rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
