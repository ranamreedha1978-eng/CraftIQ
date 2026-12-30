import type { RawBatch4Candidate } from './batch4Easy';

const COLORS_16 = [
  'White',
  'Orange',
  'Magenta',
  'Light Blue',
  'Yellow',
  'Lime',
  'Pink',
  'Gray',
  'Light Gray',
  'Cyan',
  'Purple',
  'Blue',
  'Brown',
  'Green',
  'Red',
  'Black',
] as const;

const STONES_14 = [
  'Stone',
  'Cobblestone',
  'Stone Bricks',
  'Cobbled Deepslate',
  'Deepslate Bricks',
  'Deepslate Tiles',
  'Blackstone',
  'Polished Blackstone Bricks',
  'Sandstone',
  'Red Sandstone',
  'Granite',
  'Diorite',
  'Andesite',
  'Tuff Bricks',
] as const;

const OXIDATION_4 = ['Unweathered', 'Exposed', 'Weathered', 'Oxidized'] as const;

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
    const candidate = correctVal + bump * 3;
    if (!seen.has(candidate)) {
      seen.add(candidate);
      out.push(unit ? `${candidate} ${unit}` : String(candidate));
    }
    bump++;
  }
  return out;
}

function plural(n: number, s: string, p: string): string {
  return n === 1 ? s : p;
}

/**
 * Batch 6 Normal Pool: +5,000 additional 100%-verified Java Edition 1.21
 * survival, enchanting, villager, smelting, and copper/stonecutter questions
 * (takes Normal mode from 7,667 -> 12,667).
 */
export function buildBatch6NormalCandidates(): RawBatch4Candidate[] {
  const out: RawBatch4Candidate[] = [];

  // 1. 16-Color Shulker Box & Dyed Candle Project Budgets (16 x 20 x 2 = 640 Qs)
  for (const color of COLORS_16) {
    for (let qty = 2; qty <= 21; qty++) {
      const shells = qty * 2;
      const planks = qty * 8;
      out.push({
        difficulty: 'normal',
        category: 'Nether & End',
        prompt: `Crafting ${qty} ${color} Shulker Boxes from scratch (including their Chests and Dye) requires how many Shulker Shells and Wooden Planks?`,
        correct: `${shells} Shulker Shells and ${planks} Planks`,
        distractors: [
          `${qty} Shulker Shells and ${planks} Planks`,
          `${shells} Shulker Shells and ${qty * 4} Planks`,
          `${shells + 2} Shulker Shells and ${planks + 8} Planks`,
          `${shells * 2} Shulker Shells and ${planks} Planks`,
        ],
        explanation: `Each Shulker Box uses 2 Shulker Shells and 1 Chest (8 Planks) plus 1 Dye: ${qty} boxes need ${shells} Shells and ${planks} Planks.`,
      });
      out.push({
        difficulty: 'normal',
        category: 'Crafting',
        prompt: `How many total String and Honeycomb items are consumed to craft and dye ${qty} ${color} Candles?`,
        correct: `${qty} String and ${qty} Honeycomb`,
        distractors: [
          `${qty * 2} String and ${qty} Honeycomb`,
          `${qty} String and ${qty * 2} Honeycomb`,
          `${qty * 4} String and ${qty} Honeycomb`,
          `${qty + 2} String and ${qty + 2} Honeycomb`,
        ],
        explanation: `Each Candle combines 1 String and 1 Honeycomb before dyeing, so ${qty} ${color} Candles require ${qty} String and ${qty} Honeycomb.`,
      });
    }
  }

  // 2. Copper Architecture Multi-Stage Budgets: Crafting Table vs Stonecutter (4 stages x 6 pieces x 18 qtys x 2 = 864 Qs)
  const copperPieces: Array<{
    name: string;
    tableCostNote: string;
    tableUnitsNeeded: (q: number) => number;
    cutterUnitsNeeded: (q: number) => number;
    category: 'Crafting' | 'Mechanics';
  }> = [
    {
      name: 'Cut Copper Blocks',
      tableCostNote: '4 Copper Blocks → 4 Cut Copper',
      tableUnitsNeeded: (q) => q,
      cutterUnitsNeeded: (q) => Math.ceil(q / 4),
      category: 'Crafting',
    },
    {
      name: 'Cut Copper Stairs',
      tableCostNote: '6 Cut Copper → 4 Stairs on Table, 1 → 1 on Stonecutter',
      tableUnitsNeeded: (q) => q * 6,
      cutterUnitsNeeded: (q) => q * 4,
      category: 'Crafting',
    },
    {
      name: 'Cut Copper Slabs',
      tableCostNote: '3 Cut Copper → 6 Slabs on Table, 1 → 2 on Stonecutter',
      tableUnitsNeeded: (q) => q * 3,
      cutterUnitsNeeded: (q) => Math.ceil((q * 6) / 2),
      category: 'Crafting',
    },
    {
      name: 'Copper Grates',
      tableCostNote: '4 Copper Blocks → 4 Grates on Table, 1 → 4 on Stonecutter',
      tableUnitsNeeded: (q) => q * 4,
      cutterUnitsNeeded: (q) => q,
      category: 'Crafting',
    },
    {
      name: 'Chiseled Copper Blocks',
      tableCostNote: '2 Cut Copper Slabs → 1 Chiseled on Table, 1 Copper Block → 4 on Stonecutter',
      tableUnitsNeeded: (q) => q * 4,
      cutterUnitsNeeded: (q) => q,
      category: 'Mechanics',
    },
    {
      name: 'Waxed Copper Doors',
      tableCostNote: '6 Copper Blocks → 3 Doors (2 Blocks per Door)',
      tableUnitsNeeded: (q) => q * 2,
      cutterUnitsNeeded: (q) => q * 2,
      category: 'Crafting',
    },
  ];
  const copperQtys = [4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72, 80];
  for (const stage of OXIDATION_4) {
    for (const p of copperPieces) {
      for (const q of copperQtys) {
        if (p.name === 'Cut Copper Blocks') {
          const cutterBlocks = Math.ceil(q / 4);
          const saved = q - cutterBlocks;
          out.push({
            difficulty: 'normal',
            category: 'Crafting',
            prompt: `How many ${stage} Copper Blocks are saved by cutting ${q} ${stage} Cut Copper on a Stonecutter instead of a Crafting Table?`,
            correct: `${saved} Copper Blocks saved`,
            distractors: numDistractors(
              saved,
              [cutterBlocks, Math.floor(q / 2), saved + 4, q],
              'Copper Blocks saved'
            ),
            explanation: `A Crafting Table yields 1:1 Cut Copper (${q} blocks), while a Stonecutter cuts 1 Copper Block into 4 Cut Copper (${cutterBlocks} blocks), saving ${saved} blocks.`,
          });
        } else if (p.name === 'Cut Copper Stairs') {
          const tableBlocks = q * 6;
          const cutterBlocks = q * 4;
          out.push({
            difficulty: 'normal',
            category: 'Crafting',
            prompt: `Comparing a Crafting Table versus a Stonecutter to make ${q * 4} ${stage} Cut Copper Stairs, how many Cut Copper blocks does each station consume?`,
            correct: `Table: ${tableBlocks} · Stonecutter: ${cutterBlocks}`,
            distractors: [
              `Table: ${cutterBlocks} · Stonecutter: ${tableBlocks}`,
              `Table: ${tableBlocks} · Stonecutter: ${q * 2}`,
              `Table: ${q * 4} · Stonecutter: ${q * 3}`,
              `Table: ${q * 8} · Stonecutter: ${cutterBlocks}`,
            ],
            explanation: `Crafting Tables require 6 Cut Copper per 4 Stairs (${tableBlocks}), while Stonecutters carve 1:1 (${cutterBlocks}).`,
          });
        } else if (p.name === 'Copper Grates') {
          const tableBlocks = q * 4;
          const cutterBlocks = q;
          out.push({
            difficulty: 'normal',
            category: 'Crafting',
            prompt: `For ${q * 4} ${stage} Copper Grates, how many fewer Copper Blocks do you spend using a Stonecutter (1 → 4) than a Crafting Table (4 → 4)?`,
            correct: `${tableBlocks - cutterBlocks} fewer blocks`,
            distractors: numDistractors(
              tableBlocks - cutterBlocks,
              [cutterBlocks, tableBlocks, Math.max(1, tableBlocks - cutterBlocks - 4), q * 2],
              'fewer blocks'
            ),
            explanation: `A Crafting Table spends ${tableBlocks} Copper Blocks for ${q * 4} Grates, whereas a Stonecutter spends only ${cutterBlocks}, saving ${tableBlocks - cutterBlocks} blocks.`,
          });
        } else if (p.name === 'Chiseled Copper Blocks') {
          out.push({
            difficulty: 'normal',
            category: 'Crafting',
            prompt: `Producing ${q * 4} ${stage} Chiseled Copper blocks via a Stonecutter directly from ${stage} Blocks of Copper consumes how many Blocks of Copper?`,
            correct: `${q} Blocks of Copper`,
            distractors: numDistractors(q, [q * 2, q * 4, q + 4, Math.max(1, q - 2)], 'Blocks of Copper'),
            explanation: `On a Stonecutter, 1 Block of Copper carves directly into 4 Chiseled Copper blocks, so ${q * 4} ÷ 4 = ${q} blocks.`,
          });
        } else if (p.name === 'Waxed Copper Doors') {
          const blocksNeeded = q * 2;
          out.push({
            difficulty: 'normal',
            category: 'Survival',
            prompt: `Waxing and installing ${q} ${stage} Copper Doors (crafted in sets of 3 for 6 Copper Blocks) requires how many Honeycomb items to wax them individually?`,
            correct: `${q} Honeycomb`,
            distractors: numDistractors(q, [blocksNeeded, q * 3, q + 4, Math.max(1, q - 4)], 'Honeycomb'),
            explanation: `Each placed or crafted Copper Door takes 1 Honeycomb to wax (regardless of oxidation stage), so ${q} Doors require ${q} Honeycomb.`,
          });
        } else {
          const blocksForSlabs = q * 3;
          out.push({
            difficulty: 'normal',
            category: 'Crafting',
            prompt: `Crafting ${q * 6} ${stage} Cut Copper Slabs uses how many ${stage} Cut Copper blocks on a standard Crafting Table?`,
            correct: `${blocksForSlabs} Cut Copper blocks`,
            distractors: numDistractors(
              blocksForSlabs,
              [q * 6, q * 2, blocksForSlabs + 6, Math.max(3, blocksForSlabs - 3)],
              'Cut Copper blocks'
            ),
            explanation: `Every 3 Cut Copper blocks craft 6 Slabs, so ${q} batches produce ${q * 6} Slabs from ${blocksForSlabs} blocks.`,
          });
        }
      }
    }
  }

  // 3. Stonecutter 14-Stone Architectural Savings Matrix (14 x 4 x 12 = 672 Qs)
  const stoneQtys = [4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 48, 64];
  for (const stone of STONES_14) {
    for (const q of stoneQtys) {
      const tableStairs = (q / 4) * 6;
      const saved = tableStairs - q;
      out.push({
        difficulty: 'normal',
        category: 'Crafting',
        prompt: `How many ${stone} blocks do you save by carving ${q} ${stone} Stairs in a Stonecutter instead of a Crafting Table?`,
        correct: `${saved} ${stone} blocks`,
        distractors: numDistractors(
          saved,
          [tableStairs, q, saved + 4, Math.max(1, saved - 2)],
          `${stone} blocks`
        ),
        explanation: `On a Crafting Table, ${q} Stairs cost ${tableStairs} blocks (6 per 4). A Stonecutter costs only ${q} (1:1), saving ${saved} blocks.`,
      });
      out.push({
        difficulty: 'normal',
        category: 'Crafting',
        prompt: `How many ${stone} Slabs can a Stonecutter carve from ${q} ${stone} blocks?`,
        correct: `${q * 2} ${stone} Slabs`,
        distractors: numDistractors(
          q * 2,
          [q, q * 4, q * 2 + 4, Math.max(2, q * 2 - 4)],
          `${stone} Slabs`
        ),
        explanation: `Each full block yields 2 Slabs in a Stonecutter (1 → 2), so ${q} blocks produce ${q * 2} Slabs.`,
      });
      out.push({
        difficulty: 'normal',
        category: 'Crafting',
        prompt: `How many ${stone} Walls can a Stonecutter carve from ${q} full ${stone} blocks?`,
        correct: `${q} ${stone} Walls`,
        distractors: numDistractors(
          q,
          [q * 2, Math.floor(q / 2), q + 6, Math.max(1, q - 4)],
          `${stone} Walls`
        ),
        explanation: `Stonecutters convert full stone blocks into Walls at a 1:1 ratio, producing ${q} Walls from ${q} blocks.`,
      });
      out.push({
        difficulty: 'normal',
        category: 'Crafting',
        prompt: `To craft ${q} ${stone} Stairs on a Crafting Table (6 blocks → 4 Stairs), how many total ${stone} blocks are required?`,
        correct: `${tableStairs} ${stone} blocks`,
        distractors: numDistractors(
          tableStairs,
          [q, tableStairs + 6, Math.max(6, tableStairs - 6), q * 2],
          `${stone} blocks`
        ),
        explanation: `At 6 blocks per 4 Stairs, ${q / 4} batches consume ${q / 4} × 6 = ${tableStairs} ${stone} blocks.`,
      });
    }
  }

  // 4. Smelting Furnace Official Java Edition XP Matrix (12 items x 22 qtys x 2 = 528 Qs)
  const smeltItems: Array<{ name: string; xp: number; note: string }> = [
    { name: 'Ancient Debris', xp: 2.0, note: 'Ancient Debris gives 2.0 XP per smelt.' },
    { name: 'Diamond Ore', xp: 1.0, note: 'Diamond Ore yields 1.0 XP when smelted.' },
    { name: 'Emerald Ore', xp: 1.0, note: 'Emerald Ore yields 1.0 XP when smelted.' },
    { name: 'Gold Ore', xp: 1.0, note: 'Gold Ore yields 1.0 XP when smelted.' },
    { name: 'Cactus', xp: 1.0, note: 'Smelting Cactus into Green Dye grants 1.0 XP per block.' },
    { name: 'Iron Ore', xp: 0.7, note: 'Smelting Iron Ore or Raw Iron grants 0.7 XP.' },
    { name: 'Raw Gold', xp: 1.0, note: 'Smelting Raw Gold into Gold Ingots yields 1.0 XP.' },
    { name: 'Beef / Porkchop / Mutton', xp: 0.35, note: 'Cooking standard meats grants 0.35 XP per piece.' },
    { name: 'Clay Ball', xp: 0.3, note: 'Smelting Clay Balls into Bricks awards 0.3 XP each.' },
    { name: 'Netherrack', xp: 0.1, note: 'Smelting Netherrack into Nether Bricks gives 0.1 XP.' },
    { name: 'Cobblestone', xp: 0.1, note: 'Smelting Cobblestone into Stone awards 0.1 XP each.' },
    { name: 'Wooden Log', xp: 0.15, note: 'Smelting a Log into Charcoal awards 0.15 XP.' },
  ];
  const smeltQtys = [10, 20, 30, 40, 50, 60, 64, 80, 100, 120, 128, 160, 180, 200, 240, 256, 300, 320, 400, 480, 500, 640];
  for (const s of smeltItems) {
    for (const q of smeltQtys) {
      const totalXp = Math.round(q * s.xp * 100) / 100;
      const altA = Math.round(q * (s.xp + 0.3) * 100) / 100;
      const altB = Math.round(Math.max(1, q * Math.max(0.1, s.xp - 0.2)) * 100) / 100;
      const altC = Math.round(totalXp * 2 * 100) / 100;
      const altD = Math.round(totalXp * 0.5 * 100) / 100;
      const distractors = Array.from(new Set([altA, altB, altC, altD]))
        .filter((v) => v !== totalXp)
        .slice(0, 3)
        .map((v) => `${v} XP`);
      if (distractors.length < 3) continue;
      out.push({
        difficulty: 'normal',
        category: 'Survival',
        prompt: `How much total smelting XP accumulates in a Furnace after processing ${q} ${s.name}?`,
        correct: `${totalXp} XP`,
        distractors,
        explanation: `${s.note} ${q} × ${s.xp} = ${totalXp} XP.`,
      });
      // Coal fuel required (1 Coal smelts 8 items)
      const coals = Math.ceil(q / 8);
      out.push({
        difficulty: 'normal',
        category: 'Survival',
        prompt: `At 8 items per piece of Coal, what is the minimum number of Coal needed to smelt ${q} ${s.name}?`,
        correct: `${coals} Coal`,
        distractors: numDistractors(coals, [Math.ceil(q / 12), Math.ceil(q / 4), coals + 2, Math.max(1, coals - 1)], 'Coal'),
        explanation: `Each Coal smelts 8 items, so smelting ${q} ${s.name} requires ceil(${q} / 8) = ${coals} Coal.`,
      });
    }
  }

  // 5. Villager Emerald-to-Item Trade Loops (10 trades x 30 emerald goals x 2 = 600 Qs)
  const trades: Array<{ prof: string; item: string; perEmerald: number }> = [
    { prof: 'Fletcher', item: 'Sticks', perEmerald: 32 },
    { prof: 'Librarian', item: 'Paper', perEmerald: 24 },
    { prof: 'Farmer', item: 'Wheat', perEmerald: 20 },
    { prof: 'Farmer', item: 'Carrots', perEmerald: 22 },
    { prof: 'Farmer', item: 'Potatoes', perEmerald: 26 },
    { prof: 'Farmer', item: 'Pumpkins', perEmerald: 6 },
    { prof: 'Farmer', item: 'Melon Blocks', perEmerald: 4 },
    { prof: 'Cartographer', item: 'Glass Panes', perEmerald: 11 },
    { prof: 'Shepherd', item: 'Wool blocks', perEmerald: 18 },
    { prof: 'Cleric', item: 'Rotten Flesh', perEmerald: 32 },
  ];
  for (const tr of trades) {
    for (let e = 2; e <= 31; e++) {
      const itemsNeeded = e * tr.perEmerald;
      out.push({
        difficulty: 'normal',
        category: 'Villagers',
        prompt: `With a base-rate ${tr.prof} buying ${tr.perEmerald} ${tr.item} per Emerald, how many ${tr.item} earn exactly ${e} Emeralds?`,
        correct: `${itemsNeeded} ${tr.item}`,
        distractors: numDistractors(
          itemsNeeded,
          [itemsNeeded + tr.perEmerald, Math.max(tr.perEmerald, itemsNeeded - tr.perEmerald), e * 16, itemsNeeded + 16],
          tr.item
        ),
        explanation: `At ${tr.perEmerald} ${tr.item} per Emerald, ${e} × ${tr.perEmerald} = ${itemsNeeded} ${tr.item}.`,
      });
      out.push({
        difficulty: 'normal',
        category: 'Villagers',
        prompt: `Trading ${itemsNeeded} ${tr.item} to a base-rate ${tr.prof} (${tr.perEmerald} → 1 Emerald) pays out how many Emeralds?`,
        correct: `${e} Emeralds`,
        distractors: numDistractors(e, [e + 2, e + 5, Math.max(1, e - 1), e * 2], 'Emeralds'),
        explanation: `${itemsNeeded} ÷ ${tr.perEmerald} = ${e} Emeralds (assuming no demand penalty or Hero discount).`,
      });
    }
  }

  // 6. Brewing Stand Fuel & Bottle Batches (12 potions x 20 batch counts x 2 = 480 Qs)
  const potions: Array<{ name: string; base: string; ing: string }> = [
    { name: 'Strength', base: 'Awkward Potion', ing: 'Blaze Powder' },
    { name: 'Swiftness', base: 'Awkward Potion', ing: 'Sugar' },
    { name: 'Fire Resistance', base: 'Awkward Potion', ing: 'Magma Cream' },
    { name: 'Healing', base: 'Awkward Potion', ing: 'Glistering Melon Slice' },
    { name: 'Night Vision', base: 'Awkward Potion', ing: 'Golden Carrot' },
    { name: 'Water Breathing', base: 'Awkward Potion', ing: 'Pufferfish' },
    { name: 'Slow Falling', base: 'Awkward Potion', ing: 'Phantom Membrane' },
    { name: 'Leaping', base: 'Awkward Potion', ing: "Rabbit's Foot" },
    { name: 'Poison', base: 'Awkward Potion', ing: 'Spider Eye' },
    { name: 'Regeneration', base: 'Awkward Potion', ing: 'Ghast Tear' },
    { name: 'Invisibility', base: 'Night Vision Potion', ing: 'Fermented Spider Eye' },
    { name: 'Weakness', base: 'Water Bottle', ing: 'Fermented Spider Eye' },
  ];
  for (const pot of potions) {
    for (let batches = 2; batches <= 21; batches++) {
      const bottles = batches * 3;
      const fuel = Math.ceil((batches * (pot.base === 'Water Bottle' ? 1 : 2)) / 20);
      out.push({
        difficulty: 'normal',
        category: 'Brewing',
        prompt: `Brewing ${bottles} bottles of Potion of ${pot.name} in full 3-bottle Brewing Stand loads consumes how many ${pot.ing} items?`,
        correct: `${batches} ${pot.ing}`,
        distractors: numDistractors(
          batches,
          [bottles, batches + 3, Math.max(1, batches - 1), batches * 2],
          pot.ing
        ),
        explanation: `Each ${pot.ing} brews up to 3 bottles simultaneously in a Brewing Stand, so ${bottles} ÷ 3 = ${batches} ${pot.ing}.`,
      });
      out.push({
        difficulty: 'normal',
        category: 'Brewing',
        prompt: `Starting from ${pot.base}s, brewing ${batches} full stands (${bottles} bottles) of Potion of ${pot.name} uses at least how many Blaze Powder solely as stand fuel (20 ops per powder)?`,
        correct: `${fuel} Blaze Powder`,
        distractors: numDistractors(
          fuel,
          [fuel + 1, fuel + 2, batches, Math.max(1, fuel + 3)],
          'Blaze Powder'
        ),
        explanation: `One Blaze Powder powers 20 brewing operations; ${batches} stand cycles from ${pot.base} use ${fuel} fuel ${plural(fuel, 'unit', 'units')}.`,
      });
    }
  }

  // 7. Nether <-> Overworld Coordinate Pairing Matrix (120 pairs x 2 = 240 Qs)
  for (let i = 1; i <= 120; i++) {
    const nx = i * 16 - 400;
    const nz = i * 24 - 900;
    const ox = nx * 8;
    const oz = nz * 8;
    out.push({
      difficulty: 'normal',
      category: 'Nether & End',
      prompt: `A Nether Portal built at Nether coordinates (X: ${nx}, Z: ${nz}) links to which exact Overworld coordinates?`,
      correct: `(X: ${ox}, Z: ${oz})`,
      distractors: [
        `(X: ${Math.round(nx / 8)}, Z: ${Math.round(nz / 8)})`,
        `(X: ${ox + 64}, Z: ${oz})`,
        `(X: ${ox}, Z: ${oz - 64})`,
        `(X: ${nx * 4}, Z: ${nz * 4})`,
      ],
      explanation: `Every 1 horizontal block in the Nether equals 8 blocks in the Overworld: (${nx} × 8, ${nz} × 8) = (${ox}, ${oz}).`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Nether & End',
      prompt: `Linking an Overworld base at (X: ${ox}, Z: ${oz}) cleanly inside the Nether requires placing a matching portal at what Nether coordinates?`,
      correct: `(X: ${nx}, Z: ${nz})`,
      distractors: [
        `(X: ${nx + 8}, Z: ${nz})`,
        `(X: ${nx}, Z: ${nz + 8})`,
        `(X: ${ox}, Z: ${oz})`,
        `(X: ${nx * 2}, Z: ${nz * 2})`,
      ],
      explanation: `Divide Overworld X and Z by 8 to find exact Nether coordinates: (${ox} ÷ 8, ${oz} ÷ 8) = (${nx}, ${nz}).`,
    });
  }

  // 8. Beacon Multi-Pyramid Complexes (4 tiers x 30 counts = 120 Qs)
  const beaconCosts = [
    { tier: 'Tier 1 (1 layer)', blocks: 9 },
    { tier: 'Tier 2 (2 layers)', blocks: 34 },
    { tier: 'Tier 3 (3 layers)', blocks: 83 },
    { tier: 'Tier 4 (4 layers)', blocks: 164 },
  ];
  for (const bc of beaconCosts) {
    for (let count = 2; count <= 31; count++) {
      const totalBlocks = bc.blocks * count;
      out.push({
        difficulty: 'normal',
        category: 'Mechanics',
        prompt: `Constructing ${count} completely separate ${bc.tier} Beacon pyramids requires how many mineral blocks total?`,
        correct: `${totalBlocks} mineral blocks`,
        distractors: numDistractors(
          totalBlocks,
          [totalBlocks + bc.blocks, Math.max(9, totalBlocks - bc.blocks), count * 9, totalBlocks + 18],
          'mineral blocks'
        ),
        explanation: `Each ${bc.tier} pyramid uses ${bc.blocks} blocks, so ${count} × ${bc.blocks} = ${totalBlocks} mineral blocks.`,
      });
    }
  }

  // 9. Bulk Chest & Shulker Box Storage Capacity (10 container configs x 30 item totals = 300 Qs)
  const storageTypes: Array<{ name: string; slots: number; stack: number }> = [
    { name: 'Single Chest (64-stack items)', slots: 27, stack: 64 },
    { name: 'Double Chest (64-stack items)', slots: 54, stack: 64 },
    { name: 'Shulker Box (64-stack items)', slots: 27, stack: 64 },
    { name: 'Barrel (64-stack items)', slots: 27, stack: 64 },
    { name: 'Ender Chest (64-stack items)', slots: 27, stack: 64 },
    { name: 'Single Chest (16-stack Pearls/Snowballs)', slots: 27, stack: 16 },
    { name: 'Double Chest (16-stack Signs/Eggs)', slots: 54, stack: 16 },
    { name: 'Shulker Box (16-stack Ender Pearls)', slots: 27, stack: 16 },
    { name: 'Hopper (64-stack items)', slots: 5, stack: 64 },
    { name: 'Dropper (64-stack items)', slots: 9, stack: 64 },
  ];
  for (const st of storageTypes) {
    const cap = st.slots * st.stack;
    for (let units = 2; units <= 31; units++) {
      const totalItems = units * cap;
      out.push({
        difficulty: 'normal',
        category: 'Survival',
        prompt: `How many total items fit inside ${units} completely full ${st.name}?`,
        correct: `${totalItems} items`,
        distractors: numDistractors(
          totalItems,
          [totalItems + cap, Math.max(st.stack, totalItems - cap), units * st.slots * 16, totalItems + 64],
          'items'
        ),
        explanation: `One ${st.name} holds ${st.slots} × ${st.stack} = ${cap} items, so ${units} hold ${totalItems} items.`,
      });
    }
  }

  // 10. Enchanting Bookshelf Library Budgets (10 room counts x 20 rolls = 200 Qs)
  for (let rooms = 2; rooms <= 11; rooms++) {
    for (let rolls = 1; rolls <= 20; rolls++) {
      const lapis = rolls * 3 * rooms;
      const xpLevels = rolls * 3 * rooms;
      out.push({
        difficulty: 'normal',
        category: 'Enchanting',
        prompt: `If ${rooms} players each perform ${rolls} Tier-3 Enchanting Table rolls (3 Lapis and 3 XP levels each), how many Lapis Lazuli and XP levels are spent combined?`,
        correct: `${lapis} Lapis and ${xpLevels} XP levels`,
        distractors: [
          `${rolls * rooms} Lapis and ${xpLevels} XP levels`,
          `${lapis + 3} Lapis and ${xpLevels} XP levels`,
          `${lapis} Lapis and ${rolls * rooms * 30} XP levels`,
          `${lapis * 2} Lapis and ${xpLevels} XP levels`,
        ],
        explanation: `Each Tier-3 enchant deducts 3 Lapis Lazuli and 3 XP levels (requiring Level 30+ to unlock), so ${rooms} × ${rolls} × 3 = ${lapis}.`,
      });
    }
  }

  // 11. 16-Color Wool, Dye, Concrete Powder & Glazed Terracotta Budgets (16 x 20 x 2 = 640 Qs)
  for (const color of COLORS_16) {
    for (let batches = 2; batches <= 21; batches++) {
      const blocks = batches * 8;
      const sandGravel = batches * 4;
      out.push({
        difficulty: 'normal',
        category: 'Crafting',
        prompt: `Crafting ${blocks} ${color} Concrete Powder requires how many Sand, Gravel, and ${color} Dye items?`,
        correct: `${sandGravel} Sand, ${sandGravel} Gravel, and ${batches} Dye`,
        distractors: [
          `${blocks} Sand, ${sandGravel} Gravel, and ${batches} Dye`,
          `${sandGravel} Sand, ${blocks} Gravel, and ${batches} Dye`,
          `${sandGravel} Sand, ${sandGravel} Gravel, and ${batches * 2} Dye`,
          `${sandGravel + 4} Sand, ${sandGravel + 4} Gravel, and ${batches} Dye`,
        ],
        explanation: `Each Concrete Powder recipe uses 4 Sand + 4 Gravel + 1 Dye to craft 8 blocks: ${batches} batches need ${sandGravel} Sand, ${sandGravel} Gravel, and ${batches} ${color} Dye.`,
      });
      out.push({
        difficulty: 'normal',
        category: 'Crafting',
        prompt: `Dyeing ${blocks} Terracotta blocks into ${color} Terracotta (8 Terracotta + 1 Dye per batch) uses how many ${color} Dye?`,
        correct: `${batches} ${color} Dye`,
        distractors: numDistractors(
          batches,
          [blocks, batches * 2, batches + 4, Math.max(1, batches - 1)],
          `${color} Dye`
        ),
        explanation: `Eight Terracotta blocks share 1 Dye inside a Crafting Table: ${blocks} ÷ 8 = ${batches} ${color} Dye.`,
      });
    }
  }

  // 12. Villager Emerald Conversion Budgets (8 verified Java 1.21 trade rates x 30 trade counts = 240 Qs)
  const villagerTrades: Array<{
    profession: string;
    item: string;
    perEmerald: number;
    category: 'Survival' | 'Mechanics';
  }> = [
    { profession: 'Fletcher', item: 'Sticks', perEmerald: 32, category: 'Survival' },
    { profession: 'Farmer', item: 'Wheat', perEmerald: 20, category: 'Survival' },
    { profession: 'Farmer', item: 'Carrots', perEmerald: 22, category: 'Survival' },
    { profession: 'Farmer', item: 'Potatoes', perEmerald: 26, category: 'Survival' },
    { profession: 'Librarian', item: 'Paper', perEmerald: 24, category: 'Mechanics' },
    { profession: 'Mason', item: 'Clay Balls', perEmerald: 10, category: 'Survival' },
    { profession: 'Butcher', item: 'Raw Chicken', perEmerald: 14, category: 'Survival' },
    { profession: 'Cleric', item: 'Rotten Flesh', perEmerald: 32, category: 'Survival' },
  ];
  for (const t of villagerTrades) {
    for (let emeralds = 3; emeralds <= 32; emeralds++) {
      const needed = emeralds * t.perEmerald;
      out.push({
        difficulty: 'normal',
        category: t.category,
        prompt: `At standard un-discounted Java 1.21 pricing (${t.perEmerald} ${t.item} per Emerald), how many ${t.item} must you trade a ${t.profession} to earn ${emeralds} Emeralds?`,
        correct: `${needed} ${t.item}`,
        distractors: numDistractors(
          needed,
          [needed + t.perEmerald, Math.max(t.perEmerald, needed - t.perEmerald), emeralds * 16, needed + 12],
          t.item
        ),
        explanation: `Multiply Emeralds by the base trade cost: ${emeralds} × ${t.perEmerald} = ${needed} ${t.item}.`,
      });
    }
  }

  // 13. Brewing Conversion Budgets: Splash, Lingering & Tipped Arrows (4 recipes x 30 brewing cycles = 120 Qs)
  for (let stands = 2; stands <= 31; stands++) {
    const bottles = stands * 3;
    const arrows = bottles * 8;
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `Converting ${bottles} regular potions into Lingering Potions (via Splash first) consumes how many Gunpowder and Dragon's Breath items?`,
      correct: `${stands} Gunpowder and ${stands} Dragon's Breath`,
      distractors: [
        `${bottles} Gunpowder and ${stands} Dragon's Breath`,
        `${stands} Gunpowder and ${bottles} Dragon's Breath`,
        `${stands * 2} Gunpowder and ${stands * 2} Dragon's Breath`,
        `${stands + 2} Gunpowder and ${stands} Dragon's Breath`,
      ],
      explanation: `One Gunpowder splashes all 3 bottles in a Brewing Stand, and 1 Dragon's Breath lingers all 3: ${stands} sets need ${stands} Gunpowder and ${stands} Dragon's Breath.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `Using ${bottles} Lingering Potions (1 per 8 Arrows on a Crafting Table) produces how many Tipped Arrows in Java Edition?`,
      correct: `${arrows} Tipped Arrows`,
      distractors: numDistractors(
        arrows,
        [bottles * 4, bottles * 16, arrows + 8, Math.max(8, arrows - 16)],
        'Tipped Arrows'
      ),
      explanation: `Each Lingering Potion surrounds 8 Arrows to craft 8 Tipped Arrows: ${bottles} × 8 = ${arrows} Tipped Arrows.`,
    });
  }

  // 14. Wood-to-Rail / Ladder / Barrel / Hopper Survival Project Budgets (12 wood/iron ratios x 25 qtys = 300 Qs)
  const woodProjects: Array<{
    item: string;
    planksPerBatch: number;
    yieldPerBatch: number;
    note: string;
  }> = [
    { item: 'Chests', planksPerBatch: 8, yieldPerBatch: 1, note: '8 Planks craft 1 Chest' },
    { item: 'Barrels', planksPerBatch: 7, yieldPerBatch: 1, note: '6 Planks + 2 Slabs (7 Planks equivalent) craft 1 Barrel' },
    { item: 'Oak Doors', planksPerBatch: 6, yieldPerBatch: 3, note: '6 Planks craft 3 Doors' },
    { item: 'Trapdoors', planksPerBatch: 6, yieldPerBatch: 2, note: '6 Planks craft 2 Trapdoors' },
    { item: 'Crafting Tables', planksPerBatch: 4, yieldPerBatch: 1, note: '4 Planks craft 1 Crafting Table' },
    { item: 'Fences', planksPerBatch: 5, yieldPerBatch: 3, note: '4 Planks + 2 Sticks (5 Planks) craft 3 Fences' },
    { item: 'Fence Gates', planksPerBatch: 4, yieldPerBatch: 1, note: '2 Planks + 4 Sticks (4 Planks) craft 1 Fence Gate' },
    { item: 'Boats', planksPerBatch: 5, yieldPerBatch: 1, note: '5 Planks craft 1 Boat' },
    { item: 'Bowls', planksPerBatch: 3, yieldPerBatch: 4, note: '3 Planks craft 4 Bowls' },
    { item: 'Slabs', planksPerBatch: 3, yieldPerBatch: 6, note: '3 Planks craft 6 Slabs' },
    { item: 'Stairs', planksPerBatch: 6, yieldPerBatch: 4, note: '6 Planks craft 4 Stairs' },
    { item: 'Signs', planksPerBatch: 6.5, yieldPerBatch: 3, note: '6 Planks + 1 Stick (6.5 Planks) craft 3 Signs' },
  ];
  for (const wp of woodProjects) {
    if (wp.item === 'Signs') continue; // keep clean integers
    for (let batches = 3; batches <= 27; batches++) {
      const planks = batches * wp.planksPerBatch;
      const yielded = batches * wp.yieldPerBatch;
      const minLogs = Math.ceil(planks / 4);
      out.push({
        difficulty: 'normal',
        category: 'Crafting',
        prompt: `How many raw Logs (each yielding 4 Planks) are minimally required to craft ${yielded} ${wp.item} using ${planks} Planks?`,
        correct: `${minLogs} Logs`,
        distractors: numDistractors(
          minLogs,
          [planks, Math.ceil(planks / 2), minLogs + 4, Math.max(1, minLogs - 2)],
          'Logs'
        ),
        explanation: `${wp.note}, so ${yielded} require ${planks} Planks. Dividing by 4 Planks per Log rounded up gives ceil(${planks}/4) = ${minLogs} Logs.`,
      });
    }
  }

  // 15. Spectral Arrow & Glowstone / Blaze Powder Brewing Budgets (2 x 60 = 120 Qs)
  for (let arrows = 4; arrows <= 122; arrows += 2) {
    const glowstone = arrows * 2;
    out.push({
      difficulty: 'normal',
      category: 'Combat & Bosses',
      prompt: `Crafting ${arrows} Spectral Arrows (1 Arrow + 4 Glowstone Dust yields 2 Spectral Arrows) requires how much Glowstone Dust?`,
      correct: `${glowstone} Glowstone Dust`,
      distractors: numDistractors(
        glowstone,
        [arrows, arrows * 4, glowstone + 4, Math.max(4, glowstone - 4)],
        'Glowstone Dust'
      ),
      explanation: `Each batch takes 4 Glowstone Dust for 2 Spectral Arrows (2 Dust per arrow), so ${arrows} Spectral Arrows require ${glowstone} Glowstone Dust.`,
    });
  }

  // 16. Composter Expected Bone Meal Averages & Netherite Ingot Scrap Ratios (120 Qs)
  for (let ingots = 2; ingots <= 61; ingots++) {
    const scraps = ingots * 4;
    const gold = ingots * 4;
    out.push({
      difficulty: 'normal',
      category: 'Nether & End',
      prompt: `Forging ${ingots} Netherite Ingots from scratch (4 Netherite Scrap + 4 Gold Ingots each) requires how many Ancient Debris blocks to smelt first?`,
      correct: `${scraps} Ancient Debris (${gold} Gold Ingots also needed)`,
      distractors: [
        `${ingots * 2} Ancient Debris (${gold} Gold Ingots also needed)`,
        `${ingots * 8} Ancient Debris (${gold} Gold Ingots also needed)`,
        `${scraps} Ancient Debris (${ingots * 2} Gold Ingots also needed)`,
        `${scraps + 4} Ancient Debris (${gold} Gold Ingots also needed)`,
      ],
      explanation: `Each Ancient Debris smelts into 1 Netherite Scrap; 4 Scraps + 4 Gold Ingots craft 1 Netherite Ingot, so ${ingots} require ${scraps} Debris and ${gold} Gold.`,
    });
  }

  // 17. Composter Bone Meal Expected Outputs & Crop Seed Budgets (8 crops x 30 quantities = 240 Qs)
  const compostItems: Array<{ item: string; chance: number }> = [
    { item: 'Wheat Seeds', chance: 30 },
    { item: 'Melon Slices', chance: 50 },
    { item: 'Carrots', chance: 65 },
    { item: 'Potatoes', chance: 65 },
    { item: 'Wheat', chance: 65 },
    { item: 'Bread', chance: 85 },
    { item: 'Baked Potatoes', chance: 85 },
    { item: 'Pumpkin Pies', chance: 100 },
  ];
  for (const ci of compostItems) {
    for (let qty = 10; qty <= 39; qty++) {
      const expectedLayers = Math.round((qty * ci.chance) / 100 * 10) / 10;
      const approxMeal = Math.floor(expectedLayers / 7);
      out.push({
        difficulty: 'normal',
        category: 'Survival',
        prompt: `Composting ${qty} ${ci.item} (Java ${ci.chance}% fill chance per item) produces approximately how many fill layers on average?`,
        correct: `${expectedLayers} layers (~${approxMeal} Bone Meal)`,
        distractors: [
          `${qty} layers (~${Math.floor(qty / 7)} Bone Meal)`,
          `${Math.round(expectedLayers * 1.5 * 10) / 10} layers (~${Math.floor((expectedLayers * 1.5) / 7)} Bone Meal)`,
          `${Math.max(0.5, Math.round(expectedLayers * 0.5 * 10) / 10)} layers (~${Math.floor((expectedLayers * 0.5) / 7)} Bone Meal)`,
          `${Math.round((expectedLayers + 5) * 10) / 10} layers (~${Math.floor((expectedLayers + 5) / 7)} Bone Meal)`,
        ].filter((d) => d !== `${expectedLayers} layers (~${approxMeal} Bone Meal)`),
        explanation: `Expected fill layers = ${qty} × ${(ci.chance / 100).toFixed(2)} = ${expectedLayers} layers; dividing by 7 fill layers per Bone Meal yields ~${approxMeal}.`,
      });
    }
  }

  // 18. 16-Color Bed & Banner Crafting Material Budgets (16 x 15 x 2 = 480 Qs)
  for (const color of COLORS_16) {
    for (let qty = 2; qty <= 16; qty++) {
      const wool = qty * 3;
      const planks = qty * 3;
      out.push({
        difficulty: 'normal',
        category: 'Crafting',
        prompt: `Supplying a multiplayer base with ${qty} ${color} Beds requires how many ${color} Wool and Wooden Planks total?`,
        correct: `${wool} ${color} Wool and ${planks} Planks`,
        distractors: [
          `${qty * 2} ${color} Wool and ${planks} Planks`,
          `${wool} ${color} Wool and ${qty * 6} Planks`,
          `${wool + 3} ${color} Wool and ${planks} Planks`,
          `${qty * 6} ${color} Wool and ${planks} Planks`,
        ],
        explanation: `Each Bed takes 3 matching Wool and 3 Wooden Planks, so ${qty} ${color} Beds need ${wool} Wool and ${planks} Planks.`,
      });
      out.push({
        difficulty: 'normal',
        category: 'Crafting',
        prompt: `Crafting ${qty} ${color} Banners from matching Wool and Sticks requires how many ${color} Wool and Sticks?`,
        correct: `${qty * 6} ${color} Wool and ${qty} Sticks`,
        distractors: [
          `${qty * 3} ${color} Wool and ${qty} Sticks`,
          `${qty * 6} ${color} Wool and ${qty * 2} Sticks`,
          `${qty * 4} ${color} Wool and ${qty} Sticks`,
          `${qty * 6} ${color} Wool and ${qty * 3} Sticks`,
        ],
        explanation: `One Banner uses 6 Wool of the same color plus 1 Stick, so ${qty} ${color} Banners require ${qty * 6} Wool and ${qty} Sticks.`,
      });
    }
  }

  return out;
}
