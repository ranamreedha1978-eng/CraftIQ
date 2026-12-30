import type { QuestionCategory } from '../types/game';
import type { RawQuestionCandidate } from './expandedQuestionPools';

// ============================================================================
// BATCH 3 — EASY POOL (1,650+ brand-new beginner Minecraft questions)
// Appended cleanly after all 3,000 existing Easy questions (easy-0001..3000).
// ============================================================================

export function buildBatch3EasyCandidates(): RawQuestionCandidate[] {
  const out: RawQuestionCandidate[] = [];

  // 1. Beginner Biome Recognition Guide (24 iconic biomes × 3 angles = 72 Qs)
  const BIOMES_EASY: Array<{
    biome: string;
    woodOrGround: string;
    residentMob: string;
    beginnerTip: string;
  }> = [
    { biome: 'Plains', woodOrGround: 'Flat green Grass with Oak trees, Horses, and Villages', residentMob: 'Horses, Donkeys, Cows, Sheep, and Pigs', beginnerTip: 'Best flat starter biome for building your first house and Wheat farm' },
    { biome: 'Forest', woodOrGround: 'Dense Oak and Birch trees with sweet Flowers', residentMob: 'Wolves, Foxes (Bedrock/Taiga?), Cows, Pigs, and Chickens', beginnerTip: 'Great early wood supply—watch out for dark shadows under tree canopies!' },
    { biome: 'Birch Forest', woodOrGround: 'Tall white-barked Birch trees and Dandelions', residentMob: 'Bees, Sheep, Pigs, and Chickens', beginnerTip: 'Bright white Birch Logs craft clean light-colored Planks' },
    { biome: 'Dark Forest', woodOrGround: 'Thick Dark Oak canopy with giant Red & Brown Mushrooms', residentMob: 'Woodland Mansion Illagers plus daytime cave-shade hostiles', beginnerTip: 'Saplings for Dark Oak require planting 4 saplings in a 2×2 square!' },
    { biome: 'Taiga', woodOrGround: 'Spruce trees, Ferns, and Sweet Berry Bushes', residentMob: 'Wolves and Red Foxes', beginnerTip: 'Always plant 4 Spruce Saplings in a 2×2 square to grow giant mega-Spruce trees!' },
    { biome: 'Snowy Plains', woodOrGround: 'Ice lakes, Snow blocks, and occasional Igloos', residentMob: 'Strays (freezing arrows), Rabbits, and Polar Bears', beginnerTip: 'Carry Leather Boots or avoid deep Powder Snow slopes nearby' },
    { biome: 'Desert', woodOrGround: 'Endless Sand, Sandstone, Cactus, and Dead Bushes', residentMob: 'Husks (sun-immune Zombies!) and golden-fur Rabbits', beginnerTip: 'Check Desert Villages and Pyramids—never step on the center Stone Pressure Plate!' },
    { biome: 'Savanna', woodOrGround: 'Golden-olive grass, orange Acacia trees, and Llamas', residentMob: 'Wild Llamas, Horses, and Armadillos', beginnerTip: 'Armadillos spawn here—brush them with a Brush to collect Wolf Armor Scutes!' },
    { biome: 'Jungle', woodOrGround: 'Giant Jungle trees, Vines, Cocoa Beans, Melons, and Bamboo', residentMob: 'Parrots, Ocelots, and Pandas (in Bamboo areas)', beginnerTip: 'Bring Shears for Vines and Seeds to tame colorful Parrots' },
    { biome: 'Swamp', woodOrGround: 'Murky green-brown Water, Lily Pads, Blue Orchids, and Clay', residentMob: 'Slimes at night and Witches inside wooden Swamp Huts', beginnerTip: 'Check Full Moon nights here if you need Slimeballs for Sticky Pistons!' },
    { biome: 'Mangrove Swamp', woodOrGround: 'Mud blocks, dense Mangrove Roots, and hanging Propagules', residentMob: 'Warm White Frogs and Bees', beginnerTip: 'Mangrove Propagules grow hanging from leaves instead of dropping normal saplings' },
    { biome: 'Cherry Grove', woodOrGround: 'Blossom-pink Cherry trees carpeted with Pink Petals', residentMob: 'Bees, Sheep, and Pigs', beginnerTip: 'Cherry Logs craft soft pink Cherry Planks and Doors' },
    { biome: 'Badlands', woodOrGround: 'Red Sand and striped Terracotta canyons', residentMob: 'Armadillos and Bats inside surface Mineshafts', beginnerTip: 'Gold Ore spawns commonly near the surface—great spot for early Golden Apples!' },
    { biome: 'Mushroom Fields', woodOrGround: 'Purple Mycelium islands covered in Giant Mushrooms', residentMob: 'Red & Brown Mooshrooms (and zero hostile mob spawns!)', beginnerTip: 'Use a Wooden Bowl on a Mooshroom for endless free Mushroom Stew!' },
    { biome: 'Lush Caves', woodOrGround: 'Glow Berries, Moss Blocks, Spore Blossoms, and Clay pools', residentMob: 'Axolotls and Tropical Fish', beginnerTip: 'Look for Azalea Trees above ground—their roots lead straight down to a Lush Cave!' },
    { biome: 'Dripstone Caves', woodOrGround: 'Pointed Dripstone spikes hanging from ceilings and floors', residentMob: 'Drowned in underground water pools', beginnerTip: 'Never fall straight onto pointed Stalagmites—they multiply fall damage!' },
    { biome: 'Deep Dark', woodOrGround: 'Dark Sculk blocks, glowing Sensors, and Ancient Cities', residentMob: 'The blind, ultra-deadly Warden (summoned by noise)', beginnerTip: 'Hold Sneak and bring Wool blocks if exploring near glowing Sculk Shriekers!' },
    { biome: 'Stony Peaks', woodOrGround: 'High bare Stone and Calcite mountain ridges', residentMob: 'Iron, Coal, and Emerald Ores exposed right in daylight', beginnerTip: 'Climb high peaks early game to mine huge Iron veins without dark caves!' },
    { biome: 'Pale Garden', woodOrGround: 'Muted gray Pale Oak trees, Pale Hanging Moss, and Eyeblossoms', residentMob: 'The Creaking (freezes when you look directly at it!)', beginnerTip: 'Visit during daylight to chop Pale Oak wood safely before Creakings awaken at dusk' },
    { biome: 'Warm Ocean', woodOrGround: 'Bright turquoise water filled with colorful Coral Reefs and Sea Pickles', residentMob: 'Tropical Fish and Pufferfish', beginnerTip: 'Break Sea Pickles for glowing underwater light or smelt them into Lime Dye!' },
    { biome: 'Frozen Ocean', woodOrGround: 'Huge floating Icebergs made of Packed Ice and Blue Ice', residentMob: 'Polar Bears and Strays on the ice', beginnerTip: 'Bring a Silk Touch Pickaxe to harvest Slippery Blue Ice for fast Boat roads!' },
    { biome: 'Crimson Forest', woodOrGround: 'Red Nether Wart ground, Huge Crimson Fungi, and Shroomlights', residentMob: 'Piglins and Hoglins (tusked beasts)', beginnerTip: 'Keep Warped Fungus handy—Hoglins flee immediately from Warped Fungus!' },
    { biome: 'Warped Forest', woodOrGround: 'Teal-cyan Warped Nylium and twisted glowing Nether trees', residentMob: 'Endermen (zero Piglins or Ghasts spawn here naturally)', beginnerTip: 'Safest biome inside The Nether—ideal for gathering Ender Pearls early!' },
    { biome: 'The End (Outer Islands)', woodOrGround: 'Floating End Stone islands dotted with tall purple Chorus Plants', residentMob: 'Endermen and purple box-like Shulkers inside End Cities', beginnerTip: 'Keep Water Buckets or Ender Pearls on your hotbar to rescue yourself from the Void!' },
  ];

  for (const b of BIOMES_EASY) {
    out.push({
      difficulty: 'easy',
      category: 'Basics',
      prompt: `Which Minecraft biome is best recognized by "${b.woodOrGround}"?`,
      correct: b.biome,
      distractors: BIOMES_EASY.filter((x) => x.biome !== b.biome).map((x) => x.biome),
      explanation: `${b.biome}: ${b.woodOrGround}.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Mobs',
      prompt: `Which set of mobs naturally inhabits the "${b.biome}" biome?`,
      correct: b.residentMob,
      distractors: BIOMES_EASY.filter((x) => x.residentMob !== b.residentMob).map((x) => x.residentMob),
      explanation: `${b.biome} hosts ${b.residentMob}.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Survival',
      prompt: `Which practical beginner tip helps most when exploring "${b.biome}"?`,
      correct: b.beginnerTip,
      distractors: BIOMES_EASY.filter((x) => x.beginnerTip !== b.beginnerTip).map((x) => x.beginnerTip),
      explanation: `${b.biome} tip: ${b.beginnerTip}.`,
    });
  }

  // 2. Classic Tool & Everyday Item Material Costs across Batch Counts (~260 Easy Qs)
  const TOOL_RECIPES_BATCH3: Array<{
    tool: string;
    stickCost: number;
    headCost: number;
    headItem: string;
    role: string;
  }> = [
    { tool: 'Pickaxes', stickCost: 2, headCost: 3, headItem: 'Iron Ingots / Diamonds / Cobblestone', role: 'Mines Stone, Ores, and Bricks' },
    { tool: 'Axes', stickCost: 2, headCost: 3, headItem: 'Logs / Cobblestone / Iron / Diamonds', role: 'Chops Logs, Planks, Chests, and strips Bark' },
    { tool: 'Shovels', stickCost: 2, headCost: 1, headItem: 'Planks / Cobblestone / Iron / Diamonds', role: 'Digs Dirt, Sand, Gravel, Clay, and Snow fast' },
    { tool: 'Hoes', stickCost: 2, headCost: 2, headItem: 'Planks / Cobblestone / Iron / Diamonds', role: 'Tills Farmland and clears Leaves, Hay Bales, and Sculk quickly' },
    { tool: 'Swords', stickCost: 1, headCost: 2, headItem: 'Planks / Cobblestone / Iron / Diamonds', role: 'Melee combat and sweeping attacks against mobs' },
    { tool: 'Bows', stickCost: 3, headCost: 3, headItem: 'String', role: 'Fires Arrows at long range' },
    { tool: 'Fishing Rods', stickCost: 3, headCost: 2, headItem: 'String', role: 'Catches Fish, Name Tags, Saddles, and Enchanted Books' },
    { tool: 'Levers', stickCost: 1, headCost: 1, headItem: 'Cobblestone', role: 'Toggles Redstone signals ON and OFF manually' },
    { tool: 'Redstone Torches', stickCost: 1, headCost: 1, headItem: 'Redstone Dust', role: 'Provides constant Redstone signal or inverts signals' },
    { tool: 'Shears', stickCost: 0, headCost: 2, headItem: 'Iron Ingots', role: 'Collects Wool from Sheep, Leaves, Cobwebs, and Honeycomb' },
    { tool: 'Shields', stickCost: 0, headCost: 6, headItem: 'Wooden Planks (plus 1 Iron Ingot)', role: 'Blocks incoming melee blows, Skeleton arrows, and Creeper blasts' },
    { tool: 'Compass items', stickCost: 0, headCost: 4, headItem: 'Iron Ingots (plus 1 Redstone Dust)', role: 'Points reliably toward World Spawn or a linked Lodestone' },
    { tool: 'Clocks', stickCost: 0, headCost: 4, headItem: 'Gold Ingots (plus 1 Redstone Dust)', role: 'Shows Sun/Moon daytime cycle even deep underground' },
  ];

  for (const tr of TOOL_RECIPES_BATCH3) {
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `What is the main survival use of crafting "${tr.tool}"?`,
      correct: tr.role,
      distractors: TOOL_RECIPES_BATCH3.filter((x) => x.role !== tr.role).map((x) => x.role),
      explanation: `${tr.tool}: ${tr.role}.`,
    });
    for (const qty of [2, 3, 4, 5, 6, 8, 10, 12]) {
      const totalHead = qty * tr.headCost;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Crafting ${qty} ${tr.tool} (${tr.headCost} ${tr.headItem} per craft) uses how many ${tr.headItem} in total?`,
        correct: `${totalHead} (${tr.headCost} × ${qty})`,
        distractors: [
          `${totalHead + tr.headCost} (${tr.headCost} × ${qty + 1})`,
          `${Math.max(1, totalHead - tr.headCost)} (${tr.headCost} × ${Math.max(1, qty - 1)})`,
          `${totalHead + 5} total`,
          `${totalHead + 11} total`,
          `${totalHead * 2} total`,
        ].filter((d) => d !== `${totalHead} (${tr.headCost} × ${qty})`),
        explanation: `${qty} × ${tr.headCost} = ${totalHead} ${tr.headItem}.`,
      });
    }
  }

  // 3. 16-Color Terracotta, Stained Glass, Dyed Beds, Banners & Dyed Shulker Boxes (~320 Easy Qs)
  const COLORS_16 = [
    'White', 'Orange', 'Magenta', 'Light Blue', 'Yellow', 'Lime', 'Pink', 'Gray',
    'Light Gray', 'Cyan', 'Purple', 'Blue', 'Brown', 'Green', 'Red', 'Black',
  ];
  for (const col of COLORS_16) {
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `If you surround 1 ${col} Dye with 8 plain Terracotta blocks in a Crafting Table, how many ${col} Terracotta blocks do you get?`,
      correct: `8 ${col} Terracotta blocks`,
      distractors: [
        `1 ${col} Terracotta block`,
        `4 ${col} Terracotta blocks`,
        `16 ${col} Terracotta blocks`,
        `64 ${col} Terracotta blocks`,
      ],
      explanation: `1 Dye in the center surrounded by 8 Terracotta crafts 8 ${col} Terracotta.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Surrounding 1 ${col} Dye with 8 clear Glass blocks on a Crafting Table crafts how many ${col} Stained Glass blocks?`,
      correct: `8 ${col} Stained Glass blocks`,
      distractors: [
        `1 ${col} Stained Glass block`,
        `3 ${col} Stained Glass blocks`,
        `16 ${col} Stained Glass blocks`,
        `12 ${col} Stained Glass blocks`,
      ],
      explanation: `8 Glass + 1 ${col} Dye makes 8 ${col} Stained Glass blocks cleanly!`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `How do you craft a ${col} Bed from scratch on a Crafting Table?`,
      correct: `3 ${col} Wool (top row) + 3 Wooden Planks (middle row)`,
      distractors: [
        `6 ${col} Wool + 2 Iron Ingots`,
        `2 ${col} Wool + 4 Sticks`,
        `8 ${col} Planks + 1 Feather`,
        `1 ${col} Carpet + 3 Cobblestone`,
      ],
      explanation: `3 matching ${col} Wool over 3 Planks creates a ${col} Bed (or re-dye a White Bed with ${col} Dye!).`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `What ingredients craft 1 ${col} Banner?`,
      correct: `6 ${col} Wool (top two rows) + 1 Stick (bottom center)`,
      distractors: [
        `3 ${col} Wool + 3 Sticks`,
        `1 ${col} Carpet + 6 Planks`,
        `8 Paper + 1 ${col} Dye`,
        `4 String + 2 ${col} Wool`,
      ],
      explanation: `Banners always take 6 matching Wool and 1 Stick.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Can you recolor a plain Shulker Box into a ${col} Shulker Box on a Crafting Table?`,
      correct: `Yes — combine 1 Shulker Box + 1 ${col} Dye without losing any items inside!`,
      distractors: [
        'No — Shulker Boxes stay purple forever',
        'Only if empty—dyeing deletes stored items',
        'Only using an Anvil and 5 XP levels',
        'Only by smelting it in a Blast Furnace',
      ],
      explanation: `Dyeing a Shulker Box keeps every item safely inside while tinting it ${col}!`,
    });
  }

  // 4. All 11 Wood Types × 7 Classic Architectural & Storage Crafts (Stairs, Slabs, Fences, Trapdoors, Boats, Chests, Signs) (~539 Easy Qs!)
  const WOOD_11 = [
    'Oak', 'Spruce', 'Birch', 'Jungle', 'Acacia', 'Dark Oak', 'Mangrove', 'Cherry', 'Pale Oak', 'Crimson', 'Warped',
  ];
  const WOOD_ARCH_CRAFTS: Array<{
    itemName: string;
    recipeRule: string;
    planksPerCraft: number;
    outputPerCraft: number;
    unit: string;
    batches: number[];
  }> = [
    { itemName: 'Stairs', recipeRule: '6 Planks → 4 Stairs', planksPerCraft: 6, outputPerCraft: 4, unit: 'Stairs', batches: [2, 3, 4, 5, 6, 8, 10] },
    { itemName: 'Slabs', recipeRule: '3 Planks → 6 Slabs', planksPerCraft: 3, outputPerCraft: 6, unit: 'Slabs', batches: [2, 3, 4, 5, 6, 8, 10] },
    { itemName: 'Fences', recipeRule: '4 Planks + 2 Sticks → 3 Fences', planksPerCraft: 4, outputPerCraft: 3, unit: 'Fences', batches: [2, 3, 4, 5, 6, 8, 10] },
    { itemName: 'Trapdoors', recipeRule: '6 Planks → 2 Trapdoors', planksPerCraft: 6, outputPerCraft: 2, unit: 'Trapdoors', batches: [2, 3, 4, 5, 6, 8, 10] },
    { itemName: 'Boats/Rafts', recipeRule: '5 Planks → 1 Boat/Raft', planksPerCraft: 5, outputPerCraft: 1, unit: 'Boats', batches: [1, 2, 3, 4, 5, 6, 8] },
    { itemName: 'Signs', recipeRule: '6 Planks + 1 Stick → 3 Signs', planksPerCraft: 6, outputPerCraft: 3, unit: 'Signs', batches: [2, 3, 4, 5, 6, 8, 10] },
    { itemName: 'Chests (using matching wood)', recipeRule: '8 Planks → 1 Chest', planksPerCraft: 8, outputPerCraft: 1, unit: 'Chests', batches: [2, 3, 4, 5, 6, 8, 10] },
  ];

  for (const wt of WOOD_11) {
    for (const wac of WOOD_ARCH_CRAFTS) {
      for (const b of wac.batches) {
        const planksCost = b * wac.planksPerCraft;
        const yieldOut = b * wac.outputPerCraft;
        out.push({
          difficulty: 'easy',
          category: 'Crafting',
          prompt: `Building with ${wt} Wood (${wt} ${wac.itemName}: ${wac.recipeRule}) — completing ${b} craft${b > 1 ? 's' : ''} yields ${yieldOut} ${wac.unit} and costs how many ${wt} Planks?`,
          correct: `${planksCost} ${wt} Planks`,
          distractors: [
            `${planksCost + wac.planksPerCraft} ${wt} Planks`,
            `${Math.max(1, planksCost - wac.planksPerCraft)} ${wt} Planks`,
            `${planksCost + 3} ${wt} Planks`,
            `${planksCost + 7} ${wt} Planks`,
            `${planksCost * 2} ${wt} Planks`,
          ].filter((d) => d !== `${planksCost} ${wt} Planks`),
          explanation: `${b} × ${wac.planksPerCraft} = ${planksCost} ${wt} Planks (producing ${yieldOut} ${wac.unit}).`,
        });
      }
    }
  }

  // 5. Storage Container Capacity Calculations (Hopper 5 slots, Dispenser/Dropper 9 slots, Chest/Barrel/Shulker 27 slots, Double Chest 54 slots) (~140 Easy Qs)
  const CONTAINERS: Array<{ name: string; slots: number }> = [
    { name: 'Hopper', slots: 5 },
    { name: 'Dispenser / Dropper', slots: 9 },
    { name: 'Barrel', slots: 27 },
    { name: 'Shulker Box', slots: 27 },
    { name: 'Single Chest', slots: 27 },
    { name: 'Ender Chest', slots: 27 },
    { name: 'Double Chest', slots: 54 },
  ];
  for (const cont of CONTAINERS) {
    for (const count of [1, 2, 3, 4, 5, 6, 8, 10]) {
      const totalSlots = cont.slots * count;
      const total64 = totalSlots * 64;
      out.push({
        difficulty: 'easy',
        category: 'Basics',
        prompt: `If each ${cont.name} holds ${cont.slots} stacks, how many total inventory slots are inside ${count} ${cont.name}${count > 1 ? 's' : ''}?`,
        correct: `${totalSlots} slots`,
        distractors: [
          `${totalSlots + cont.slots} slots`,
          `${Math.max(1, totalSlots - cont.slots)} slots`,
          `${totalSlots + 9} slots`,
          `${totalSlots + 18} slots`,
          `${totalSlots * 2} slots`,
        ].filter((d) => d !== `${totalSlots} slots`),
        explanation: `${count} × ${cont.slots} = ${totalSlots} storage slots.`,
      });
      out.push({
        difficulty: 'easy',
        category: 'Basics',
        prompt: `How many 64-stack Stone blocks fit inside ${count} completely full ${cont.name}${count > 1 ? 's' : ''} (${totalSlots} total slots)?`,
        correct: `${total64.toLocaleString()} blocks`,
        distractors: [
          `${(total64 + 64).toLocaleString()} blocks`,
          `${(totalSlots * 32).toLocaleString()} blocks`,
          `${(total64 + 256).toLocaleString()} blocks`,
          `${(totalSlots * 16).toLocaleString()} blocks`,
        ].filter((d) => d !== `${total64.toLocaleString()} blocks`),
        explanation: `${totalSlots} slots × 64 = ${total64.toLocaleString()} Stone blocks.`,
      });
    }
  }

  // 6. Mineral Block ↔ Nugget / Raw Metal / Brick Unpacking Conversions (~260 Easy Qs)
  const UNPACK_BATCH3: Array<{
    source: string;
    output: string;
    ratio: number;
    qtys: number[];
  }> = [
    { source: 'Iron Ingots', output: 'Iron Nuggets', ratio: 9, qtys: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 32] },
    { source: 'Blocks of Raw Iron', output: 'Raw Iron', ratio: 9, qtys: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { source: 'Blocks of Raw Gold', output: 'Raw Gold', ratio: 9, qtys: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { source: 'Blocks of Raw Copper', output: 'Raw Copper', ratio: 9, qtys: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { source: 'Bone Blocks', output: 'Bone Meal', ratio: 9, qtys: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { source: 'Blocks of Netherite', output: 'Netherite Ingots', ratio: 9, qtys: [1, 2, 3, 4, 5, 6, 8] },
    { source: 'Blocks of Bamboo', output: 'Bamboo Planks', ratio: 2, qtys: [2, 3, 4, 5, 6, 8, 10, 12, 16, 20] },
    { source: 'Honey Blocks', output: 'Honey Bottles (craftable with Empty Bottles)', ratio: 4, qtys: [1, 2, 3, 4, 5, 6, 8, 10] },
    { source: 'Snow Blocks (broken with non-Silk Shovel)', output: 'Snowballs', ratio: 4, qtys: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
  ];

  for (const up of UNPACK_BATCH3) {
    for (const q of up.qtys) {
      const res = q * up.ratio;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Converting ${q} ${up.source} (ratio 1 → ${up.ratio}) yields how many ${up.output}?`,
        correct: `${res} ${up.output}`,
        distractors: [
          `${res + up.ratio} ${up.output}`,
          `${Math.max(1, res - up.ratio)} ${up.output}`,
          `${res + 5} ${up.output}`,
          `${res + 11} ${up.output}`,
          `${res * 2} ${up.output}`,
        ].filter((d) => d !== `${res} ${up.output}`),
        explanation: `${q} × ${up.ratio} = ${res} ${up.output}.`,
      });
    }
  }

  // 7. Minecraft Day/Night Time, Crop Hydration & Light Sources (~120 Easy Qs)
  for (const days of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15]) {
    const mins = days * 20;
    out.push({
      difficulty: 'easy',
      category: 'Basics',
      prompt: `One complete Minecraft day-night cycle lasts 20 real-world minutes. How many real minutes equal ${days} full Minecraft day${days > 1 ? 's' : ''}?`,
      correct: `${mins} minutes`,
      distractors: [
        `${days * 10} minutes`,
        `${mins + 20} minutes`,
        `${days * 24} minutes`,
        `${mins + 15} minutes`,
      ].filter((d) => d !== `${mins} minutes`),
      explanation: `${days} × 20 minutes = ${mins} real-world minutes.`,
    });
  }

  const LIGHT_BLOCKS: Array<[string, number, string]> = [
    ['Glowstone', 15, 'Bright Nether ceiling cluster block'],
    ['Sea Lantern', 15, 'Clean white Ocean Monument light block'],
    ['Jack o\'Lantern', 15, 'Carved Pumpkin + Torch — even stays lit underwater!'],
    ['Lantern', 15, '8 Iron Nuggets + 1 Torch (hangs from ceilings or rests on floors)'],
    ['Shroomlight', 15, 'Grows naturally on Huge Crimson & Warped Fungi in the Nether'],
    ['Froglight (Ochre / Verdant / Pearlescent)', 15, 'Dropped when a Frog eats a tiny Magma Cube!'],
    ['Lit Campfire', 15, 'Smokes upward to calm Bees and cooks 4 foods fuel-free'],
    ['Regular Torch', 14, '1 Coal/Charcoal + 1 Stick (crafts 4 Torches)'],
    ['Soul Torch', 10, 'Blue flame crafted with Soul Sand/Soul Soil — repels Piglins!'],
    ['Soul Lantern', 10, 'Blue lantern variant (also repels Piglins)'],
    ['Redstone Torch', 7, 'Dim red glow used mainly to power Redstone circuits'],
  ];
  for (const [block, lvl, note] of LIGHT_BLOCKS) {
    out.push({
      difficulty: 'easy',
      category: 'Basics',
      prompt: `What Light Level (0 to 15) does a placed "${block}" emit in Minecraft?`,
      correct: `Light Level ${lvl}`,
      distractors: ['Light Level 5', 'Light Level 7', 'Light Level 10', 'Light Level 12', 'Light Level 14', 'Light Level 15']
        .filter((x) => x !== `Light Level ${lvl}`),
      explanation: `${block} emits Light Level ${lvl} (${note}).`,
    });
  }

  const EASY_EXTRA_BASICS: Array<[QuestionCategory, string, string, string[], string]> = [
    ['Survival', 'How far sideways from a single Water source block can Farmland stay hydrated?', 'Up to 4 blocks away in every horizontal direction (creating a 9×9 farm plot around 1 water block!)', ['Only 1 block beside water', 'Up to 8 blocks away', 'Up to 15 blocks away'], 'A 9×9 square with 1 water block dead in the middle hydrates all 80 Wheat/Carrot/Potato blocks!'],
    ['Survival', 'What happens when a player or mob jumps directly onto planted Farmland?', 'It tramples the Farmland back into regular Dirt and uproots the crop!', ['It grows the crop instantly', 'It drops free Bone Meal', 'It turns Dirt into Grass'], 'Walk gently or place slabs/carpets over edges so nobody stomps your crops!'],
    ['Basics', 'How do you skip the dangerous night safely so hostile Zombies and Phantoms stay away?', 'Place a Bed in a safe lit shelter and sleep once dusk/night begins (setting your respawn point too!)', ['Hold a Torch all night', 'Dig down 1 block with Sand overhead', 'Drink Milk at sunset'], 'Right-clicking a Bed sets your spawn point anytime and skips night when all players sleep.'],
    ['Mobs', 'What annoying flying mob spawns around players who go 3+ in-game days without sleeping in a Bed?', 'Phantoms (swooping down from the night sky and dropping Phantom Membranes!)', ['Ghasts', 'Vexes', 'Allays'], 'Sleeping—or even just entering a Bed for 1 second—resets your insomnia timer so Phantoms leave you alone!'],
    ['Mobs', 'What valuable repair item do Phantoms drop when defeated?', 'Phantom Membranes (used to repair Elytra and brew Potions of Slow Falling!)', ['Ghast Tears', 'Blaze Rods', 'Ender Pearls'], 'Phantom Membranes repair damaged Elytra wings on an Anvil and brew Slow Falling potions!'],
    ['Basics', 'Which Nether item repairs a damaged Netherite Pickaxe cleanly on an Anvil (without Mending)?', 'Netherite Ingot (or combining two Netherite Pickaxes)', ['Diamond', 'Iron Ingot', 'Ancient Debris'], 'Each gear tier repairs with its matching ingot/gem—though Mending lets XP repair any enchanted gear permanently!'],
    ['Nether & End', 'What happens if you walk right into a Nether Portal frame built inside a Ruined Portal BEFORE replacing Crying Obsidian with regular Obsidian?', 'It will NOT light until every frame corner/edge slot uses plain Obsidian (no Crying Obsidian in the frame loop!)', ['Crying Obsidian works fine in the loop', 'It opens an End Portal instead', 'It turns into Bedrock'], 'Crying Obsidian cannot form an active Nether Portal edge—swap those slots with plain Obsidian, then strike with Flint & Steel!'],
    ['Nether & End', 'How many minimum Obsidian blocks are needed to frame and light a working rectangular Nether Portal (leaving out the 4 corners)?', '10 Obsidian blocks (2 bottom, 2 top, 3 on each side)', ['8 Obsidian blocks', '14 Obsidian blocks', '16 Obsidian blocks'], 'Skip the 4 corner blocks (fill with Cobblestone or air) and any 10 Obsidian blocks build a full Nether Portal!'],
    ['Basics', 'How can you make a fast Nether Portal even if you do NOT have a Diamond Pickaxe yet?', 'Pour Water beside Lava Source blocks inside a Dirt/Stone mold ("Bucket Method") to cast Obsidian blocks right in place!', ['Mine Obsidian with a Stone Pickaxe', 'Smelt Coal Blocks in a Blast Furnace', 'Use a Golden Pickaxe'], 'Speedrunners build complete 10-Obsidian portals in under 30 seconds using just a Water Bucket and a Lava pool!'],
    ['Survival', 'Which neutral Nether mob trades useful loot when you toss Gold Ingots near it—and attacks if you open Chests nearby?', 'Piglin', ['Enderman', 'Zombified Piglin', 'Wither Skeleton'], 'Wear at least 1 piece of Golden Armor around Piglins and never mine Gold Ore or open chests in front of them!'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of EASY_EXTRA_BASICS) {
    out.push({ difficulty: 'easy', category: cat, prompt, correct, distractors, explanation });
  }

  // 8. 16-Color Concrete Powder, Stained Glass Panes, & Wool Carpets Craft Quantities (~368 Easy Qs)
  for (const col of COLORS_16) {
    for (const crafts of [1, 2, 3, 4, 5, 6, 8, 10]) {
      // Concrete Powder: 4 Sand + 4 Gravel + 1 Dye -> 8 Concrete Powder
      const powderOut = crafts * 8;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Crafting ${col} Concrete Powder (4 Sand + 4 Gravel + 1 ${col} Dye → 8 blocks) ${crafts} time${crafts > 1 ? 's' : ''} yields how many ${col} Concrete Powder blocks?`,
        correct: `${powderOut} blocks`,
        distractors: [
          `${crafts} blocks`,
          `${powderOut + 8} blocks`,
          `${crafts * 4} blocks`,
          `${powderOut + 12} blocks`,
          `${powderOut * 2} blocks`,
        ].filter((d) => d !== `${powderOut} blocks`),
        explanation: `Each craft produces 8 Concrete Powder, so ${crafts} × 8 = ${powderOut} blocks (requiring ${crafts * 4} Sand and ${crafts * 4} Gravel).`,
      });

      // Stained Glass Panes: 6 Stained Glass -> 16 Panes
      const panesOut = crafts * 16;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Turning ${crafts * 6} ${col} Stained Glass blocks into ${col} Stained Glass Panes (6 blocks → 16 Panes) produces how many Panes?`,
        correct: `${panesOut} Panes`,
        distractors: [
          `${crafts * 6} Panes`,
          `${panesOut + 16} Panes`,
          `${crafts * 12} Panes`,
          `${panesOut + 8} Panes`,
        ].filter((d) => d !== `${panesOut} Panes`),
        explanation: `Every 6 Stained Glass blocks craft 16 Panes: ${crafts} × 16 = ${panesOut} Panes.`,
      });
    }
    for (const batches of [2, 3, 4, 5, 6, 8, 10]) {
      const carpets = batches * 3;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Crafting ${col} Carpets (2 ${col} Wool → 3 Carpets) ${batches} times yields how many ${col} Carpets?`,
        correct: `${carpets} Carpets`,
        distractors: [
          `${batches * 2} Carpets`,
          `${carpets + 3} Carpets`,
          `${Math.max(1, carpets - 3)} Carpets`,
          `${carpets + 6} Carpets`,
        ].filter((d) => d !== `${carpets} Carpets`),
        explanation: `${batches} crafts × 3 Carpets = ${carpets} ${col} Carpets.`,
      });
    }
  }

  // 9. 11 Wood Types Bark Wood Blocks (4 Logs -> 3 Wood) (~110 Easy Qs)
  for (const wt of WOOD_11) {
    for (const crafts of [1, 2, 3, 4, 5, 6, 8, 10, 12, 16]) {
      const logsUsed = crafts * 4;
      const woodOut = crafts * 3;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Crafting full-bark ${wt} Wood / Hyphae blocks (4 ${wt} Logs/Stems in a 2×2 square → 3 blocks) ${crafts} time${crafts > 1 ? 's' : ''} yields how many bark-all-around blocks?`,
        correct: `${woodOut} blocks (from ${logsUsed} Logs/Stems)`,
        distractors: [
          `${logsUsed} blocks (from ${logsUsed} Logs/Stems)`,
          `${woodOut + 3} blocks`,
          `${crafts * 2} blocks`,
          `${woodOut + 6} blocks`,
        ].filter((d) => d !== `${woodOut} blocks (from ${logsUsed} Logs/Stems)`),
        explanation: `4 Logs make 3 full-bark Wood blocks: ${crafts} × 3 = ${woodOut} blocks.`,
      });
    }
  }

  // 10. Food Cooking Time Across Smoker (5s), Furnace (10s), Campfire (30s) (~162 Easy Qs)
  const RAW_FOODS_TIME = [
    'Raw Beef', 'Raw Porkchop', 'Raw Mutton', 'Raw Chicken',
    'Raw Rabbit', 'Raw Cod', 'Raw Salmon', 'Potato', 'Kelp',
  ];
  const STATION_TIMES: Array<{ station: string; secPerItem: number }> = [
    { station: 'Smoker', secPerItem: 5 },
    { station: 'Regular Furnace', secPerItem: 10 },
    { station: 'Campfire (per food slot)', secPerItem: 30 },
  ];
  for (const food of RAW_FOODS_TIME) {
    for (const st of STATION_TIMES) {
      for (const count of [2, 3, 4, 6, 8, 10]) {
        const secs = count * st.secPerItem;
        out.push({
          difficulty: 'easy',
          category: 'Survival',
          prompt: `Cooking ${count} ${food} in sequence inside a ${st.station} (${st.secPerItem}s per item) takes how many total seconds?`,
          correct: `${secs} seconds`,
          distractors: [
            `${secs + st.secPerItem} seconds`,
            `${Math.max(5, secs - st.secPerItem)} seconds`,
            `${secs * 2} seconds`,
            `${secs + 25} seconds`,
          ].filter((d) => d !== `${secs} seconds`),
          explanation: `${count} × ${st.secPerItem}s = ${secs} seconds.`,
        });
      }
    }
  }

  return out;
}
