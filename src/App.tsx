import { useEffect, useState } from 'react';
import {
  DEFAULT_GDD_STATE,
  type EconomyParams,
  type EconomySinkItem,
  type GddState,
  type NavTab,
  type PuzzleItem,
  type PuzzleStatus,
} from './data/gddData';
import OverviewTab from './components/OverviewTab';
import NarrativeTab from './components/NarrativeTab';
import PuzzlesTab from './components/PuzzlesTab';
import BossTab from './components/BossTab';
import EconomyTab from './components/EconomyTab';
import ExportModal from './components/ExportModal';
import Game3DView from './components/Game3DView';
import SchemaGeneratorTab from './components/SchemaGeneratorTab';
import AssetDirectionTab from './components/AssetDirectionTab';
import {
  INITIAL_STRUCTURED_SCHEMA,
  type StructuredGameSchema,
} from './data/structuredSchemaData';
import {
  INITIAL_ASSET_SPECS,
  type AssetDirectionSpec,
} from './data/assetDirectionData';

const STORAGE_KEY = 'jejak-sang-penjelajah-gdd-v1';
const SCHEMA_STORAGE_KEY = 'jejak-sang-penjelajah-schema-v1';
const ASSET_STORAGE_KEY = 'jejak-sang-penjelajah-assets-v1';

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'ringkasan', label: 'Ringkasan' },
  { id: 'cerita', label: 'Cerita' },
  { id: 'teka-teki', label: 'Teka-Teki' },
  { id: 'bos', label: 'Bos' },
  { id: 'ekonomi', label: 'Ekonomi' },
  { id: 'skema', label: 'Skema JSON' },
  { id: 'aset-3d', label: 'Aset 3D' },
];

function loadSavedState(): GddState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_GDD_STATE;
    const parsed = JSON.parse(raw) as Partial<GddState>;
    return {
      logline: typeof parsed.logline === 'string' ? parsed.logline : DEFAULT_GDD_STATE.logline,
      chapters: Array.isArray(parsed.chapters) && parsed.chapters.length > 0
        ? parsed.chapters
        : DEFAULT_GDD_STATE.chapters,
      puzzles: Array.isArray(parsed.puzzles)
        ? parsed.puzzles
        : DEFAULT_GDD_STATE.puzzles,
      economyParams: parsed.economyParams
        ? { ...DEFAULT_GDD_STATE.economyParams, ...parsed.economyParams }
        : DEFAULT_GDD_STATE.economyParams,
      sinkItems: Array.isArray(parsed.sinkItems) && parsed.sinkItems.length > 0
        ? parsed.sinkItems
        : DEFAULT_GDD_STATE.sinkItems,
    };
  } catch {
    return DEFAULT_GDD_STATE;
  }
}

export default function App() {
  const [appMode, setAppMode] = useState<'game' | 'gdd'>('game');
  const [activeTab, setActiveTab] = useState<NavTab>('ringkasan');
  const [gdd, setGdd] = useState<GddState>(loadSavedState);
  const [schemaData, setSchemaData] = useState<StructuredGameSchema>(() => {
    try {
      const raw = localStorage.getItem(SCHEMA_STORAGE_KEY);
      if (!raw) return INITIAL_STRUCTURED_SCHEMA;
      return JSON.parse(raw) as StructuredGameSchema;
    } catch {
      return INITIAL_STRUCTURED_SCHEMA;
    }
  });
  const [assetSpecs, setAssetSpecs] = useState<AssetDirectionSpec[]>(() => {
    try {
      const raw = localStorage.getItem(ASSET_STORAGE_KEY);
      if (!raw) return INITIAL_ASSET_SPECS;
      return JSON.parse(raw) as AssetDirectionSpec[];
    } catch {
      return INITIAL_ASSET_SPECS;
    }
  });
  const [exportOpen, setExportOpen] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(gdd));
    } catch {
      // ignore storage quota errors
    }
  }, [gdd]);

  useEffect(() => {
    try {
      localStorage.setItem(SCHEMA_STORAGE_KEY, JSON.stringify(schemaData));
    } catch {
      // ignore storage quota errors
    }
  }, [schemaData]);

  useEffect(() => {
    try {
      localStorage.setItem(ASSET_STORAGE_KEY, JSON.stringify(assetSpecs));
    } catch {
      // ignore storage quota errors
    }
  }, [assetSpecs]);

  const handleNavigate = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateLogline = (logline: string) => {
    setGdd((prev) => ({ ...prev, logline }));
  };

  const handleUpdateChapterNote = (chapterId: string, notes: string) => {
    setGdd((prev) => ({
      ...prev,
      chapters: prev.chapters.map((ch) =>
        ch.id === chapterId ? { ...ch, notes } : ch
      ),
    }));
  };

  const handleAddPuzzle = (puzzle: PuzzleItem) => {
    setGdd((prev) => ({ ...prev, puzzles: [...prev.puzzles, puzzle] }));
  };

  const handleUpdatePuzzleStatus = (id: string, status: PuzzleStatus) => {
    setGdd((prev) => ({
      ...prev,
      puzzles: prev.puzzles.map((p) => (p.id === id ? { ...p, status } : p)),
    }));
  };

  const handleDeletePuzzle = (id: string) => {
    setGdd((prev) => ({
      ...prev,
      puzzles: prev.puzzles.filter((p) => p.id !== id),
    }));
  };

  const handleUpdateEconomyParams = (economyParams: EconomyParams) => {
    setGdd((prev) => ({ ...prev, economyParams }));
  };

  const handleUpdateSinkItem = (
    id: string,
    patch: Partial<Pick<EconomySinkItem, 'baseCost' | 'expectedPurchasesPerRun'>>
  ) => {
    setGdd((prev) => ({
      ...prev,
      sinkItems: prev.sinkItems.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const handleResetAll = () => {
    setGdd(DEFAULT_GDD_STATE);
    setSchemaData(INITIAL_STRUCTURED_SCHEMA);
    setAssetSpecs(INITIAL_ASSET_SPECS);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SCHEMA_STORAGE_KEY);
    localStorage.removeItem(ASSET_STORAGE_KEY);
    setResetConfirm(false);
  };

  if (appMode === 'game') {
    return (
      <Game3DView
        onOpenGdd={() => {
          setActiveTab('ringkasan');
          setAppMode('gdd');
        }}
        onOpenSchema={() => {
          setActiveTab('skema');
          setAppMode('gdd');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#1F1D1A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#F7F4EE]/95 backdrop-blur-sm border-b border-[#DDD5C7]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#ringkasan"
            onClick={(e) => {
              e.preventDefault();
              handleNavigate('ringkasan');
            }}
            className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#1F1D1A] whitespace-nowrap shrink-0"
          >
            Jejak Sang Penjelajah
          </a>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Navigasi dokumen desain gim"
            className="hidden md:flex items-center gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    isActive
                      ? 'text-[#146B53] border-[#146B53]'
                      : 'text-[#5C564E] border-transparent hover:text-[#1F1D1A] hover:border-[#C5BBA8]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="px-4 py-2 text-xs sm:text-sm font-medium bg-[#146B53] text-[#FBF9F5] rounded-lg hover:bg-[#0E4D3C] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B53]"
          >
            Ekspor GDD
          </button>
        </div>

        {/* Mobile navigation row */}
        <nav
          aria-label="Navigasi seluler"
          className="md:hidden flex items-center gap-1 overflow-x-auto px-4 pb-2.5 no-scrollbar"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#146B53] text-[#FBF9F5]'
                    : 'text-[#5C564E] bg-[#EDE8DE]/70'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-8 sm:py-10">
        {activeTab === 'ringkasan' && (
          <OverviewTab
            state={gdd}
            onNavigate={handleNavigate}
            onOpenExport={() => setExportOpen(true)}
          />
        )}

        {activeTab === 'cerita' && (
          <NarrativeTab
            logline={gdd.logline}
            onUpdateLogline={handleUpdateLogline}
            chapters={gdd.chapters}
            onUpdateChapterNote={handleUpdateChapterNote}
          />
        )}

        {activeTab === 'teka-teki' && (
          <PuzzlesTab
            puzzles={gdd.puzzles}
            onAddPuzzle={handleAddPuzzle}
            onUpdateStatus={handleUpdatePuzzleStatus}
            onDeletePuzzle={handleDeletePuzzle}
          />
        )}

        {activeTab === 'bos' && <BossTab />}

        {activeTab === 'ekonomi' && (
          <EconomyTab
            state={gdd}
            onUpdateParams={handleUpdateEconomyParams}
            onUpdateSinkItem={handleUpdateSinkItem}
          />
        )}

        {activeTab === 'skema' && (
          <SchemaGeneratorTab data={schemaData} onChange={setSchemaData} />
        )}

        {activeTab === 'aset-3d' && (
          <AssetDirectionTab assets={assetSpecs} onChange={setAssetSpecs} />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#DDD5C7] mt-10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#787066]">
          <p>
            Jejak Sang Penjelajah · Dokumen Desain Gim & Penyeimbang Ekonomi
          </p>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setAppMode('game')}
              className="font-medium text-[#146B53] hover:text-[#0E4D3C] cursor-pointer whitespace-nowrap"
            >
              Mainkan Prototipe 3D
            </button>
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="text-[#5C564E] hover:text-[#1F1D1A] cursor-pointer whitespace-nowrap"
            >
              Unduh GDD / Prompt
            </button>
            {resetConfirm ? (
              <span className="inline-flex items-center gap-2">
                <span className="text-[#9E2A2B]">Reset semua suntingan?</span>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="font-medium text-[#9E2A2B] underline underline-offset-2 cursor-pointer"
                >
                  Ya, Reset
                </button>
                <button
                  type="button"
                  onClick={() => setResetConfirm(false)}
                  className="text-[#5C564E] hover:text-[#1F1D1A] cursor-pointer"
                >
                  Batal
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setResetConfirm(true)}
                className="text-[#5C564E] hover:text-[#9E2A2B] cursor-pointer whitespace-nowrap"
              >
                Reset ke Bawaan
              </button>
            )}
          </div>
        </div>
      </footer>

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        state={gdd}
      />
    </div>
  );
}
