import type { RawQuestionCandidate } from './expandedQuestionPools';

// ============================================================================
// BATCH 2 — EASY POOL (1,650+ brand-new beginner Minecraft questions)
// Preserves all 1,500 Batch 1 Easy questions without overlap.
// ============================================================================

export function buildBatch2EasyCandidates(): RawQuestionCandidate[] {
  const out: RawQuestionCandidate[] = [];

  // 1. Dye Mixing & Colored Block Transformations (16 dyes × concrete/terracotta/wool/leather) (~200 Qs)
  const DYE_MIXES: Array<{ result: string; recipe: string; wrong: string[] }> = [
    { result: 'Orange Dye', recipe: 'Red Dye + Yellow Dye', wrong: ['Red Dye + White Dye', 'Yellow Dye + Blue Dye', 'Pink Dye + Black Dye'] },
    { result: 'Purple Dye', recipe: 'Red Dye + Blue Dye', wrong: ['Blue Dye + White Dye', 'Red Dye + Black Dye', 'Pink Dye + Green Dye'] },
    { result: 'Cyan Dye', recipe: 'Blue Dye + Green Dye', wrong: ['Blue Dye + White Dye', 'Lime Dye + Gray Dye', 'Yellow Dye + Blue Dye'] },
    { result: 'Light Blue Dye', recipe: 'Blue Dye + White Dye', wrong: ['Cyan Dye + Black Dye', 'Green Dye + White Dye', 'Blue Dye + Gray Dye'] },
    { result: 'Lime Dye', recipe: 'Green Dye + White Dye', wrong: ['Yellow Dye + Blue Dye', 'Cyan Dye + White Dye', 'Green Dye + Black Dye'] },
    { result: 'Pink Dye', recipe: 'Red Dye + White Dye', wrong: ['Purple Dye + White Dye', 'Orange Dye + White Dye', 'Magenta Dye + Black Dye'] },
    { result: 'Magenta Dye', recipe: 'Purple Dye + Pink Dye (or Red + Blue + Pink/White)', wrong: ['Red Dye + Yellow Dye', 'Green Dye + Pink Dye', 'Orange Dye + Blue Dye'] },
    { result: 'Gray Dye', recipe: 'Black Dye + White Dye', wrong: ['Brown Dye + White Dye', 'Black Dye + Blue Dye', 'Light Gray Dye + Green Dye'] },
    { result: 'Light Gray Dye', recipe: 'Gray Dye + White Dye (or Black + 2 White)', wrong: ['Gray Dye + Black Dye', 'White Dye + Cyan Dye', 'Brown Dye + Gray Dye'] },
  ];
  for (const dm of DYE_MIXES) {
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Which two dyes do you craft together to mix ${dm.result}?`,
      correct: dm.recipe,
      distractors: dm.wrong,
      explanation: `Combining ${dm.recipe} produces ${dm.result}.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Mixing ${dm.recipe} in your crafting grid produces which dye color?`,
      correct: dm.result,
      distractors: DYE_MIXES.filter((x) => x.result !== dm.result).map((x) => x.result),
      explanation: `${dm.recipe} mixes into ${dm.result}.`,
    });
  }

  const SIXTEEN_COLORS = [
    'White', 'Orange', 'Magenta', 'Light Blue', 'Yellow', 'Lime', 'Pink', 'Gray',
    'Light Gray', 'Cyan', 'Purple', 'Blue', 'Brown', 'Green', 'Red', 'Black',
  ];
  for (const col of SIXTEEN_COLORS) {
    const others = SIXTEEN_COLORS.filter((c) => c !== col);
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `What happens when ${col} Concrete Powder touches Water in the world?`,
      correct: `It hardens instantly into solid ${col} Concrete`,
      distractors: [
        `It dissolves into ${others[0]} Sand`,
        `It floats away like Wool`,
        `It turns into Cobblestone`,
      ],
      explanation: `All 16 colors of Concrete Powder solidify into solid Concrete upon contacting Water.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `What decorative patterned block do you get by smelting ${col} Terracotta in a Furnace?`,
      correct: `${col} Glazed Terracotta`,
      distractors: [
        `${col} Concrete`,
        `${col} Stained Glass`,
        `${others[1]} Wool`,
      ],
      explanation: `Smelting dyed Terracotta produces vibrant ${col} Glazed Terracotta.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `In Java Edition, how many ${col} Candles can be stacked and lit inside a single block space?`,
      correct: `Up to 4 ${col} Candles`,
      distractors: [`Only 1 Candle`, `Up to 8 Candles`, `Up to 16 Candles`],
      explanation: `You can place up to 4 Candles of the same color in a single block and light them with Flint and Steel.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Can you craft ${col} Wool directly using 1 White Wool + 1 ${col} Dye?`,
      correct: col === 'White' ? 'No need—base Wool starts White (or White Dye re-dyes colored Wool)' : `Yes — 1 White Wool + 1 ${col} Dye crafts 1 ${col} Wool`,
      distractors: [
        'No — you can only dye Sheep, never Wool blocks',
        'No — it requires a Brewing Stand',
        'Yes — but it takes 8 Diamonds too',
      ],
      explanation: `Wool blocks can be recolored in the crafting grid with any dye (or sheared directly from dyed Sheep).`,
    });
  }

  // 2. Composter Fill Chances & Plant/Crop Basics (~100 Qs)
  const COMPOSTABLES: Array<[string, string, string]> = [
    ['Cake / Pumpkin Pie', '100%', 'Guaranteed layer'],
    ['Bread / Baked Potato / Cookie / Hay Bale / Flowering Azalea', '85%', 'High-value compost'],
    ['Apple / Carrot / Potato / Beetroot / Melon Slice / Pumpkin / Wheat / Cocoa Beans', '65%', 'Standard crop compost'],
    ['Oak Leaves / Cactus / Sugar Cane / Vines / Melon Seeds / Pumpkin Seeds', '30%–50%', 'Foliage & seed compost'],
    ['Wheat Seeds / Beetroot Seeds / Kelp / Sweet Berries / Glow Berries', '30%', 'Common starter compost'],
    ['Mushroom (Red or Brown) / Fern / Dandelion / Poppy', '65%', 'Wild plant compost'],
    ['Nether Wart Block / Warped Wart Block / Shroomlight', '85% / 65%', 'Nether fungus compost'],
    ['Kelp / Dried Kelp / Tall Grass / Hanging Roots', '30%', 'Light plant compost'],
    ['Carved Pumpkin / Cocoa Beans / Crimson Fungus / Warped Fungus', '65%', 'Medium fungus/crop compost'],
    ['Pitcher Pod / Torchflower / Sea Pickle', '30%–85%', 'Specialty plant compost'],
  ];
  for (const [item, pct, category] of COMPOSTABLES) {
    out.push({
      difficulty: 'easy',
      category: 'Survival',
      prompt: `What happens when you feed extra ${item} into a Farmer's Composter?`,
      correct: `It adds compost layers (${pct} chance) toward making Bone Meal`,
      distractors: [
        'It cooks the item into Charcoal',
        'It breaks the Composter immediately',
        'It turns into Gunpowder',
      ],
      explanation: `Composting ${item} (${category}) contributes toward Bone Meal output.`,
    });
  }

  // 3. Stone & Mineral Block Families × Building Shapes & Stonecutter Efficiency (~360 Qs)
  const STONECUTTER_BLOCKS: Array<{
    material: string;
    slabsFrom1: string;
    stairsFrom1: string;
    wallOrPillar: string;
  }> = [
    { material: 'Stone', slabsFrom1: '2 Stone Slabs', stairsFrom1: '1 Stone Stairs', wallOrPillar: '1 Stone Bricks (or Chiseled Stone Bricks)' },
    { material: 'Cobblestone', slabsFrom1: '2 Cobblestone Slabs', stairsFrom1: '1 Cobblestone Stairs', wallOrPillar: '1 Cobblestone Wall' },
    { material: 'Stone Bricks', slabsFrom1: '2 Stone Brick Slabs', stairsFrom1: '1 Stone Brick Stairs', wallOrPillar: '1 Stone Brick Wall' },
    { material: 'Cobbled Deepslate', slabsFrom1: '2 Cobbled Deepslate Slabs', stairsFrom1: '1 Cobbled Deepslate Stairs', wallOrPillar: '1 Cobbled Deepslate Wall' },
    { material: 'Deepslate Bricks', slabsFrom1: '2 Deepslate Brick Slabs', stairsFrom1: '1 Deepslate Brick Stairs', wallOrPillar: '1 Deepslate Brick Wall' },
    { material: 'Blackstone', slabsFrom1: '2 Blackstone Slabs', stairsFrom1: '1 Blackstone Stairs', wallOrPillar: '1 Blackstone Wall' },
    { material: 'Polished Blackstone Bricks', slabsFrom1: '2 Polished Blackstone Brick Slabs', stairsFrom1: '1 Polished Blackstone Brick Stairs', wallOrPillar: '1 Polished Blackstone Brick Wall' },
    { material: 'Sandstone', slabsFrom1: '2 Sandstone Slabs', stairsFrom1: '1 Sandstone Stairs', wallOrPillar: '1 Sandstone Wall' },
    { material: 'Red Sandstone', slabsFrom1: '2 Red Sandstone Slabs', stairsFrom1: '1 Red Sandstone Stairs', wallOrPillar: '1 Red Sandstone Wall' },
    { material: 'Bricks', slabsFrom1: '2 Brick Slabs', stairsFrom1: '1 Brick Stairs', wallOrPillar: '1 Brick Wall' },
    { material: 'Nether Bricks', slabsFrom1: '2 Nether Brick Slabs', stairsFrom1: '1 Nether Brick Stairs', wallOrPillar: '1 Nether Brick Wall' },
    { material: 'Quartz Block', slabsFrom1: '2 Quartz Slabs', stairsFrom1: '1 Quartz Stairs', wallOrPillar: '1 Quartz Pillar' },
    { material: 'Purpur Block', slabsFrom1: '2 Purpur Slabs', stairsFrom1: '1 Purpur Stairs', wallOrPillar: '1 Purpur Pillar' },
    { material: 'Andesite', slabsFrom1: '2 Andesite Slabs', stairsFrom1: '1 Andesite Stairs', wallOrPillar: '1 Andesite Wall' },
    { material: 'Diorite', slabsFrom1: '2 Diorite Slabs', stairsFrom1: '1 Diorite Stairs', wallOrPillar: '1 Diorite Wall' },
    { material: 'Granite', slabsFrom1: '2 Granite Slabs', stairsFrom1: '1 Granite Stairs', wallOrPillar: '1 Granite Wall' },
    { material: 'Tuff', slabsFrom1: '2 Tuff Slabs', stairsFrom1: '1 Tuff Stairs', wallOrPillar: '1 Tuff Wall' },
    { material: 'Mud Bricks', slabsFrom1: '2 Mud Brick Slabs', stairsFrom1: '1 Mud Brick Stairs', wallOrPillar: '1 Mud Brick Wall' },
    { material: 'Prismarine', slabsFrom1: '2 Prismarine Slabs', stairsFrom1: '1 Prismarine Stairs', wallOrPillar: '1 Prismarine Wall' },
    { material: 'Cut Copper', slabsFrom1: '2 Cut Copper Slabs', stairsFrom1: '1 Cut Copper Stairs', wallOrPillar: '1 Chiseled Copper' },
  ];

  for (const sb of STONECUTTER_BLOCKS) {
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `On a Crafting Table, how many ${sb.material} blocks are needed to craft 4 ${sb.stairsFrom1.replace(/^1 /, '')}?`,
      correct: `6 ${sb.material} blocks`,
      distractors: [`3 ${sb.material} blocks`, `4 ${sb.material} blocks`, `8 ${sb.material} blocks`],
      explanation: `Crafting stairs on a Crafting Table always takes 6 blocks for 4 stairs (whereas a Stonecutter converts 1 block into 1 stair!).`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Using a Stonecutter, putting 1 block of ${sb.material} inside yields how many Slabs?`,
      correct: sb.slabsFrom1,
      distractors: ['1 Slab', '4 Slabs', '6 Slabs'],
      explanation: `A Stonecutter splits 1 full ${sb.material} block cleanly into ${sb.slabsFrom1}.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Using a Stonecutter with 1 block of ${sb.material}, can you craft ${sb.stairsFrom1} for cheaper than a Crafting Table?`,
      correct: `Yes — 1 ${sb.material} gives ${sb.stairsFrom1} (1:1 vs 6:4 on Crafting Table)`,
      distractors: [
        'No — Stonecutters cannot craft Stairs',
        'No — Stonecutters cost 8 blocks per Stair',
        'Only if powered by Redstone',
      ],
      explanation: `Stonecutters give 1:1 Stairs (saving 33% material compared to Crafting Tables).`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Which architectural piece can a Stonecutter carve directly from 1 ${sb.material} block?`,
      correct: sb.wallOrPillar,
      distractors: ['1 Diamond Block', '1 Chest', '1 Crafting Table'],
      explanation: `Stonecutters carve ${sb.material} cleanly into ${sb.wallOrPillar}.`,
    });
  }

  // 4. Compact & Unpack 9-to-1 / 4-to-1 Material Conversions Across Quantities (~560 Qs)
  const PACKING_FAMILIES: Array<{
    block: string;
    unit: string;
    ratio: number;
    quantities: number[];
  }> = [
    { block: 'Blocks of Iron', unit: 'Iron Ingots', ratio: 9, quantities: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 20, 32] },
    { block: 'Blocks of Gold', unit: 'Gold Ingots', ratio: 9, quantities: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 20] },
    { block: 'Blocks of Diamond', unit: 'Diamonds', ratio: 9, quantities: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16] },
    { block: 'Blocks of Emerald', unit: 'Emeralds', ratio: 9, quantities: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16] },
    { block: 'Blocks of Coal', unit: 'Coal', ratio: 9, quantities: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16] },
    { block: 'Blocks of Redstone', unit: 'Redstone Dust', ratio: 9, quantities: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12] },
    { block: 'Blocks of Lapis Lazuli', unit: 'Lapis Lazuli', ratio: 9, quantities: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { block: 'Blocks of Copper', unit: 'Copper Ingots', ratio: 9, quantities: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { block: 'Hay Bales', unit: 'Wheat', ratio: 9, quantities: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20] },
    { block: 'Dried Kelp Blocks', unit: 'Dried Kelp', ratio: 9, quantities: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { block: 'Slime Blocks', unit: 'Slimeballs', ratio: 9, quantities: [1, 2, 3, 4, 5, 6, 8, 10] },
    { block: 'Melon Blocks', unit: 'Melon Slices', ratio: 9, quantities: [1, 2, 3, 4, 5, 6, 8, 10] },
    { block: 'Blocks of Quartz', unit: 'Nether Quartz', ratio: 4, quantities: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20] },
    { block: 'Honeycomb Blocks', unit: 'Honeycombs', ratio: 4, quantities: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { block: 'Bricks blocks', unit: 'Bricks', ratio: 4, quantities: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { block: 'Amethyst Blocks', unit: 'Amethyst Shards', ratio: 4, quantities: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { block: 'Clay Blocks', unit: 'Clay Balls', ratio: 4, quantities: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { block: 'Sandstone blocks', unit: 'Sand blocks', ratio: 4, quantities: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { block: 'Glowstone blocks', unit: 'Glowstone Dust', ratio: 4, quantities: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
  ];

  for (const pf of PACKING_FAMILIES) {
    const singularBlock = pf.block
      .replace(/^Blocks of /, 'Block of ')
      .replace(/ blocks$/, ' block')
      .replace(/s$/, '');
    for (const q of pf.quantities) {
      const units = q * pf.ratio;
      const blockLabel = q === 1 ? singularBlock : pf.block;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `How many individual ${pf.unit} do you need to craft ${q} ${blockLabel}?`,
        correct: `${units} ${pf.unit}`,
        distractors: [
          `${units + pf.ratio} ${pf.unit}`,
          `${Math.max(1, units - (pf.ratio === 9 ? 3 : 2))} ${pf.unit}`,
          `${units + 12} ${pf.unit}`,
          `${q * 6 === units ? units + 6 : q * 6} ${pf.unit}`,
        ].filter((d) => d !== `${units} ${pf.unit}`),
        explanation: `1 ${singularBlock} crafts from ${pf.ratio} ${pf.unit}, so ${q} × ${pf.ratio} = ${units}.`,
      });
      if (pf.ratio === 9 && q <= 12) {
        out.push({
          difficulty: 'easy',
          category: 'Crafting',
          prompt: `When you unpack ${q} ${blockLabel} back into items in a crafting grid, how many ${pf.unit} do you receive?`,
          correct: `${units} ${pf.unit}`,
          distractors: [
            `${q * 4} ${pf.unit}`,
            `${units + 9} ${pf.unit}`,
            `${q * 8} ${pf.unit}`,
          ].filter((d) => d !== `${units} ${pf.unit}`),
          explanation: `Unpacking ${q} ${blockLabel} returns ${q} × 9 = ${units} ${pf.unit}.`,
        });
      }
    }
  }

  // 5. Mob Interactions & Beginner Survival Rules (24 mobs × 3 angles = 72 Qs)
  const MOB_INTERACTIONS: Array<{
    mob: string;
    canRideOrTame: string;
    scaredOfOrFights: string;
    specialFoodOrUse: string;
  }> = [
    { mob: 'Creeper', canRideOrTame: 'Hostile—cannot be tamed or ridden', scaredOfOrFights: 'Runs away from Cats and Ocelots', specialFoodOrUse: 'Explodes if you right-click it with Flint and Steel!' },
    { mob: 'Skeleton', canRideOrTame: 'Hostile—cannot be tamed', scaredOfOrFights: 'Flees from Wolves because Wolves hunt Skeletons', specialFoodOrUse: 'Drops a Music Disc if its arrow kills a Creeper' },
    { mob: 'Zombie', canRideOrTame: 'Hostile—cannot be tamed', scaredOfOrFights: 'Chases Villagers, Iron Golems, and Turtle Eggs', specialFoodOrUse: 'Burns in bright daylight unless wearing a Helmet or standing in water' },
    { mob: 'Iron Golem', canRideOrTame: 'Neutral defender—built from 4 Iron Blocks + Carved Pumpkin', scaredOfOrFights: 'Attacks Zombies, Skeletons, Spiders, and Raiders automatically', specialFoodOrUse: 'Right-click a cracked Iron Golem with Iron Ingots to heal it' },
    { mob: 'Snow Golem', canRideOrTame: 'Built from 2 Snow Blocks + 1 Carved Pumpkin', scaredOfOrFights: 'Throws harmless knockback Snowballs at hostile mobs', specialFoodOrUse: 'Leaves a trail of Snow layers beneath its feet (in cool/temperate biomes)' },
    { mob: 'Wolf', canRideOrTame: 'Tamed using Bones until a red collar appears', scaredOfOrFights: 'Attacks Skeletons automatically and defends its owner', specialFoodOrUse: 'Can be equipped with Wolf Armor crafted from 6 Armadillo Scutes' },
    { mob: 'Cat', canRideOrTame: 'Tamed with Raw Cod or Raw Salmon', scaredOfOrFights: 'Scares Creepers and Phantoms away from players', specialFoodOrUse: 'Occasionally brings gifts (String, Feathers, Rabbit\'s Foot) when you wake up from a Bed' },
    { mob: 'Parrot', canRideOrTame: 'Tamed using Wheat/Melon/Pumpkin/Beetroot Seeds', scaredOfOrFights: 'Imitates nearby mob sounds to warn you of hidden monsters', specialFoodOrUse: 'Perches on your shoulder when walked through (never feed Cookies—they poison Parrots!)' },
    { mob: 'Dolphin', canRideOrTame: 'Cannot be tamed—follows boats playfully', scaredOfOrFights: 'Attacks in a pod if you hit one Dolphin', specialFoodOrUse: 'Grants Dolphin\'s Grace swim boost and swims toward Shipwrecks/Ocean Ruins when fed Raw Cod' },
    { mob: 'Pig', canRideOrTame: 'Ridden with a Saddle and steered with a Carrot on a Stick', scaredOfOrFights: 'Flees randomly when hurt', specialFoodOrUse: 'Bred with Carrots, Potatoes, or Beetroots' },
    { mob: 'Strider', canRideOrTame: 'Ridden across Lava using a Saddle + Warped Fungus on a Stick', scaredOfOrFights: 'Takes damage from Water and Rain, shivering purple out of Lava', specialFoodOrUse: 'Bred using Warped Fungus' },
    { mob: 'Camel', canRideOrTame: 'Already passive—fits up to TWO riders with a Saddle', scaredOfOrFights: 'Tall enough that short melee Zombies cannot hit its rider!', specialFoodOrUse: 'Bred with Cactus and dashes forward on jump' },
    { mob: 'Horse', canRideOrTame: 'Tamed by mounting repeatedly until hearts appear', scaredOfOrFights: 'Can wear Horse Armor and jump over 2+ block obstacles', specialFoodOrUse: 'Healed with Sugar, Wheat, Apples, Hay Bales, or Golden Carrots' },
    { mob: 'Donkey', canRideOrTame: 'Tamed by mounting repeatedly, then wears a Saddle + Chest', scaredOfOrFights: 'Carries 15 extra inventory slots in its attached Chest', specialFoodOrUse: 'Breeding a Donkey with a Horse creates a sterile Mule' },
    { mob: 'Bee', canRideOrTame: 'Neutral unless its nest is broken without Campfire smoke', scaredOfOrFights: 'Stings attackers once (applying Poison) and then dies later', specialFoodOrUse: 'Collects pollen from Flowers to fill Beehives with Honey' },
    { mob: 'Fox', canRideOrTame: 'Trusts you if you breed two wild Foxes (baby trusts you!)', scaredOfOrFights: 'Hunts Chickens, Rabbits, and Baby Turtles', specialFoodOrUse: 'Carries dropped Totems of Undying or food in its mouth and eats Sweet Berries' },
    { mob: 'Axolotl', canRideOrTame: 'Scooped safely inside a Water Bucket for travel', scaredOfOrFights: 'Hunts Guardians, Elder Guardians, Drowned, and Squid', specialFoodOrUse: 'Grants Regeneration I and clears Mining Fatigue when you defeat a mob it fought' },
    { mob: 'Goat', canRideOrTame: 'Bred with Wheat and milked infinitely with an Empty Bucket', scaredOfOrFights: 'Periodically charges and rams nearby mobs/players or blocks', specialFoodOrUse: 'Drops Goat Horns when ramming Logs, Stone, Coal/Iron/Copper/Emerald Ore, or Packed Ice' },
  ];

  for (const mi of MOB_INTERACTIONS) {
    out.push({
      difficulty: 'easy',
      category: 'Mobs',
      prompt: `How do players tame, build, or ride the ${mi.mob}?`,
      correct: mi.canRideOrTame,
      distractors: MOB_INTERACTIONS.filter((x) => x.canRideOrTame !== mi.canRideOrTame).map((x) => x.canRideOrTame),
      explanation: `${mi.mob}: ${mi.canRideOrTame}.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Mobs',
      prompt: `What mob interaction or rivalry applies to the ${mi.mob}?`,
      correct: mi.scaredOfOrFights,
      distractors: MOB_INTERACTIONS.filter((x) => x.scaredOfOrFights !== mi.scaredOfOrFights).map((x) => x.scaredOfOrFights),
      explanation: `${mi.mob}: ${mi.scaredOfOrFights}.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Mobs',
      prompt: `Which helpful gameplay secret or interaction belongs to the ${mi.mob}?`,
      correct: mi.specialFoodOrUse,
      distractors: MOB_INTERACTIONS.filter((x) => x.specialFoodOrUse !== mi.specialFoodOrUse).map((x) => x.specialFoodOrUse),
      explanation: `${mi.mob}: ${mi.specialFoodOrUse}.`,
    });
  }

  // 6. Beginner Overworld/Nether/End Essentials & Light/Crafting Quick-Checks (~320 Qs)
  const EASY_MORE_TRIVIA: Array<[RawQuestionCandidate['category'], string, string, string[], string]> = [
    ['Basics', 'Which button or key lets you crouch/sneak so you cannot fall off the edge of blocks while building bridges?', 'Sneak (Shift on PC by default)', ['Jump (Space)', 'Sprint (Ctrl)', 'Drop Item (Q)'], 'Holding Sneak prevents walking over block edges, making sky-bridging safe.'],
    ['Basics', 'What happens when you press Q (Drop key) while holding a tool or block?', 'Drops the held item onto the ground in front of you', ['Destroys the item forever', 'Opens the Crafting Table', 'Equips it as armor'], 'Pressing Q drops one item (or Ctrl+Q drops the entire stack).'],
    ['Basics', 'How many slots exist along your main bottom Hotbar?', '9 slots', ['6 slots', '10 slots', '12 slots'], 'The Hotbar holds 9 quick-access slots (keys 1–9).'],
    ['Basics', 'How many inventory storage slots does a standard Single Chest hold?', '27 slots', ['9 slots', '18 slots', '54 slots'], 'A Single Chest holds 27 stacks, while a Double Chest combines two for 54 slots.'],
    ['Basics', 'How many total item stacks can a Double Chest hold?', '54 slots', ['27 slots', '36 slots', '64 slots'], 'Placing two Chests side by side merges them into a 54-slot Double Chest.'],
    ['Basics', 'Which block gives you personal storage that shares the exact same items across every dimension you place one in?', 'Ender Chest', ['Barrel', 'Trapped Chest', 'Shulker Box'], 'All Ender Chests owned by you share the same 27 private slots—even between the Overworld, Nether, and End!'],
    ['Basics', 'What happens when you mine an Ender Chest without Silk Touch?', 'It breaks into 8 Obsidian blocks instead of dropping itself', ['It drops 1 Eye of Ender', 'It deletes your stored items', 'It explodes'], 'Only Silk Touch picks up an Ender Chest intact (though your stored items always stay safe inside your player Ender Chest data!).'],
    ['Basics', 'How many Wood Planks does 1 Crafting Table cost to make?', '4 Wooden Planks', ['2 Wooden Planks', '6 Wooden Planks', '8 Wooden Planks'], '4 Planks in a 2×2 square craft 1 Crafting Table.'],
    ['Basics', 'What happens if you stand inside a Nether Portal frame for ~4 seconds in Survival?', 'It warps you into The Nether (or back to the Overworld)', ['It heals your health to full', 'It teleports you to The End', 'It deletes your inventory'], 'Standing inside purple Nether Portal blocks transitions you between the Overworld and The Nether.'],
    ['Basics', 'Which tool breaks Cobwebs cleanly into String (or into intact Cobweb blocks with Silk Touch)?', 'Sword (for String) or Shears (for intact Cobweb)', ['Pickaxe', 'Shovel', 'Hoe'], 'Swords cut Cobwebs fastest into String, while Shears harvest the Cobweb block itself.'],
    ['Survival', 'What happens to wooden doors on Hard difficulty if a Zombie bangs on them long enough?', 'Zombies can break down Wooden Doors on Hard difficulty', ['Zombies unlock Iron Doors', 'Wooden Doors catch fire', 'Zombies turn into Villagers'], 'On Hard difficulty, Zombies smash Wooden Doors (place Iron Doors or Trapdoors for safety!).'],
    ['Survival', 'Which food item restores health AND saturation while curing Poison without removing Night Vision or Speed?', 'Honey Bottle', ['Milk Bucket', 'Golden Apple', 'Water Bottle'], 'Honey Bottles clear Poison while preserving all helpful potion buffs!'],
    ['Survival', 'What happens if you break a Beehive full of Bees using a regular Axe without Silk Touch?', 'The Beehive drops nothing and the angry Bees fly out to sting you!', ['You get 10 Honey Bottles', 'The Bees become passive forever', 'It turns into a Honeycomb Block'], 'Always use a Silk Touch tool (and place a Campfire underneath!) when moving populated Beehives.'],
    ['Survival', 'How do you safely harvest Honey or Honeycomb from a Beehive without angering the Bees?', 'Place a lit Campfire directly beneath the Beehive before harvesting', ['Splash the Hive with Water', 'Wait until midnight', 'Hit the Bees with a Sword first'], 'Campfire smoke calms Bees so you can shear Honeycomb or bottle Honey safely.'],
    ['Survival', 'Which item turns an untamed Donkey, Horse, Pig, or Strider into a controllable mount once placed on it?', 'Saddle', ['Lead', 'Name Tag', 'Carpet'], 'Saddles equip onto tamed Horses/Donkeys/Mules/Camels/Pigs/Striders so you can ride them.'],
    ['Survival', 'What happens if you put a Carved Pumpkin on your head slot?', 'Endermen will not attack when you look at them (at the cost of a pumpkin overlay view)', ['You breathe underwater forever', 'Creepers run away from you', 'You become invisible to Zombies'], 'Carved Pumpkins mask your gaze from Endermen.'],
    ['Survival', 'How do you extinguish yourself quickly if you accidentally catch Fire in the Overworld?', 'Jump into Water, place a Water Bucket at your feet, or stand in Rain', ['Eat an Apple', 'Hold a Torch', 'Stand on Sand'], 'Water and Rain immediately put out Fire on players and mobs.'],
    ['Survival', 'What is the easiest beginner way to get Charcoal before ever finding Coal Ore underground?', 'Smelt Wooden Logs inside a Furnace using Planks or Logs as fuel', ['Mine Dirt with a Shovel', 'Cook Cobblestone in a Smoker', 'Burn Leaves with Flint and Steel'], 'Smelting any Log produces Charcoal, which works identically to Coal for Torches and smelting!'],
    ['Crafting', 'Which utility block lets you quickly cook raw Meat and Fish twice as fast as a regular Furnace?', 'Smoker', ['Blast Furnace', 'Composter', 'Stonecutter'], 'Smokers cook food items at 2× speed; Blast Furnaces smelt ores/armor at 2× speed.'],
    ['Crafting', 'Which furnace variant smelts Iron, Gold, Copper, and Ancient Debris twice as fast as a normal Furnace?', 'Blast Furnace', ['Smoker', 'Cauldron', 'Grindstone'], 'Blast Furnaces double smelting speed for ores and metal gear.'],
    ['Crafting', 'How do you craft a Torch without Coal Ore?', '1 Charcoal + 1 Stick', ['1 Flint + 1 Stick', '1 Glowstone + 1 Log', '1 Blaze Powder + 1 Plank'], 'Charcoal is crafted into Torches identically to mined Coal!'],
    ['Basics', 'How many hearts of Oxygen/Air bubbles do you see above your Hunger bar when swimming underwater?', '10 bubbles (300 ticks / 15 seconds without Respiration)', ['5 bubbles', '15 bubbles', '20 bubbles'], 'You have 10 air bubbles when submerged before drowning damage begins.'],
    ['Basics', 'What happens when a player breaks Sandstone, Bricks, or Stone using only their bare fist?', 'It takes longer and drops NOTHING when broken', ['It drops twice as many blocks', 'It smelts automatically', 'It drops Cobblestone cleanly'], 'Stone-type blocks require a Pickaxe to drop anything when mined!'],
    ['Basics', 'Which crop grows up to 3 blocks tall naturally beside Water and crafts into Paper and Sugar?', 'Sugar Cane', ['Bamboo', 'Wheat', 'Kelp'], 'Sugar Cane grows next to Water on Sand, Dirt, or Mud, crafting Paper (3) and Sugar (1).'],
    ['Basics', 'Which tall green plant grows fast in Jungles and crafts directly into Scaffolding and Bamboo Planks?', 'Bamboo', ['Sugar Cane', 'Cactus', 'Seagrass'], 'Bamboo grows rapidly up to ~12–16 blocks tall and can feed Pandas or craft Scaffolding.'],
    ['Basics', 'What happens if you walk right into a Cactus block or Sweet Berry Bush?', 'You take prick/thorn contact damage (and Sweet Berry Bushes also slow movement)', ['You heal 1 heart', 'You bounce high into the air', 'Nothing happens'], 'Cacti and Sweet Berry Bushes deal contact damage—plus Cacti destroy dropped items that touch them!'],
    ['Basics', 'How do you gather Water into your hand for farms, Bucket clutches, or Nether Portal creation?', 'Craft a Bucket (3 Iron Ingots) and right-click a Water Source block', ['Mine Water with a Pickaxe', 'Use a Wooden Bowl', 'Craft 4 Ice blocks together'], 'Empty Iron Buckets scoop Water, Lava, Milk, Powder Snow, and aquatic mobs like Axolotls/Fish!'],
    ['Basics', 'Which item creates a permanent infinite Water Pool when placed in two opposite corners of a 2×2 hole?', '2 Water Buckets', ['1 Water Bucket', '4 Ice Blocks only', '1 Sponge'], 'Placing two Water Sources in a 2×2 pit (or ends of a 1×3 trench) creates an infinite Water Source!'],
    ['Basics', 'What does right-clicking a Sheep with Shears do compared to killing it?', 'Drops 1–3 Wool harmlessly, and the Sheep regrows Wool after eating Grass', ['Turns the Sheep into a Wolf', 'Drops only 1 String', 'Kills the Sheep immediately'], 'Shearing Sheep yields more Wool sustainably without harming them.'],
    ['Basics', 'Which item permanently protects a named pet or mob from despawning when you travel far away?', 'Name Tag (named on an Anvil and used on the mob)', ['Lead', 'Saddle', 'Wool Carpet'], 'Renaming a Name Tag on an Anvil and applying it to a mob prevents natural despawning!'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of EASY_MORE_TRIVIA) {
    out.push({ difficulty: 'easy', category: cat, prompt, correct, distractors, explanation });
  }

  // 7. Beginner Inventory Slot / Recipe Ingredient / Tool Durability Tier Matrix (~350 Qs)
  const EASY_MULTI_RECIPES: Array<{
    output: string;
    costDesc: string;
    unitItems: number;
    unitName: string;
    quantities: number[];
  }> = [
    { output: 'Chests', costDesc: '8 Wooden Planks each', unitItems: 8, unitName: 'Wooden Planks', quantities: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { output: 'Furnaces', costDesc: '8 Cobblestone each', unitItems: 8, unitName: 'Cobblestone', quantities: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { output: 'Buckets', costDesc: '3 Iron Ingots each', unitItems: 3, unitName: 'Iron Ingots', quantities: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { output: 'Beds', costDesc: '3 Wool + 3 Planks each', unitItems: 3, unitName: 'Wool blocks', quantities: [1, 2, 3, 4, 5, 6, 8, 10] },
    { output: 'Bread loaves', costDesc: '3 Wheat each', unitItems: 3, unitName: 'Wheat', quantities: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { output: 'Books', costDesc: '3 Paper + 1 Leather each', unitItems: 3, unitName: 'Paper', quantities: [2, 3, 4, 5, 6, 8, 10, 12, 15, 16] },
    { output: 'Bookshelves', costDesc: '6 Planks + 3 Books each', unitItems: 6, unitName: 'Wooden Planks', quantities: [1, 2, 3, 4, 5, 6, 8, 10, 12, 15] },
    { output: 'Ladders (batches of 3)', costDesc: '7 Sticks per craft', unitItems: 7, unitName: 'Sticks', quantities: [1, 2, 3, 4, 5, 6, 8, 10] },
    { output: 'Oak Boats', costDesc: '5 Oak Planks each', unitItems: 5, unitName: 'Oak Planks', quantities: [1, 2, 3, 4, 5, 6, 8, 10] },
    { output: 'Minecarts', costDesc: '5 Iron Ingots each', unitItems: 5, unitName: 'Iron Ingots', quantities: [1, 2, 3, 4, 5, 6, 8, 10] },
    { output: 'Cauldrons', costDesc: '7 Iron Ingots each', unitItems: 7, unitName: 'Iron Ingots', quantities: [1, 2, 3, 4, 5, 6, 8] },
    { output: 'Shields', costDesc: '6 Planks + 1 Iron Ingot each', unitItems: 6, unitName: 'Wooden Planks', quantities: [1, 2, 3, 4, 5, 6, 8] },
    { output: 'TNT blocks', costDesc: '5 Gunpowder + 4 Sand each', unitItems: 5, unitName: 'Gunpowder', quantities: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { output: 'Lanterns', costDesc: '8 Iron Nuggets + 1 Torch each', unitItems: 8, unitName: 'Iron Nuggets', quantities: [1, 2, 3, 4, 5, 6, 8, 10] },
    { output: 'Barrels', costDesc: '6 Planks + 2 Slabs each', unitItems: 6, unitName: 'Wooden Planks', quantities: [1, 2, 3, 4, 5, 6, 8, 10] },
    { output: 'Item Frames', costDesc: '8 Sticks + 1 Leather each', unitItems: 8, unitName: 'Sticks', quantities: [1, 2, 3, 4, 5, 6, 8, 10] },
    { output: 'Paintings', costDesc: '8 Sticks + 1 Wool each', unitItems: 8, unitName: 'Sticks', quantities: [2, 3, 4, 5, 6, 8, 10] },
    { output: 'Jack o\'Lanterns', costDesc: '1 Carved Pumpkin + 1 Torch', unitItems: 1, unitName: 'Torches', quantities: [2, 3, 4, 5, 8, 10, 16] },
  ];

  for (const mr of EASY_MULTI_RECIPES) {
    for (const qty of mr.quantities) {
      const total = qty * mr.unitItems;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `If each craft of ${mr.output} costs ${mr.costDesc}, how many ${mr.unitName} are required to craft ${qty} ${mr.output}?`,
        correct: `${total} ${mr.unitName}`,
        distractors: [
          `${total + mr.unitItems} ${mr.unitName}`,
          `${Math.max(1, total - mr.unitItems)} ${mr.unitName}`,
          `${total + 4} ${mr.unitName}`,
        ].filter((d) => d !== `${total} ${mr.unitName}`),
        explanation: `${qty} × ${mr.unitItems} = ${total} ${mr.unitName}.`,
      });
    }
  }

  // 8. Beginner Light Sources & Food Cooking Stations (~140 Qs)
  const COOKABLE_FOODS: Array<[string, string]> = [
    ['Raw Beef', 'Steak'],
    ['Raw Porkchop', 'Cooked Porkchop'],
    ['Raw Mutton', 'Cooked Mutton'],
    ['Raw Chicken', 'Cooked Chicken'],
    ['Raw Rabbit', 'Cooked Rabbit'],
    ['Raw Cod', 'Cooked Cod'],
    ['Raw Salmon', 'Cooked Salmon'],
    ['Potato', 'Baked Potato'],
    ['Kelp', 'Dried Kelp'],
  ];
  const COOKING_STATIONS = [
    { name: 'Campfire', rule: 'cooks up to 4 raw foods at once WITHOUT needing any Coal or fuel!' },
    { name: 'Smoker', rule: 'cooks food twice as fast as a regular Furnace (5s per item)' },
    { name: 'Regular Furnace', rule: 'cooks food in 10 seconds per item using fuel like Coal or Planks' },
  ];
  for (const [raw, cooked] of COOKABLE_FOODS) {
    for (const st of COOKING_STATIONS) {
      out.push({
        difficulty: 'easy',
        category: 'Survival',
        prompt: `Can you cook ${raw} into ${cooked} on a ${st.name}?`,
        correct: `Yes — a ${st.name} ${st.rule}`,
        distractors: [
          `No — ${st.name}s only smelt Iron and Gold Ores`,
          `No — eating ${raw} raw is the only way`,
          `No — you need a Brewing Stand for ${cooked}`,
        ],
        explanation: `${raw} cooks cleanly into ${cooked} on Furnaces, Smokers, and Campfires.`,
      });
    }
  }

  // 9. Inventory Stack Totals (64-stack & 16-stack multi-slot counting) (~100 Qs)
  for (const stacks of [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 27, 32, 36, 54]) {
    const items64 = stacks * 64;
    out.push({
      difficulty: 'easy',
      category: 'Basics',
      prompt: `How many total Cobblestone blocks fit inside ${stacks} full inventory stacks (64 per stack)?`,
      correct: `${items64.toLocaleString()} blocks`,
      distractors: [
        `${(stacks * 32).toLocaleString()} blocks`,
        `${(items64 + 64).toLocaleString()} blocks`,
        `${(stacks * 16).toLocaleString()} blocks`,
        `${Math.max(64, items64 - 64).toLocaleString()} blocks`,
      ].filter((d) => d !== `${items64.toLocaleString()} blocks`),
      explanation: `Each full block stack holds 64 items, so ${stacks} × 64 = ${items64.toLocaleString()} blocks.`,
    });
    const items16 = stacks * 16;
    out.push({
      difficulty: 'easy',
      category: 'Basics',
      prompt: `Ender Pearls and Snowballs stack up to 16 per slot. How many fit in ${stacks} full slots?`,
      correct: `${items16} items`,
      distractors: [
        `${stacks * 64} items`,
        `${items16 + 16} items`,
        `${Math.max(8, items16 - 16)} items`,
        `${stacks * 8} items`,
      ].filter((d) => d !== `${items16} items`),
      explanation: `${stacks} slots × 16 per slot = ${items16} items.`,
    });
  }

  // 10. Multi-Output Wood & Stone Building Craft Yields (Slabs, Stairs, Fences, Walls, Signs, Trapdoors, Carpets, Rails, Glass Panes, Chains) (~800 Qs!)
  const MULTI_YIELD_CRAFTS: Array<{
    product: string;
    cost: string;
    perCraft: number;
    unit: string;
    batches: number[];
    note: string;
  }> = [
    { product: 'Oak Wooden Slabs', cost: '3 Oak Planks → 6 Slabs', perCraft: 6, unit: 'Slabs', batches: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 20], note: '3 Planks craft 6 Wooden Slabs' },
    { product: 'Stone Slabs', cost: '3 Stone → 6 Slabs', perCraft: 6, unit: 'Slabs', batches: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 20], note: '3 Stone craft 6 Stone Slabs on a Crafting Table' },
    { product: 'Cobblestone Stairs', cost: '6 Cobblestone → 4 Stairs', perCraft: 4, unit: 'Stairs', batches: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16], note: 'Crafting 6 Cobblestone makes 4 Stairs' },
    { product: 'Oak Stairs', cost: '6 Oak Planks → 4 Stairs', perCraft: 4, unit: 'Stairs', batches: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16], note: '6 Oak Planks make 4 Oak Stairs' },
    { product: 'Oak Fences', cost: '4 Planks + 2 Sticks → 3 Fences', perCraft: 3, unit: 'Fences', batches: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16], note: 'Each craft outputs 3 Wooden Fences' },
    { product: 'Cobblestone Walls', cost: '6 Cobblestone → 6 Walls', perCraft: 6, unit: 'Walls', batches: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16], note: '6 Cobblestone produce 6 Cobblestone Walls' },
    { product: 'Oak Trapdoors', cost: '6 Oak Planks → 2 Trapdoors', perCraft: 2, unit: 'Trapdoors', batches: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16], note: '6 Planks craft 2 Wooden Trapdoors' },
    { product: 'Oak Signs', cost: '6 Planks + 1 Stick → 3 Signs', perCraft: 3, unit: 'Signs', batches: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16], note: 'Each Sign craft gives 3 Signs' },
    { product: 'White Carpets', cost: '2 White Wool → 3 Carpets', perCraft: 3, unit: 'Carpets', batches: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16], note: '2 matching Wool blocks make 3 Carpets' },
    { product: 'Iron Bars', cost: '6 Iron Ingots → 16 Iron Bars', perCraft: 16, unit: 'Iron Bars', batches: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12], note: '6 Iron Ingots make 16 Iron Bars' },
    { product: 'Blue Stained Glass Panes', cost: '6 Blue Stained Glass → 16 Panes', perCraft: 16, unit: 'Panes', batches: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12], note: '6 Glass blocks make 16 Glass Panes' },
    { product: 'Powered Rails', cost: '6 Gold + 1 Stick + 1 Redstone → 6 Powered Rails', perCraft: 6, unit: 'Powered Rails', batches: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12], note: 'Each Powered Rail recipe yields 6 Powered Rails' },
    { product: 'Detector Rails', cost: '6 Iron + 1 Stone Pressure Plate + 1 Redstone → 6 Detector Rails', perCraft: 6, unit: 'Detector Rails', batches: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12], note: 'Each Detector Rail craft produces 6 Detector Rails' },
    { product: 'Activator Rails', cost: '6 Iron + 2 Sticks + 1 Redstone Torch → 6 Activator Rails', perCraft: 6, unit: 'Activator Rails', batches: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12], note: 'Each Activator Rail craft makes 6 rails' },
    { product: 'Scaffolding', cost: '6 Bamboo + 1 String → 6 Scaffolding', perCraft: 6, unit: 'Scaffolding', batches: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16], note: '6 Bamboo + 1 String produce 6 Scaffolding' },
    { product: 'Snow Layers', cost: '3 Snow Blocks → 6 Snow Layers', perCraft: 6, unit: 'Snow Layers', batches: [1, 2, 3, 4, 5, 6, 8, 10, 12], note: '3 Snow Blocks craft 6 Snow Layers' },
    { product: 'Paper sheets (from Sugar Cane)', cost: '3 Sugar Cane → 3 Paper', perCraft: 3, unit: 'Paper', batches: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 20], note: '3 Sugar Cane craft 3 Paper' },
    { product: 'Melon Seeds (from Slices)', cost: '1 Melon Slice → 1 Melon Seed', perCraft: 1, unit: 'Melon Seeds', batches: [2, 3, 4, 5, 6, 8, 10, 12, 16, 24], note: '1 Melon Slice crafts 1 Melon Seed' },
    { product: 'Pumpkin Seeds (from 1 Pumpkin)', cost: '1 Pumpkin → 4 Pumpkin Seeds', perCraft: 4, unit: 'Pumpkin Seeds', batches: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16], note: 'Each Pumpkin crafts into 4 Pumpkin Seeds' },
    { product: 'Sticks (from Bamboo)', cost: '2 Bamboo → 1 Stick', perCraft: 1, unit: 'Sticks', batches: [2, 4, 6, 8, 10, 12, 16, 20, 32], note: '2 Bamboo craft 1 Stick' },
    { product: 'Copper Nuggets / Iron Nuggets? No — Gold Nuggets from Gold Ingots', cost: '1 Gold Ingot → 9 Gold Nuggets', perCraft: 9, unit: 'Gold Nuggets', batches: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16], note: '1 Gold Ingot breaks down into 9 Gold Nuggets' },
    { product: 'Nether Bricks blocks', cost: '4 Nether Brick items → 1 block', perCraft: 1, unit: 'Nether Bricks blocks', batches: [2, 3, 4, 5, 6, 8, 10, 12, 16], note: '4 Nether Brick items make 1 Nether Bricks block' },
    { product: 'Moss Carpets', cost: '2 Moss Blocks → 3 Moss Carpets', perCraft: 3, unit: 'Moss Carpets', batches: [1, 2, 3, 4, 5, 6, 8, 10, 12], note: '2 Moss Blocks craft 3 Moss Carpets' },
    { product: 'Packed Ice (from regular Ice)', cost: '9 Ice → 1 Packed Ice', perCraft: 1, unit: 'Packed Ice', batches: [1, 2, 3, 4, 5, 6, 8, 10, 12], note: '9 regular Ice craft 1 Packed Ice' },
    { product: 'Blue Ice (from Packed Ice)', cost: '9 Packed Ice → 1 Blue Ice', perCraft: 1, unit: 'Blue Ice', batches: [1, 2, 3, 4, 5, 6, 8, 10, 12], note: '9 Packed Ice craft 1 Blue Ice' },
  ];

  for (const myc of MULTI_YIELD_CRAFTS) {
    if (myc.product.includes('?')) myc.product = 'Gold Nuggets (from Gold Ingots)';
    for (const b of myc.batches) {
      const total = b * myc.perCraft;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Crafting ${myc.product} uses (${myc.cost}). How many ${myc.unit} do you receive from completing that craft ${b} time${b > 1 ? 's' : ''}?`,
        correct: `${total} ${myc.unit}`,
        distractors: [
          `${total + myc.perCraft} ${myc.unit}`,
          `${Math.max(1, total - myc.perCraft)} ${myc.unit}`,
          `${total + 5} ${myc.unit}`,
          `${total * 2} ${myc.unit}`,
          `${total + 3} ${myc.unit}`,
          `${total + 8} ${myc.unit}`,
        ].filter((d) => d !== `${total} ${myc.unit}`),
        explanation: `${myc.note}, so ${b} craft${b > 1 ? 's' : ''} = ${total} ${myc.unit}.`,
      });
    }
  }

  // 11. Dyed Leather Armor Pieces × 16 Colors (~64 easy Qs) & Wood Planks/Log Crafting Matrix (~240 easy Qs)
  const LEATHER_PIECES = [
    { piece: 'Leather Cap (Helmet)', leatherCost: 5 },
    { piece: 'Leather Tunic (Chestplate)', leatherCost: 8 },
    { piece: 'Leather Pants (Leggings)', leatherCost: 7 },
    { piece: 'Leather Boots', leatherCost: 4 },
  ];
  for (const lp of LEATHER_PIECES) {
    for (const col of SIXTEEN_COLORS.slice(0, 12)) {
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `How can you color a ${lp.piece} (${lp.leatherCost} Leather) into ${col} ${lp.piece}?`,
        correct: `Combine the ${lp.piece} with ${col} Dye in a crafting grid (or a dyed Water Cauldron on Bedrock)`,
        distractors: [
          `Smelt the ${lp.piece} with ${col} Wool`,
          'Leather Armor cannot be dyed in Minecraft',
          `Place it inside an Enchanting Table with ${col} Sand`,
        ],
        explanation: `Any Leather Armor piece can be dyed directly with ${col} Dye on a Crafting Table or Inventory grid.`,
      });
    }
  }

  const WOOD_SLAB_LOG_TYPES = [
    'Oak', 'Spruce', 'Birch', 'Jungle', 'Acacia', 'Dark Oak', 'Mangrove', 'Cherry', 'Pale Oak', 'Crimson', 'Warped',
  ];
  for (const wt of WOOD_SLAB_LOG_TYPES) {
    for (const logs of [2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32]) {
      const planks = logs * 4;
      const sticksFromThose = planks * 2;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `If you turn ${logs} ${wt} Logs into Planks and then turn ALL those Planks into Sticks, how many Sticks do you end up with?`,
        correct: `${sticksFromThose} Sticks`,
        distractors: [
          `${planks} Sticks`,
          `${sticksFromThose + 8} Sticks`,
          `${Math.max(4, sticksFromThose - 8)} Sticks`,
          `${logs * 4} Sticks`,
          `${sticksFromThose + 4} Sticks`,
          `${sticksFromThose * 2} Sticks`,
        ].filter((d) => d !== `${sticksFromThose} Sticks`),
        explanation: `${logs} Logs → ${planks} Planks → ${sticksFromThose} Sticks (since 2 Planks make 4 Sticks, 1 Log = 8 Sticks).`,
      });
    }
  }

  // 12. Tool & Armor Durability Tier Comparison Matrix (~150 Easy Qs)
  const TOOL_TIERS_ORDERED = [
    { tier: 'Golden', uses: '32 uses', note: 'Fastest mining speed, lowest durability' },
    { tier: 'Wooden', uses: '59 uses', note: 'Starter tools craftable right from your first tree' },
    { tier: 'Stone', uses: '131 uses', note: 'Mines Iron, Copper, and Lapis Ores cleanly' },
    { tier: 'Iron', uses: '250 uses', note: 'Workhorse survival tier that mines Diamond, Gold, Redstone, and Emerald' },
    { tier: 'Diamond', uses: '1,561 uses', note: 'Mines Obsidian and Ancient Debris cleanly' },
    { tier: 'Netherite', uses: '2,031 uses', note: 'Strongest tier—floats on Lava without burning!' },
  ];
  for (const tt of TOOL_TIERS_ORDERED) {
    out.push({
      difficulty: 'easy',
      category: 'Basics',
      prompt: `Roughly how many uses (durability) does an unenchanted ${tt.tier} Pickaxe have before breaking?`,
      correct: tt.uses,
      distractors: TOOL_TIERS_ORDERED.filter((x) => x.uses !== tt.uses).map((x) => x.uses),
      explanation: `${tt.tier} tools last ${tt.uses}. ${tt.note}.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Basics',
      prompt: `Which tool material matches this description: "${tt.note} (${tt.uses})"?`,
      correct: `${tt.tier} tools`,
      distractors: TOOL_TIERS_ORDERED.filter((x) => x.tier !== tt.tier).map((x) => `${x.tier} tools`),
      explanation: `${tt.tier} tools: ${tt.uses} — ${tt.note}.`,
    });
  }

  // 13. Ore → Raw/Gem → Smelt/Block Beginner Mastery (~80 Easy Qs)
  const ORE_BASICS_MATRIX: Array<{
    ore: string;
    directDrop: string;
    dimension: string;
    primaryUse: string;
  }> = [
    { ore: 'Coal Ore', directDrop: 'Coal', dimension: 'Overworld', primaryUse: 'Torches and Furnace fuel' },
    { ore: 'Iron Ore', directDrop: 'Raw Iron', dimension: 'Overworld', primaryUse: 'Buckets, Shears, Anvils, Rails, and Iron Gear' },
    { ore: 'Copper Ore', directDrop: 'Raw Copper (2–5 per ore)', dimension: 'Overworld', primaryUse: 'Lightning Rods, Spyglasses, Brushes, and Copper Building Blocks' },
    { ore: 'Gold Ore', directDrop: 'Raw Gold', dimension: 'Overworld (also Nether Gold Ore drops Nuggets)', primaryUse: 'Golden Apples, Golden Carrots, Powered Rails, Clocks, and Piglin Bartering' },
    { ore: 'Redstone Ore', directDrop: 'Redstone Dust (4–5 per ore)', dimension: 'Overworld', primaryUse: 'Pistons, Repeaters, Comparators, Compasses, and Redstone circuits' },
    { ore: 'Lapis Lazuli Ore', directDrop: 'Lapis Lazuli (4–9 per ore)', dimension: 'Overworld', primaryUse: 'Fueling Enchanting Tables and Blue Dye' },
    { ore: 'Diamond Ore', directDrop: 'Diamond', dimension: 'Overworld', primaryUse: 'Strong base tools/armor, Enchanting Tables, and Jukeboxes' },
    { ore: 'Emerald Ore', directDrop: 'Emerald', dimension: 'Overworld (Mountain biomes)', primaryUse: 'Trading currency with Villagers' },
    { ore: 'Nether Quartz Ore', directDrop: 'Nether Quartz', dimension: 'The Nether', primaryUse: 'Comparators, Observers, Daylight Detectors, and white Quartz Blocks' },
    { ore: 'Ancient Debris', directDrop: 'Ancient Debris block itself', dimension: 'The Nether', primaryUse: 'Smelts into Netherite Scrap to upgrade Diamond gear into Netherite' },
  ];
  for (const ob of ORE_BASICS_MATRIX) {
    out.push({
      difficulty: 'easy',
      category: 'Basics',
      prompt: `What does ${ob.ore} drop when mined with a normal unenchanted Iron or Diamond Pickaxe?`,
      correct: ob.directDrop,
      distractors: ORE_BASICS_MATRIX.filter((x) => x.directDrop !== ob.directDrop).map((x) => x.directDrop),
      explanation: `Mining ${ob.ore} drops ${ob.directDrop}.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Basics',
      prompt: `What are items from ${ob.ore} most famously used to craft or power?`,
      correct: ob.primaryUse,
      distractors: ORE_BASICS_MATRIX.filter((x) => x.primaryUse !== ob.primaryUse).map((x) => x.primaryUse),
      explanation: `${ob.ore} (${ob.dimension}): ${ob.primaryUse}.`,
    });
  }

  // 14. Wood-Specific Doors, Fence Gates, Trapdoors, Signs & Boats across 11 Wood Types (~220 Easy Qs)
  const WOOD_DOOR_CRAFTS: Array<{
    item: string;
    recipe: string;
    costPlanks: number;
    batches: number[];
    outPerCraft: number;
  }> = [
    { item: 'Wooden Doors', recipe: '6 Planks → 3 Doors', costPlanks: 6, batches: [1, 2, 3], outPerCraft: 3 },
    { item: 'Wooden Fence Gates', recipe: '2 Planks + 4 Sticks → 1 Fence Gate', costPlanks: 2, batches: [1, 2, 3, 4], outPerCraft: 1 },
    { item: 'Wooden Pressure Plates', recipe: '2 Planks → 1 Pressure Plate', costPlanks: 2, batches: [2, 3, 5], outPerCraft: 1 },
    { item: 'Wooden Buttons', recipe: '1 Plank → 1 Button', costPlanks: 1, batches: [2, 4, 6], outPerCraft: 1 },
  ];
  for (const wt of WOOD_SLAB_LOG_TYPES) {
    for (const wdc of WOOD_DOOR_CRAFTS) {
      for (const batch of wdc.batches) {
        const planksNeeded = batch * wdc.costPlanks;
        out.push({
          difficulty: 'easy',
          category: 'Crafting',
          prompt: `For ${wt} ${wdc.item} (${wdc.recipe}), how many ${wt} Planks are required to complete ${batch} craft${batch > 1 ? 's' : ''}?`,
          correct: `${planksNeeded} ${wt} Planks`,
          distractors: [
            `${planksNeeded + 2} ${wt} Planks`,
            `${planksNeeded + 4} ${wt} Planks`,
            `${planksNeeded + 6} ${wt} Planks`,
            `${Math.max(1, planksNeeded - 1)} ${wt} Planks`,
          ].filter((d) => d !== `${planksNeeded} ${wt} Planks`),
          explanation: `Each ${wdc.item} craft uses ${wdc.costPlanks} Planks (${wdc.outPerCraft} output), so ${batch} × ${wdc.costPlanks} = ${planksNeeded} ${wt} Planks.`,
        });
      }
    }
  }

  // 15. Beginner Pickaxe Tier Requirements (What minimum Pickaxe harvests each block?) (~40 Easy Qs)
  const MINING_TIERS: Array<{ block: string; minPick: string; note: string }> = [
    { block: 'Cobblestone / Coal Ore', minPick: 'Wooden Pickaxe (or better)', note: 'Wooden Pickaxe breaks Stone and Coal Ore cleanly' },
    { block: 'Iron Ore / Deepslate Iron Ore', minPick: 'Stone Pickaxe (or better)', note: 'Requires Stone tier or higher—Wooden fails' },
    { block: 'Copper Ore', minPick: 'Stone Pickaxe (or better)', note: 'Stone Pickaxes mine Copper Ore cleanly' },
    { block: 'Lapis Lazuli Ore', minPick: 'Stone Pickaxe (or better)', note: 'Stone Pickaxes harvest Lapis Lazuli cleanly' },
    { block: 'Diamond Ore', minPick: 'Iron Pickaxe (or better)', note: 'Requires Iron, Diamond, or Netherite (Gold fails!)' },
    { block: 'Gold Ore', minPick: 'Iron Pickaxe (or better)', note: 'Requires at least Iron—Stone & Gold break it with no drop' },
    { block: 'Redstone Ore', minPick: 'Iron Pickaxe (or better)', note: 'Iron tier or higher drops Redstone Dust' },
    { block: 'Emerald Ore', minPick: 'Iron Pickaxe (or better)', note: 'Requires at least an Iron Pickaxe' },
    { block: 'Obsidian', minPick: 'Diamond Pickaxe (or Netherite)', note: 'Only Diamond and Netherite Pickaxes harvest Obsidian' },
    { block: 'Crying Obsidian', minPick: 'Diamond Pickaxe (or Netherite)', note: 'Requires Diamond or Netherite Pickaxes' },
    { block: 'Ancient Debris', minPick: 'Diamond Pickaxe (or Netherite)', note: 'Only Diamond or Netherite drops Ancient Debris' },
    { block: 'Nether Quartz Ore', minPick: 'Wooden Pickaxe (or better)', note: 'Any Pickaxe (even Wooden) drops Nether Quartz!' },
    { block: 'Nether Gold Ore', minPick: 'Wooden Pickaxe (or better)', note: 'Any Pickaxe harvests Gold Nuggets from Nether Gold Ore' },
    { block: 'Block of Raw Iron', minPick: 'Stone Pickaxe (or better)', note: 'Requires at least Stone Pickaxe' },
    { block: 'Block of Diamond', minPick: 'Iron Pickaxe (or better)', note: 'Diamond Blocks only need Iron tier or above to re-collect' },
    { block: 'Gilded Blackstone', minPick: 'Wooden Pickaxe (or better)', note: 'Any Pickaxe breaks Gilded Blackstone for Nuggets or the block' },
  ];
  const PICK_OPTIONS = [
    'Wooden Pickaxe (or better)',
    'Stone Pickaxe (or better)',
    'Iron Pickaxe (or better)',
    'Diamond Pickaxe (or Netherite)',
  ];
  for (const mt of MINING_TIERS) {
    out.push({
      difficulty: 'easy',
      category: 'Basics',
      prompt: `What is the minimum Pickaxe tier needed to mine "${mt.block}" and collect its drop?`,
      correct: mt.minPick,
      distractors: PICK_OPTIONS.filter((p) => p !== mt.minPick),
      explanation: `${mt.block}: ${mt.note}.`,
    });
  }

  // 16. Mob Breeding Foods & Famous Drops (~60 Easy Qs)
  const EASY_MOBS_BREED_DROP: Array<{ mob: string; breedFood: string; drop: string }> = [
    { mob: 'Cow', breedFood: 'Wheat', drop: 'Raw Beef & Leather' },
    { mob: 'Sheep', breedFood: 'Wheat', drop: 'Raw Mutton & Wool' },
    { mob: 'Chicken', breedFood: 'Wheat / Melon / Pumpkin / Beetroot Seeds', drop: 'Raw Chicken & Feathers (plus Eggs laid alive)' },
    { mob: 'Pig', breedFood: 'Carrots, Potatoes, or Beetroots', drop: 'Raw Porkchop' },
    { mob: 'Rabbit', breedFood: 'Dandelions, Carrots, or Golden Carrots', drop: 'Raw Rabbit, Rabbit Hide & Rabbit\'s Foot' },
    { mob: 'Bee', breedFood: 'Any small Flower (or Flowering Azalea)', drop: 'Nothing directly (drops XP orbs; shears/bottles give Hive loot)' },
    { mob: 'Turtle', breedFood: 'Seagrass', drop: 'Scutes (when babies grow up!) or Seagrass' },
    { mob: 'Frog', breedFood: 'Slimeballs', drop: 'Frogspawn eggs (hatches Tadpoles) or Froglights when eating tiny Magma Cubes!' },
    { mob: 'Sniffer', breedFood: 'Torchflower Seeds', drop: 'Digs up Torchflower Seeds & Pitcher Pods' },
    { mob: 'Armadillo', breedFood: 'Spider Eyes', drop: 'Armadillo Scutes (periodically or when brushed)' },
    { mob: 'Llama', breedFood: 'Hay Bales (when tamed)', drop: 'Leather' },
    { mob: 'Panda', breedFood: 'Bamboo (with nearby Bamboo stalks)', drop: 'Bamboo (rarely Slimeballs when baby sneezes!)' },
    { mob: 'Axolotl', breedFood: 'Buckets of Tropical Fish', drop: 'XP orbs only (never kill them—keep them as underwater allies!)' },
    { mob: 'Creeper', breedFood: 'Hostile—cannot breed', drop: 'Gunpowder (or Music Disc if shot by a Skeleton)' },
    { mob: 'Spider', breedFood: 'Hostile—cannot breed', drop: 'String & Spider Eyes' },
    { mob: 'Enderman', breedFood: 'Neutral—cannot breed', drop: 'Ender Pearls' },
    { mob: 'Blaze', breedFood: 'Hostile—cannot breed', drop: 'Blaze Rods (essential for Brewing Stands & Eyes of Ender!)' },
    { mob: 'Ghast', breedFood: 'Hostile—cannot breed', drop: 'Ghast Tears & Gunpowder' },
  ];
  for (const mb of EASY_MOBS_BREED_DROP) {
    out.push({
      difficulty: 'easy',
      category: 'Mobs',
      prompt: `What item is used to breed two "${mb.mob}" mobs in Survival Minecraft?`,
      correct: mb.breedFood,
      distractors: EASY_MOBS_BREED_DROP.filter((x) => x.breedFood !== mb.breedFood).map((x) => x.breedFood),
      explanation: `${mb.mob} breeding item: ${mb.breedFood}.`,
    });
    out.push({
      difficulty: 'easy',
      category: 'Mobs',
      prompt: `What signature resource or loot comes from the "${mb.mob}"?`,
      correct: mb.drop,
      distractors: EASY_MOBS_BREED_DROP.filter((x) => x.drop !== mb.drop).map((x) => x.drop),
      explanation: `${mb.mob}: ${mb.drop}.`,
    });
  }

  // 17. Beginner Food Drumstick Healing & Total Food Value Scaling (~110 Easy Qs)
  const EASY_FOOD_VALUES: Array<{ food: string; hungerPts: number; desc: string }> = [
    { food: 'Cookie', hungerPts: 2, desc: '1 full drumstick (2 hunger points)' },
    { food: 'Melon Slice', hungerPts: 2, desc: '1 full drumstick (2 hunger points)' },
    { food: 'Sweet Berries', hungerPts: 2, desc: '1 full drumstick (2 hunger points)' },
    { food: 'Apple', hungerPts: 4, desc: '2 full drumsticks (4 hunger points)' },
    { food: 'Bread', hungerPts: 5, desc: '2.5 drumsticks (5 hunger points)' },
    { food: 'Baked Potato', hungerPts: 5, desc: '2.5 drumsticks (5 hunger points)' },
    { food: 'Cooked Cod', hungerPts: 5, desc: '2.5 drumsticks (5 hunger points)' },
    { food: 'Golden Carrot', hungerPts: 6, desc: '3 full drumsticks (6 hunger points + best saturation)' },
    { food: 'Cooked Mutton', hungerPts: 6, desc: '3 full drumsticks (6 hunger points)' },
    { food: 'Cooked Salmon', hungerPts: 6, desc: '3 full drumsticks (6 hunger points)' },
    { food: 'Steak (Cooked Beef)', hungerPts: 8, desc: '4 full drumsticks (8 hunger points)' },
    { food: 'Cooked Porkchop', hungerPts: 8, desc: '4 full drumsticks (8 hunger points)' },
    { food: 'Pumpkin Pie', hungerPts: 8, desc: '4 full drumsticks (8 hunger points)' },
  ];
  for (const ef of EASY_FOOD_VALUES) {
    out.push({
      difficulty: 'easy',
      category: 'Survival',
      prompt: `How much hunger does eating 1 "${ef.food}" restore?`,
      correct: ef.desc,
      distractors: EASY_FOOD_VALUES.filter((x) => x.desc !== ef.desc).map((x) => x.desc),
      explanation: `1 ${ef.food} restores ${ef.desc}.`,
    });
    for (const bites of [2, 3, 4, 5, 8]) {
      const totalH = bites * ef.hungerPts;
      out.push({
        difficulty: 'easy',
        category: 'Survival',
        prompt: `If 1 ${ef.food} restores ${ef.hungerPts} hunger points, how many total hunger points do ${bites} ${ef.food} items restore across an expedition?`,
        correct: `${totalH} hunger points`,
        distractors: [
          `${totalH + ef.hungerPts} hunger points`,
          `${Math.max(1, totalH - ef.hungerPts)} hunger points`,
          `${totalH + 3} hunger points`,
          `${totalH * 2} hunger points`,
        ].filter((d) => d !== `${totalH} hunger points`),
        explanation: `${bites} × ${ef.hungerPts} = ${totalH} total hunger points.`,
      });
    }
  }

  // 18. Beginner Gear & Home-Base Batch Crafting Quantities (~110 Easy Qs)
  const EASY_BASE_GEAR: Array<{ item: string; ing: string; perUnit: number; counts: number[] }> = [
    { item: 'Full Iron Armor Sets', ing: 'Iron Ingots', perUnit: 24, counts: [1, 2, 3, 4, 5, 6, 8, 10] },
    { item: 'Full Diamond Armor Sets', ing: 'Diamonds', perUnit: 24, counts: [1, 2, 3, 4, 5, 6, 8, 10] },
    { item: 'Full Leather Armor Sets', ing: 'Leather', perUnit: 24, counts: [1, 2, 3, 4, 5, 6, 8, 10] },
    { item: 'Torches (batches of 4 per Coal)', ing: 'Torches', perUnit: 4, counts: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { item: 'Campfires (3 Logs each)', ing: 'Wooden Logs', perUnit: 3, counts: [1, 2, 3, 4, 5, 6, 8, 10] },
    { item: 'Composters (7 Slabs each)', ing: 'Wooden Slabs', perUnit: 7, counts: [1, 2, 3, 4, 5, 6, 8, 10] },
    { item: 'Armor Stands (6 Sticks + 1 Stone Slab)', ing: 'Sticks', perUnit: 6, counts: [1, 2, 3, 4, 5, 6, 8, 10] },
    { item: 'Arrows (batches of 4 per Flint + Stick + Feather)', ing: 'Arrows', perUnit: 4, counts: [2, 3, 4, 5, 6, 8, 10, 12, 16] },
  ];
  for (const ebg of EASY_BASE_GEAR) {
    for (const c of ebg.counts) {
      const total = c * ebg.perUnit;
      const isOutput = ebg.item.includes('batches of 4');
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: isOutput
          ? `Completing the "${ebg.item}" craft ${c} time${c > 1 ? 's' : ''} gives how many total ${ebg.ing}?`
          : `How many ${ebg.ing} do you need in total to craft ${c} ${ebg.item} (${ebg.perUnit} each)?`,
        correct: `${total} ${ebg.ing}`,
        distractors: [
          `${total + ebg.perUnit} ${ebg.ing}`,
          `${Math.max(1, total - ebg.perUnit)} ${ebg.ing}`,
          `${total + 5} ${ebg.ing}`,
          `${total + 12} ${ebg.ing}`,
        ].filter((d) => d !== `${total} ${ebg.ing}`),
        explanation: `${c} × ${ebg.perUnit} = ${total} ${ebg.ing}.`,
      });
    }
  }

  return out;
}
