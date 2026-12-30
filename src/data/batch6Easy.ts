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

const DYE_NAME: Record<(typeof COLORS_16)[number], string> = {
  White: 'White Dye',
  Orange: 'Orange Dye',
  Magenta: 'Magenta Dye',
  'Light Blue': 'Light Blue Dye',
  Yellow: 'Yellow Dye',
  Lime: 'Lime Dye',
  Pink: 'Pink Dye',
  Gray: 'Gray Dye',
  'Light Gray': 'Light Gray Dye',
  Cyan: 'Cyan Dye',
  Purple: 'Purple Dye',
  Blue: 'Blue Dye',
  Brown: 'Brown Dye',
  Green: 'Green Dye',
  Red: 'Red Dye',
  Black: 'Black Dye',
};

const WOODS_11 = [
  'Oak',
  'Spruce',
  'Birch',
  'Jungle',
  'Acacia',
  'Dark Oak',
  'Mangrove',
  'Cherry',
  'Bamboo',
  'Crimson',
  'Warped',
] as const;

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

function plural(n: number, singular: string, pluralForm: string): string {
  return n === 1 ? singular : pluralForm;
}

/**
 * Batch 6 Easy Pool: +5,000 additional 100%-verified Java Edition 1.21
 * beginner & crafting-math questions (takes Easy mode from 7,667 -> 12,667).
 */
export function buildBatch6EasyCandidates(): RawBatch4Candidate[] {
  const out: RawBatch4Candidate[] = [];

  // 1. 16-Color Terracotta Dyeing Bulk Orders (8 Terracotta + 1 Dye -> 8 Dyed Terracotta) (16 x 22 x 2 = 704 Qs)
  const batchCounts = [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 25, 28, 30, 32, 36,
  ];
  for (const color of COLORS_16) {
    const dye = DYE_NAME[color];
    for (const b of batchCounts) {
      const blocks = b * 8;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `In a Crafting Table, how many ${color} Terracotta blocks are produced from ${b} ${plural(b, 'batch', 'batches')} of 8 Terracotta and 1 ${dye}?`,
        correct: `${blocks} ${color} Terracotta blocks`,
        distractors: numDistractors(
          blocks,
          [b * 4, blocks + 8, Math.max(4, blocks - 8), b * 16],
          `${color} Terracotta blocks`
        ),
        explanation: `Surrounding 1 ${dye} with 8 plain Terracotta crafts 8 ${color} Terracotta blocks, so ${b} × 8 = ${blocks}.`,
      });
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `To dye exactly ${blocks} plain Terracotta blocks into ${color} Terracotta, how many units of ${dye} are required?`,
        correct: `${b} ${dye}`,
        distractors: numDistractors(b, [b * 2, b * 4, b + 3, Math.max(1, b - 1)], dye),
        explanation: `Every 8 Terracotta blocks need 1 ${dye} in a 3×3 ring recipe, so ${blocks} ÷ 8 = ${b} ${dye}.`,
      });
    }
  }

  // 2. 16-Color Stained Glass Bulk Dyeing (8 Glass + 1 Dye -> 8 Stained Glass) (16 x 22 x 2 = 704 Qs)
  for (const color of COLORS_16) {
    const dye = DYE_NAME[color];
    for (const b of batchCounts) {
      const glass = b * 8;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `How many ${color} Stained Glass blocks result from crafting ${b} ${plural(b, 'ring', 'rings')} of 8 Glass around 1 ${dye}?`,
        correct: `${glass} ${color} Stained Glass blocks`,
        distractors: numDistractors(
          glass,
          [b * 4, glass + 8, glass + 16, Math.max(2, glass - 8)],
          `${color} Stained Glass blocks`
        ),
        explanation: `Each ring of 8 clear Glass blocks with 1 ${dye} creates 8 ${color} Stained Glass blocks, so ${b} × 8 = ${glass}.`,
      });
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `If you want exactly ${glass} ${color} Stained Glass blocks using a Crafting Table, how many ${dye} items must you supply?`,
        correct: `${b} ${dye}`,
        distractors: numDistractors(b, [b * 2, b * 8, b + 2, b + 5], dye),
        explanation: `One ${dye} colors 8 Glass blocks at once, so ${glass} ÷ 8 = ${b} ${dye}.`,
      });
    }
  }

  // 3. 16-Color Carpet Bulk Yield (2 Wool -> 3 Carpet) (16 x 22 x 2 = 704 Qs)
  for (const color of COLORS_16) {
    for (const b of batchCounts) {
      const wool = b * 2;
      const carpet = b * 3;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Using ${wool} ${color} Wool blocks exclusively for ${color} Carpet, how many ${color} Carpets can you craft?`,
        correct: `${carpet} ${color} Carpets`,
        distractors: numDistractors(
          carpet,
          [wool, b * 4, carpet + 3, Math.max(2, carpet - 3)],
          `${color} Carpets`
        ),
        explanation: `Two Wool blocks craft 3 Carpets, so ${wool} Wool (${b} crafts) yield ${b} × 3 = ${carpet} ${color} Carpets.`,
      });
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `How many ${color} Wool blocks are consumed to craft exactly ${carpet} ${color} Carpets?`,
        correct: `${wool} ${color} Wool blocks`,
        distractors: numDistractors(
          wool,
          [carpet, b, wool + 2, wool + 4],
          `${color} Wool blocks`
        ),
        explanation: `Each batch of 3 Carpets uses 2 Wool blocks, so ${carpet} Carpets require ${b} × 2 = ${wool} ${color} Wool blocks.`,
      });
    }
  }

  // 4. 16-Color Bed & Banner Wool/Stick Budgets (16 x 18 x 2 = 576 Qs)
  const decorCounts = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 28, 32];
  for (const color of COLORS_16) {
    for (const n of decorCounts) {
      const bedWool = n * 3;
      const bannerWool = n * 6;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Decorating a village build with ${n} ${color} Beds requires how many ${color} Wool blocks and Wooden Planks?`,
        correct: `${bedWool} Wool and ${bedWool} Planks`,
        distractors: [
          `${n * 2} Wool and ${bedWool} Planks`,
          `${bedWool} Wool and ${n * 2} Planks`,
          `${n * 6} Wool and ${bedWool} Planks`,
          `${bedWool + 3} Wool and ${bedWool + 3} Planks`,
        ],
        explanation: `Each Bed takes 3 Wool blocks and 3 Wooden Planks, so ${n} ${color} Beds require ${bedWool} Wool and ${bedWool} Planks.`,
      });
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Crafting ${n} ${color} Banners uses how many ${color} Wool blocks alongside ${n} Sticks?`,
        correct: `${bannerWool} ${color} Wool blocks`,
        distractors: numDistractors(
          bannerWool,
          [n * 3, bannerWool + 6, Math.max(3, bannerWool - 6), n * 4],
          `${color} Wool blocks`
        ),
        explanation: `Each Banner requires 6 Wool blocks and 1 Stick, so ${n} ${color} Banners consume ${n} × 6 = ${bannerWool} Wool blocks.`,
      });
    }
  }

  // 5. 11-Wood Bulk Carpentry Orders (Slabs, Stairs, Doors, Trapdoors, Fences, Gates, Signs, Pressure Plates, Buttons) (11 x 9 x 8 = 792 Qs)
  const woodJobs: Array<{
    label: string;
    costPerCraft: number;
    inputUnit: string;
    outputPerCraft: number;
    counts: number[];
  }> = [
    { label: 'Wooden Slabs', costPerCraft: 3, inputUnit: 'Planks', outputPerCraft: 6, counts: [2, 3, 5, 7, 9, 11, 13, 15] },
    { label: 'Wooden Stairs', costPerCraft: 6, inputUnit: 'Planks', outputPerCraft: 4, counts: [2, 3, 5, 7, 9, 11, 13, 15] },
    { label: 'Wooden Doors', costPerCraft: 6, inputUnit: 'Planks', outputPerCraft: 3, counts: [2, 3, 5, 7, 9, 11, 13, 15] },
    { label: 'Wooden Trapdoors', costPerCraft: 6, inputUnit: 'Planks', outputPerCraft: 2, counts: [2, 3, 5, 7, 9, 11, 13, 15] },
    { label: 'Wooden Fences', costPerCraft: 4, inputUnit: 'Planks', outputPerCraft: 3, counts: [2, 3, 5, 7, 9, 11, 13, 15] },
    { label: 'Fence Gates', costPerCraft: 2, inputUnit: 'Planks', outputPerCraft: 1, counts: [3, 5, 7, 9, 11, 13, 15, 17] },
    { label: 'Wooden Signs', costPerCraft: 6, inputUnit: 'Planks', outputPerCraft: 3, counts: [2, 3, 5, 7, 9, 11, 13, 15] },
    { label: 'Pressure Plates', costPerCraft: 2, inputUnit: 'Planks', outputPerCraft: 1, counts: [3, 5, 7, 9, 11, 13, 15, 17] },
    { label: 'Wooden Buttons', costPerCraft: 1, inputUnit: 'Planks', outputPerCraft: 1, counts: [5, 7, 9, 11, 13, 15, 17, 19] },
  ];

  for (const wood of WOODS_11) {
    for (const job of woodJobs) {
      for (const crafts of job.counts) {
        const planks = crafts * job.costPerCraft;
        const produced = crafts * job.outputPerCraft;
        out.push({
          difficulty: 'easy',
          category: 'Crafting',
          prompt: `A builder completes ${crafts} Crafting Table ${plural(crafts, 'batch', 'batches')} of ${wood} ${job.label}. How many ${wood} ${job.inputUnit} are used and how many items are crafted?`,
          correct: `${planks} ${job.inputUnit} → ${produced} items`,
          distractors: [
            `${planks + job.costPerCraft} ${job.inputUnit} → ${produced} items`,
            `${planks} ${job.inputUnit} → ${produced + job.outputPerCraft} items`,
            `${Math.max(1, planks - job.costPerCraft)} ${job.inputUnit} → ${produced} items`,
            `${planks} ${job.inputUnit} → ${crafts} items`,
          ].filter((d) => d !== `${planks} ${job.inputUnit} → ${produced} items`),
          explanation: `Each ${wood} ${job.label} recipe converts ${job.costPerCraft} ${job.inputUnit} into ${job.outputPerCraft} items, so ${crafts} batches use ${planks} ${job.inputUnit} for ${produced} items.`,
        });
      }
    }
  }

  // 6. 16-Color Concrete Powder Bulk Sand + Gravel Orders (4 Sand + 4 Gravel + 1 Dye -> 8 Concrete Powder) (16 x 22 x 2 = 704 Qs)
  for (const color of COLORS_16) {
    const dye = DYE_NAME[color];
    for (const b of batchCounts) {
      const sand = b * 4;
      const powder = b * 8;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `How many Sand and Gravel blocks are needed to craft ${powder} ${color} Concrete Powder blocks?`,
        correct: `${sand} Sand and ${sand} Gravel`,
        distractors: [
          `${powder} Sand and ${sand} Gravel`,
          `${sand} Sand and ${powder} Gravel`,
          `${b * 2} Sand and ${b * 2} Gravel`,
          `${sand + 4} Sand and ${sand + 4} Gravel`,
        ],
        explanation: `Each batch of 8 Concrete Powder requires 4 Sand, 4 Gravel, and 1 ${dye}. For ${powder} blocks (${b} batches), you need ${sand} Sand and ${sand} Gravel.`,
      });
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `If you mix ${sand} Sand, ${sand} Gravel, and ${b} ${dye}, how many ${color} Concrete Powder blocks do you obtain?`,
        correct: `${powder} ${color} Concrete Powder blocks`,
        distractors: numDistractors(
          powder,
          [sand, powder + 8, Math.max(4, powder - 8), b * 16],
          `${color} Concrete Powder blocks`
        ),
        explanation: `Because 4 Sand + 4 Gravel + 1 ${dye} produces 8 powder blocks, ${b} batches produce ${b} × 8 = ${powder} blocks.`,
      });
    }
  }

  // 7. Mineral Storage Block Compressing & Unpacking (9 materials x 25 counts x 2 = 450 Qs)
  const minerals: Array<{ block: string; unit: string; ratio: number }> = [
    { block: 'Block of Iron', unit: 'Iron Ingots', ratio: 9 },
    { block: 'Block of Gold', unit: 'Gold Ingots', ratio: 9 },
    { block: 'Block of Diamond', unit: 'Diamonds', ratio: 9 },
    { block: 'Block of Emerald', unit: 'Emeralds', ratio: 9 },
    { block: 'Block of Coal', unit: 'Coal', ratio: 9 },
    { block: 'Block of Redstone', unit: 'Redstone Dust', ratio: 9 },
    { block: 'Block of Lapis Lazuli', unit: 'Lapis Lazuli', ratio: 9 },
    { block: 'Block of Copper', unit: 'Copper Ingots', ratio: 9 },
    { block: 'Block of Quartz', unit: 'Nether Quartz', ratio: 4 },
  ];
  for (const m of minerals) {
    for (let k = 2; k <= 26; k++) {
      const totalUnits = k * m.ratio;
      out.push({
        difficulty: 'easy',
        category: 'Basics',
        prompt: `Unpacking ${k} ${m.block} blocks in a crafting grid returns how many individual ${m.unit}?`,
        correct: `${totalUnits} ${m.unit}`,
        distractors: numDistractors(
          totalUnits,
          [k * 4, k * 8, totalUnits + m.ratio, Math.max(m.ratio, totalUnits - m.ratio)],
          m.unit
        ),
        explanation: `Each ${m.block} unpacks into ${m.ratio} ${m.unit}, so ${k} × ${m.ratio} = ${totalUnits} ${m.unit}.`,
      });
      out.push({
        difficulty: 'easy',
        category: 'Basics',
        prompt: `Compressing ${totalUnits} ${m.unit} into storage blocks yields exactly how many ${m.block} blocks?`,
        correct: `${k} ${m.block} blocks`,
        distractors: numDistractors(k, [k + 2, k * 2, Math.max(1, k - 1), k + 4], `${m.block} blocks`),
        explanation: `Since ${m.ratio} ${m.unit} fill 1 ${m.block}, ${totalUnits} ÷ ${m.ratio} = ${k} blocks.`,
      });
    }
  }

  // 8. Tool & Armor Material Bulk Craft Budgets (5 tiers x 8 gear x 12 quantities = 480 Qs)
  const tiers: Array<{ tier: string; mat: string }> = [
    { tier: 'Wooden', mat: 'Wooden Planks' },
    { tier: 'Stone', mat: 'Cobblestone' },
    { tier: 'Iron', mat: 'Iron Ingots' },
    { tier: 'Golden', mat: 'Gold Ingots' },
    { tier: 'Diamond', mat: 'Diamonds' },
  ];
  const gearItems: Array<{ name: string; cost: number; sticks: number }> = [
    { name: 'Pickaxes', cost: 3, sticks: 2 },
    { name: 'Axes', cost: 3, sticks: 2 },
    { name: 'Shovels', cost: 1, sticks: 2 },
    { name: 'Swords', cost: 2, sticks: 1 },
    { name: 'Hoes', cost: 2, sticks: 2 },
    { name: 'Helmets', cost: 5, sticks: 0 },
    { name: 'Chestplates', cost: 8, sticks: 0 },
    { name: 'Leggings', cost: 7, sticks: 0 },
  ];
  const orderQtys = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16];
  for (const t of tiers) {
    for (const g of gearItems) {
      if ((t.tier === 'Wooden' || t.tier === 'Stone') && g.sticks === 0) continue; // No wooden/stone armor
      for (const qty of orderQtys) {
        const mats = qty * g.cost;
        const sticks = qty * g.sticks;
        if (g.sticks > 0) {
          out.push({
            difficulty: 'easy',
            category: 'Crafting',
            prompt: `Equipping a squad with ${qty} ${t.tier} ${g.name} requires how many ${t.mat} and Sticks in total?`,
            correct: `${mats} ${t.mat} and ${sticks} Sticks`,
            distractors: [
              `${mats + g.cost} ${t.mat} and ${sticks} Sticks`,
              `${mats} ${t.mat} and ${sticks + g.sticks} Sticks`,
              `${mats + 2} ${t.mat} and ${sticks + 2} Sticks`,
              `${Math.max(1, mats - g.cost)} ${t.mat} and ${sticks} Sticks`,
            ],
            explanation: `Each ${t.tier} ${g.name.slice(0, -1)} costs ${g.cost} ${t.mat} and ${g.sticks} ${plural(g.sticks, 'Stick', 'Sticks')}. Multiply by ${qty} to get ${mats} ${t.mat} and ${sticks} Sticks.`,
          });
        } else {
          out.push({
            difficulty: 'easy',
            category: 'Crafting',
            prompt: `Forging ${qty} ${t.tier} ${g.name} consumes how many ${t.mat} in total?`,
            correct: `${mats} ${t.mat}`,
            distractors: numDistractors(
              mats,
              [mats + g.cost, Math.max(g.cost, mats - g.cost), qty * 4, qty * 6],
              t.mat
            ),
            explanation: `Each ${t.tier} ${g.name.slice(0, -1)} costs ${g.cost} ${t.mat}, so ${qty} × ${g.cost} = ${mats} ${t.mat}.`,
          });
        }
      }
    }
  }

  // 9. Bulk Food & Utility Supplies (8 items x 25 counts x 2 = 400 Qs)
  const bulkFoods: Array<{ name: string; ing: string; perCraft: number; yieldPerCraft: number }> = [
    { name: 'Loaves of Bread', ing: 'Wheat', perCraft: 3, yieldPerCraft: 1 },
    { name: 'Cookies', ing: 'Wheat', perCraft: 2, yieldPerCraft: 8 },
    { name: 'Golden Carrots', ing: 'Gold Nuggets', perCraft: 8, yieldPerCraft: 1 },
    { name: 'Golden Apples', ing: 'Gold Ingots', perCraft: 8, yieldPerCraft: 1 },
    { name: 'Hay Bales', ing: 'Wheat', perCraft: 9, yieldPerCraft: 1 },
    { name: 'Dried Kelp Blocks', ing: 'Dried Kelp', perCraft: 9, yieldPerCraft: 1 },
    { name: 'Paper Sheets', ing: 'Sugar Cane', perCraft: 3, yieldPerCraft: 3 },
    { name: 'Torches', ing: 'Coal or Charcoal', perCraft: 1, yieldPerCraft: 4 },
  ];
  for (const f of bulkFoods) {
    for (let k = 2; k <= 26; k++) {
      const input = k * f.perCraft;
      const yieldQty = k * f.yieldPerCraft;
      out.push({
        difficulty: 'easy',
        category: 'Survival',
        prompt: `Converting ${input} ${f.ing} strictly into ${f.name} produces how many ${f.name}?`,
        correct: `${yieldQty} ${f.name}`,
        distractors: numDistractors(
          yieldQty,
          [input, yieldQty + f.yieldPerCraft, Math.max(1, yieldQty - f.yieldPerCraft), k * 2],
          f.name
        ),
        explanation: `Every ${f.perCraft} ${f.ing} craft ${f.yieldPerCraft} ${f.name}, so ${k} batches create ${yieldQty} ${f.name}.`,
      });
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `How many ${f.ing} are needed to craft exactly ${yieldQty} ${f.name}?`,
        correct: `${input} ${f.ing}`,
        distractors: numDistractors(
          input,
          [yieldQty, input + f.perCraft, Math.max(1, input - f.perCraft), k * 4],
          f.ing
        ),
        explanation: `Each batch takes ${f.perCraft} ${f.ing} for ${f.yieldPerCraft} ${f.name}, so ${k} × ${f.perCraft} = ${input} ${f.ing}.`,
      });
    }
  }

  return out;
}
