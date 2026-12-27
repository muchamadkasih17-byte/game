import { useEffect, useMemo, useRef, useState } from 'react';
import { Shield, RotateCcw, Play } from 'lucide-react';
import {
  BOSS_MOVES,
  BOSS_PHASES,
  BOSS_WEAK_POINTS,
  MODEL_SHEET_PATH,
  type BossMove,
  type BossWeakPoint,
} from '../data/gddData';

const ANGLE_IMAGE_POSITION: Record<BossWeakPoint['angle'], string> = {
  Depan: 'object-[11%_14%] scale-[2.9] origin-[11%_14%]',
  Samping: 'object-[30%_14%] scale-[2.9] origin-[30%_14%]',
  Belakang: 'object-[50%_14%] scale-[2.9] origin-[50%_14%]',
  Atas: 'object-[69%_14%] scale-[2.9] origin-[69%_14%]',
  Bawah: 'object-[88%_14%] scale-[2.9] origin-[88%_14%]',
};

export default function BossTab() {
  const [hp, setHp] = useState(82);
  const [selectedAngle, setSelectedAngle] = useState<BossWeakPoint['angle']>('Depan');
  const [simMove, setSimMove] = useState<BossMove>(BOSS_MOVES[0]);
  const [simState, setSimState] = useState<'idle' | 'running' | 'result'>('idle');
  const [simElapsed, setSimElapsed] = useState(0);
  const [simResult, setSimResult] = useState<string>('');
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const activePhase = useMemo(() => {
    if (hp > 65) return BOSS_PHASES[0];
    if (hp > 30) return BOSS_PHASES[1];
    return BOSS_PHASES[2];
  }, [hp]);

  const activeWeakPoint =
    BOSS_WEAK_POINTS.find((w) => w.angle === selectedAngle) ?? BOSS_WEAK_POINTS[0];

  const totalCycle = simMove.telegraphSec + simMove.activeSec + simMove.recoverySec;
  const counterStart = Math.max(0.15, simMove.telegraphSec - 0.35);
  const counterEnd = simMove.telegraphSec + 0.08;

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const stopSimulation = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const handleStartSim = () => {
    stopSimulation();
    setSimResult('');
    setSimElapsed(0);
    setSimState('running');
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = (now - startTimeRef.current) / 1000;
      if (elapsed >= totalCycle) {
        setSimElapsed(totalCycle);
        setSimState('result');
        setSimResult(
          `Serangan mengenai pemain (${simMove.damage} damage) karena tidak ada tangkisan sebelum jendela aktif berakhir.`
        );
        return;
      }
      setSimElapsed(elapsed);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const handleParryAttempt = () => {
    if (simState !== 'running') return;
    stopSimulation();
    setSimState('result');

    if (simElapsed >= counterStart && simElapsed <= counterEnd) {
      setSimResult(
        `Tangkis tepat waktu (${simElapsed.toFixed(2)} dtk)! Krag’thor limbung dan membuka titik lemah ${activePhase.weakPointAngle} selama ${simMove.recoverySec.toFixed(1)} dtk.`
      );
    } else if (simElapsed < counterStart) {
      setSimResult(
        `Terlalu cepat (${simElapsed.toFixed(2)} dtk). Tunggu isyarat akhir telegraph antara ${counterStart.toFixed(2)}–${counterEnd.toFixed(2)} dtk.`
      );
    } else {
      setSimResult(
        `Terlambat (${simElapsed.toFixed(2)} dtk). Serangan sudah memasuki fase aktif sehingga Leo menerima ${simMove.damage} damage.`
      );
    }
  };

  return (
    <div className="space-y-12">
      {/* Header */}
      <section className="pb-6 border-b border-[#DDD5C7]">
        <p className="text-xs text-[#787066]">03. Pertarungan Puncak · Kawah Obsidian</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1D1A] mt-1">
          Mekanik Bos Krag’thor — The Abyssal Guardian
        </h1>
        <p className="text-sm text-[#5C564E] mt-1.5 max-w-[66ch]">
          Seluruh fase pertarungan dan titik lemah anatomis diturunkan langsung dari lima sudut pandang pada lembar model produksi 3D agar pemain mudah membaca ancaman secara visual.
        </p>
      </section>

      {/* HP Phase Simulator */}
      <section className="p-6 bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#787066]">Simulator Ambang HP Bos</p>
            <h2 className="font-display text-2xl font-semibold text-[#1F1D1A] mt-0.5">
              {activePhase.name}
            </h2>
          </div>

          <div className="flex items-center gap-4 min-w-[260px]">
            <label htmlFor="boss-hp" className="text-xs font-medium text-[#5C564E] whitespace-nowrap">
              Sisa HP:
            </label>
            <input
              id="boss-hp"
              type="range"
              min={0}
              max={100}
              value={hp}
              onChange={(e) => setHp(Number(e.target.value))}
              className="archival-slider flex-1"
            />
            <span className="font-mono text-lg font-semibold tabular-nums text-[#146B53] w-14 text-right">
              {hp}%
            </span>
          </div>
        </div>

        {/* Visual HP bar segmented into 3 phases */}
        <div className="space-y-2">
          <div className="relative h-4 w-full bg-[#EDE8DE] rounded-full overflow-hidden border border-[#D6CEBE]">
            <div
              className="h-full transition-all duration-200"
              style={{
                width: `${hp}%`,
                backgroundColor: hp > 65 ? '#146B53' : hp > 30 ? '#8A6528' : '#9E2A2B',
              }}
            />
            <div
              className="absolute top-0 bottom-0 w-px bg-[#1F1D1A]/40"
              style={{ left: '30%' }}
              aria-hidden="true"
            />
            <div
              className="absolute top-0 bottom-0 w-px bg-[#1F1D1A]/40"
              style={{ left: '65%' }}
              aria-hidden="true"
            />
          </div>
          <div className="flex justify-between text-xs font-mono tabular-nums text-[#787066]">
            <span>0% (Akhir)</span>
            <span>30% (Fase 3: Murka Jurang)</span>
            <span>65% (Fase 2: Resonansi)</span>
            <span>100%</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-4 border-t border-[#E5DEC9] text-sm">
          <div>
            <p className="text-xs font-semibold text-[#5C564E]">Perubahan Arena</p>
            <p className="text-[#2F2B26] mt-1 leading-relaxed">{activePhase.arenaChange}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#5C564E]">Mekanik Inti</p>
            <p className="text-[#2F2B26] mt-1 leading-relaxed">{activePhase.coreMechanic}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#5C564E]">Peran Kompas Pusaka</p>
            <p className="text-[#2F2B26] mt-1 leading-relaxed">{activePhase.compassInteraction}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#5C564E]">Pemicu Transisi</p>
            <p className="text-[#2F2B26] mt-1 leading-relaxed">{activePhase.transitionTrigger}</p>
          </div>
        </div>

        {hp <= 10 && (
          <div className="p-4 bg-[#E4F0EB] border border-[#146B53]/30 rounded-lg text-sm text-[#0E4D3C]">
            Kondisi Akhir Alternatif Terbuka: HP Krag’thor berada di bawah 10%. Pemain dapat memilih mengaktifkan Kompas Pusaka untuk <strong>Akhir A (Pemulihan Segel Surya)</strong> atau melanjutkan serangan hingga 0%.
          </div>
        )}
      </section>

      {/* 5-Angle Weak Point Inspector + Model Sheet Crops */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-[#E5DEC9] flex flex-wrap items-center gap-1">
            {BOSS_WEAK_POINTS.map((wp) => (
              <button
                key={wp.angle}
                type="button"
                onClick={() => setSelectedAngle(wp.angle)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  selectedAngle === wp.angle
                    ? 'bg-[#146B53] text-[#FBF9F5]'
                    : 'text-[#5C564E] hover:text-[#1F1D1A] hover:bg-[#EDE8DE]'
                }`}
              >
                Tampak {wp.angle}
              </button>
            ))}
          </div>

          <div className="relative aspect-[4/3] w-full bg-[#EAE4D7] overflow-hidden flex-1">
            <img
              src={MODEL_SHEET_PATH}
              alt={`Krag'thor tampak ${selectedAngle}`}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-transform duration-300 ${ANGLE_IMAGE_POSITION[selectedAngle]}`}
            />
          </div>

          <div className="px-4 py-3 border-t border-[#E5DEC9] text-xs text-[#5C564E]">
            Fokus sudut <strong className="text-[#1F1D1A]">{selectedAngle}</strong> dari model sheet produksi 3D — multiplier kerusakan{' '}
            <span className="font-mono font-semibold tabular-nums text-[#146B53]">
              {activeWeakPoint.multiplier.toFixed(2)}x
            </span>
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col justify-between gap-6">
          <div className="p-6 bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl space-y-4">
            <div className="flex items-baseline justify-between gap-2 border-b border-[#E5DEC9] pb-3">
              <h3 className="font-display text-2xl font-semibold text-[#1F1D1A]">
                {activeWeakPoint.anatomy}
              </h3>
              <span className="font-mono text-xl font-semibold tabular-nums text-[#146B53]">
                {activeWeakPoint.multiplier.toFixed(2)}x
              </span>
            </div>

            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs font-semibold text-[#5C564E]">Aturan Eksposur</dt>
                <dd className="text-[#2F2B26] mt-0.5 leading-relaxed">
                  {activeWeakPoint.exposureRule}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-[#5C564E]">Alat Penangkis / Pengait</dt>
                <dd className="text-[#2F2B26] mt-0.5">{activeWeakPoint.counterTool}</dd>
              </div>
            </dl>
          </div>

          {/* Interactive Telegraph & Parry Timing Practice */}
          <div className="p-6 bg-[#EDE8DE]/70 border border-[#DDD5C7] rounded-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#1F1D1A]">
                  Uji Jendela Tangkis Kompas
                </h3>
                <p className="text-xs text-[#5C564E]">
                  Simulasi durasi telegraph waktu nyata untuk mengkalibrasi rasa keadilan serangan.
                </p>
              </div>
              <select
                value={simMove.id}
                onChange={(e) => {
                  const found = BOSS_MOVES.find((m) => m.id === e.target.value);
                  if (found) {
                    stopSimulation();
                    setSimState('idle');
                    setSimElapsed(0);
                    setSimResult('');
                    setSimMove(found);
                  }
                }}
                aria-label="Pilih serangan untuk disimulasikan"
                className="px-3 py-1.5 text-xs bg-[#FBF9F5] border border-[#DDD5C7] rounded-lg cursor-pointer"
              >
                {BOSS_MOVES.map((m) => (
                  <option key={m.id} value={m.id}>
                    Fase {m.phase}: {m.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Timeline Bar */}
            <div className="space-y-1.5">
              <div className="relative h-6 w-full bg-[#FBF9F5] border border-[#CFC6B8] rounded-md overflow-hidden">
                {/* Telegraph region */}
                <div
                  className="absolute top-0 bottom-0 left-0 bg-[#E8DFCE]"
                  style={{ width: `${(simMove.telegraphSec / totalCycle) * 100}%` }}
                />
                {/* Optimal Parry Window */}
                <div
                  className="absolute top-0 bottom-0 bg-[#146B53]/30 border-x border-[#146B53]"
                  style={{
                    left: `${(counterStart / totalCycle) * 100}%`,
                    width: `${((counterEnd - counterStart) / totalCycle) * 100}%`,
                  }}
                />
                {/* Active damage region */}
                <div
                  className="absolute top-0 bottom-0 bg-[#9E2A2B]/25"
                  style={{
                    left: `${(simMove.telegraphSec / totalCycle) * 100}%`,
                    width: `${(simMove.activeSec / totalCycle) * 100}%`,
                  }}
                />
                {/* Moving cursor */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-[#1F1D1A]"
                  style={{ left: `${Math.min(100, (simElapsed / totalCycle) * 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs font-mono tabular-nums text-[#5C564E]">
                <span>0.00d</span>
                <span>Tangkis: {counterStart.toFixed(2)}–{counterEnd.toFixed(2)}d</span>
                <span>Aktif: {simMove.telegraphSec.toFixed(2)}d</span>
                <span>{totalCycle.toFixed(2)}d</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleStartSim}
                disabled={simState === 'running'}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#1F1D1A] text-[#FBF9F5] rounded-lg hover:bg-[#36322D] disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                Jalankan Serangan
              </button>
              <button
                type="button"
                onClick={handleParryAttempt}
                disabled={simState !== 'running'}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#146B53] text-[#FBF9F5] rounded-lg hover:bg-[#0E4D3C] disabled:opacity-45 cursor-pointer whitespace-nowrap"
              >
                <Shield className="w-3.5 h-3.5" />
                Tangkis Sekarang
              </button>
              {simState !== 'idle' && (
                <button
                  type="button"
                  onClick={() => {
                    stopSimulation();
                    setSimState('idle');
                    setSimElapsed(0);
                    setSimResult('');
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs text-[#5C564E] hover:text-[#1F1D1A] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Ulang
                </button>
              )}
            </div>

            {simResult && (
              <p className="text-xs leading-relaxed text-[#1F1D1A] bg-[#FBF9F5] border border-[#DDD5C7] rounded-lg px-3 py-2">
                {simResult}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Complete Attack Frame-Data Table */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#1F1D1A]">
            Tabel Pola Serangan & Jendela Balasan
          </h2>
          <p className="text-sm text-[#5C564E] mt-1">
            Klik baris gerakan untuk langsung mengujinya pada simulator tangkis di atas.
          </p>
        </div>

        <div className="bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-[#DDD5C7] text-xs text-[#5C564E] bg-[#F3EFE6]">
                <th className="py-3 px-4 font-semibold">Serangan</th>
                <th className="py-3 px-3 font-semibold text-center">Fase</th>
                <th className="py-3 px-3 font-semibold text-right">Damage</th>
                <th className="py-3 px-3 font-semibold text-right">Telegraph</th>
                <th className="py-3 px-3 font-semibold text-right">Recovery</th>
                <th className="py-3 px-3 font-semibold text-right">Cooldown</th>
                <th className="py-3 px-4 font-semibold">Hindaran Utama</th>
                <th className="py-3 px-4 font-semibold">Isyarat Visual & Audio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DEC9] text-sm">
              {BOSS_MOVES.map((mv) => {
                const isActivePhase = mv.phase <= activePhase.phase;
                const isSelected = mv.id === simMove.id;
                return (
                  <tr
                    key={mv.id}
                    onClick={() => {
                      stopSimulation();
                      setSimState('idle');
                      setSimElapsed(0);
                      setSimResult('');
                      setSimMove(mv);
                    }}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#E4F0EB]/60'
                        : isActivePhase
                          ? 'hover:bg-[#F3EFE6]/70'
                          : 'opacity-60 hover:opacity-100 hover:bg-[#F3EFE6]/70'
                    }`}
                  >
                    <td className="py-3 px-4 font-medium text-[#1F1D1A]">{mv.name}</td>
                    <td className="py-3 px-3 text-center font-mono tabular-nums text-xs text-[#8A6528]">
                      F{mv.phase}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{mv.damage}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">
                      {mv.telegraphSec.toFixed(2)}d
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">
                      {mv.recoverySec.toFixed(1)}d
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#5C564E]">
                      {mv.cooldownSec.toFixed(1)}d
                    </td>
                    <td className="py-3 px-4 text-xs text-[#146B53] font-medium whitespace-nowrap">
                      {mv.dodgeType}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#5C564E] max-w-[300px]">
                      {mv.visualCue} · <em>{mv.audioCue}</em>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
