import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CloudRain,
  Coins,
  Compass,
  Download,
  Flame,
  Heart,
  RotateCcw,
  Shovel,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  Anchor,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  ScrollText,
  ShoppingBag,
  Check,
  X,
} from 'lucide-react';
import { Jejak3DGame, type HudSnapshot } from '../game/islandWorld';

interface Game3DViewProps {
  onOpenGdd: () => void;
  onOpenSchema?: () => void;
}

const INITIAL_HUD: HudSnapshot = {
  phase: 'MENU',
  coins: 0,
  relics: 0,
  totalRelics: 3,
  journals: 0,
  totalJournals: 3,
  hp: 5,
  maxHp: 5,
  bossHp: 3,
  bossMaxHp: 3,
  bossShieldBroken: false,
  bossPhaseName: 'Perisai Kristal',
  mirrorsAligned: 0,
  torchOn: false,
  weather: 'CERAH',
  compassProximity: 0,
  compassAngleDeg: 0,
  activeTool: 'sekop',
  contextPrompt: '',
  contextKey: '',
  muted: false,
  elapsedSec: 0,
  dugTreasure: false,
  toastText: '',
  endingTitle: '',
  endingDesc: '',
  shovelLv: 1,
  torchLv: 1,
  compassLv: 1,
};

export default function Game3DView({ onOpenGdd, onOpenSchema }: Game3DViewProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Jejak3DGame | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [touchState, setTouchState] = useState({ x: 0, z: 0 });
  const [shopOpen, setShopOpen] = useState(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const game = new Jejak3DGame(el, (snap) => setHud(snap));
    gameRef.current = game;
    return () => {
      game.dispose();
      gameRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (hud.phase !== 'PLAYING' && shopOpen) {
      setShopOpen(false);
    }
  }, [hud.phase, shopOpen]);

  useEffect(() => {
    if (!shopOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShopOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shopOpen]);

  const updateTouch = (dx: number, dz: number) => {
    const next = { x: dx, z: dz };
    setTouchState(next);
    gameRef.current?.setTouchMove(next.x, next.z);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#90E0EF] select-none">
      {/* Isolated WebGL Mount Container */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Top Bar Minimalist HUD */}
      {hud.phase === 'PLAYING' && (
        <div className="pointer-events-none absolute top-0 left-0 right-0 z-20 p-3 sm:p-5 flex items-start justify-between gap-3">
          {/* Left: Coins, Relics, Hearts & Diegetic Mini Compass */}
          <div className="pointer-events-auto flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-3 px-3.5 py-2 rounded-xl bg-[#1A2421]/82 text-[#FBF9F5] border border-white/15">
              <div className="flex items-center gap-1.5 text-sm font-mono tabular-nums font-semibold text-[#FFD166]">
                <Coins className="w-4 h-4" />
                <span>{hud.coins}</span>
              </div>
              <span className="text-white/25" aria-hidden="true">|</span>
              <div className="flex items-center gap-1.5 text-sm font-mono tabular-nums font-semibold text-[#2EC4B6]" title="Relik Ditemukan">
                <Sparkles className="w-4 h-4" />
                <span>
                  {hud.relics}/{hud.totalRelics}
                </span>
              </div>
              <span className="text-white/25" aria-hidden="true">|</span>
              <div className="flex items-center gap-1.5 text-sm font-mono tabular-nums font-semibold text-[#F4A261]" title="Halaman Jurnal Kakek">
                <ScrollText className="w-4 h-4" />
                <span>
                  {hud.journals}/{hud.totalJournals}
                </span>
              </div>
              <span className="text-white/25" aria-hidden="true">|</span>
              <div className="flex items-center gap-1" aria-label={`Nyawa ${hud.hp} dari ${hud.maxHp}`}>
                {Array.from({ length: hud.maxHp }).map((_, i) => (
                  <Heart
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < hud.hp ? 'fill-[#E76F51] text-[#E76F51]' : 'text-white/30'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Minimal Diegetic Relic Compass */}
            {!hud.dugTreasure && (
              <div
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1A2421]/78 text-[#FBF9F5] border border-white/15 w-fit"
                title="Kompas Relik bergetar makin cepat saat mendekati tanda X"
              >
                <Compass
                  className="w-4 h-4 transition-transform duration-150"
                  style={{
                    color: hud.compassProximity > 0.55 ? '#FFD166' : '#F4A261',
                    transform: `rotate(${hud.compassAngleDeg}deg) scale(${1 + hud.compassProximity * 0.25})`,
                  }}
                />
                <div className="w-16 h-1.5 bg-white/15 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#FFD166] transition-all duration-150"
                    style={{ width: `${Math.round(hud.compassProximity * 100)}%` }}
                  />
                </div>
                <span className="text-[11px] font-mono tabular-nums text-[#F4A261]">
                  X
                </span>
              </div>
            )}

            {/* Boss HP Bar appears only when shield is shattered */}
            {hud.bossShieldBroken && hud.bossHp > 0 && (
              <div className="px-3 py-1.5 rounded-lg bg-[#1A2421]/85 border border-[#2EC4B6]/50 text-[#FBF9F5] w-56">
                <div className="flex items-center justify-between gap-2 text-[11px] font-medium mb-1">
                  <span className="truncate">Krag’thor · {hud.bossPhaseName}</span>
                  <span className="font-mono tabular-nums text-[#2EC4B6] shrink-0">
                    {hud.bossHp}/{hud.bossMaxHp}
                  </span>
                </div>
                <div className="h-1.5 bg-white/15 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#2EC4B6] transition-all duration-200"
                    style={{ width: `${(hud.bossHp / hud.bossMaxHp) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Right: Upgrade Shop, Weather, Audio, Instant Restart & GDD */}
          <div className="pointer-events-auto relative flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShopOpen((prev) => !prev)}
              title="Upgrade Alat Eksplorasi"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer whitespace-nowrap ${
                shopOpen
                  ? 'bg-[#F4A261] text-[#1A2421] border-[#F4A261]'
                  : 'bg-[#1A2421]/85 text-[#FBF9F5] border-white/15 hover:bg-[#24322E]'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Upgrade</span>
            </button>

            <button
              type="button"
              onClick={() => gameRef.current?.toggleWeather()}
              title="Ubah cuaca (Tombol R)"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1A2421]/85 text-[#FBF9F5] border border-white/15 hover:bg-[#24322E] text-xs font-medium cursor-pointer whitespace-nowrap"
            >
              {hud.weather === 'HUJAN' ? (
                <CloudRain className="w-4 h-4 text-[#90E0EF]" />
              ) : (
                <Sun className="w-4 h-4 text-[#FFD166]" />
              )}
              <span className="hidden sm:inline">
                {hud.weather === 'HUJAN' ? 'Hujan' : 'Cerah'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => gameRef.current?.toggleMute()}
              aria-label={hud.muted ? 'Nyalakan suara' : 'Bisukan suara'}
              className="p-2 rounded-xl bg-[#1A2421]/85 text-[#FBF9F5] border border-white/15 hover:bg-[#24322E] cursor-pointer"
            >
              {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => gameRef.current?.resetGame('PLAYING')}
              aria-label="Mulai ulang permainan"
              title="Restart instan"
              className="p-2 rounded-xl bg-[#1A2421]/85 text-[#FBF9F5] border border-white/15 hover:bg-[#24322E] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenGdd}
              title="Buka Dokumen GDD"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1A2421]/85 text-[#FBF9F5] border border-white/15 hover:bg-[#24322E] text-xs font-medium cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5" />
              GDD
            </button>

            {/* Compact Upgrade Popover */}
            {shopOpen && (
              <div className="absolute right-0 top-12 w-72 rounded-xl bg-[#1A2421]/95 border border-white/20 p-3.5 text-[#FBF9F5] shadow-xl space-y-2.5 z-30">
                <div className="flex items-center justify-between border-b border-white/15 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold tracking-wide">Upgrade Alat</span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#FFD166]">
                      <Coins className="w-3 h-3" />
                      {hud.coins}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShopOpen(false)}
                    aria-label="Tutup panel upgrade"
                    className="p-1 rounded-md hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {[
                  {
                    id: 'sekop' as const,
                    name: 'Sekop Lipat Lv 2',
                    desc: '+1 bonus damage ke Krag’thor',
                    cost: 60,
                    owned: hud.shovelLv >= 2,
                    icon: Shovel,
                  },
                  {
                    id: 'obor' as const,
                    name: 'Obor Anti-Hujan Lv 2',
                    desc: 'Radius usir kelelawar 8,5m',
                    cost: 50,
                    owned: hud.torchLv >= 2,
                    icon: Flame,
                  },
                  {
                    id: 'kompas' as const,
                    name: 'Kompas Pusaka Lv 2',
                    desc: 'Jangkauan 20m & +2 Nyawa',
                    cost: 70,
                    owned: hud.compassLv >= 2,
                    icon: Compass,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  const canAfford = hud.coins >= item.cost;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={item.owned || !canAfford}
                      onClick={() => gameRef.current?.upgradeTool(item.id)}
                      className={`w-full flex items-center justify-between gap-2.5 p-2.5 rounded-lg border text-left transition-colors ${
                        item.owned
                          ? 'bg-[#2EC4B6]/15 border-[#2EC4B6]/40 text-white/90 cursor-default'
                          : canAfford
                            ? 'bg-white/8 border-white/20 hover:bg-white/15 cursor-pointer'
                            : 'bg-white/4 border-white/10 text-white/45 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <Icon className="w-4 h-4 mt-0.5 shrink-0 text-[#FFD166]" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{item.name}</p>
                          <p className="text-[11px] text-white/65 leading-tight">{item.desc}</p>
                        </div>
                      </div>
                      {item.owned ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#2EC4B6] shrink-0">
                          <Check className="w-3.5 h-3.5" />
                          Lv 2
                        </span>
                      ) : (
                        <span className="text-xs font-mono font-semibold text-[#FFD166] shrink-0">
                          {item.cost}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {hud.phase === 'PLAYING' && hud.toastText && (
        <div className="pointer-events-none absolute top-20 sm:top-6 left-1/2 -translate-x-1/2 z-25 max-w-md w-[90%] px-4 py-2 rounded-xl bg-[#1A2421]/92 border border-[#FFD166]/45 text-[#FBF9F5] text-xs font-medium text-center shadow-lg">
          {hud.toastText}
        </div>
      )}

      {/* Contextual Prompt + Desktop Compact Tool Bar */}
      {hud.phase === 'PLAYING' && (
        <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-20 hidden md:flex flex-col items-center gap-2.5">
          {hud.contextPrompt && (
            <div className="px-4 py-1.5 rounded-lg bg-[#1A2421]/90 text-[#FFD166] border border-[#FFD166]/40 text-xs font-medium whitespace-nowrap">
              <span className="font-mono font-semibold mr-1.5">[{hud.contextKey}]</span>
              {hud.contextPrompt}
            </div>
          )}

          <div className="pointer-events-auto flex items-center gap-1.5 p-1.5 rounded-xl bg-[#1A2421]/82 border border-white/15 text-[#FBF9F5]">
            <button
              type="button"
              onClick={() => gameRef.current?.triggerAction('E')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
                hud.activeTool === 'sekop' ? 'bg-[#F4A261] text-[#1A2421]' : 'hover:bg-white/10'
              }`}
            >
              <Shovel className="w-3.5 h-3.5" />
              Sekop (E)
            </button>
            <button
              type="button"
              onClick={() => gameRef.current?.triggerAction('F')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
                hud.torchOn ? 'bg-[#FFD166] text-[#1A2421]' : 'hover:bg-white/10'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              Obor (F)
            </button>
            <button
              type="button"
              onClick={() => gameRef.current?.triggerAction('SPACE')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
                hud.activeTool === 'kait' ? 'bg-[#2EC4B6] text-[#1A2421]' : 'hover:bg-white/10'
              }`}
            >
              <Anchor className="w-3.5 h-3.5" />
              Kait (Space)
            </button>
            <button
              type="button"
              onClick={() => gameRef.current?.triggerAction('G')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
                hud.activeTool === 'cermin' ? 'bg-[#90E0EF] text-[#1A2421]' : 'hover:bg-white/10'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              Cermin ({hud.mirrorsAligned}/3 · G)
            </button>
          </div>
        </div>
      )}

      {/* Mobile Touch Controls (Automatically visible on small screens) */}
      {hud.phase === 'PLAYING' && (
        <div className="md:hidden absolute bottom-4 left-3 right-3 z-20 flex items-end justify-between pointer-events-none">
          {/* D-Pad */}
          <div className="pointer-events-auto grid grid-cols-3 gap-1.5 w-32 h-32">
            <div />
            <button
              type="button"
              aria-label="Maju"
              onPointerDown={() => updateTouch(0, -1)}
              onPointerUp={() => updateTouch(0, 0)}
              onPointerLeave={() => touchState.z < 0 && updateTouch(0, 0)}
              className="rounded-lg bg-[#1A2421]/65 border border-white/25 text-white flex items-center justify-center active:bg-[#F4A261]"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Kiri"
              onPointerDown={() => updateTouch(-1, 0)}
              onPointerUp={() => updateTouch(0, 0)}
              onPointerLeave={() => touchState.x < 0 && updateTouch(0, 0)}
              className="rounded-lg bg-[#1A2421]/65 border border-white/25 text-white flex items-center justify-center active:bg-[#F4A261]"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Kanan"
              onPointerDown={() => updateTouch(1, 0)}
              onPointerUp={() => updateTouch(0, 0)}
              onPointerLeave={() => touchState.x > 0 && updateTouch(0, 0)}
              className="rounded-lg bg-[#1A2421]/65 border border-white/25 text-white flex items-center justify-center active:bg-[#F4A261]"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Mundur"
              onPointerDown={() => updateTouch(0, 1)}
              onPointerUp={() => updateTouch(0, 0)}
              onPointerLeave={() => touchState.z > 0 && updateTouch(0, 0)}
              className="rounded-lg bg-[#1A2421]/65 border border-white/25 text-white flex items-center justify-center active:bg-[#F4A261]"
            >
              <ArrowDown className="w-5 h-5" />
            </button>
            <div />
          </div>

          {/* Action buttons */}
          <div className="pointer-events-auto grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => gameRef.current?.triggerAction('E')}
              className="w-14 h-14 rounded-xl bg-[#F4A261]/85 border border-white/30 text-[#1A2421] flex flex-col items-center justify-center text-[10px] font-bold"
            >
              <Shovel className="w-4 h-4" />
              E
            </button>
            <button
              type="button"
              onClick={() => gameRef.current?.triggerAction('F')}
              className={`w-14 h-14 rounded-xl border border-white/30 flex flex-col items-center justify-center text-[10px] font-bold ${
                hud.torchOn ? 'bg-[#FFD166] text-[#1A2421]' : 'bg-[#1A2421]/65 text-white'
              }`}
            >
              <Flame className="w-4 h-4" />
              F
            </button>
            <button
              type="button"
              onClick={() => gameRef.current?.triggerAction('G')}
              className="w-14 h-14 rounded-xl bg-[#90E0EF]/80 border border-white/30 text-[#1A2421] flex flex-col items-center justify-center text-[10px] font-bold"
            >
              <RotateCw className="w-4 h-4" />
              G
            </button>
            <button
              type="button"
              onClick={() => gameRef.current?.triggerAction('SPACE')}
              className="w-14 h-14 rounded-xl bg-[#2EC4B6]/85 border border-white/30 text-[#1A2421] flex flex-col items-center justify-center text-[10px] font-bold"
            >
              <Anchor className="w-4 h-4" />
              Kait
            </button>
          </div>
        </div>
      )}

      {/* MENU Overlay */}
      {hud.phase === 'MENU' && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 bg-[#173036]/32">
          <div className="max-w-lg w-full rounded-2xl bg-[#F7F4EE]/95 border border-[#DDD5C7] p-7 sm:p-9 text-center space-y-6 shadow-xl">
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-wider text-[#146B53]">
                Prototipe Vertical Slice 3D · Three.js
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1D1A]">
                Jejak Sang Penjelajah
              </h1>
              <p className="text-sm leading-relaxed text-[#5C564E]">
                Gali harta bertanda X, usir kelelawar gua dengan obor, seberangi jurang memakai tali kait, lalu pantulkan 3 cermin untuk memecahkan perisai Krag’thor mini.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-[#433F39] bg-[#EDE8DE] rounded-xl p-3">
              <div>
                <p className="font-mono font-semibold text-[#1F1D1A]">WASD</p>
                <p>Gerak</p>
              </div>
              <div>
                <p className="font-mono font-semibold text-[#1F1D1A]">E / F</p>
                <p>Sekop / Obor</p>
              </div>
              <div>
                <p className="font-mono font-semibold text-[#1F1D1A]">G / Space</p>
                <p>Cermin / Kait</p>
              </div>
              <div>
                <p className="font-mono font-semibold text-[#1F1D1A]">R</p>
                <p>Uji Hujan</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => gameRef.current?.startGame()}
              className="w-full py-3 px-6 rounded-xl bg-[#146B53] hover:bg-[#0E4D3C] text-[#FBF9F5] font-semibold text-base transition-colors cursor-pointer"
            >
              Mulai Petualangan
            </button>

            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#5C564E]">
              <button
                type="button"
                onClick={onOpenGdd}
                className="inline-flex items-center gap-1.5 hover:text-[#146B53] underline underline-offset-4 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Buka Dokumen GDD
              </button>
              {onOpenSchema && (
                <button
                  type="button"
                  onClick={onOpenSchema}
                  className="inline-flex items-center gap-1.5 hover:text-[#146B53] underline underline-offset-4 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Galeri Relik & JSON
                </button>
              )}
              <a
                href="/jejak-sang-penjelajah-3d.html"
                download="index.html"
                className="inline-flex items-center gap-1.5 hover:text-[#146B53] underline underline-offset-4"
              >
                <Download className="w-3.5 h-3.5" />
                Unduh Single-File index.html
              </a>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY / GAME OVER Overlay */}
      {(hud.phase === 'VICTORY' || hud.phase === 'GAME_OVER') && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-6 bg-[#173036]/55">
          <div className="max-w-md w-full rounded-2xl bg-[#F7F4EE] border border-[#DDD5C7] p-8 text-center space-y-5 shadow-xl">
            <h2 className="font-display text-3xl font-semibold text-[#1F1D1A]">
              {hud.phase === 'VICTORY'
                ? hud.endingTitle || 'Krag’thor Ditaklukkan!'
                : 'Ekspedisi Terhenti'}
            </h2>
            <p className="text-sm text-[#5C564E]">
              {hud.phase === 'VICTORY'
                ? hud.endingDesc ||
                  'Sinar matahari menembus perisai kristal dan membuka Mahkota Giok di altar Nusa Mistika.'
                : 'Leo kehabisan nyawa di pulau. Gunakan obor di dalam gua dan hindari gelombang hentakan bos.'}
            </p>
            <div className="grid grid-cols-4 gap-2 py-3 border-y border-[#DDD5C7] text-xs">
              <div>
                <p className="text-[#787066]">Koin</p>
                <p className="font-mono text-lg font-semibold tabular-nums text-[#8A6528]">
                  {hud.coins}
                </p>
              </div>
              <div>
                <p className="text-[#787066]">Relik</p>
                <p className="font-mono text-lg font-semibold tabular-nums text-[#146B53]">
                  {hud.relics}/{hud.totalRelics}
                </p>
              </div>
              <div>
                <p className="text-[#787066]">Jurnal</p>
                <p className="font-mono text-lg font-semibold tabular-nums text-[#B08968]">
                  {hud.journals}/{hud.totalJournals}
                </p>
              </div>
              <div>
                <p className="text-[#787066]">Waktu</p>
                <p className="font-mono text-lg font-semibold tabular-nums text-[#1F1D1A]">
                  {formatTime(hud.elapsedSec)}
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => gameRef.current?.resetGame('PLAYING')}
                className="w-full py-2.5 px-5 rounded-xl bg-[#146B53] hover:bg-[#0E4D3C] text-[#FBF9F5] font-semibold text-sm cursor-pointer"
              >
                Main Lagi
              </button>
              <button
                type="button"
                onClick={onOpenGdd}
                className="w-full py-2 px-5 rounded-xl border border-[#CFC6B8] text-[#1F1D1A] hover:bg-[#EDE8DE] text-xs font-medium cursor-pointer"
              >
                Kembali ke Dokumen GDD
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
