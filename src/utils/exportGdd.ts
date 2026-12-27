import {
  BIOME_LABELS,
  BOSS_MOVES,
  BOSS_PHASES,
  BOSS_WEAK_POINTS,
  CHARACTER_ARCS,
  ENDING_BRANCHES,
  type GddState,
} from '../data/gddData';

export function computeEconomyMetrics(state: GddState) {
  const { economyParams: p, puzzles, sinkItems } = state;

  const basePuzzleCoins = puzzles.reduce((sum, z) => sum + z.rewardCoins, 0);
  const basePuzzleGems = puzzles.reduce((sum, z) => sum + z.rewardGems, 0);

  // Additional sources outside puzzle completion
  const chestBonusCoins = Math.round(puzzles.length * (p.secretChestRate / 100) * 145);
  const chestBonusGems = Math.round(puzzles.length * (p.secretChestRate / 100) * 5);
  const bossClearCoins = 650;
  const bossClearGems = 45;
  const dailyCoins14d = p.dailyLoginCoins * 14;
  const dailyGems14d = p.dailyLoginGems * 14;

  const faucetCoinsCampaign = Math.round(
    (basePuzzleCoins + chestBonusCoins + bossClearCoins) * p.coinRewardMultiplier
  );
  const faucetGemsCampaign = Math.round(
    (basePuzzleGems + chestBonusGems + bossClearGems) * p.gemRewardMultiplier
  );

  let sinkCoins = 0;
  let sinkGems = 0;

  for (const item of sinkItems) {
    let unitCost = item.baseCost;
    if (item.category === 'Perlengkapan') unitCost = item.baseCost * p.upgradeCostMultiplier;
    if (item.category === 'Petunjuk') unitCost = item.baseCost * p.hintCostMultiplier;
    if (item.id === 'sk-6') unitCost = p.reviveGemCost;

    const totalCost = Math.round(unitCost * item.expectedPurchasesPerRun);
    if (item.currency === 'Koin') sinkCoins += totalCost;
    else sinkGems += totalCost;
  }

  const netCoins = faucetCoinsCampaign - sinkCoins;
  const netGems = faucetGemsCampaign - sinkGems;

  const coinRatio = sinkCoins > 0 ? faucetCoinsCampaign / sinkCoins : 0;
  const gemRatio = sinkGems > 0 ? faucetGemsCampaign / sinkGems : 0;

  // Health diagnostics (never hue-only; explicit text labels)
  const coinHealth =
    coinRatio < 0.9
      ? { level: 'Defisit Ketat', detail: 'Arus koin terlalu seret; pemain berisiko terhenti di upgrade perlengkapan.' }
      : coinRatio > 1.45
        ? { level: 'Inflasi Koin', detail: 'Surplus koin terlalu besar; biaya upgrade kehilangan nilai keputusan.' }
        : { level: 'Seimbang', detail: 'Rasio faucet/sink koin berada di rentang ideal (0.9x–1.45x).' };

  const gemHealth =
    gemRatio < 0.85
      ? { level: 'Terlalu Langka', detail: 'Permata terlalu sedikit untuk menguji petunjuk maupun kebangkitan bos.' }
      : gemRatio > 1.5
        ? { level: 'Surplus Tinggi', detail: 'Permata mudah terkumpul sehingga kosmetik & revive cepat habis terbeli.' }
        : { level: 'Seimbang', detail: 'Rasio permata giok mendorong apresiasi hadiah rahasia & bos.' };

  // 14-day cumulative curve for progression visualization
  const timeline = Array.from({ length: 14 }, (_, idx) => {
    const day = idx + 1;
    const progress = day / 14;
    const easedProgress = Math.pow(progress, 0.92);
    const coinIn = Math.round(faucetCoinsCampaign * easedProgress + p.dailyLoginCoins * day * 0.4);
    const coinOut = Math.round(sinkCoins * Math.pow(progress, 1.08));
    const gemIn = Math.round(faucetGemsCampaign * easedProgress + p.dailyLoginGems * day * 0.35);
    const gemOut = Math.round(sinkGems * Math.pow(progress, 1.05));
    return {
      day,
      coinIn,
      coinOut,
      coinBalance: coinIn - coinOut,
      gemIn,
      gemOut,
      gemBalance: gemIn - gemOut,
    };
  });

  // Per-biome breakdown
  const biomeBreakdown = (['nusa-mistika', 'rawa-bakau', 'kawah-obsidian'] as const).map((biomeId) => {
    const bp = puzzles.filter((z) => z.biome === biomeId);
    const coinsIn = Math.round(
      bp.reduce((s, z) => s + z.rewardCoins, 0) * p.coinRewardMultiplier +
        (biomeId === 'kawah-obsidian' ? bossClearCoins * p.coinRewardMultiplier : 0)
    );
    const gemsIn = Math.round(
      bp.reduce((s, z) => s + z.rewardGems, 0) * p.gemRewardMultiplier +
        (biomeId === 'kawah-obsidian' ? bossClearGems * p.gemRewardMultiplier : 0)
    );
    const weight = biomeId === 'nusa-mistika' ? 0.28 : biomeId === 'rawa-bakau' ? 0.34 : 0.38;
    const coinsOut = Math.round(sinkCoins * weight);
    const gemsOut = Math.round(sinkGems * weight);
    return {
      biomeId,
      label: BIOME_LABELS[biomeId],
      puzzleCount: bp.length,
      coinsIn,
      coinsOut,
      gemsIn,
      gemsOut,
    };
  });

  return {
    basePuzzleCoins,
    basePuzzleGems,
    chestBonusCoins,
    chestBonusGems,
    dailyCoins14d,
    dailyGems14d,
    faucetCoinsCampaign,
    faucetGemsCampaign,
    sinkCoins,
    sinkGems,
    netCoins,
    netGems,
    coinRatio,
    gemRatio,
    coinHealth,
    gemHealth,
    timeline,
    biomeBreakdown,
  };
}

export function generateMarkdownGdd(state: GddState): string {
  const econ = computeEconomyMetrics(state);
  const lines: string[] = [];

  lines.push('# Jejak Sang Penjelajah — Dokumen Desain Gim (GDD) Lengkap');
  lines.push('');
  lines.push(`> **Logline:** ${state.logline}`);
  lines.push('');

  lines.push('## 1. Struktur Cerita & Busur Karakter');
  for (const arc of CHARACTER_ARCS) {
    lines.push(`### ${arc.name} (${arc.role})`);
    lines.push(`- **Arketipe:** ${arc.archetype}`);
    lines.push(`- **Motivasi:** ${arc.motivation}`);
    lines.push(`- **Kelemahan:** ${arc.flaw}`);
    lines.push(`- **Atribut Utama:** ${arc.signatureItems.join(', ')}`);
    for (const s of arc.arcStages) {
      lines.push(`  - *${s.stage}:* ${s.summary}`);
    }
    lines.push('');
  }

  lines.push('### Alur Babak');
  for (const ch of state.chapters) {
    lines.push(`#### ${ch.actTitle}: ${ch.subtitle}`);
    lines.push(`- **Bioma:** ${ch.biomeLabel} · **Durasi Target:** ${ch.targetDuration}`);
    lines.push(`- **Sinopsis:** ${ch.synopsis}`);
    lines.push(`- **Konflik Inti:** ${ch.keyConflict}`);
    lines.push(`- **Prasasti/Lore:** "${ch.loreFragment.inscription}" (${ch.loreFragment.title})`);
    lines.push(`- **Catatan Desain:** ${ch.notes}`);
    lines.push('');
  }

  lines.push('### Percabangan Akhir');
  for (const end of ENDING_BRANCHES) {
    lines.push(`- **${end.title}** — Syarat: ${end.requirement}. Hasil: ${end.outcome}`);
  }
  lines.push('');

  lines.push(`## 2. Daftar Teka-Teki per Bioma (${state.puzzles.length} Teka-Teki)`);
  for (const biomeId of ['nusa-mistika', 'rawa-bakau', 'kawah-obsidian'] as const) {
    lines.push(`### ${BIOME_LABELS[biomeId]}`);
    const list = state.puzzles.filter((p) => p.biome === biomeId);
    for (const pz of list) {
      lines.push(
        `- **${pz.code} · ${pz.title}** (${pz.category}, ${pz.difficulty}, ~${pz.solveMinutes} mnt, ${pz.status}) — Hadiah: ${pz.rewardCoins} Koin / ${pz.rewardGems} Permata${pz.rewardArtifact ? ` / ${pz.rewardArtifact}` : ''}`
      );
      lines.push(`  - Tujuan: ${pz.objective}`);
      lines.push(`  - Jebakan Terkait: ${pz.linkedTraps.join(', ')}`);
      lines.push(`  - Solusi Ringkas: ${pz.steps.join(' → ')}`);
    }
    lines.push('');
  }

  lines.push("## 3. Mekanik Bos Krag'thor — The Abyssal Guardian");
  for (const ph of BOSS_PHASES) {
    lines.push(`### ${ph.name} (${ph.hpRange})`);
    lines.push(`- **Titik Lemah Utama:** ${ph.weakPointAngle}`);
    lines.push(`- **Perubahan Arena:** ${ph.arenaChange}`);
    lines.push(`- **Mekanik Inti:** ${ph.coreMechanic}`);
    lines.push(`- **Interaksi Kompas Pusaka:** ${ph.compassInteraction}`);
    lines.push('');
  }

  lines.push('### Titik Lemah Multi-Sudut');
  for (const wp of BOSS_WEAK_POINTS) {
    lines.push(
      `- **${wp.angle} (${wp.anatomy}, ${wp.multiplier}x):** ${wp.exposureRule} · Alat: ${wp.counterTool}`
    );
  }
  lines.push('');

  lines.push('### Tabel Gerakan & Telegraph');
  lines.push('| Serangan | Fase | Damage | Telegraph | Recovery | Hindaran |');
  lines.push('| :--- | :---: | :---: | :---: | :---: | :--- |');
  for (const mv of BOSS_MOVES) {
    lines.push(
      `| ${mv.name} | ${mv.phase} | ${mv.damage} | ${mv.telegraphSec}d | ${mv.recoverySec}d | ${mv.dodgeType} |`
    );
  }
  lines.push('');

  lines.push('## 4. Keseimbangan Ekonomi Koin & Permata');
  lines.push(
    `- **Koin Perunggu (Kampanye):** Masuk ${econ.faucetCoinsCampaign} · Keluar ${econ.sinkCoins} · Bersih ${econ.netCoins} (${econ.coinRatio.toFixed(2)}x — ${econ.coinHealth.level})`
  );
  lines.push(
    `- **Permata Giok (Kampanye):** Masuk ${econ.faucetGemsCampaign} · Keluar ${econ.sinkGems} · Bersih ${econ.netGems} (${econ.gemRatio.toFixed(2)}x — ${econ.gemHealth.level})`
  );
  lines.push(
    `- **Parameter Aktif:** Pengali Koin ${state.economyParams.coinRewardMultiplier.toFixed(2)}x, Pengali Permata ${state.economyParams.gemRewardMultiplier.toFixed(2)}x, Peluang Peti Rahasia ${state.economyParams.secretChestRate}%, Biaya Kebangkitan ${state.economyParams.reviveGemCost} Permata.`
  );
  lines.push('');

  return lines.join('\n');
}

export function generateSystemPrompt(state: GddState): string {
  const econ = computeEconomyMetrics(state);
  return `Anda adalah Lead Game Designer & Narrative Director untuk gim aksi-petualangan 3D isometris/orang-ketiga berjudul "Jejak Sang Penjelajah".

KONTEKS PRODUKSI (SESUAI MODEL SHEET RESMI):
- Protagonis: Leo Aris (Kompas Pusaka, kait panjat baja, parang rimba, Peta Kuno, tas lapangan).
- Antagonis Utama: Krag'thor - The Abyssal Guardian (raksasa berzirah perunggu & duri kristal giok di punggung, inti dada, tanduk, ekor berduri).
- Bioma 1: Nusa Mistika (The Sunken Sun Temple) — candi bertingkat, akar beringin, kanal air, ruang harta karun berporos cahaya.
- Bioma 2: Rawa Bakau Kabut (Whispering Mangrove).
- Bioma 3: Kawah Obsidian (Abyssal Sanctum).
- Aset Utama: Harta Karun Utama, Kompas Pusaka, Peta Kuno, Kunci Kuil, Artefak Kuno (Arca Batu, Piala Emas, Liontin Giok), serta jebakan (Bandul Kayu Berduri, Pelat Tekan Rune, Dinding Tombak).

RINGKASAN RANCANGAN SAAT INI:
- Logline: ${state.logline}
- Total Babak: ${state.chapters.length} babak (${ENDING_BRANCHES.length} percabangan akhir).
- Total Teka-Teki Terdaftar: ${state.puzzles.length} teka-teki lintas 3 bioma.
- Rasio Ekonomi Koin: ${econ.coinRatio.toFixed(2)}x (${econ.coinHealth.level}) | Faucet ${econ.faucetCoinsCampaign} vs Sink ${econ.sinkCoins}.
- Rasio Ekonomi Permata: ${econ.gemRatio.toFixed(2)}x (${econ.gemHealth.level}) | Faucet ${econ.faucetGemsCampaign} vs Sink ${econ.sinkGems}.

TUGAS ANDA:
1. Pertajam dialog, fragmen prasasti, dan environmental storytelling setiap babak tanpa merusak konsistensi visual model sheet.
2. Evaluasi apakah setiap teka-teki memiliki urutan sinyal visual (signifier) yang jelas sebelum memberi petunjuk berbayar.
3. Validasi jendela telegraph serangan Krag'thor pada Fase 1–3 agar tangkisan Kompas Pusaka terasa adil sekaligus memuaskan.
4. Uji keseimbangan ekonomi agar pemain kasual tidak macet (soft-lock) tanpa mengurangi daya tarik peti rahasia dan kosmetik akhir.

FORMAT KELUARAN:
Gunakan Bahasa Indonesia yang lugas, sertakan tabel angka konkret, contoh dialog singkat, dan daftar revisi prioritas P0/P1/P2.`;
}
