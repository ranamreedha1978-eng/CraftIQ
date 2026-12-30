import type { QuestionCategory } from '../types/game';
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
      out.push(`${v} ${unit}`.trim());
    }
    if (out.length >= 4) break;
  }
  let bump = 1;
  while (out.length < 4) {
    const candidate = correctVal + bump * 2;
    if (!seen.has(candidate)) {
      seen.add(candidate);
      out.push(`${candidate} ${unit}`.trim());
    }
    bump++;
  }
  return out;
}

export function buildBatch5EasyCandidates(): RawBatch4Candidate[] {
  const out: RawBatch4Candidate[] = [];

  // 1. 16-Color Stained Glass Pane Crafting Yield (6 Stained Glass -> 16 Panes) (16 × 12 = 192 Qs)
  for (const color of COLORS_16) {
    for (const batches of [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24]) {
      const panes = batches * 16;
      const glassUsed = batches * 6;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `How many ${color} Stained Glass Panes are crafted from ${glassUsed} ${color} Stained Glass blocks?`,
        correct: `${panes} ${color} Stained Glass Panes`,
        distractors: numDistractors(
          panes,
          [glassUsed, batches * 8, panes + 16, Math.max(4, panes - 8)],
          `${color} Stained Glass Panes`
        ),
        explanation: `6 Stained Glass blocks yield 16 Panes on a Crafting Table, so ${batches} × 16 = ${panes}.`,
      });
    }
  }

  // 2. 16-Color Glazed Terracotta Smelting Output (1 Colored Terracotta -> 1 Glazed Terracotta) (16 × 9 = 144 Qs)
  for (const color of COLORS_16) {
    for (const qty of [4, 8, 12, 16, 24, 32, 48, 64, 128]) {
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Smelting ${qty} ${color} Terracotta blocks inside a Furnace produces how many ${color} Glazed Terracotta blocks?`,
        correct: `${qty} ${color} Glazed Terracotta blocks`,
        distractors: numDistractors(
          qty,
          [qty * 2, Math.max(1, Math.floor(qty / 2)), qty + 8, qty + 16],
          `${color} Glazed Terracotta blocks`
        ),
        explanation: `Terracotta smelts at a 1-to-1 ratio into Glazed Terracotta, returning ${qty} blocks.`,
      });
    }
  }

  // 3. 16-Color Carpet Budgets (2 Colored Wool -> 3 Carpets) (16 × 10 = 160 Qs)
  for (const color of COLORS_16) {
    for (const crafts of [1, 2, 3, 4, 5, 6, 8, 10, 12, 16]) {
      const woolUsed = crafts * 2;
      const carpets = crafts * 3;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Crafting ${woolUsed} ${color} Wool blocks into carpets yields how many ${color} Carpets?`,
        correct: `${carpets} ${color} Carpets`,
        distractors: numDistractors(
          carpets,
          [woolUsed, crafts * 4, carpets + 3, Math.max(1, carpets - 3)],
          `${color} Carpets`
        ),
        explanation: `2 matching Wool blocks craft 3 Carpets, so ${crafts} × 3 = ${carpets} ${color} Carpets.`,
      });
    }
  }

  // 4. 11 Wood Types Architectural Crafting Batches (Fences, Trapdoors, Signs, Pressure Plates, Buttons) (~550 Qs)
  const WOOD_RECIPES: Array<{
    itemPlural: string;
    planksPerBatch: number;
    outPerBatch: number;
    batches: number[];
    desc: string;
  }> = [
    { itemPlural: 'Fences', planksPerBatch: 4, outPerBatch: 3, batches: [2, 3, 4, 5, 6, 8, 10, 12, 16], desc: '4 Planks + 2 Sticks = 3 Fences' },
    { itemPlural: 'Trapdoors', planksPerBatch: 6, outPerBatch: 2, batches: [2, 3, 4, 5, 6, 8, 10, 12, 16], desc: '6 Planks = 2 Trapdoors' },
    { itemPlural: 'Signs', planksPerBatch: 6, outPerBatch: 3, batches: [2, 3, 4, 5, 6, 8, 10, 12, 16], desc: '6 Planks + 1 Stick = 3 Signs' },
    { itemPlural: 'Pressure Plates', planksPerBatch: 2, outPerBatch: 1, batches: [2, 4, 6, 8, 10, 12, 16], desc: '2 Planks = 1 Pressure Plate' },
    { itemPlural: 'Doors', planksPerBatch: 6, outPerBatch: 3, batches: [2, 3, 4, 5, 6, 8, 10, 12, 16], desc: '6 Planks = 3 Doors' },
  ];
  for (const wood of WOODS_11) {
    for (const rec of WOOD_RECIPES) {
      for (const b of rec.batches) {
        const planks = b * rec.planksPerBatch;
        const resultCount = b * rec.outPerBatch;
        out.push({
          difficulty: 'easy',
          category: 'Crafting',
          prompt: `Using ${planks} ${wood} Planks (plus any required Sticks) to craft ${wood} ${rec.itemPlural} produces how many ${wood} ${rec.itemPlural}?`,
          correct: `${resultCount} ${wood} ${rec.itemPlural}`,
          distractors: numDistractors(
            resultCount,
            [planks, resultCount + rec.outPerBatch, b * 4, Math.max(1, resultCount - rec.outPerBatch)],
            `${wood} ${rec.itemPlural}`
          ),
          explanation: `${rec.desc}, so ${b} recipes yield ${resultCount} ${wood} ${rec.itemPlural}.`,
        });
      }
    }
  }

  // 5. Beginner Furnace Fuel Item Counts (Coal=8, Charcoal=8, Blaze Rod=12, Kelp Block=20, Coal Block=80, Lava Bucket=100) (~180 Qs)
  const EASY_FUELS: Array<{ fuel: string; singular: string; itemsEach: number; counts: number[] }> = [
    { fuel: 'pieces of Coal', singular: 'piece of Coal', itemsEach: 8, counts: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 20] },
    { fuel: 'pieces of Charcoal', singular: 'piece of Charcoal', itemsEach: 8, counts: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 20] },
    { fuel: 'Blaze Rods', singular: 'Blaze Rod', itemsEach: 12, counts: [2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { fuel: 'Dried Kelp Blocks', singular: 'Dried Kelp Block', itemsEach: 20, counts: [2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { fuel: 'Blocks of Coal', singular: 'Block of Coal', itemsEach: 80, counts: [2, 3, 4, 5, 6, 8, 10, 12] },
    { fuel: 'Lava Buckets', singular: 'Lava Bucket', itemsEach: 100, counts: [2, 3, 4, 5, 6, 8, 10, 12] },
  ];
  for (const ef of EASY_FUELS) {
    for (const c of ef.counts) {
      const smelted = c * ef.itemsEach;
      out.push({
        difficulty: 'easy',
        category: 'Basics',
        prompt: `How many total items can ${c} ${ef.fuel} smelt inside a standard Furnace (${ef.itemsEach} items per ${ef.singular})?`,
        correct: `${smelted} items`,
        distractors: numDistractors(
          smelted,
          [smelted + ef.itemsEach, Math.max(4, smelted - ef.itemsEach), c * 4, smelted * 2],
          'items'
        ),
        explanation: `${c} × ${ef.itemsEach} items = ${smelted} total items smelted.`,
      });
    }
  }

  // 6. Chest, Barrel & Shulker Box Slot & Item Capacity Matrix (27 & 54 slots × 64-stack / 16-stack) (~160 Qs)
  const CONTAINERS_5: Array<{ label: string; singular: string; slots: number }> = [
    { label: 'Single Chests', singular: 'Single Chest', slots: 27 },
    { label: 'Double Chests', singular: 'Double Chest', slots: 54 },
    { label: 'Barrels', singular: 'Barrel', slots: 27 },
    { label: 'Shulker Boxes', singular: 'Shulker Box', slots: 27 },
    { label: 'Hoppers', singular: 'Hopper', slots: 5 },
    { label: 'Dispensers', singular: 'Dispenser', slots: 9 },
  ];
  for (const ct of CONTAINERS_5) {
    for (const count of [2, 3, 4, 5, 6, 8, 10, 12]) {
      const totalSlots = count * ct.slots;
      const items64 = totalSlots * 64;
      const items16 = totalSlots * 16;
      out.push({
        difficulty: 'easy',
        category: 'Basics',
        prompt: `How many total storage slots do ${count} ${ct.label} provide (${ct.slots} slots each)?`,
        correct: `${totalSlots} slots`,
        distractors: numDistractors(totalSlots, [totalSlots + ct.slots, Math.max(5, totalSlots - ct.slots), count * 18, totalSlots * 2], 'slots'),
        explanation: `${count} ${ct.label} × ${ct.slots} slots = ${totalSlots} storage slots.`,
      });
      out.push({
        difficulty: 'easy',
        category: 'Basics',
        prompt: `Completely filling ${count} ${ct.label} with 64-stackable blocks (such as Cobblestone) stores how many total blocks?`,
        correct: `${items64.toLocaleString()} blocks`,
        distractors: [
          `${items16.toLocaleString()} blocks`,
          `${(items64 + ct.slots * 64).toLocaleString()} blocks`,
          `${Math.max(64, items64 - ct.slots * 64).toLocaleString()} blocks`,
          `${(totalSlots * 32).toLocaleString()} blocks`,
        ].filter((d) => d !== `${items64.toLocaleString()} blocks`),
        explanation: `${totalSlots} total slots × 64 blocks per slot = ${items64.toLocaleString()} blocks.`,
      });
    }
  }

  // 7. Book, Bookshelf & Lantern Crafting Material Math (~180 Qs)
  for (const qty of [2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 20, 24, 30, 32]) {
    const paperForBooks = qty * 3;
    const planksForBookshelves = qty * 6;
    const booksForBookshelves = qty * 3;
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Crafting ${qty} Books (3 Paper + 1 Leather per Book) requires how many sheets of Paper?`,
      correct: `${paperForBooks} Paper`,
      distractors: numDistractors(paperForBooks, [qty, qty * 2, qty * 6, paperForBooks + 6], 'Paper'),
      explanation: `Each Book requires 3 Paper, so ${qty} Books × 3 = ${paperForBooks} Paper.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Crafting ${qty} Bookshelves (6 Planks + 3 Books each) consumes how many Wooden Planks and how many Books?`,
      correct: `${planksForBookshelves} Planks and ${booksForBookshelves} Books`,
      distractors: [
        `${qty * 3} Planks and ${qty * 6} Books`,
        `${qty * 4} Planks and ${qty * 2} Books`,
        `${planksForBookshelves + 6} Planks and ${booksForBookshelves} Books`,
        `${qty * 8} Planks and ${qty * 3} Books`,
      ],
      explanation: `1 Bookshelf uses 6 Planks + 3 Books, so ${qty} Bookshelves use ${planksForBookshelves} Planks and ${booksForBookshelves} Books.`,
    });
  }

  for (const qty of [2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24]) {
    const ironNuggets = qty * 8;
    const chainNuggets = qty * 2;
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Crafting ${qty} Lanterns (8 Iron Nuggets + 1 Torch each) spends how many Iron Nuggets?`,
      correct: `${ironNuggets} Iron Nuggets`,
      distractors: numDistractors(ironNuggets, [qty * 4, qty * 9, ironNuggets + 8, Math.max(4, ironNuggets - 8)], 'Iron Nuggets'),
      explanation: `Each Lantern uses 8 Iron Nuggets surrounding 1 Torch: ${qty} × 8 = ${ironNuggets} Iron Nuggets.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Crafting ${qty} Chains (1 Iron Ingot + 2 Iron Nuggets each) uses how many Iron Nuggets alongside ${qty} Iron Ingots?`,
      correct: `${chainNuggets} Iron Nuggets`,
      distractors: numDistractors(chainNuggets, [qty, qty * 4, qty * 8, chainNuggets + 4], 'Iron Nuggets'),
      explanation: `Each Chain recipe consumes 2 Iron Nuggets and 1 Iron Ingot: ${qty} × 2 = ${chainNuggets} Iron Nuggets.`,
    });
  }

  // 8. Ice, Packed Ice, Blue Ice, Prismarine & Resin Packing Conversions (~160 Qs)
  const EXTRA_PACKS: Array<{ input: string; output: string; ratio: number; counts: number[] }> = [
    { input: 'Ice blocks', output: 'Packed Ice blocks', ratio: 9, counts: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { input: 'Packed Ice blocks', output: 'Blue Ice blocks', ratio: 9, counts: [1, 2, 3, 4, 5, 6, 8, 10] },
    { input: 'Resin Clumps', output: 'Blocks of Resin', ratio: 9, counts: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { input: 'Prismarine Shards', output: 'Prismarine blocks', ratio: 4, counts: [2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { input: 'Slimeballs', output: 'Slime Blocks', ratio: 9, counts: [2, 3, 4, 5, 6, 8, 10, 12] },
    { input: 'Honey Bottles (returned empty bottles ignored)', output: 'Honey Blocks', ratio: 4, counts: [2, 3, 4, 5, 6, 8, 10, 12] },
    { input: 'Snowballs', output: 'Snow Blocks', ratio: 4, counts: [2, 4, 5, 6, 8, 10, 12, 16, 20] },
    { input: 'Nether Quartz items', output: 'Quartz Blocks', ratio: 4, counts: [2, 3, 4, 5, 6, 8, 10, 12, 16] },
  ];
  for (const ep of EXTRA_PACKS) {
    for (const c of ep.counts) {
      const needed = c * ep.ratio;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `How many ${ep.input} must you combine in a crafting grid to make ${c} ${ep.output} (${ep.ratio} each)?`,
        correct: `${needed} ${ep.input}`,
        distractors: numDistractors(needed, [c * 4, needed + ep.ratio, Math.max(2, needed - ep.ratio), c * 6], ep.input),
        explanation: `Each block requires ${ep.ratio} ${ep.input}, so ${c} × ${ep.ratio} = ${needed}.`,
      });
    }
  }

  // 9. Modern Minecraft 1.21 Pale Garden, Armadillo, Trial Chambers & Core Beginner Q&A (~90 Qs)
  const EASY_FACT_PACK5: Array<[QuestionCategory, string, string, string[], string]> = [
    ['World & Ores', 'Which spooky Overworld forest biome added in 1.21.4 features pale gray trees, hanging Pale Moss, and the Creaking mob?', 'Pale Garden', ['Mushroom Fields', 'Mangrove Swamp', 'Cherry Grove'], 'The Pale Garden biome grows Pale Oak trees, Eyeblossoms, and Pale Hanging Moss.'],
    ['Mobs', 'Which tall wooden Overworld mob spawns at night inside the Pale Garden and freezes whenever you look directly at it?', 'The Creaking', ['The Warden', 'The Breeze', 'The Stray'], 'A Creaking only moves when no player is looking at it, and it takes zero direct damage while linked to its heart.'],
    ['Basics', 'How do you defeat a Creaking that keeps ignoring your Sword attacks in the Pale Garden?', 'Follow its orange particle trail and break its hidden Creaking Heart block inside a nearby Pale Oak tree', ['Use a Water Bucket on it', 'Feed it Bone Meal', 'Strike it only with a Wooden Hoe'], 'The Creaking cannot die directly to weapons until you destroy the linked Creaking Heart inside the trees.'],
    ['Crafting', 'Which two basic items craft a Bundle (portable inventory pouch that holds up to 64 mixed items)?', '1 String + 1 Leather', ['4 Leather + 1 Iron Ingot', '2 Rabbit Hide + 1 String', '3 Wool + 1 Stick'], 'In Java Edition 1.21.2+, a Bundle crafts from just 1 String above 1 Leather.'],
    ['Crafting', 'Which materials craft a Spyglass to zoom in on distant biomes and structures?', '2 Copper Ingots + 1 Amethyst Shard', ['2 Iron Ingots + 1 Glass Pane', '3 Gold Ingots + 1 Diamond', '2 Sticks + 1 Glowstone Dust'], 'Crafting a Spyglass takes 2 Copper Ingots and 1 Amethyst Shard arranged vertically.'],
    ['Crafting', 'Which tool lets you sweep Suspicious Sand and Suspicious Gravel gently without shattering hidden archaeology loot?', 'Brush (1 Feather + 1 Copper Ingot + 1 Stick)', ['Wooden Shovel', 'Iron Pickaxe', 'Shears'], 'Using a Brush carefully uncovers Pottery Sherds, Sniffer Eggs, or Armor Trims inside Suspicious blocks.'],
    ['Mobs', 'Which Savanna and Badlands mob curls into a blocky shell when threatened and drops Armadillo Scutes when brushed?', 'Armadillo', ['Turtle', 'Llama', 'Fox'], 'Brushing an Armadillo with a Brush collects Armadillo Scutes used to craft Wolf Armor.'],
    ['Crafting', 'How many Armadillo Scutes are required to craft 1 piece of Wolf Armor?', '6 Armadillo Scutes', ['4 Armadillo Scutes', '8 Armadillo Scutes', '5 Turtle Scutes'], '6 Armadillo Scutes arranged in a chestplate-like shape craft protective Wolf Armor.'],
    ['Survival', 'How do you repair cracked Wolf Armor directly while it is still equipped on your tamed Wolf?', 'Use Armadillo Scutes on the Wolf (or press use with Scutes in hand)', ['Feed the Wolf Cooked Beef', 'Place the Wolf in an Anvil', 'Splash it with Water'], 'Using Armadillo Scutes directly on an armored Wolf repairs its Wolf Armor durability.'],
    ['Basics', 'Which yellow or gray flower native to the Pale Garden opens at night to glow orange and closes during the day?', 'Eyeblossom', ['Torchflower', 'Pitcher Plant', 'Wither Rose'], 'Open Eyeblossoms glow softly at night in the Pale Garden and close into Closed Eyeblossoms by day.'],
    ['Crafting', 'How many Resin Clumps are combined on a Crafting Table to form 1 Block of Resin?', '9 Resin Clumps', ['4 Resin Clumps', '6 Resin Clumps', '16 Resin Clumps'], '9 Resin Clumps pack into 1 Block of Resin, which can also craft a Creaking Heart between 2 Pale Oak Logs.'],
    ['Crafting', 'What item do you receive by smelting 1 Resin Clump inside a Furnace?', '1 Resin Brick', ['1 Honeycomb', '1 Nether Brick', '1 Charcoal'], 'Smelting Resin Clumps produces Resin Bricks used for decorative Resin Brick blocks, stairs, and walls.'],
    ['Crafting', 'How do you craft a Lightning Rod to protect wooden roofs from thunderstorm fires?', '3 Copper Ingots stacked vertically', ['3 Iron Ingots', '1 Gold Ingot + 2 Sticks', '2 Amethyst Shards + 1 Copper Ingot'], '3 Copper Ingots craft a Lightning Rod that redirects nearby lightning strikes onto itself.'],
    ['Crafting', 'Which utility light block is crafted using 3 Logs, 3 Sticks, and 1 Coal or Charcoal?', 'Campfire', ['Torch', 'Lantern', 'Soul Torch'], 'Campfires gently cook up to 4 raw food items without extra fuel and calm Bees underneath beehives.'],
    ['Crafting', 'Replacing the Coal in a Campfire recipe with Soul Sand or Soul Soil crafts which blue-flame campfire?', 'Soul Campfire', ['Nether Campfire', 'Blue Lantern', 'Blaze Brazier'], 'Soul Campfires burn bright cyan-blue, deal double damage to mobs standing on top, and frighten Piglins.'],
    ['Survival', 'Which friendly floating blue mob collects dropped items matching whatever item you hand it and delivers them to you or a Note Block?', 'Allay', ['Vex', 'Phantom', 'Glow Squid'], 'Give an Allay a sample item and it flies around gathering matching dropped items without breaking blocks.'],
    ['Survival', 'Which ancient oversized passive mob is hatched from a Sniffer Egg and digs up Torchflower Seeds and Pitcher Pods?', 'Sniffer', ['Camel', 'Strider', 'Ravager'], 'Sniffers hatch from eggs discovered inside Warm Ocean Ruins and sniff out ancient seeds.'],
    ['Mobs', 'Which passive Desert village mount is tall enough for two players to ride together and can dash forward across gaps?', 'Camel', ['Donkey', 'Mule', 'Goat'], 'Two players can ride one saddled Camel, and riders sit high enough to avoid standard Zombie melee reach.'],
    ['Mobs', 'Which aquatic bucketable amphibian helps players fight Drowned and Guardians and plays dead to heal when injured?', 'Axolotl', ['Tadpole', 'Dolphin', 'Squid'], 'Scoop Axolotls with a Water Bucket; they regenerate you briefly when you finish off hostile mobs they attacked.'],
    ['Crafting', 'What is the main difference between crafting with Bamboo Blocks versus regular Oak Logs?', '1 Block of Bamboo crafts into 2 Bamboo Planks (whereas 1 Oak Log crafts into 4 Oak Planks)', ['Bamboo cannot craft slabs', 'Bamboo gives 8 planks per log', 'Bamboo requires an Iron Axe to craft'], 'Because Bamboo grows rapidly, 9 Bamboo craft 1 Block of Bamboo, which unpacks into 2 Bamboo Planks.'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of EASY_FACT_PACK5) {
    out.push({ difficulty: 'easy', category: cat, prompt, correct, distractors, explanation });
  }

  // 10. Rail Track Stacks & Fence Gate Crafts (extra cushion >1,750) (~100 Qs)
  for (const batches of [2, 3, 4, 5, 6, 8, 10, 12, 16, 20]) {
    const rails = batches * 16;
    const ironForRails = batches * 6;
    const scaff = batches * 6;
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Using ${ironForRails} Iron Ingots (plus 1 Stick per recipe) to craft standard Rails yields how many Rails?`,
      correct: `${rails} Rails`,
      distractors: numDistractors(rails, [batches * 6, batches * 8, rails + 16, Math.max(4, rails - 16)], 'Rails'),
      explanation: `6 Iron Ingots + 1 Stick craft 16 standard Rails, so ${batches} recipes produce ${rails} Rails.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Combining ${batches * 6} Bamboo and ${batches} String on a Crafting Table produces how many Scaffolding blocks?`,
      correct: `${scaff} Scaffolding`,
      distractors: numDistractors(scaff, [batches * 3, batches * 12, scaff + 6, Math.max(2, scaff - 6)], 'Scaffolding'),
      explanation: `6 Bamboo + 1 String craft 6 Scaffolding blocks: ${batches} × 6 = ${scaff}.`,
    });
  }

  // 11. 16-Color Concrete Powder Sand & Gravel Mixing (4 Sand + 4 Gravel + 1 Dye = 8 Powder) (16 × 9 = 144 Qs)
  for (const color of COLORS_16) {
    for (const batches of [2, 3, 4, 5, 6, 8, 10, 12, 16]) {
      const sandAndGravel = batches * 4;
      const totalPowder = batches * 8;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `To craft ${totalPowder} ${color} Concrete Powder blocks (${batches} recipe batches), how many Sand and how many Gravel blocks are required alongside ${batches} ${color} Dye?`,
        correct: `${sandAndGravel} Sand and ${sandAndGravel} Gravel`,
        distractors: [
          `${batches * 2} Sand and ${batches * 2} Gravel`,
          `${totalPowder} Sand and ${totalPowder} Gravel`,
          `${sandAndGravel + 4} Sand and ${sandAndGravel + 4} Gravel`,
          `${batches * 6} Sand and ${batches * 2} Gravel`,
        ],
        explanation: `Each batch of 8 Concrete Powder mixes 4 Sand, 4 Gravel, and 1 Dye: ${batches} × 4 = ${sandAndGravel} of each.`,
      });
    }
  }

  // 12. 16-Color Banner & Colored Bed Wool Budgets (16 × 10 = 160 Qs)
  for (const color of COLORS_16) {
    for (const count of [2, 3, 4, 5, 6, 8, 10, 12]) {
      const bannerWool = count * 6;
      const bedWool = count * 3;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Crafting ${count} ${color} Banners (6 ${color} Wool + 1 Stick each) consumes how many ${color} Wool blocks?`,
        correct: `${bannerWool} ${color} Wool`,
        distractors: numDistractors(bannerWool, [count * 3, count * 4, bannerWool + 6, Math.max(3, bannerWool - 6)], `${color} Wool`),
        explanation: `Each Banner uses 6 matching Wool blocks and 1 Stick: ${count} × 6 = ${bannerWool} Wool.`,
      });
      if (count <= 8) {
        out.push({
          difficulty: 'easy',
          category: 'Crafting',
          prompt: `Crafting ${count} ${color} Beds (3 ${color} Wool + 3 Wooden Planks each) consumes how many ${color} Wool blocks?`,
          correct: `${bedWool} ${color} Wool`,
          distractors: numDistractors(bedWool, [count * 6, count * 2, bedWool + 3, Math.max(1, bedWool - 3)], `${color} Wool`),
          explanation: `Each Bed requires 3 Wool and 3 Planks: ${count} × 3 = ${bedWool} ${color} Wool.`,
        });
      }
    }
  }

  // 13. Food & Farming Multi-Batch Crafting (Bread, Cookies, Golden Carrots, Golden Apples, Glistering Melons) (~160 Qs)
  const EASY_FOOD_BATCHES: Array<{ result: string; inputDesc: string; costPerUnit: number; unit: string; counts: number[] }> = [
    { result: 'loaves of Bread', inputDesc: '3 Wheat each', costPerUnit: 3, unit: 'Wheat', counts: [3, 4, 5, 6, 8, 10, 12, 16, 20, 24] },
    { result: 'Golden Carrots', inputDesc: '8 Gold Nuggets + 1 Carrot each', costPerUnit: 8, unit: 'Gold Nuggets', counts: [2, 3, 4, 5, 6, 8, 10, 12, 16, 20] },
    { result: 'Golden Apples', inputDesc: '8 Gold Ingots + 1 Apple each', costPerUnit: 8, unit: 'Gold Ingots', counts: [2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { result: 'Glistering Melon Slices', inputDesc: '8 Gold Nuggets + 1 Melon Slice each', costPerUnit: 8, unit: 'Gold Nuggets', counts: [2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { result: 'Pumpkin Pies', inputDesc: '1 Pumpkin + 1 Sugar + 1 Egg each', costPerUnit: 1, unit: 'Eggs', counts: [3, 4, 6, 8, 10, 12, 16, 20] },
  ];
  for (const fb of EASY_FOOD_BATCHES) {
    for (const c of fb.counts) {
      const totalIn = c * fb.costPerUnit;
      out.push({
        difficulty: 'easy',
        category: 'Basics',
        prompt: `Crafting ${c} ${fb.result} (${fb.inputDesc}) consumes how many ${fb.unit}?`,
        correct: `${totalIn} ${fb.unit}`,
        distractors: numDistractors(totalIn, [c * 4, totalIn + fb.costPerUnit, Math.max(1, totalIn - fb.costPerUnit), c * 2], fb.unit),
        explanation: `${c} × ${fb.costPerUnit} ${fb.unit} = ${totalIn} ${fb.unit}.`,
      });
    }
  }

  // 14. 11 Wood Types Fence Gates & Buttons (4 Sticks + 2 Planks -> 1 Gate; 1 Plank -> 1 Button) (~176 Qs)
  for (const wood of WOODS_11) {
    for (const qty of [2, 3, 4, 5, 6, 8, 10, 12]) {
      const sticksGate = qty * 4;
      const planksGate = qty * 2;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Crafting ${qty} ${wood} Fence Gates (4 Sticks + 2 ${wood} Planks each) consumes how many Sticks and Planks?`,
        correct: `${sticksGate} Sticks and ${planksGate} Planks`,
        distractors: [
          `${planksGate} Sticks and ${sticksGate} Planks`,
          `${qty * 2} Sticks and ${qty * 4} Planks`,
          `${sticksGate + 4} Sticks and ${planksGate + 2} Planks`,
          `${qty * 6} Sticks and ${qty * 2} Planks`,
        ],
        explanation: `Each Fence Gate uses 4 Sticks and 2 Planks: ${sticksGate} Sticks and ${planksGate} Planks total.`,
      });
    }
  }

  return out;
}
