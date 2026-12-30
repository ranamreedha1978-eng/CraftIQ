import type { RawBatch4Candidate } from './batch4Easy';

function numDistractors(correct: number, extras: number[], unit: string): string[] {
  const out: string[] = [];
  const seen = new Set<number>([correct]);
  for (const val of extras) {
    if (val >= 0 && Number.isFinite(val) && !seen.has(val)) {
      seen.add(val);
      out.push(unit ? `${val} ${unit}` : String(val));
    }
    if (out.length >= 4) break;
  }
  let bump = 1;
  while (out.length < 4) {
    const candidate = correct + bump * 2;
    if (!seen.has(candidate)) {
      seen.add(candidate);
      out.push(unit ? `${candidate} ${unit}` : String(candidate));
    }
    bump++;
  }
  return out;
}

/**
 * Batch 7 Hard Pool: +4,000 extra challenging Minecraft questions written in
 * clear, simple English across all categories (takes Hard mode from 12,666 -> 16,666).
 */
export function buildBatch7HardCandidates(): RawBatch4Candidate[] {
  const out: RawBatch4Candidate[] = [];

  // 1. Simple-English Exact Game-Tick Timing Matrix (8 mechanics x 110 counts = 880 Qs)
  const tickSystems: Array<{
    name: string;
    ticksPerUnit: number;
    unitName: string;
    category: 'Mechanics' | 'Redstone' | 'Brewing' | 'Combat & Bosses' | 'Survival';
    explain: string;
  }> = [
    { name: 'TNT fuse', ticksPerUnit: 80, unitName: 'explosions', category: 'Combat & Bosses', explain: 'Lit TNT explodes after 80 ticks (4 seconds).' },
    { name: 'Creeper fuse', ticksPerUnit: 30, unitName: 'explosions', category: 'Combat & Bosses', explain: 'A Creeper hisses for 30 ticks (1.5 seconds) before exploding.' },
    { name: 'Shield disable cooldown', ticksPerUnit: 100, unitName: 'axe disables', category: 'Combat & Bosses', explain: 'An Axe disables a Shield for 100 ticks (5 seconds).' },
    { name: 'Ender Pearl cooldown', ticksPerUnit: 20, unitName: 'throws', category: 'Survival', explain: 'Each Ender Pearl has a 20-tick (1 second) cooldown.' },
    { name: 'Hopper item move', ticksPerUnit: 8, unitName: 'items', category: 'Redstone', explain: 'A Hopper moves 1 item every 8 ticks (0.4 seconds).' },
    { name: 'Observer output pulse', ticksPerUnit: 2, unitName: 'pulses', category: 'Redstone', explain: 'An Observer sends a 2-tick (0.1 second) pulse.' },
    { name: 'Brewing Stand step', ticksPerUnit: 400, unitName: 'steps', category: 'Brewing', explain: 'Each Brewing Stand step takes 400 ticks (20 seconds).' },
    { name: 'Item despawn wait', ticksPerUnit: 6000, unitName: 'full despawn cycles', category: 'Mechanics', explain: 'Dropped items vanish after 6,000 ticks (5 minutes) in loaded chunks.' },
  ];
  for (const ts of tickSystems) {
    for (let n = 2; n <= 111; n++) {
      const totalTicks = n * ts.ticksPerUnit;
      const totalSec = Math.round((totalTicks / 20) * 10) / 10;
      out.push({
        difficulty: 'hard',
        category: ts.category,
        prompt: `How many total game ticks and seconds do ${n} back-to-back ${ts.name} ${ts.unitName} take (20 ticks = 1 second)?`,
        correct: `${totalTicks} ticks (${totalSec}s)`,
        distractors: [
          `${totalTicks * 2} ticks (${totalSec * 2}s)`,
          `${Math.round(totalTicks / 2)} ticks (${Math.round((totalSec / 2) * 10) / 10}s)`,
          `${totalTicks + ts.ticksPerUnit} ticks (${Math.round((totalSec + ts.ticksPerUnit / 20) * 10) / 10}s)`,
          `${Math.max(ts.ticksPerUnit, totalTicks - ts.ticksPerUnit)} ticks (${Math.max(0.1, Math.round((totalSec - ts.ticksPerUnit / 20) * 10) / 10)}s)`,
        ].filter((d) => d !== `${totalTicks} ticks (${totalSec}s)`),
        explanation: `${ts.explain} ${n} × ${ts.ticksPerUnit} = ${totalTicks} ticks (${totalSec}s).`,
      });
    }
  }

  // 2. Simple-English Mending Repair Math (1 XP orb = 2 durability) (5 tools x 80 XP amounts = 400 Qs)
  const mendingItems: Array<{ name: string; maxDur: number }> = [
    { name: 'Netherite Pickaxe', maxDur: 2031 },
    { name: 'Diamond Pickaxe', maxDur: 1561 },
    { name: 'Elytra', maxDur: 431 },
    { name: 'Shield', maxDur: 336 },
    { name: 'Netherite Chestplate', maxDur: 592 },
  ];
  for (const item of mendingItems) {
    for (let xp = 5; xp <= 84; xp++) {
      const repaired = Math.min(item.maxDur, xp * 2);
      const exactRaw = xp * 2;
      out.push({
        difficulty: 'hard',
        category: 'Enchanting',
        prompt: `With Mending (1 XP repairs 2 durability), how much durability does ${xp} XP restore on a heavily damaged ${item.name}?`,
        correct: `${repaired} durability`,
        distractors: numDistractors(
          repaired,
          [xp, exactRaw + 4, Math.max(2, exactRaw - 6), xp * 4],
          'durability'
        ),
        explanation: `Mending fixes 2 points of durability per 1 XP point. ${xp} × 2 = ${exactRaw}, capped at max durability ${item.maxDur} → ${repaired}.`,
      });
    }
  }

  // 3. Simple-English Full Minecraft Day Cycle Math (1 day = 24,000 ticks = 20 minutes) (200 Qs)
  for (let days = 2; days <= 201; days++) {
    const mins = days * 20;
    const ticks = days * 24000;
    out.push({
      difficulty: 'hard',
      category: 'Mechanics',
      prompt: `One full Minecraft day lasts 20 real minutes (24,000 ticks). How many minutes and ticks are in ${days} full days?`,
      correct: `${mins} min (${ticks} ticks)`,
      distractors: [
        `${days * 10} min (${days * 12000} ticks)`,
        `${mins + 20} min (${ticks + 24000} ticks)`,
        `${days * 30} min (${days * 36000} ticks)`,
        `${Math.max(20, mins - 20)} min (${Math.max(24000, ticks - 24000)} ticks)`,
      ].filter((d) => d !== `${mins} min (${ticks} ticks)`),
      explanation: `Multiply days by 20 minutes (or 24,000 ticks): ${days} × 20 = ${mins} min (${ticks} ticks).`,
    });
  }

  // 4. Simple-English Boss Health & Hit-to-Kill Math (6 bosses x 10 weapon hits = 60 x 5 -> let's do 6 bosses x 60 player damage vals = 360 Qs)
  const bosses: Array<{ name: string; hp: number; category: 'Combat & Bosses' | 'Nether & End' }> = [
    { name: 'Warden', hp: 500, category: 'Combat & Bosses' },
    { name: 'Java Wither', hp: 300, category: 'Nether & End' },
    { name: 'Bedrock Wither', hp: 600, category: 'Nether & End' },
    { name: 'Ender Dragon', hp: 200, category: 'Nether & End' },
    { name: 'Elder Guardian', hp: 80, category: 'Combat & Bosses' },
    { name: 'Ravager', hp: 100, category: 'Combat & Bosses' },
  ];
  for (const boss of bosses) {
    for (let dmg = 5; dmg <= 64; dmg++) {
      const hits = Math.ceil(boss.hp / dmg);
      out.push({
        difficulty: 'hard',
        category: boss.category,
        prompt: `If each attack deals exactly ${dmg} damage after armor (ignoring regen), how many hits kill a ${boss.name} (${boss.hp} HP)?`,
        correct: `${hits} hits`,
        distractors: numDistractors(
          hits,
          [hits + 1, Math.max(1, hits - 1), Math.floor(boss.hp / dmg) + 2, hits + 3],
          'hits'
        ),
        explanation: `Divide boss HP by damage per hit and round up: ceil(${boss.hp} ÷ ${dmg}) = ${hits} hits.`,
      });
    }
  }

  // 5. Simple-English 2D Chunk & Region Distance / Size Math (300 Qs)
  for (let side = 2; side <= 151; side++) {
    const blocks = side * 16;
    const totalChunks = side * side;
    out.push({
      difficulty: 'hard',
      category: 'World & Ores',
      prompt: `A square map that is ${side} × ${side} chunks wide covers how many blocks on one side and how many chunks total?`,
      correct: `${blocks} blocks/side (${totalChunks} chunks)`,
      distractors: [
        `${side * 8} blocks/side (${totalChunks} chunks)`,
        `${blocks} blocks/side (${side * 2} chunks)`,
        `${blocks + 16} blocks/side (${totalChunks} chunks)`,
        `${blocks} blocks/side (${totalChunks + side} chunks)`,
      ].filter((d) => d !== `${blocks} blocks/side (${totalChunks} chunks)`),
      explanation: `Each chunk is 16 blocks wide: ${side} × 16 = ${blocks} blocks per side, and ${side} × ${side} = ${totalChunks} chunks.`,
    });

    const regions = Math.ceil(side / 32) * Math.ceil(side / 32);
    const maxCoord = blocks - 1;
    out.push({
      difficulty: 'hard',
      category: 'World & Ores',
      prompt: `Starting at block X = 0, Z = 0, a ${side}-chunk square toward +X/+Z ends at what highest block coordinate (inclusive)?`,
      correct: `(${maxCoord}, ${maxCoord})`,
      distractors: [
        `(${blocks}, ${blocks})`,
        `(${blocks + 15}, ${blocks + 15})`,
        `(${Math.max(0, maxCoord - 16)}, ${Math.max(0, maxCoord - 16)})`,
        `(${side * 8 - 1}, ${side * 8 - 1})`,
      ].filter((d) => d !== `(${maxCoord}, ${maxCoord})`),
      explanation: `Because counting starts at 0, ${side} × 16 = ${blocks} blocks span 0 through ${maxCoord} (${regions} .mca region ${regions === 1 ? 'file' : 'files'}).`,
    });
  }

  // 6. Simple-English Exact XP Level Costs for High Levels (Levels 101..300 x 2 = 400 Qs)
  const xpToNextLevel = (lvl: number): number => {
    if (lvl >= 31) return 9 * lvl - 158;
    if (lvl >= 16) return 5 * lvl - 38;
    return 2 * lvl + 7;
  };
  const totalXpAtLevel = (lvl: number): number => {
    if (lvl <= 16) return lvl * lvl + 6 * lvl;
    if (lvl <= 31) return Math.round(2.5 * lvl * lvl - 40.5 * lvl + 360);
    return Math.round(4.5 * lvl * lvl - 162.5 * lvl + 2220);
  };
  for (let lvl = 101; lvl <= 300; lvl++) {
    const nextXp = xpToNextLevel(lvl);
    out.push({
      difficulty: 'hard',
      category: 'Enchanting',
      prompt: `In Java Edition, how much XP is needed just to go from Level ${lvl} to Level ${lvl + 1} (formula: 9L − 158)?`,
      correct: `${nextXp} XP`,
      distractors: numDistractors(nextXp, [nextXp + 9, nextXp - 9, lvl * 9, nextXp + 27], 'XP'),
      explanation: `For level 31 and above, Java uses 9 × ${lvl} − 158 = ${nextXp} XP.`,
    });

    const totalXp = totalXpAtLevel(lvl);
    out.push({
      difficulty: 'hard',
      category: 'Enchanting',
      prompt: `From Level 0, how much total XP does a player earn to reach exactly Level ${lvl} in Java Edition?`,
      correct: `${totalXp} XP`,
      distractors: numDistractors(totalXp, [totalXp + nextXp, Math.max(100, totalXp - nextXp), totalXp + 500, Math.round(totalXp * 0.9)], 'XP'),
      explanation: `Using 4.5L² − 162.5L + 2220 at L = ${lvl} gives ${totalXp} total XP.`,
    });
  }

  // 7. Simple-English Villager Cure Discount Math (Zombie Villager cure saves up to 20 Emeralds on single cure in 1.20.2+) (10 base prices x 30 qty = 300 Qs)
  for (let basePrice = 24; basePrice <= 53; basePrice++) {
    const afterOneCure = Math.max(1, basePrice - 20);
    for (let purchases = 2; purchases <= 11; purchases++) {
      const savedTotal = (basePrice - afterOneCure) * purchases;
      const discountedTotal = afterOneCure * purchases;
      out.push({
        difficulty: 'hard',
        category: 'Villagers',
        prompt: `In Java 1.20.2+, curing a Zombie Villager once cuts a ${basePrice}-Emerald item down to ${afterOneCure} Emeralds. How many Emeralds do you save across ${purchases} buys?`,
        correct: `${savedTotal} Emeralds saved (${discountedTotal} paid)`,
        distractors: [
          `${basePrice * purchases} Emeralds saved (${discountedTotal} paid)`,
          `${savedTotal + 20} Emeralds saved (${Math.max(1, discountedTotal - 20)} paid)`,
          `${Math.max(1, savedTotal - 20)} Emeralds saved (${discountedTotal + 20} paid)`,
          `${discountedTotal} Emeralds saved (${savedTotal} paid)`,
        ].filter((d) => d !== `${savedTotal} Emeralds saved (${discountedTotal} paid)`),
        explanation: `Each buy saves ${basePrice} − ${afterOneCure} = ${basePrice - afterOneCure} Emeralds. Over ${purchases} buys, you pay ${discountedTotal} and save ${savedTotal} Emeralds.`,
      });
    }
  }

  // 8. Simple-English Redstone Comparator Subtraction Matrix (15 rear x 15 side x 2 circuit setups = 450 Qs)
  for (let rear = 1; rear <= 15; rear++) {
    for (let side = 1; side <= 15; side++) {
      const subOut = Math.max(0, rear - side);
      const cmpOut = rear >= side ? rear : 0;
      out.push({
        difficulty: 'hard',
        category: 'Redstone',
        prompt: `A Comparator in Compare Mode gets signal ${rear} from the back and ${side} from the side. What output signal does it send?`,
        correct: `Signal ${cmpOut}`,
        distractors: [
          `Signal ${subOut}`,
          `Signal ${Math.min(15, rear + side)}`,
          `Signal ${cmpOut === 0 ? rear : 0}`,
          `Signal ${Math.min(15, cmpOut + 2)}`,
        ].filter((d) => d !== `Signal ${cmpOut}`),
        explanation: `In Compare Mode, if back (${rear}) ≥ side (${side}), output equals back (${rear}); otherwise it outputs 0. Result: ${cmpOut}.`,
      });
      out.push({
        difficulty: 'hard',
        category: 'Redstone',
        prompt: `A Comparator in Subtract Mode gets signal ${rear} from the back and ${side} from the side. What output strength comes out?`,
        correct: `Signal ${subOut}`,
        distractors: [
          `Signal ${cmpOut}`,
          `Signal ${Math.min(15, rear + side)}`,
          `Signal ${subOut === 0 ? 1 : subOut + 1}`,
          `Signal ${Math.max(0, subOut - 2)}`,
        ].filter((d) => d !== `Signal ${subOut}`),
        explanation: `In Subtract Mode, output is max(back − side, 0) = max(${rear} − ${side}, 0) = ${subOut}.`,
      });
    }
  }

  // 9. Simple-English Blast Resistance & Furnace/Smelter Multi-Line Speed (700 Qs)
  for (let furnaces = 2; furnaces <= 101; furnaces++) {
    for (const perFurnace of [8, 16, 32, 64, 80, 100, 128]) {
      const totalItems = furnaces * perFurnace;
      const blastSec = perFurnace * 5;
      const normSec = perFurnace * 10;
      out.push({
        difficulty: 'hard',
        category: 'Mechanics',
        prompt: `An auto-smelter spreads ${totalItems} Raw Gold evenly across ${furnaces} Blast Furnaces (${perFurnace} each). How many seconds until all ${totalItems} finish?`,
        correct: `${blastSec}s`,
        distractors: numDistractors(blastSec, [normSec, blastSec + 20, Math.max(5, blastSec - 15), Math.round(totalItems * 5)], 's'),
        explanation: `Because all ${furnaces} Blast Furnaces work at the same time, total time equals one furnace doing ${perFurnace} items × 5s = ${blastSec}s.`,
      });
    }
  }

  // 10. Simple-English Nether Portal Overworld Search Box & Distance Check (250 Qs)
  for (let i = 1; i <= 250; i++) {
    const dx = ((i * 19) % 280) - 140; // -140..139
    const dz = ((i * 13) % 280) - 140;
    const maxOffset = Math.max(Math.abs(dx), Math.abs(dz));
    const links = maxOffset <= 128;
    out.push({
      difficulty: 'hard',
      category: 'Nether & End',
      prompt: `A Nether portal points to Overworld (0, 0). An existing Overworld portal is at (X: ${dx}, Z: ${dz}). Does it fall inside Java's ±128 search box?`,
      correct: links
        ? `Yes — largest offset is ${maxOffset} (≤ 128)`
        : `No — largest offset is ${maxOffset} (> 128)`,
      distractors: links
        ? [
            `No — largest offset is ${maxOffset} (> 128)`,
            `No — Overworld search box is only ±64`,
            `Yes — only if Y level is identical`,
            `No — largest offset is ${maxOffset + 10} (> 128)`,
          ]
        : [
            `Yes — largest offset is ${maxOffset} (≤ 128)`,
            `Yes — Overworld search box is ±256`,
            `No — Overworld search box is only ±16`,
            `Yes — only if Z is 0`,
          ],
      explanation: `In the Overworld, Java checks a ±128 square around the target coordinate. max(|${dx}|, |${dz}|) = ${maxOffset}.`,
    });
  }

  // 11. Simple-English Beacon Range & Volume Calculations (100 Qs)
  for (let count = 2; count <= 51; count++) {
    const tier4Blocks = count * 164;
    const tier4Ingots = tier4Blocks * 9;
    out.push({
      difficulty: 'hard',
      category: 'Basics',
      prompt: `One full 4-layer Beacon pyramid uses 164 mineral blocks (9 ingots each). How many ingots build ${count} full pyramids?`,
      correct: `${tier4Ingots} ingots`,
      distractors: numDistractors(tier4Ingots, [tier4Blocks, tier4Ingots + 164, Math.max(164, tier4Ingots - 164), count * 164 * 4], 'ingots'),
      explanation: `${count} × 164 = ${tier4Blocks} blocks. Multiply by 9 ingots per block: ${tier4Ingots} ingots.`,
    });

    const tier3Blocks = count * 83;
    const tier3Ingots = tier3Blocks * 9;
    out.push({
      difficulty: 'hard',
      category: 'Survival',
      prompt: `One 3-layer Beacon pyramid uses 83 mineral blocks (9+25+49). How many ingots build ${count} of these pyramids?`,
      correct: `${tier3Ingots} ingots`,
      distractors: numDistractors(tier3Ingots, [tier3Blocks, tier3Ingots + 83, Math.max(83, tier3Ingots - 83), count * 83 * 4], 'ingots'),
      explanation: `${count} × 83 = ${tier3Blocks} blocks. Each block uses 9 ingots: ${tier3Ingots} ingots.`,
    });
  }

  return out;
}
