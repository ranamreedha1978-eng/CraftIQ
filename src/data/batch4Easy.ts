import type { QuestionCategory } from '../types/game';

export interface RawBatch4Candidate {
  difficulty: 'easy' | 'normal' | 'hard';
  category: QuestionCategory;
  prompt: string;
  correct: string;
  distractors: string[];
  explanation: string;
}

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

function uniqueNumericDistractors(correctNum: number, candidates: number[], unit: string): string[] {
  const out: string[] = [];
  const seen = new Set<number>([correctNum]);
  for (const val of candidates) {
    if (val >= 0 && !seen.has(val)) {
      seen.add(val);
      out.push(`${val} ${unit}`.trim());
    }
    if (out.length >= 4) break;
  }
  let bump = 1;
  while (out.length < 4) {
    const alt = correctNum + bump * 2;
    if (!seen.has(alt)) {
      seen.add(alt);
      out.push(`${alt} ${unit}`.trim());
    }
    bump++;
  }
  return out;
}

export function buildBatch4EasyCandidates(): RawBatch4Candidate[] {
  const out: RawBatch4Candidate[] = [];

  // 1. Item Stack Sizes & Multi-Slot Inventory Capacities (~80 Easy Qs)
  const STACK_ITEMS: Array<{ name: string; stack: 1 | 16 | 64; note: string }> = [
    { name: 'Ender Pearl', stack: 16, note: 'Ender Pearls cap at 16 per slot' },
    { name: 'Snowball', stack: 16, note: 'Snowballs stack up to 16' },
    { name: 'Chicken Egg', stack: 16, note: 'Eggs stack up to 16' },
    { name: 'Honey Bottle', stack: 16, note: 'Honey Bottles stack up to 16 (unlike Potions!)' },
    { name: 'Empty Bucket', stack: 16, note: 'Empty Buckets stack up to 16' },
    { name: 'Armor Stand', stack: 16, note: 'Armor Stands stack up to 16' },
    { name: 'Oak Hanging Sign', stack: 16, note: 'Signs & Hanging Signs stack up to 16' },
    { name: 'White Banner', stack: 16, note: 'Banners stack up to 16' },
    { name: 'Written Book', stack: 16, note: 'Written Books stack up to 16' },
    { name: 'Water Bucket', stack: 1, note: 'Filled Buckets do NOT stack (max 1 per slot)' },
    { name: 'Lava Bucket', stack: 1, note: 'Filled Buckets stack to 1' },
    { name: 'Totem of Undying', stack: 1, note: 'Totems take 1 slot each (non-stackable)' },
    { name: 'Saddle', stack: 1, note: 'Saddles are non-stackable (1 per slot)' },
    { name: 'Shulker Box', stack: 1, note: 'Shulker Boxes cannot stack (1 per slot)' },
    { name: 'Elytra', stack: 1, note: 'Elytra wings are non-stackable' },
    { name: 'Spyglass', stack: 1, note: 'Spyglasses occupy 1 slot each' },
    { name: 'Wind Charge', stack: 64, note: 'Wind Charges stack all the way to 64!' },
    { name: 'Torch', stack: 64, note: 'Torches stack up to 64' },
    { name: 'Golden Carrot', stack: 64, note: 'Golden Carrots stack up to 64' },
    { name: 'Ladder', stack: 64, note: 'Ladders stack up to 64' },
    { name: 'Compass', stack: 64, note: 'Compasses stack up to 64' },
    { name: 'Clock', stack: 64, note: 'Clocks stack up to 64' },
    { name: 'Glass Bottle', stack: 64, note: 'Empty Glass Bottles stack up to 64' },
    { name: 'Cake', stack: 1, note: 'Cakes do NOT stack in modern Java Edition (1 per slot)' },
  ];
  for (const item of STACK_ITEMS) {
    out.push({
      difficulty: 'easy',
      category: 'Basics',
      prompt: `How many ${item.name} items fit inside a single standard Minecraft inventory slot?`,
      correct: `${item.stack} per slot`,
      distractors: [`${item.stack === 64 ? 16 : 64} per slot`, `${item.stack === 1 ? 8 : 32} per slot`, `${item.stack === 1 ? 4 : 1} per slot`],
      explanation: item.note,
    });
    if (item.stack >= 16) {
      for (const slots of [2, 3, 5]) {
        const total = slots * item.stack;
        out.push({
          difficulty: 'easy',
          category: 'Basics',
          prompt: `If you fill ${slots} inventory slots completely with ${item.name}s (${item.stack} max stack), how many total ${item.name}s are you carrying?`,
          correct: `${total} ${item.name}s`,
          distractors: uniqueNumericDistractors(
            total,
            [slots * (item.stack === 64 ? 16 : 64), total + item.stack, Math.max(8, total - item.stack), slots * 8],
            `${item.name}s`
          ),
          explanation: `${slots} slots × ${item.stack} per slot = ${total} ${item.name}s.`,
        });
      }
    }
  }

  // 2. 16-Color Wool, Carpet & Bed Batch Math (~224 Easy Qs)
  for (const color of COLORS_16) {
    for (const batches of [2, 4, 6, 8, 10]) {
      const carpOut = batches * 3;
      const woolNeed = batches * 2;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Crafting ${carpOut} ${color} Carpets (2 ${color} Wool → 3 Carpets) requires how many ${color} Wool blocks?`,
        correct: `${woolNeed} ${color} Wool`,
        distractors: uniqueNumericDistractors(woolNeed, [carpOut, batches, woolNeed + 2, woolNeed * 2], `${color} Wool`),
        explanation: `${batches} batches × 2 ${color} Wool = ${woolNeed} ${color} Wool blocks.`,
      });
    }
    for (const beds of [2, 3, 4, 5, 6, 8, 10, 12]) {
      const woolForBeds = beds * 3;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `How many ${color} Wool blocks are needed to craft ${beds} matching ${color} Beds?`,
        correct: `${woolForBeds} ${color} Wool`,
        distractors: uniqueNumericDistractors(woolForBeds, [beds * 2, beds * 4, woolForBeds + 3, beds], `${color} Wool`),
        explanation: `1 Bed uses 3 matching Wool + 3 Planks, so ${beds} Beds take ${woolForBeds} ${color} Wool.`,
      });
    }
  }

  // 3. 11 Wood Types: Buttons, Pressure Plates, Fence Gates, Sticks & Slabs (~440 Easy Qs)
  const WOOD_MINI_RECIPES: Array<{ label: string; planksPerCraft: number; outPerCraft: number; unit: string }> = [
    { label: 'Wooden Buttons', planksPerCraft: 1, outPerCraft: 1, unit: 'Buttons' },
    { label: 'Pressure Plates', planksPerCraft: 2, outPerCraft: 1, unit: 'Pressure Plates' },
    { label: 'Fence Gates (planks part)', planksPerCraft: 2, outPerCraft: 1, unit: 'Fence Gates' },
    { label: 'Sticks', planksPerCraft: 2, outPerCraft: 4, unit: 'Sticks' },
    { label: 'Slabs', planksPerCraft: 3, outPerCraft: 6, unit: 'Slabs' },
  ];
  for (const wood of WOODS_11) {
    for (const rec of WOOD_MINI_RECIPES) {
      for (const crafts of [2, 3, 4, 5, 6, 7, 8, 9]) {
        const planksUsed = crafts * rec.planksPerCraft;
        const outputQty = crafts * rec.outPerCraft;
        out.push({
          difficulty: 'easy',
          category: 'Crafting',
          prompt: `Using ${planksUsed} ${wood} Planks exclusively for ${wood} ${rec.label} (${rec.planksPerCraft} Plank${rec.planksPerCraft > 1 ? 's' : ''} → ${rec.outPerCraft}), how many ${wood} ${rec.unit} do you produce?`,
          correct: `${outputQty} ${rec.unit}`,
          distractors: uniqueNumericDistractors(
            outputQty,
            [planksUsed, outputQty + rec.outPerCraft, Math.max(1, outputQty - rec.outPerCraft), outputQty * 2 + 1],
            rec.unit
          ),
          explanation: `${crafts} × ${rec.outPerCraft} = ${outputQty} ${wood} ${rec.unit}.`,
        });
      }
    }
  }

  // 4. Mob Taming, Breeding & Primary Drops (~90 Easy Qs)
  const MOB_BASICS: Array<{ mob: string; food: string; drop: string; role: string }> = [
    { mob: 'Wolf', food: 'Bones (for taming) / Raw or Cooked Meat (for breeding)', drop: 'Zero meat drops (just small XP if killed)', role: 'Neutral until attacked or instructed' },
    { mob: 'Cat', food: 'Raw Cod or Raw Salmon', drop: 'String', role: 'Passive mob that scares away Creepers & Phantoms!' },
    { mob: 'Cow', food: 'Wheat', drop: 'Raw Beef and Leather', role: 'Passive farm animal' },
    { mob: 'Sheep', food: 'Wheat', drop: 'Wool and Raw Mutton', role: 'Passive mob you can shear endlessly for Wool' },
    { mob: 'Pig', food: 'Carrots, Potatoes, or Beetroots', drop: 'Raw Porkchop', role: 'Passive mountable animal with a Carrot on a Stick' },
    { mob: 'Chicken', food: 'Wheat, Melon, Pumpkin, or Beetroot Seeds', drop: 'Raw Chicken and Feathers', role: 'Passive mob that lays Eggs periodically' },
    { mob: 'Horse', food: 'Golden Apples or Golden Carrots (for breeding)', drop: 'Leather', role: 'Passive rideable mount' },
    { mob: 'Rabbit', food: 'Dandelions or Carrots', drop: 'Rabbit Hide, Raw Rabbit, and rare Rabbit Foot', role: 'Passive leaping creature' },
    { mob: 'Bee', food: 'Any Flower (like Dandelion or Poppy)', drop: 'Nothing on death (drops XP)', role: 'Neutral mob that pollinates crops & fills Beehives with Honey' },
    { mob: 'Axolotl', food: 'Bucket of Tropical Fish', drop: 'XP only', role: 'Passive aquatic ally that hunts Guardians & Drowned' },
    { mob: 'Turtle', food: 'Seagrass', drop: 'Seagrass (or Scute only when babies grow up!)', role: 'Passive coastal mob laying Eggs on Sand' },
    { mob: 'Fox', food: 'Sweet Berries or Glow Berries', drop: 'Whatever item it held in its mouth', role: 'Passive nocturnal mob that sleeps during the day' },
    { mob: 'Panda', food: 'Bamboo', drop: 'Bamboo', role: 'Neutral mob spawning inside Bamboo Jungles' },
    { mob: 'Armadillo', food: 'Spider Eyes', drop: 'Armadillo Scutes (when brushed with a Brush!)', role: 'Passive Savanna mob that rolls into a shell when scared' },
    { mob: 'Camel', food: 'Cactus', drop: 'Saddle (if equipped)', role: 'Passive Desert Village mount seating 2 players!' },
    { mob: 'Sniffer', food: 'Torchflower Seeds', drop: 'Moss Block or XP', role: 'Passive ancient mob hatched from Sniffer Eggs' },
    { mob: 'Llama', food: 'Hay Bales (for breeding)', drop: 'Leather', role: 'Neutral pack animal that spits at attackers' },
    { mob: 'Hoglin', food: 'Crimson Fungi', drop: 'Raw Porkchop and Leather', role: 'Hostile Nether mob afraid of Warped Fungi' },
    { mob: 'Strider', food: 'Warped Fungi', drop: 'String', role: 'Passive lava-walking Nether mount' },
    { mob: 'Goat', food: 'Wheat', drop: 'Goat Horns (when ramming hard blocks like Stone/Logs!)', role: 'Neutral mountain mob famous for giant jumps' },
  ];
  for (const m of MOB_BASICS) {
    out.push({
      difficulty: 'easy',
      category: 'Mobs',
      prompt: `Which item is used in Survival Minecraft to tame or breed a ${m.mob}?`,
      correct: m.food,
      distractors: MOB_BASICS.filter((x) => x.food !== m.food)
        .slice(0, 4)
        .map((x) => x.food),
      explanation: `${m.mob}: ${m.food}.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Mobs',
      prompt: `What main survival resource do players get from a ${m.mob}?`,
      correct: m.drop,
      distractors: MOB_BASICS.filter((x) => x.drop !== m.drop)
        .slice(0, 4)
        .map((x) => x.drop),
      explanation: `${m.mob} yields ${m.drop}.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Mobs',
      prompt: `Which description best fits how a ${m.mob} behaves in Survival?`,
      correct: m.role,
      distractors: MOB_BASICS.filter((x) => x.role !== m.role)
        .slice(0, 4)
        .map((x) => x.role),
      explanation: `${m.mob}: ${m.role}.`,
    });
  }

  // 5. 16-Color Terracotta Dyeing & Glazed Terracotta Smelting Counts (~160 Easy Qs)
  for (const color of COLORS_16) {
    for (const batches of [1, 2, 4, 6, 8]) {
      const blocks = batches * 8;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Dyeing ${blocks} plain Terracotta blocks with ${color} Dye (8 Terracotta + 1 Dye → 8 colored Terracotta) consumes how many ${color} Dyes?`,
        correct: `${batches} ${color} Dyes`,
        distractors: uniqueNumericDistractors(batches, [blocks, batches * 2, batches + 3, batches * 4], `${color} Dyes`),
        explanation: `Each batch of 8 Terracotta takes 1 Dye → ${batches} batches = ${batches} ${color} Dyes.`,
      });
    }
    for (const smelts of [8, 16, 24, 32, 64]) {
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Smelting ${smelts} ${color} Terracotta blocks inside a Furnace outputs how many ${color} Glazed Terracotta blocks?`,
        correct: `${smelts} Glazed Terracotta`,
        distractors: uniqueNumericDistractors(smelts, [smelts / 2, smelts * 2, smelts + 8, smelts + 16], 'Glazed Terracotta'),
        explanation: `Furnaces smelt Terracotta 1-for-1, producing ${smelts} ${color} Glazed Terracotta blocks.`,
      });
    }
  }

  // 6. Food Stack Crafting & Farm Harvest Ratios (~140 Easy Qs)
  const FOOD_BATCHES: Array<{ item: string; perCraft: number; ingName: string; ingPerCraft: number; explain: string }> = [
    { item: 'Loaves of Bread', perCraft: 1, ingName: 'Wheat', ingPerCraft: 3, explain: '3 Wheat craft 1 Bread' },
    { item: 'Cookies', perCraft: 8, ingName: 'Cocoa Beans', ingPerCraft: 1, explain: '2 Wheat + 1 Cocoa Bean craft 8 Cookies' },
    { item: 'Golden Carrots', perCraft: 1, ingName: 'Gold Nuggets', ingPerCraft: 8, explain: '1 Carrot + 8 Gold Nuggets craft 1 Golden Carrot' },
    { item: 'Golden Apples', perCraft: 1, ingName: 'Gold Ingots', ingPerCraft: 8, explain: '1 Apple + 8 Gold Ingots craft 1 Golden Apple' },
    { item: 'Glistering Melon Slices', perCraft: 1, ingName: 'Gold Nuggets', ingPerCraft: 8, explain: '1 Melon Slice + 8 Gold Nuggets craft 1 Glistering Melon' },
    { item: 'Pumpkin Pies', perCraft: 1, ingName: 'Eggs', ingPerCraft: 1, explain: '1 Pumpkin + 1 Sugar + 1 Egg craft 1 Pumpkin Pie' },
    { item: 'Melon Blocks', perCraft: 1, ingName: 'Melon Slices', ingPerCraft: 9, explain: '9 Melon Slices pack into 1 Melon Block' },
    { item: 'Hay Bales', perCraft: 1, ingName: 'Wheat', ingPerCraft: 9, explain: '9 Wheat pack into 1 Hay Bale' },
    { item: 'Sugar', perCraft: 1, ingName: 'Sugar Cane', ingPerCraft: 1, explain: '1 Sugar Cane crafts 1 Sugar' },
    { item: 'Honey Blocks', perCraft: 1, ingName: 'Honey Bottles', ingPerCraft: 4, explain: '4 Honey Bottles combine into 1 Honey Block' },
    { item: 'Beetroot Soup', perCraft: 1, ingName: 'Beetroots', ingPerCraft: 6, explain: '6 Beetroots + 1 Bowl craft 1 Beetroot Soup' },
  ];
  for (const fb of FOOD_BATCHES) {
    for (let crafts = 2; crafts <= 13; crafts++) {
      const ingTotal = crafts * fb.ingPerCraft;
      const itemTotal = crafts * fb.perCraft;
      out.push({
        difficulty: 'easy',
        category: 'Survival',
        prompt: `How many ${fb.ingName} are required to craft ${itemTotal} ${fb.item}?`,
        correct: `${ingTotal} ${fb.ingName}`,
        distractors: uniqueNumericDistractors(ingTotal, [crafts, ingTotal + fb.ingPerCraft, Math.max(1, ingTotal - fb.ingPerCraft), ingTotal * 2], fb.ingName),
        explanation: `${fb.explain} → ${crafts} crafts × ${fb.ingPerCraft} = ${ingTotal} ${fb.ingName}.`,
      });
    }
  }

  // 7. Stone-Family Walls, Stairs & Stonecutter Crafting Math (~320 Easy Qs)
  const STONE_BLOCKS = [
    'Cobblestone',
    'Stone Bricks',
    'Mossy Cobblestone',
    'Mossy Stone Bricks',
    'Cobbled Deepslate',
    'Deepslate Bricks',
    'Deepslate Tiles',
    'Blackstone',
    'Polished Blackstone',
    'Polished Blackstone Bricks',
    'Sandstone',
    'Red Sandstone',
    'Prismarine',
    'Nether Bricks',
    'Red Nether Bricks',
    'Mud Bricks',
  ] as const;
  for (const sb of STONE_BLOCKS) {
    for (const batches of [2, 3, 4, 5, 6, 7, 8, 9, 10]) {
      const walls = batches * 6;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Crafting ${batches} batches of ${sb} Walls on a Crafting Table (6 blocks → 6 Walls per batch) uses how many ${sb} blocks total?`,
        correct: `${walls} ${sb}`,
        distractors: uniqueNumericDistractors(walls, [batches * 4, batches * 3, walls + 6, walls + 12], sb),
        explanation: `${batches} × 6 = ${walls} ${sb} blocks.`,
      });
      const tableStairs = batches * 4;
      const stoneStairBlocks = batches * 6;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `If you craft ${sb} Stairs on a Crafting Table using ${stoneStairBlocks} ${sb} blocks (6 blocks → 4 Stairs), how many Stairs do you get?`,
        correct: `${tableStairs} ${sb} Stairs`,
        distractors: uniqueNumericDistractors(tableStairs, [stoneStairBlocks, tableStairs + 4, Math.max(2, tableStairs - 4), tableStairs * 2], `${sb} Stairs`),
        explanation: `Crafting Table gives 4 Stairs per 6 blocks: ${batches} × 4 = ${tableStairs} ${sb} Stairs (a Stonecutter would give ${stoneStairBlocks}!).`,
      });
    }
  }

  // 8. Lighting, Torches, Lanterns, Candles & Glowstone Math (~230 Easy Qs)
  for (let torches = 1; torches <= 16; torches++) {
    const nuggets = torches * 8;
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Turning ${torches} Torches into regular Lanterns (1 Torch + 8 Iron Nuggets each) consumes how many Iron Nuggets?`,
      correct: `${nuggets} Iron Nuggets`,
      distractors: uniqueNumericDistractors(nuggets, [torches * 4, torches * 9, nuggets + 8, Math.max(4, nuggets - 8)], 'Iron Nuggets'),
      explanation: `${torches} Lanterns × 8 Iron Nuggets = ${nuggets} Iron Nuggets.`,
    });
    const soulNuggets = torches * 8;
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Forging ${torches} Soul Lanterns (1 Soul Torch + 8 Iron Nuggets each) consumes how many Iron Nuggets?`,
      correct: `${soulNuggets} Iron Nuggets`,
      distractors: uniqueNumericDistractors(soulNuggets, [torches * 6, torches * 9, soulNuggets + 8, soulNuggets + 16], 'Iron Nuggets'),
      explanation: `${torches} Soul Lanterns × 8 Iron Nuggets = ${soulNuggets} Iron Nuggets.`,
    });
  }
  for (const color of COLORS_16) {
    for (const candles of [4, 8, 12, 16, 24, 32]) {
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Crafting ${candles} plain Candles (1 Honeycomb + 1 String each) and dyeing all of them ${color} uses how many Honeycombs total?`,
        correct: `${candles} Honeycombs`,
        distractors: uniqueNumericDistractors(candles, [candles / 2, candles * 2, candles + 4, candles + 8], 'Honeycombs'),
        explanation: `Each Candle costs 1 Honeycomb + 1 String, so ${candles} ${color} Candles take ${candles} Honeycombs.`,
      });
    }
  }
  for (let lamps = 2; lamps <= 25; lamps++) {
    const redstone = lamps * 4;
    const dustForGlow = lamps * 4;
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Crafting ${lamps} Redstone Lamps (1 Glowstone + 4 Redstone Dust each) uses how much Redstone Dust?`,
      correct: `${redstone} Redstone Dust`,
      distractors: uniqueNumericDistractors(redstone, [lamps, lamps * 2, redstone + 4, redstone + 8], 'Redstone Dust'),
      explanation: `${lamps} Redstone Lamps × 4 Redstone Dust = ${redstone} Redstone Dust.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `If you craft ${lamps} Glowstone blocks from scratch (4 Glowstone Dust per block), how much Glowstone Dust do you need?`,
      correct: `${dustForGlow} Glowstone Dust`,
      distractors: uniqueNumericDistractors(dustForGlow, [lamps * 2, lamps * 9, dustForGlow + 4, dustForGlow + 8], 'Glowstone Dust'),
      explanation: `4 Glowstone Dust crafts 1 Glowstone block → ${lamps} × 4 = ${dustForGlow} Glowstone Dust.`,
    });
  }

  // 9. Torch Batch Yields & 9-Block Storage Conversions (~80 Easy Qs)
  for (let coal = 4; coal <= 48; coal += 2) {
    const torches = coal * 4;
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Crafting all ${coal} pieces of Charcoal with ${coal} Sticks yields how many regular Torches (1 Charcoal + 1 Stick → 4 Torches)?`,
      correct: `${torches} Torches`,
      distractors: uniqueNumericDistractors(torches, [coal, coal * 2, torches + 8, torches + 16], 'Torches'),
      explanation: `${coal} × 4 = ${torches} Torches.`,
    });
  }
  const COMPACT_9: Array<[string, string, string]> = [
    ['Raw Iron Blocks', 'Raw Iron', '9 Raw Iron per block'],
    ['Raw Copper Blocks', 'Raw Copper', '9 Raw Copper per block'],
    ['Raw Gold Blocks', 'Raw Gold', '9 Raw Gold per block'],
    ['Bone Blocks', 'Bone Meal', '9 Bone Meal per Bone Block'],
    ['Dried Kelp Blocks', 'Dried Kelp', '9 Dried Kelp per block'],
    ['Coal Blocks', 'Coal', '9 Coal per Coal Block'],
  ];
  for (const [blockName, itemName, exp] of COMPACT_9) {
    for (const blocks of [2, 3, 4, 5, 6, 7, 8, 9, 10, 12]) {
      const total = blocks * 9;
      out.push({
        difficulty: 'easy',
        category: 'Basics',
        prompt: `How many ${itemName} items are stored inside ${blocks} ${blockName}?`,
        correct: `${total} ${itemName}`,
        distractors: uniqueNumericDistractors(total, [blocks * 4, blocks * 8, total + 9, Math.max(3, total - 9)], itemName),
        explanation: `${exp} → ${blocks} × 9 = ${total} ${itemName}.`,
      });
    }
  }

  return out;
}
