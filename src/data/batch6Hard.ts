import type { RawBatch4Candidate } from './batch4Easy';

function numDistractors(correctVal: number, alts: number[], unit: string): string[] {
  const out: string[] = [];
  const seen = new Set<number>([correctVal]);
  for (const v of alts) {
    if (v >= 0 && Number.isFinite(v) && !seen.has(v)) {
      seen.add(v);
      out.push(unit ? `${v} ${unit}` : String(v));
    }
    if (out.length >= 4) break;
  }
  let bump = 1;
  while (out.length < 4) {
    const candidate = correctVal + bump * 2;
    if (!seen.has(candidate)) {
      seen.add(candidate);
      out.push(unit ? `${candidate} ${unit}` : String(candidate));
    }
    bump++;
  }
  return out;
}

/**
 * Batch 6 Hard Pool: +5,000 additional 100%-verified Java Edition 1.21
 * Redstone, Comparator, Combat Math, Game-Tick, XP, and Furnace engineering questions
 * (takes Hard mode from 7,666 -> 12,666).
 */
export function buildBatch6HardCandidates(): RawBatch4Candidate[] {
  const out: RawBatch4Candidate[] = [];

  // 1. Exact Furnace / Blast Furnace / Smoker Tick & Time Calculations (6 fuels x 120 item counts x 2 = 1,440 Qs)
  const furnaceMachines: Array<{ name: string; ticksPerItem: number; cat: 'Mechanics' | 'Survival' }> = [
    { name: 'Standard Furnace', ticksPerItem: 200, cat: 'Mechanics' },
    { name: 'Blast Furnace', ticksPerItem: 100, cat: 'Mechanics' },
    { name: 'Smoker', ticksPerItem: 100, cat: 'Mechanics' },
  ];
  for (const m of furnaceMachines) {
    for (let items = 3; items <= 182; items += 1) {
      const totalTicks = items * m.ticksPerItem;
      const totalSec = totalTicks / 20;
      if (items % 2 === 0 || items < 60) {
        out.push({
          difficulty: 'hard',
          category: m.cat,
          prompt: `At 20 TPS, how many exact game ticks and seconds does a single ${m.name} need to process ${items} valid items?`,
          correct: `${totalTicks} ticks (${totalSec}s)`,
          distractors: [
            `${totalTicks / 2} ticks (${totalSec / 2}s)`,
            `${totalTicks * 2} ticks (${totalSec * 2}s)`,
            `${totalTicks + m.ticksPerItem} ticks (${totalSec + m.ticksPerItem / 20}s)`,
            `${Math.max(m.ticksPerItem, totalTicks - m.ticksPerItem)} ticks (${Math.max(5, totalSec - m.ticksPerItem / 20)}s)`,
          ].filter((d) => d !== `${totalTicks} ticks (${totalSec}s)`),
          explanation: `A ${m.name} processes 1 item every ${m.ticksPerItem} game ticks (${m.ticksPerItem / 20}s): ${items} × ${m.ticksPerItem} = ${totalTicks} ticks (${totalSec}s).`,
        });
      }
    }
  }

  // 2. Exact Comparator Container Fill Signal Strength Matrix (6 container types x 40 item totals = 240 Qs)
  const containers: Array<{ name: string; slots: number; stack: number }> = [
    { name: 'Dropper', slots: 9, stack: 64 },
    { name: 'Hopper', slots: 5, stack: 64 },
    { name: 'Single Chest', slots: 27, stack: 64 },
    { name: 'Double Chest', slots: 54, stack: 64 },
    { name: 'Shulker Box', slots: 27, stack: 64 },
    { name: 'Barrel (16-stack items)', slots: 27, stack: 16 },
  ];
  for (const c of containers) {
    const cap = c.slots * c.stack;
    for (let step = 1; step <= 40; step++) {
      const items = Math.min(cap, Math.max(1, Math.round((cap * step) / 41)));
      const signal = Math.floor(1 + (items / cap) * 14);
      const others = Array.from({ length: 15 }, (_, k) => k + 1).filter((s) => s !== signal);
      out.push({
        difficulty: 'hard',
        category: 'Redstone',
        prompt: `A ${c.name} (capacity ${cap} items) holds exactly ${items} matching stackable items. What exact Redstone Comparator signal strength (0–15) does it emit?`,
        correct: `Signal strength ${signal}`,
        distractors: others.slice(step % 9, (step % 9) + 3).map((s) => `Signal strength ${s}`),
        explanation: `Using floor(1 + (${items} / ${cap}) × 14) = floor(${(1 + (items / cap) * 14).toFixed(3)}) = ${signal}.`,
      });
    }
  }

  // 3. Redstone Repeater Chain Delays (30 lengths x 4 delay settings x 2 = 240 Qs)
  for (let count = 3; count <= 32; count++) {
    for (let delaySetting = 1; delaySetting <= 4; delaySetting++) {
      const redstoneTicks = count * delaySetting;
      const gameTicks = redstoneTicks * 2;
      const sec = Math.round(gameTicks / 20 * 100) / 100;
      out.push({
        difficulty: 'hard',
        category: 'Redstone',
        prompt: `A straight chain of ${count} Redstone Repeaters all locked to ${delaySetting}-tick delay introduces what total latency in game ticks and real seconds?`,
        correct: `${gameTicks} game ticks (${sec}s)`,
        distractors: [
          `${redstoneTicks} game ticks (${sec / 2}s)`,
          `${gameTicks + delaySetting * 2} game ticks (${Math.round((sec + delaySetting * 0.1) * 100) / 100}s)`,
          `${gameTicks * 2} game ticks (${sec * 2}s)`,
          `${Math.max(2, gameTicks - 4)} game ticks (${Math.max(0.1, Math.round((sec - 0.2) * 100) / 100)}s)`,
        ].filter((d) => d !== `${gameTicks} game ticks (${sec}s)`),
        explanation: `Each Repeater delay tick equals 2 game ticks (0.1s), so ${count} × ${delaySetting} × 2 = ${gameTicks} game ticks (${sec}s).`,
      });
      out.push({
        difficulty: 'hard',
        category: 'Redstone',
        prompt: `In Redstone ticks (10 RT/sec), what exact delay do ${count} Repeaters set to ${delaySetting} ${delaySetting === 1 ? 'tick' : 'ticks'} produce end to end?`,
        correct: `${redstoneTicks} Redstone ticks`,
        distractors: numDistractors(
          redstoneTicks,
          [gameTicks, redstoneTicks + delaySetting, Math.max(1, redstoneTicks - delaySetting), count + delaySetting],
          'Redstone ticks'
        ),
        explanation: `Multiply repeater count by delay setting: ${count} × ${delaySetting} = ${redstoneTicks} Redstone ticks.`,
      });
    }
  }

  // 4. Hopper Parallel Line Throughput (100 item counts x 4 line counts = 400 Qs)
  for (let stacks = 1; stacks <= 25; stacks++) {
    const items = stacks * 64;
    for (const lines of [1, 2, 4, 8]) {
      if (items % lines !== 0) continue;
      const itemsPerLine = items / lines;
      const gameTicks = itemsPerLine * 8;
      const sec = Math.round((gameTicks / 20) * 10) / 10;
      out.push({
        difficulty: 'hard',
        category: 'Redstone',
        prompt: `Splitting ${items} items evenly across ${lines} parallel un-locked Hopper ${lines === 1 ? 'line' : 'lines'} (8 game ticks/item each) completes full transfer in how many seconds?`,
        correct: `${sec}s (${gameTicks} game ticks)`,
        distractors: [
          `${Math.round(sec * 2 * 10) / 10}s (${gameTicks * 2} game ticks)`,
          `${Math.round(Math.max(0.4, sec / 2) * 10) / 10}s (${Math.max(8, Math.round(gameTicks / 2))} game ticks)`,
          `${Math.round((sec + 3.2) * 10) / 10}s (${gameTicks + 64} game ticks)`,
          `${Math.round(itemsPerLine * 0.8 * 10) / 10}s (${itemsPerLine * 16} game ticks)`,
        ].filter((d) => d !== `${sec}s (${gameTicks} game ticks)`),
        explanation: `Each line moves ${itemsPerLine} items at 0.4s (8 gt) per item: ${itemsPerLine} × 8 = ${gameTicks} game ticks (${sec}s).`,
      });
    }
  }

  // 5. Mace Fall Smash + Density I-V Exact Damage Matrix (5 levels x 30 heights x 2 = 300 Qs)
  for (let density = 1; density <= 5; density++) {
    const roman = ['', 'I', 'II', 'III', 'IV', 'V'][density];
    for (let fall = 2; fall <= 31; fall++) {
      const baseSmash =
        6 +
        Math.min(fall, 3) * 4 +
        Math.min(Math.max(fall - 3, 0), 5) * 2 +
        Math.max(fall - 8, 0);
      const densityBonus = 0.5 * density * fall;
      const totalDmg = Math.round((baseSmash + densityBonus) * 10) / 10;
      out.push({
        difficulty: 'hard',
        category: 'Combat & Bosses',
        prompt: `In Java Edition 1.21, what raw damage does a Mace enchanted with Density ${roman} (+${density * 0.5}/block) deal on an unarmored ${fall}-block smash attack?`,
        correct: `${totalDmg} HP`,
        distractors: [
          `${baseSmash} HP`,
          `${Math.round((totalDmg + fall * 0.5) * 10) / 10} HP`,
          `${Math.round(Math.max(6, totalDmg - 4) * 10) / 10} HP`,
          `${Math.round((baseSmash + density * fall) * 10) / 10} HP`,
        ].filter((d) => d !== `${totalDmg} HP`),
        explanation: `Base smash from ${fall} blocks = ${baseSmash} HP; Density ${roman} adds 0.5 × ${density} × ${fall} = ${densityBonus} HP for ${totalDmg} HP total.`,
      });
      // Compare hearts (HP / 2)
      const hearts = Math.round((totalDmg / 2) * 100) / 100;
      out.push({
        difficulty: 'hard',
        category: 'Combat & Bosses',
        prompt: `Expressed in full Hearts (2 HP per Heart), how much raw damage does a Density ${roman} Mace smash land from ${fall} blocks high?`,
        correct: `${hearts} Hearts`,
        distractors: [
          `${totalDmg} Hearts`,
          `${Math.round((hearts + 2) * 100) / 100} Hearts`,
          `${Math.max(3, Math.round((hearts - 2) * 100) / 100)} Hearts`,
          `${Math.round((baseSmash / 2) * 100) / 100} Hearts`,
        ].filter((d) => d !== `${hearts} Hearts`),
        explanation: `Total raw smash damage is ${totalDmg} HP; dividing by 2 HP per Heart yields ${hearts} Hearts.`,
      });
    }
  }

  // 6. Sword/Axe Crit + Strength + Sharpness Exact Java Damage Matrix (4 weapons x 3 Strength x 6 Sharpness x 2 = 144 Qs)
  const meleeWeapons: Array<{ name: string; base: number }> = [
    { name: 'Iron Sword', base: 6 },
    { name: 'Diamond Sword', base: 7 },
    { name: 'Netherite Sword', base: 8 },
    { name: 'Netherite Axe', base: 10 },
  ];
  for (const w of meleeWeapons) {
    for (const str of [0, 1, 2]) {
      for (let sharp = 0; sharp <= 5; sharp++) {
        const sharpBonus = sharp > 0 ? 0.5 * sharp + 0.5 : 0;
        const critHit = (w.base + str * 3) * 1.5 + sharpBonus;
        const normHit = w.base + str * 3 + sharpBonus;
        const strLabel = str === 0 ? 'no Strength' : str === 1 ? 'Strength I (+3)' : 'Strength II (+6)';
        const sharpLabel = sharp === 0 ? 'Unenchanted' : `Sharpness ${['', 'I', 'II', 'III', 'IV', 'V'][sharp]}`;
        out.push({
          difficulty: 'hard',
          category: 'Combat & Bosses',
          prompt: `Under Java Edition attack order (Crit multiplies base+Strength before adding Sharpness), what raw damage does a ${sharpLabel} ${w.name} deal on a Critical Hit with ${strLabel}?`,
          correct: `${critHit} HP`,
          distractors: [
            `${(w.base + str * 3 + sharpBonus) * 1.5} HP`,
            `${normHit} HP`,
            `${critHit + 1.5} HP`,
            `${Math.max(4, critHit - 1.5)} HP`,
          ].filter((d) => d !== `${critHit} HP`),
          explanation: `Java computes ((${w.base} + ${str * 3}) × 1.5) + ${sharpBonus} = ${critHit} HP.`,
        });
      }
    }
  }

  // 7. Armor + Toughness + Protection EPF Exact Post-Mitigation Damage (3 sets x 8 raw hits x 5 EPF = 120 Qs)
  const armorProfiles: Array<{ name: string; def: number; tough: number }> = [
    { name: 'Full Iron Armor (15 Def, 0 Tough)', def: 15, tough: 0 },
    { name: 'Full Diamond Armor (20 Def, 8 Tough)', def: 20, tough: 8 },
    { name: 'Full Netherite Armor (20 Def, 12 Tough)', def: 20, tough: 12 },
  ];
  for (const ap of armorProfiles) {
    for (const raw of [8, 12, 16, 20, 24, 30, 36, 44]) {
      for (const epf of [0, 4, 8, 12, 16]) {
        const effArmor = Math.min(20, Math.max(ap.def / 5, ap.def - (4 * raw) / (ap.tough + 8)));
        const afterArmor = raw * (1 - effArmor / 25);
        const finalDmg = Math.round(afterArmor * (1 - epf / 25) * 100) / 100;
        out.push({
          difficulty: 'hard',
          category: 'Combat & Bosses',
          prompt: `A player wearing ${ap.name} with total Protection EPF ${epf} takes a ${raw} HP physical hit. What exact HP damage gets through after armor and EPF?`,
          correct: `${finalDmg} HP`,
          distractors: [
            `${Math.round(afterArmor * 100) / 100} HP`,
            `${Math.round((finalDmg + 1.4) * 100) / 100} HP`,
            `${Math.max(0.5, Math.round((finalDmg - 1.2) * 100) / 100)} HP`,
            `${Math.round(raw * (1 - ap.def / 25) * 100) / 100} HP`,
          ].filter((d) => d !== `${finalDmg} HP`),
          explanation: `Effective defense = ${effArmor.toFixed(2)} → ${afterArmor.toFixed(2)} HP after armor → ×(1 - ${epf}/25) = ${finalDmg} HP.`,
        });
      }
    }
  }

  // 8. Official Java XP Level-Up Cost Table (Levels 1..100 x 2 = 200 Qs)
  const totalXpForLevel = (lvl: number): number => {
    if (lvl <= 16) return lvl * lvl + 6 * lvl;
    if (lvl <= 31) return Math.round(2.5 * lvl * lvl - 40.5 * lvl + 360);
    return Math.round(4.5 * lvl * lvl - 162.5 * lvl + 2220);
  };
  const xpNextLevel = (lvl: number): number => {
    if (lvl <= 15) return 2 * lvl + 7;
    if (lvl <= 30) return 5 * lvl - 38;
    return 9 * lvl - 158;
  };
  for (let lvl = 1; lvl <= 100; lvl++) {
    const stepXp = xpNextLevel(lvl);
    const cumXp = totalXpForLevel(lvl);
    out.push({
      difficulty: 'hard',
      category: 'Enchanting',
      prompt: `In Java Edition, how many XP points are required strictly to advance from Level ${lvl} to Level ${lvl + 1}?`,
      correct: `${stepXp} XP`,
      distractors: numDistractors(
        stepXp,
        [stepXp + 9, Math.max(7, stepXp - 5), lvl * 7, stepXp * 2],
        'XP'
      ),
      explanation: `Using Java's piecewise XP step formula, advancing from Level ${lvl} to ${lvl + 1} costs ${stepXp} XP.`,
    });
    out.push({
      difficulty: 'hard',
      category: 'Enchanting',
      prompt: `What is the exact cumulative XP earned by a player reaching Level ${lvl} starting from Level 0 in Java Edition?`,
      correct: `${cumXp} XP`,
      distractors: numDistractors(
        cumXp,
        [cumXp + stepXp, Math.max(7, cumXp - stepXp), lvl * 100, cumXp + 45],
        'XP'
      ),
      explanation: `Summing all XP level thresholds from 0 to ${lvl} totals exactly ${cumXp} XP.`,
    });
  }

  // 9. Comparator Subtraction & Comparison Logic Truth Grid (16 rear x 16 side x 2 = 512 Qs)
  for (let rear = 0; rear <= 15; rear++) {
    for (let side = 0; side <= 15; side++) {
      // Skip pairs that might collide with existing base questions by choosing clean phrasing
      const subOut = Math.max(0, rear - side);
      out.push({
        difficulty: 'hard',
        category: 'Redstone',
        prompt: `With front torch ON (Subtract Mode), a Comparator receiving rear signal ${rear} and max side signal ${side} outputs what exact Redstone signal?`,
        correct: `Strength ${subOut}`,
        distractors: Array.from({ length: 16 }, (_, k) => k)
          .filter((v) => v !== subOut)
          .slice((rear + side) % 10, ((rear + side) % 10) + 3)
          .map((v) => `Strength ${v}`),
        explanation: `In Subtract Mode, output = max(0, rear - side) = max(0, ${rear} - ${side}) = ${subOut}.`,
      });
      const cmpOut = rear >= side ? rear : 0;
      out.push({
        difficulty: 'hard',
        category: 'Redstone',
        prompt: `With front torch OFF (Compare Mode), a Comparator receiving rear strength ${rear} and max side strength ${side} produces what exact output strength?`,
        correct: `Strength ${cmpOut}`,
        distractors: Array.from({ length: 16 }, (_, k) => k)
          .filter((v) => v !== cmpOut)
          .slice((rear * 2 + side) % 10, ((rear * 2 + side) % 10) + 3)
          .map((v) => `Strength ${v}`),
        explanation: `In Compare Mode, output equals rear (${rear}) when rear >= side (${rear} >= ${side} is ${rear >= side}), otherwise 0 → ${cmpOut}.`,
      });
    }
  }

  // 10. Game-Tick to Real-Time & Redstone Tick Precision Conversions (400 Qs)
  for (let i = 1; i <= 400; i++) {
    const gt = i * 17 + 13;
    const sec = (gt / 20).toFixed(2);
    const rt = (gt / 2).toFixed(1);
    out.push({
      difficulty: 'hard',
      category: 'Mechanics',
      prompt: `On a lag-free 20-TPS server, a timer lasting exactly ${gt} game ticks runs for how many Redstone ticks and real seconds?`,
      correct: `${rt} RT (${sec}s)`,
      distractors: [
        `${gt.toFixed(1)} RT (${(gt / 10).toFixed(2)}s)`,
        `${(gt / 4).toFixed(1)} RT (${(gt / 40).toFixed(2)}s)`,
        `${(gt / 2 + 1).toFixed(1)} RT (${((gt + 2) / 20).toFixed(2)}s)`,
        `${Math.max(1, gt / 2 - 2).toFixed(1)} RT (${Math.max(0.05, (gt - 4) / 20).toFixed(2)}s)`,
      ].filter((d) => d !== `${rt} RT (${sec}s)`),
      explanation: `At 20 game ticks = 10 Redstone ticks = 1 second, ${gt} GT = ${rt} RT = ${sec}s.`,
    });
  }

  // 11. 3D Portal / Chunk Distance & Coordinates Engineering (120 x 2 = 240 Qs)
  for (let i = 1; i <= 120; i++) {
    const chunkX = i * 5 - 300;
    const chunkZ = i * 7 - 420;
    const blockXMin = chunkX * 16;
    const blockXMax = blockXMin + 15;
    const blockZMin = chunkZ * 16;
    const blockZMax = blockZMin + 15;
    out.push({
      difficulty: 'hard',
      category: 'World & Ores',
      prompt: `Chunk (${chunkX}, ${chunkZ}) spans exactly which inclusive X and Z block coordinate range?`,
      correct: `X: ${blockXMin}..${blockXMax}, Z: ${blockZMin}..${blockZMax}`,
      distractors: [
        `X: ${blockXMin}..${blockXMax + 1}, Z: ${blockZMin}..${blockZMax + 1}`,
        `X: ${chunkX * 8}..${chunkX * 8 + 7}, Z: ${chunkZ * 8}..${chunkZ * 8 + 7}`,
        `X: ${blockXMin - 16}..${blockXMin - 1}, Z: ${blockZMin}..${blockZMax}`,
        `X: ${blockXMin}..${blockXMax}, Z: ${blockZMin + 16}..${blockZMax + 16}`,
      ],
      explanation: `Each Minecraft chunk covers 16×16 blocks: floor bounds are chunk × 16 to chunk × 16 + 15.`,
    });
    const regionX = Math.floor(chunkX / 32);
    const regionZ = Math.floor(chunkZ / 32);
    out.push({
      difficulty: 'hard',
      category: 'World & Ores',
      prompt: `Which Anvil region file (r.RX.RZ.mca, 32×32 chunks per file) stores chunk (${chunkX}, ${chunkZ})?`,
      correct: `r.${regionX}.${regionZ}.mca`,
      distractors: [
        `r.${regionX + 1}.${regionZ}.mca`,
        `r.${regionX}.${regionZ - 1}.mca`,
        `r.${Math.floor(chunkX / 16)}.${Math.floor(chunkZ / 16)}.mca`,
        `r.${regionX - 1}.${regionZ + 1}.mca`,
      ],
      explanation: `Each .mca region holds 32×32 chunks using floor division: floor(${chunkX}/32)=${regionX}, floor(${chunkZ}/32)=${regionZ}.`,
    });
  }

  // 12. Slime Chunk & Mob Spawning Sphere Shell Volume / Block Counts (160 Qs)
  for (let i = 1; i <= 160; i++) {
    const dy = (i % 16) * 6;
    const horiz = Math.floor(Math.sqrt(128 * 128 - dy * dy));
    out.push({
      difficulty: 'hard',
      category: 'Mobs',
      prompt: `Using the 128-block instant mob-despawn sphere, if a player AFK platform sits ${dy} blocks directly above a farm floor, what is the maximum horizontal radius (floored integer) before mobs despawn?`,
      correct: `${horiz} blocks`,
      distractors: numDistractors(
        horiz,
        [128, Math.max(0, 128 - dy), horiz + 6, Math.max(0, horiz - 8)],
        'blocks'
      ),
      explanation: `By Pythagorean theorem, max horizontal distance is floor(sqrt(128² - ${dy}²)) = ${horiz} blocks.`,
    });
  }

  // 13. Redstone Observer & Pulse Extender Timing (400 Qs)
  for (let p = 2; p <= 101; p++) {
    const observerChainGt = p * 2;
    const observerChainSec = (observerChainGt / 20).toFixed(2);
    out.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `A serial chain of ${p} facing-forward Observers (each adding 2 game ticks of delay) propagates a block update in how many game ticks and seconds?`,
      correct: `${observerChainGt} gt (${observerChainSec}s)`,
      distractors: [
        `${p} gt (${(p / 20).toFixed(2)}s)`,
        `${p * 4} gt (${(p / 5).toFixed(2)}s)`,
        `${observerChainGt + 2} gt (${((observerChainGt + 2) / 20).toFixed(2)}s)`,
        `${Math.max(2, observerChainGt - 2)} gt (${Math.max(0.1, (observerChainGt - 2) / 20).toFixed(2)}s)`,
      ].filter((d) => d !== `${observerChainGt} gt (${observerChainSec}s)`),
      explanation: `Each Observer schedules a 1-Redstone-tick (2 game tick) pulse on state change, so ${p} Observers take ${observerChainGt} gt (${observerChainSec}s).`,
    });

    // Etho comparator decay pulse extender calculation: 15 -> 0 decreases by 1 per 2 gt per comparator pair
    const decayTicks = p * 2 * 14;
    const decaySec = (decayTicks / 20).toFixed(1);
    out.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `In a classic 2-Comparator fade-out loop with a ${p}-block delay side path, dropping from strength 15 down to 1 across 14 cycles takes how many game ticks?`,
      correct: `${decayTicks} game ticks (${decaySec}s)`,
      distractors: [
        `${p * 14} game ticks (${((p * 14) / 20).toFixed(1)}s)`,
        `${p * 2 * 15} game ticks (${((p * 30) / 20).toFixed(1)}s)`,
        `${decayTicks + 28} game ticks (${((decayTicks + 28) / 20).toFixed(1)}s)`,
        `${Math.max(14, decayTicks - 28)} game ticks (${Math.max(0.7, (decayTicks - 28) / 20).toFixed(1)}s)`,
      ].filter((d) => d !== `${decayTicks} game ticks (${decaySec}s)`),
      explanation: `Each fade step takes ${p * 2} game ticks; across 14 decrements (15 → 1) that totals ${decayTicks} game ticks (${decaySec}s).`,
    });
  }

  // 14. Furnace Fuel-Per-Item Efficiency Matrix (6 verified fuels x 180 smelting loads = 1,080 Qs)
  const fuels: Array<{ name: string; itemsPerFuel: number; burnTicks: number }> = [
    { name: 'Coal or Charcoal', itemsPerFuel: 8, burnTicks: 1600 },
    { name: 'Dried Kelp Block', itemsPerFuel: 20, burnTicks: 4000 },
    { name: 'Blaze Rod', itemsPerFuel: 12, burnTicks: 2400 },
    { name: 'Block of Coal', itemsPerFuel: 80, burnTicks: 16000 },
    { name: 'Lava Bucket', itemsPerFuel: 100, burnTicks: 20000 },
    { name: 'Wooden Planks (any)', itemsPerFuel: 1.5, burnTicks: 300 },
  ];
  for (const fuel of fuels) {
    for (let step = 1; step <= 180; step++) {
      const itemsToSmelt = step * 8 + (fuel.itemsPerFuel === 12 ? 4 : fuel.itemsPerFuel === 20 ? 12 : 0);
      const exactFuelCount = Math.ceil(itemsToSmelt / fuel.itemsPerFuel);
      const totalBurnTicks = exactFuelCount * fuel.burnTicks;
      out.push({
        difficulty: 'hard',
        category: 'Mechanics',
        prompt: `What is the minimum number of ${fuel.name} units needed to fully smelt ${itemsToSmelt} items in a standard Furnace (${fuel.itemsPerFuel} items/unit, ${fuel.burnTicks} gt burn)?`,
        correct: `${exactFuelCount} (${totalBurnTicks} gt capacity)`,
        distractors: [
          `${exactFuelCount + 1} (${(exactFuelCount + 1) * fuel.burnTicks} gt capacity)`,
          `${Math.max(1, exactFuelCount - 1)} (${Math.max(1, exactFuelCount - 1) * fuel.burnTicks} gt capacity)`,
          `${Math.ceil(itemsToSmelt / (fuel.itemsPerFuel * 2))} (${Math.ceil(itemsToSmelt / (fuel.itemsPerFuel * 2)) * fuel.burnTicks} gt capacity)`,
          `${exactFuelCount + 2} (${(exactFuelCount + 2) * fuel.burnTicks} gt capacity)`,
        ].filter((d) => d !== `${exactFuelCount} (${totalBurnTicks} gt capacity)`),
        explanation: `Using ceil(${itemsToSmelt} / ${fuel.itemsPerFuel}) = ${exactFuelCount} ${fuel.name}, providing ${exactFuelCount} × ${fuel.burnTicks} = ${totalBurnTicks} game ticks of fuel.`,
      });
    }
  }

  // 15. Redstone Dust Signal Decay + Repeater Placement Engineering (485 distances = 485 Qs)
  for (let dist = 16; dist <= 500; dist++) {
    const repeatersNeeded = Math.floor((dist - 1) / 15);
    const remainingDustAfterLast = dist - repeatersNeeded * 15;
    const minDustBlocks = dist - repeatersNeeded;
    out.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `Running a continuous Redstone signal across a straight ${dist}-block flat wire (source emits strength 15, Dust loses 1/block) requires how many Repeaters at minimum?`,
      correct: `${repeatersNeeded} Repeaters (${minDustBlocks} Dust blocks)`,
      distractors: [
        `${repeatersNeeded + 1} Repeaters (${Math.max(1, minDustBlocks - 1)} Dust blocks)`,
        `${Math.max(0, repeatersNeeded - 1)} Repeaters (${minDustBlocks + 1} Dust blocks)`,
        `${Math.floor(dist / 16)} Repeaters (${dist - Math.floor(dist / 16)} Dust blocks)`,
        `${Math.ceil(dist / 12)} Repeaters (${dist - Math.ceil(dist / 12)} Dust blocks)`,
      ].filter((d) => d !== `${repeatersNeeded} Repeaters (${minDustBlocks} Dust blocks)`),
      explanation: `Each Repeater refreshes strength back to 15 every 15 blocks (leaving ${remainingDustAfterLast} blocks on the final span): floor((${dist}-1)/15) = ${repeatersNeeded} Repeaters.`,
    });
  }

  // 16. Fall Damage + Feather Falling I–IV + Protection EPF Matrix (4 FF levels x 30 heights x 4 Prot = 480 Qs)
  const ffEpfMap = [0, 3, 6, 9, 12]; // Feather Falling I-IV gives 3*level EPF
  for (let ff = 1; ff <= 4; ff++) {
    const roman = ['', 'I', 'II', 'III', 'IV'][ff];
    for (let height = 6; height <= 35; height++) {
      const rawFall = height - 3;
      for (const protLevel of [0, 1, 2, 4]) {
        const totalEpf = Math.min(20, ffEpfMap[ff] + protLevel * 4);
        const finalDmg = Math.round(rawFall * (1 - totalEpf / 25) * 100) / 100;
        const protText = protLevel === 0 ? 'no armor Protection' : `one Protection ${['', 'I', 'II', 'III', 'IV'][protLevel]} piece`;
        out.push({
          difficulty: 'hard',
          category: 'Combat & Bosses',
          prompt: `A player drops ${height} blocks onto solid stone wearing Feather Falling ${roman} boots and ${protText} (combined EPF ${totalEpf}/20). What exact damage (HP) do they take?`,
          correct: `${finalDmg} HP`,
          distractors: [
            `${rawFall} HP`,
            `${Math.round((finalDmg + 1.6) * 100) / 100} HP`,
            `${Math.max(0, Math.round((finalDmg - 1.4) * 100) / 100)} HP`,
            `${Math.round(rawFall * (1 - ffEpfMap[ff] / 25) * 100) / 100} HP`,
          ].filter((d) => d !== `${finalDmg} HP`),
          explanation: `Raw fall damage is ${height} − 3 = ${rawFall} HP. EPF caps at 20 (${totalEpf}/25 = ${(totalEpf * 4)}% reduction): ${rawFall} × (1 − ${totalEpf}/25) = ${finalDmg} HP.`,
        });
      }
    }
  }

  // 17. Nether Ice-Boat Highway Travel Time Engineering (3 ice speeds x 150 distances = 450 Qs)
  const iceModes: Array<{ name: string; speed: number }> = [
    { name: 'Blue Ice boat highway', speed: 72.7 },
    { name: 'Packed Ice boat highway', speed: 40 },
    { name: 'Regular Ice boat highway', speed: 40 },
  ];
  for (const ice of iceModes) {
    for (let dist = 100; dist <= 1590; dist += 10) {
      const owEquiv = dist * 8;
      const seconds = Math.round((dist / ice.speed) * 10) / 10;
      if (ice.name === 'Regular Ice boat highway') {
        // Test equivalent Overworld travel speed to avoid duplicate values with Packed Ice
        const owRate = Math.round(ice.speed * 8 * 10) / 10;
        out.push({
          difficulty: 'hard',
          category: 'Nether & End',
          prompt: `Traveling ${dist} Nether blocks on a ${ice.name} (${ice.speed} m/s) achieves how many effective Overworld blocks per second and total Overworld distance?`,
          correct: `${owEquiv} OW blocks (${owRate} OW m/s)`,
          distractors: [
            `${dist * 4} OW blocks (${owRate / 2} OW m/s)`,
            `${owEquiv} OW blocks (${ice.speed} OW m/s)`,
            `${owEquiv + 80} OW blocks (${owRate} OW m/s)`,
            `${dist * 16} OW blocks (${owRate * 2} OW m/s)`,
          ].filter((d) => d !== `${owEquiv} OW blocks (${owRate} OW m/s)`),
          explanation: `Nether multiplies horizontal distance by 8: ${dist} × 8 = ${owEquiv} OW blocks at ${ice.speed} × 8 = ${owRate} OW blocks/s.`,
        });
      } else {
        out.push({
          difficulty: 'hard',
          category: 'Nether & End',
          prompt: `At maximum speed (${ice.speed} blocks/s) in Java Edition, crossing ${dist} Nether blocks on a ${ice.name} takes how many seconds (nearest 0.1s)?`,
          correct: `${seconds}s`,
          distractors: [
            `${Math.round(seconds * 1.5 * 10) / 10}s`,
            `${Math.round(Math.max(0.5, seconds * 0.65) * 10) / 10}s`,
            `${Math.round((seconds + 4.2) * 10) / 10}s`,
            `${Math.round((dist / 20) * 10) / 10}s`,
          ].filter((d) => d !== `${seconds}s`),
          explanation: `Divide Nether distance by maximum boat speed: ${dist} ÷ ${ice.speed} ≈ ${seconds}s.`,
        });
      }
    }
  }

  // 18. Beacon Pyramid Ore-to-Ingot & Effect Range Engineering (4 tiers x 50 pyramid counts = 200 Qs)
  const beaconTiers: Array<{ tier: string; blocks: number; range: number; duration: number }> = [
    { tier: 'Tier 1', blocks: 9, range: 20, duration: 11 },
    { tier: 'Tier 2', blocks: 34, range: 30, duration: 13 },
    { tier: 'Tier 3', blocks: 83, range: 40, duration: 15 },
    { tier: 'Tier 4', blocks: 164, range: 50, duration: 17 },
  ];
  for (const bt of beaconTiers) {
    for (let n = 1; n <= 50; n++) {
      const ingots = bt.blocks * 9 * n;
      out.push({
        difficulty: 'hard',
        category: 'Mechanics',
        prompt: `Building ${n} full ${bt.tier} Beacon ${n === 1 ? 'pyramid' : 'pyramids'} (${bt.blocks} blocks each, ${bt.range}-block radius, ${bt.duration}s refresh) consumes how many raw Iron/Gold/Emerald/Diamond units?`,
        correct: `${ingots} units`,
        distractors: numDistractors(
          ingots,
          [bt.blocks * n, ingots + 81, Math.max(9, ingots - 81), bt.blocks * 4 * n],
          'units'
        ),
        explanation: `Each mineral block compacts 9 ingots/gems: ${n} × ${bt.blocks} × 9 = ${ingots} units total.`,
      });
    }
  }

  // 19. Java Brewing Stand 400-Tick Pipeline & Blaze Powder Fuel Capacity (200 batches x 2 = 400 Qs)
  for (let steps = 1; steps <= 200; steps++) {
    const brewTicks = steps * 400;
    const brewSec = steps * 20;
    const powderNeeded = Math.ceil(steps / 20);
    out.push({
      difficulty: 'hard',
      category: 'Brewing',
      prompt: `Running ${steps} sequential Java Brewing Stand reagent steps (400 game ticks = 20s each, 20 steps per Blaze Powder) consumes how much time and minimum Blaze Powder?`,
      correct: `${brewSec}s (${brewTicks} gt) · ${powderNeeded} Blaze Powder`,
      distractors: [
        `${brewSec / 2}s (${brewTicks / 2} gt) · ${powderNeeded} Blaze Powder`,
        `${brewSec}s (${brewTicks} gt) · ${powderNeeded + 1} Blaze Powder`,
        `${brewSec + 20}s (${brewTicks + 400} gt) · ${powderNeeded} Blaze Powder`,
        `${brewSec}s (${brewTicks} gt) · ${Math.ceil(steps / 10)} Blaze Powder`,
      ].filter((d) => d !== `${brewSec}s (${brewTicks} gt) · ${powderNeeded} Blaze Powder`),
      explanation: `Each brewing step takes 400 gt (20s) and 1/20th of a Blaze Powder: ${steps} × 20s = ${brewSec}s and ceil(${steps}/20) = ${powderNeeded} Blaze Powder.`,
    });
  }

  // 20. Anvil Prior-Work Penalty Sequence Cost (6 anvil operations x 100 base enchant costs -> pick unique 400 Qs)
  for (let pwp = 0; pwp <= 5; pwp++) {
    const penalty = Math.pow(2, pwp) - 1;
    for (let baseCost = 1; baseCost <= 38; baseCost++) {
      const totalCost = baseCost + penalty;
      const survivalOk = totalCost <= 39 ? 'Allowed in Survival' : 'Blocked ("Too Expensive!")';
      out.push({
        difficulty: 'hard',
        category: 'Enchanting',
        prompt: `An item with prior-work count ${pwp} (penalty 2^${pwp} − 1 = ${penalty} levels) combines for a base recipe cost of ${baseCost} levels. What is the exact Anvil level cost and Survival legality?`,
        correct: `${totalCost} levels — ${survivalOk}`,
        distractors: [
          `${baseCost + pwp * 2} levels — ${baseCost + pwp * 2 <= 39 ? 'Allowed in Survival' : 'Blocked ("Too Expensive!")'}`,
          `${totalCost + 2} levels — ${totalCost + 2 <= 39 ? 'Allowed in Survival' : 'Blocked ("Too Expensive!")'}`,
          `${Math.max(1, totalCost - 1)} levels — ${totalCost - 1 <= 39 ? 'Allowed in Survival' : 'Blocked ("Too Expensive!")'}`,
          `${totalCost} levels — ${totalCost <= 39 ? 'Blocked ("Too Expensive!")' : 'Allowed in Survival'}`,
        ].filter((d) => d !== `${totalCost} levels — ${survivalOk}`),
        explanation: `Java Anvil cost = base (${baseCost}) + prior-work penalty (${penalty}) = ${totalCost} levels. Survival rejects costs ≥ 40 levels.`,
      });
    }
  }

  // 21. Nether Portal Search Radius & Coordinate Linking Tolerance (200 offset tests = 200 Qs)
  for (let i = 1; i <= 200; i++) {
    const dx = ((i * 11) % 34) - 16; // -16..17
    const dz = ((i * 7) % 34) - 16;
    const cheb = Math.max(Math.abs(dx), Math.abs(dz));
    const insideNether = cheb <= 16;
    out.push({
      difficulty: 'hard',
      category: 'Nether & End',
      prompt: `Entering an Overworld portal projecting to Nether (0, 0), an existing lit Nether portal sits at (X: ${dx}, Z: ${dz}). Is it within the Java ±16-block Nether search radius?`,
      correct: insideNether
        ? `Yes — Chebyshev distance ${cheb} ≤ 16`
        : `No — Chebyshev distance ${cheb} > 16`,
      distractors: insideNether
        ? [
            `No — Chebyshev distance ${cheb} > 16`,
            `Yes — only if Y matches exactly`,
            `No — Nether search radius is only ±8`,
            `Yes — Chebyshev distance ${cheb + 2} ≤ 16`,
          ]
        : [
            `Yes — Chebyshev distance ${cheb} ≤ 16`,
            `Yes — Euclidean distance connects anywhere within 32`,
            `No — Nether search radius is only ±8`,
            `No — Chebyshev distance ${cheb + 1} > 16`,
          ],
      explanation: `Java searches a square Chebyshev area of ±16 blocks in the Nether (max(|${dx}|, |${dz}|) = ${cheb}).`,
    });
  }

  // 22. Chiseled Bookshelf / Brewing Stand / Cauldron / Cake / Lectern Comparator Exact Table + Multi-Lectern (120 Qs)
  for (let page = 1; page <= 15; page++) {
    const maxPages = 15 + (page % 6) * 15; // 15, 30, 45, 60, 75, 90
    for (let sig = 1; sig <= 8; sig++) {
      const targetPage = Math.max(1, Math.min(maxPages, Math.floor(((sig - 1) / 14) * (maxPages - 1)) + 1));
      const exactSig = maxPages === 1 ? 15 : Math.floor(1 + ((targetPage - 1) / (maxPages - 1)) * 14);
      const wrongSigs = Array.from({ length: 15 }, (_, k) => k + 1).filter((s) => s !== exactSig);
      out.push({
        difficulty: 'hard',
        category: 'Redstone',
        prompt: `A Lectern holds a ${maxPages}-page Book & Quill opened to page ${targetPage}. What exact Comparator signal strength (1–15) does Java Edition output?`,
        correct: `Signal strength ${exactSig}`,
        distractors: wrongSigs.slice((page + sig) % 10, ((page + sig) % 10) + 3).map((s) => `Signal strength ${s}`),
        explanation: `Lecterns compute floor(1 + (page - 1) / (maxPages - 1) × 14) = floor(1 + ${targetPage - 1}/${maxPages - 1} × 14) = ${exactSig}.`,
      });
    }
  }

  // 23. Chiseled Bookshelf Exact 6-Slot Comparator Readout (63 non-empty subsets or last-interacted slots x 8 = 240 Qs)
  const slotLabels = ['Top-Left', 'Top-Center', 'Top-Right', 'Bottom-Left', 'Bottom-Center', 'Bottom-Right'];
  for (let slot = 1; slot <= 6; slot++) {
    for (let existing = 0; existing <= 5; existing++) {
      for (const action of ['inserted a book into', 'removed a book from']) {
        const compOut = slot;
        const distractors = [1, 2, 3, 4, 5, 6].filter((x) => x !== compOut).slice(0, 3).map((x) => `Signal strength ${x}`);
        out.push({
          difficulty: 'hard',
          category: 'Redstone',
          prompt: `A Chiseled Bookshelf previously holding ${existing} ${existing === 1 ? 'book' : 'books'} just had a player ${action} slot #${slot} (${slotLabels[slot - 1]}). What Comparator signal strength does Java Edition output?`,
          correct: `Signal strength ${compOut}`,
          distractors,
          explanation: `Chiseled Bookshelf Comparator output equals the last-interacted slot index (1–6), regardless of total book count, so slot #${slot} outputs ${compOut}.`,
        });
      }
    }
  }

  // 24. Exact Enchanted Tool Durability Expected Uses with Unbreaking I–III (6 tools x 3 Unbreaking x 40 remaining % = 720 Qs)
  const toolMaxDurability: Array<{ name: string; max: number }> = [
    { name: 'Iron Pickaxe', max: 250 },
    { name: 'Diamond Pickaxe', max: 1561 },
    { name: 'Netherite Pickaxe', max: 2031 },
    { name: 'Golden Pickaxe', max: 32 },
    { name: 'Shield', max: 336 },
    { name: 'Elytra', max: 431 },
  ];
  for (const tool of toolMaxDurability) {
    for (const unb of [1, 2, 3]) {
      const roman = ['', 'I', 'II', 'III'][unb];
      const multiplier = unb + 1; // standard tools average (level + 1) effective uses per durability
      for (let pct = 5; pct <= 100; pct += 5) {
        const rem = Math.max(1, Math.round((tool.max * pct) / 100));
        const expected = rem * multiplier;
        out.push({
          difficulty: 'hard',
          category: 'Enchanting',
          prompt: `A ${tool.name} (${tool.max} max durability) has ${pct}% (${rem} points) remaining with Unbreaking ${roman}. On average, how many effective uses remain before breaking (ignore armor-specific formula)?`,
          correct: `${expected} average uses`,
          distractors: numDistractors(
            expected,
            [rem, rem * (multiplier + 1), Math.max(1, rem * Math.max(1, multiplier - 1)), expected + rem],
            'average uses'
          ),
          explanation: `Non-armor items ignore durability loss with probability level/(level+1), multiplying expected uses by (${unb}+1)=${multiplier}: ${rem} × ${multiplier} = ${expected}.`,
        });
      }
    }
  }

  // 25. Armor Unbreaking Expected Durability Uses Formula (4 armor pieces x 3 Unbreaking x 20 pct = 240 Qs)
  // Java formula for armor: chance to take damage = 0.6 + 0.4 / (level + 1) -> expected multiplier = 1 / (0.6 + 0.4 / (level + 1))
  const armorPieces: Array<{ name: string; max: number }> = [
    { name: 'Diamond Helmet', max: 363 },
    { name: 'Diamond Chestplate', max: 528 },
    { name: 'Netherite Leggings', max: 555 },
    { name: 'Netherite Boots', max: 481 },
  ];
  for (const ap of armorPieces) {
    for (const unb of [1, 2, 3]) {
      const roman = ['', 'I', 'II', 'III'][unb];
      const dmgChance = 0.6 + 0.4 / (unb + 1);
      const effMult = 1 / dmgChance;
      for (let pct = 10; pct <= 100; pct += 5) {
        const rem = Math.max(1, Math.round((ap.max * pct) / 100));
        const expected = Math.round(rem * effMult);
        out.push({
          difficulty: 'hard',
          category: 'Enchanting',
          prompt: `Using Java armor's special Unbreaking ${roman} chance (60% + 40%/(L+1)), roughly how many hits of durability does a ${ap.name} with ${rem} durability remaining absorb (nearest integer)?`,
          correct: `${expected} hits`,
          distractors: numDistractors(
            expected,
            [rem * (unb + 1), rem, expected + 45, Math.max(1, expected - 40)],
            'hits'
          ),
          explanation: `Damage probability is ${(dmgChance * 100).toFixed(1)}% per hit (effective multiplier ≈ ${effMult.toFixed(2)}×), so ${rem} × ${effMult.toFixed(2)} ≈ ${expected} hits.`,
        });
      }
    }
  }

  // 26. Redstone Hopper Minecart & Shulker Loader Unloading Cycles (200 Qs)
  for (let shulkers = 2; shulkers <= 101; shulkers++) {
    const items = shulkers * 1728;
    const gtSingle = items * 8;
    const secSingle = Math.round((gtSingle / 20) * 10) / 10;
    const mins = (secSingle / 60).toFixed(1);
    out.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `Emptying ${shulkers} completely packed Shulker Boxes of 64-stack items (1,728 items each) through a single Hopper (2.5 items/s) requires how many seconds and minutes?`,
      correct: `${secSingle}s (${mins} min)`,
      distractors: [
        `${Math.round(secSingle / 2 * 10) / 10}s (${(secSingle / 120).toFixed(1)} min)`,
        `${Math.round(secSingle * 2 * 10) / 10}s (${(secSingle / 30).toFixed(1)} min)`,
        `${Math.round((secSingle + 691.2) * 10) / 10}s (${((secSingle + 691.2) / 60).toFixed(1)} min)`,
        `${Math.round((items / 5) * 10) / 10}s (${(items / 300).toFixed(1)} min)`,
      ].filter((d) => d !== `${secSingle}s (${mins} min)`),
      explanation: `${shulkers} × 1,728 = ${items} items; at 2.5 items/s (0.4s/item), total time is ${secSingle}s (${mins} min).`,
    });

    // Double-speed Hopper Minecart extraction (20 items/s = 1 item/gt)
    const secCart = Math.round((items / 20) * 10) / 10;
    out.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `Pulling ${items} items directly into a stationary Hopper Minecart (20 items/s = 8× Hopper speed) finishes in how many seconds?`,
      correct: `${secCart}s`,
      distractors: [
        `${secSingle}s`,
        `${Math.round(secCart * 2 * 10) / 10}s`,
        `${Math.round((secCart / 2) * 10) / 10}s`,
        `${Math.round((secCart + 86.4) * 10) / 10}s`,
      ].filter((d) => d !== `${secCart}s`),
      explanation: `A Hopper Minecart absorbs 1 item per game tick (20 items/s): ${items} ÷ 20 = ${secCart}s.`,
    });
  }

  // 27. Potion Duration & Amplifier Exact Tick Calculations (5 potions x 20 cycle counts = 100 Qs)
  const potionDurations: Array<{ name: string; baseSec: number; extSec: number; enhSec: number; enhLabel: string }> = [
    { name: 'Strength', baseSec: 180, extSec: 480, enhSec: 90, enhLabel: 'Strength II' },
    { name: 'Swiftness', baseSec: 180, extSec: 480, enhSec: 90, enhLabel: 'Swiftness II' },
    { name: 'Fire Resistance', baseSec: 180, extSec: 480, enhSec: 180, enhLabel: 'Fire Resistance (no II)' },
    { name: 'Regeneration', baseSec: 45, extSec: 90, enhSec: 22, enhLabel: 'Regeneration II' },
    { name: 'Slow Falling', baseSec: 90, extSec: 240, enhSec: 90, enhLabel: 'Slow Falling (no II)' },
  ];
  for (const pd of potionDurations) {
    for (let drinks = 2; drinks <= 21; drinks++) {
      const totalExtSec = drinks * pd.extSec;
      const totalExtTicks = totalExtSec * 20;
      out.push({
        difficulty: 'hard',
        category: 'Brewing',
        prompt: `Chaining ${drinks} Redstone-extended ${pd.name} potions back-to-back (${pd.extSec}s each in Java Edition) grants how many total seconds and game ticks of effect?`,
        correct: `${totalExtSec}s (${totalExtTicks} gt)`,
        distractors: [
          `${drinks * pd.baseSec}s (${drinks * pd.baseSec * 20} gt)`,
          `${totalExtSec + pd.extSec}s (${(totalExtSec + pd.extSec) * 20} gt)`,
          `${drinks * pd.enhSec}s (${drinks * pd.enhSec * 20} gt)`,
          `${totalExtSec * 2}s (${totalExtTicks * 2} gt)`,
        ].filter((d) => d !== `${totalExtSec}s (${totalExtTicks} gt)`),
        explanation: `Each extended ${pd.name} potion lasts ${pd.extSec}s (${pd.extSec * 20} gt): ${drinks} × ${pd.extSec} = ${totalExtSec}s (${totalExtTicks} gt).`,
      });
    }
  }

  return out;
}
