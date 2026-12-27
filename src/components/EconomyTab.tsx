import { AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import {
  INITIAL_ECONOMY_PARAMS,
  type EconomyParams,
  type EconomySinkItem,
  type GddState,
} from '../data/gddData';
import { computeEconomyMetrics } from '../utils/exportGdd';

interface EconomyTabProps {
  state: GddState;
  onUpdateParams: (params: EconomyParams) => void;
  onUpdateSinkItem: (id: string, patch: Partial<Pick<EconomySinkItem, 'baseCost' | 'expectedPurchasesPerRun'>>) => void;
}

export default function EconomyTab({
  state,
  onUpdateParams,
  onUpdateSinkItem,
}: EconomyTabProps) {
  const { economyParams: p, sinkItems } = state;
  const econ = computeEconomyMetrics(state);

  const setParam = <K extends keyof EconomyParams>(key: K, value: EconomyParams[K]) => {
    onUpdateParams({ ...p, [key]: value });
  };

  // SVG dimensions for 14-day cumulative net balance curve
  const chartW = 640;
  const chartH = 220;
  const padL = 52;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const maxCoinVal = Math.max(
    1000,
    ...econ.timeline.map((d) => Math.max(d.coinIn, d.coinOut))
  );
  const xAt = (idx: number) => padL + (idx / 13) * innerW;
  const yCoin = (val: number) => padT + innerH - (val / maxCoinVal) * innerH;

  const coinInPath = econ.timeline
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yCoin(d.coinIn).toFixed(1)}`)
    .join(' ');
  const coinOutPath = econ.timeline
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yCoin(d.coinOut).toFixed(1)}`)
    .join(' ');

  const maxBiomeCoin = Math.max(
    500,
    ...econ.biomeBreakdown.flatMap((b) => [b.coinsIn, b.coinsOut])
  );

  const isCoinHealthy = econ.coinHealth.level === 'Seimbang';
  const isGemHealthy = econ.gemHealth.level === 'Seimbang';

  return (
    <div className="space-y-10">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DDD5C7]">
        <div>
          <p className="text-xs text-[#787066]">04. Penyeimbang Ekonomi Gim</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1D1A] mt-1">
            Ekonomi Koin Perunggu & Permata Giok
          </h1>
          <p className="text-sm text-[#5C564E] mt-1.5 max-w-[66ch]">
            Atur pengali hadiah (faucet), biaya perlengkapan & petunjuk (sink), serta peluang peti rahasia untuk menjaga laju progresi yang adil tanpa inflasi atau soft-lock.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onUpdateParams(INITIAL_ECONOMY_PARAMS)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#CFC6B8] text-[#1F1D1A] bg-[#FBF9F5] rounded-lg hover:bg-[#EDE8DE] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Parameter
        </button>
      </section>

      {/* Diagnostic KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-[#DDD5C7] divide-y sm:divide-y-0 sm:divide-x divide-[#DDD5C7]">
        <div className="py-5 px-4 lg:pl-0">
          <p className="text-xs text-[#787066]">Koin Masuk / Keluar (Kampanye)</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#1F1D1A] mt-1">
            {econ.faucetCoinsCampaign.toLocaleString('id-ID')} / {econ.sinkCoins.toLocaleString('id-ID')}
          </p>
          <p className="text-xs text-[#5C564E] mt-1 font-mono tabular-nums">
            Saldo bersih: {econ.netCoins >= 0 ? '+' : ''}
            {econ.netCoins.toLocaleString('id-ID')} Koin
          </p>
        </div>

        <div className="py-5 px-4">
          <p className="text-xs text-[#787066]">Kesehatan Koin Perunggu</p>
          <div className="flex items-center gap-2 mt-1.5">
            {isCoinHealthy ? (
              <CheckCircle2 className="w-5 h-5 text-[#146B53] shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-[#9E2A2B] shrink-0" />
            )}
            <span className={`font-display text-xl font-semibold ${isCoinHealthy ? 'text-[#146B53]' : 'text-[#9E2A2B]'}`}>
              {econ.coinHealth.level}
            </span>
            <span className="font-mono text-xs tabular-nums text-[#5C564E]">
              ({econ.coinRatio.toFixed(2)}x)
            </span>
          </div>
          <p className="text-xs text-[#5C564E] mt-1 leading-snug">{econ.coinHealth.detail}</p>
        </div>

        <div className="py-5 px-4">
          <p className="text-xs text-[#787066]">Permata Masuk / Keluar</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#1F1D1A] mt-1">
            {econ.faucetGemsCampaign.toLocaleString('id-ID')} / {econ.sinkGems.toLocaleString('id-ID')}
          </p>
          <p className="text-xs text-[#5C564E] mt-1 font-mono tabular-nums">
            Saldo bersih: {econ.netGems >= 0 ? '+' : ''}
            {econ.netGems.toLocaleString('id-ID')} Permata
          </p>
        </div>

        <div className="py-5 px-4 lg:pr-0">
          <p className="text-xs text-[#787066]">Kesehatan Permata Giok</p>
          <div className="flex items-center gap-2 mt-1.5">
            {isGemHealthy ? (
              <CheckCircle2 className="w-5 h-5 text-[#146B53] shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-[#9E2A2B] shrink-0" />
            )}
            <span className={`font-display text-xl font-semibold ${isGemHealthy ? 'text-[#146B53]' : 'text-[#9E2A2B]'}`}>
              {econ.gemHealth.level}
            </span>
            <span className="font-mono text-xs tabular-nums text-[#5C564E]">
              ({econ.gemRatio.toFixed(2)}x)
            </span>
          </div>
          <p className="text-xs text-[#5C564E] mt-1 leading-snug">{econ.gemHealth.detail}</p>
        </div>
      </section>

      {/* Controls + Live Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Tunable Sliders */}
        <div className="lg:col-span-4 p-6 bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl space-y-5">
          <h2 className="font-display text-xl font-semibold text-[#1F1D1A]">
            Tuas Parameter Ekonomi
          </h2>

          {[
            {
              label: 'Pengali Hadiah Koin',
              value: p.coinRewardMultiplier,
              min: 0.5,
              max: 2.0,
              step: 0.05,
              display: `${p.coinRewardMultiplier.toFixed(2)}x`,
              onChange: (v: number) => setParam('coinRewardMultiplier', v),
            },
            {
              label: 'Pengali Hadiah Permata',
              value: p.gemRewardMultiplier,
              min: 0.5,
              max: 2.0,
              step: 0.05,
              display: `${p.gemRewardMultiplier.toFixed(2)}x`,
              onChange: (v: number) => setParam('gemRewardMultiplier', v),
            },
            {
              label: 'Pengali Biaya Upgrade',
              value: p.upgradeCostMultiplier,
              min: 0.5,
              max: 2.0,
              step: 0.05,
              display: `${p.upgradeCostMultiplier.toFixed(2)}x`,
              onChange: (v: number) => setParam('upgradeCostMultiplier', v),
            },
            {
              label: 'Pengali Biaya Petunjuk',
              value: p.hintCostMultiplier,
              min: 0.5,
              max: 2.0,
              step: 0.05,
              display: `${p.hintCostMultiplier.toFixed(2)}x`,
              onChange: (v: number) => setParam('hintCostMultiplier', v),
            },
            {
              label: 'Peluang Peti Rahasia',
              value: p.secretChestRate,
              min: 10,
              max: 100,
              step: 5,
              display: `${p.secretChestRate}%`,
              onChange: (v: number) => setParam('secretChestRate', v),
            },
            {
              label: 'Biaya Bangkit Bos (Permata)',
              value: p.reviveGemCost,
              min: 10,
              max: 60,
              step: 5,
              display: `${p.reviveGemCost}`,
              onChange: (v: number) => setParam('reviveGemCost', v),
            },
          ].map((ctrl) => (
            <div key={ctrl.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#433F39] font-medium">{ctrl.label}</span>
                <span className="font-mono font-semibold tabular-nums text-[#146B53]">
                  {ctrl.display}
                </span>
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={ctrl.value}
                onChange={(e) => ctrl.onChange(Number(e.target.value))}
                className="archival-slider w-full"
              />
            </div>
          ))}
        </div>

        {/* Charts Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* 14-day Cumulative Curve */}
          <div className="p-6 bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#1F1D1A]">
                  Kurva Kumulatif Koin (Hari 1 – Hari 14)
                </h3>
                <p className="text-xs text-[#5C564E]">
                  Membandingkan laju perolehan koin kumulatif dengan total belanja upgrade & petunjuk.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-[#5C564E]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-[#146B53] inline-block" aria-hidden="true" />
                  Koin Masuk
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-[#8A6528] inline-block" aria-hidden="true" />
                  Koin Keluar
                </span>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-auto max-h-[240px]"
                role="img"
                aria-label="Grafik kumulatif koin masuk dan keluar selama 14 hari"
              >
                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                  const y = padT + innerH - t * innerH;
                  return (
                    <g key={t}>
                      <line
                        x1={padL}
                        x2={chartW - padR}
                        y1={y}
                        y2={y}
                        stroke="#E5DEC9"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={padL - 8}
                        y={y + 4}
                        textAnchor="end"
                        fill="#787066"
                        fontSize="10"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {Math.round(maxCoinVal * t)}
                      </text>
                    </g>
                  );
                })}

                <path
                  d={coinInPath}
                  fill="none"
                  stroke="#146B53"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={coinOutPath}
                  fill="none"
                  stroke="#8A6528"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {[1, 4, 7, 10, 14].map((day) => {
                  const x = xAt(day - 1);
                  return (
                    <text
                      key={day}
                      x={x}
                      y={chartH - 10}
                      textAnchor="middle"
                      fill="#787066"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      H{day}
                    </text>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Per-Biome Bar Comparison */}
          <div className="p-6 bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#1F1D1A]">
              Arus Koin per Bioma (Masuk vs Estimasi Keluar)
            </h3>

            <div className="space-y-4">
              {econ.biomeBreakdown.map((b) => (
                <div key={b.biomeId} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#1F1D1A]">
                      {b.label} <span className="text-[#787066] font-normal">· {b.puzzleCount} teka-teki</span>
                    </span>
                    <span className="font-mono tabular-nums text-[#5C564E]">
                      Masuk {b.coinsIn} · Keluar {b.coinsOut}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="h-2.5 w-full bg-[#EDE8DE] rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-[#146B53] transition-all duration-200"
                        style={{ width: `${Math.min(100, (b.coinsIn / maxBiomeCoin) * 100)}%` }}
                      />
                    </div>
                    <div className="h-2.5 w-full bg-[#EDE8DE] rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-[#8A6528] transition-all duration-200"
                        style={{ width: `${Math.min(100, (b.coinsOut / maxBiomeCoin) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Editable Sink Ledger Table */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#1F1D1A]">
            Buku Besar Biaya Item & Upgrade (Sink)
          </h2>
          <p className="text-sm text-[#5C564E] mt-1">
            Sunting biaya dasar atau frekuensi pembelian per pemain untuk langsung menguji sensitivitas saldo.
          </p>
        </div>

        <div className="bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-[#DDD5C7] text-xs text-[#5C564E] bg-[#F3EFE6]">
                <th className="py-3 px-4 font-semibold">Item / Layanan</th>
                <th className="py-3 px-3 font-semibold">Kategori</th>
                <th className="py-3 px-3 font-semibold">Mata Uang</th>
                <th className="py-3 px-3 font-semibold text-right">Biaya Dasar</th>
                <th className="py-3 px-3 font-semibold text-right">Est. Beli / Run</th>
                <th className="py-3 px-3 font-semibold text-right">Total Efektif</th>
                <th className="py-3 px-4 font-semibold">Dampak Desain</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DEC9] text-sm">
              {sinkItems.map((item) => {
                let effectiveUnit = item.baseCost;
                if (item.category === 'Perlengkapan') effectiveUnit = Math.round(item.baseCost * p.upgradeCostMultiplier);
                if (item.category === 'Petunjuk') effectiveUnit = Math.round(item.baseCost * p.hintCostMultiplier);
                if (item.id === 'sk-6') effectiveUnit = p.reviveGemCost;
                const total = Math.round(effectiveUnit * item.expectedPurchasesPerRun);

                return (
                  <tr key={item.id} className="hover:bg-[#F3EFE6]/60 transition-colors">
                    <td className="py-3 px-4 font-medium text-[#1F1D1A]">{item.name}</td>
                    <td className="py-3 px-3 text-xs text-[#5C564E]">{item.category}</td>
                    <td className="py-3 px-3 text-xs text-[#5C564E]">{item.currency}</td>
                    <td className="py-3 px-3 text-right">
                      <input
                        type="number"
                        min={0}
                        aria-label={`Biaya dasar ${item.name}`}
                        value={item.id === 'sk-6' ? p.reviveGemCost : item.baseCost}
                        onChange={(e) => {
                          const v = Math.max(0, Number(e.target.value));
                          if (item.id === 'sk-6') {
                            setParam('reviveGemCost', v);
                          } else {
                            onUpdateSinkItem(item.id, { baseCost: v });
                          }
                        }}
                        className="w-20 px-2 py-1 text-right font-mono text-xs tabular-nums bg-[#F7F4EE] border border-[#DDD5C7] rounded-md"
                      />
                    </td>
                    <td className="py-3 px-3 text-right">
                      <input
                        type="number"
                        min={0}
                        max={20}
                        step={0.1}
                        aria-label={`Estimasi beli ${item.name}`}
                        value={item.expectedPurchasesPerRun}
                        onChange={(e) =>
                          onUpdateSinkItem(item.id, {
                            expectedPurchasesPerRun: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="w-16 px-2 py-1 text-right font-mono text-xs tabular-nums bg-[#F7F4EE] border border-[#DDD5C7] rounded-md"
                      />
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs font-semibold tabular-nums text-[#146B53]">
                      {total.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#5C564E] max-w-[260px]">
                      {item.impactNote}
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
