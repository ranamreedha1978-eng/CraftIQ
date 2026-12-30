import type { QuestionCategory } from '../types/game';
import type { RawBatch4Candidate } from './batch4Easy';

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
    const alt = correctNum + bump * 3;
    if (!seen.has(alt)) {
      seen.add(alt);
      out.push(`${alt} ${unit}`.trim());
    }
    bump++;
  }
  return out;
}

export function buildBatch4NormalCandidates(): RawBatch4Candidate[] {
  const out: RawBatch4Candidate[] = [];

  // 1. Villager Professions, Job Site Blocks & Master Trades (~104 Normal Qs)
  const VILLAGERS: Array<{ job: string; site: string; emeraldTrade: string; specialty: string }> = [
    { job: 'Librarian', site: 'Lectern', emeraldTrade: '24 Paper → 1 Emerald (or Bookshelves & Enchanted Books!)', specialty: 'Best source for Mending, Unbreaking III, and Efficiency V books' },
    { job: 'Cartographer', site: 'Cartography Table', emeraldTrade: '11 Glass Panes → 1 Emerald', specialty: 'Sells Woodland Mansion, Ocean Monument, and Trial Chambers Explorer Maps!' },
    { job: 'Cleric', site: 'Brewing Stand', emeraldTrade: '32 Rotten Flesh → 1 Emerald', specialty: 'Trades Ender Pearls, Redstone Dust, Lapis Lazuli, and Bottles o’ Enchanting!' },
    { job: 'Armorer', site: 'Blast Furnace', emeraldTrade: '15 Coal or 4 Iron Ingots → 1 Emerald', specialty: 'Master Armorers sell enchanted Diamond Chestplates & Leggings!' },
    { job: 'Weaponsmith', site: 'Grindstone', emeraldTrade: '15 Coal or 4 Iron Ingots → 1 Emerald', specialty: 'Master Weaponsmiths sell enchanted Diamond Swords & Axes!' },
    { job: 'Toolsmith', site: 'Smithing Table', emeraldTrade: '15 Coal or 4 Iron Ingots → 1 Emerald', specialty: 'Master Toolsmiths sell enchanted Diamond Pickaxes & Shovels!' },
    { job: 'Fletcher', site: 'Fletching Table', emeraldTrade: '32 Sticks → 1 Emerald', specialty: 'Easiest early-game Emerald source using Sticks + sells Tipped Arrows!' },
    { job: 'Farmer', site: 'Composter', emeraldTrade: '20 Wheat / 26 Potatoes / 22 Carrots / 6 Pumpkins → 1 Emerald', specialty: 'Trades Golden Carrots (best survival food!) at Master level' },
    { job: 'Butcher', site: 'Smoker', emeraldTrade: '14 Raw Chicken / 7 Raw Porkchop → 1 Emerald', specialty: 'Trades Sweet Berries & Cooked Porkchops for Emeralds' },
    { job: 'Shepherd', site: 'Loom', emeraldTrade: '18 Wool → 1 Emerald', specialty: 'Buys colored Wool and sells Banners & Paintings' },
    { job: 'Fisherman', site: 'Barrel', emeraldTrade: '10 Coal / 20 String → 1 Emerald', specialty: 'Buys Cod/Salmon and sells Enchanted Fishing Rods & Campfire Fish' },
    { job: 'Leatherworker', site: 'Cauldron', emeraldTrade: '6 Leather → 1 Emerald', specialty: 'Sells Leather Horse Armor and Saddles at Master level' },
    { job: 'Mason (Stone Mason)', site: 'Stonecutter', emeraldTrade: '10 Clay Balls / 20 Stone → 1 Emerald', specialty: 'Trades Quartz Pillars, Bricks, and 16 colors of Terracotta!' },
  ];
  for (const v of VILLAGERS) {
    out.push({
      difficulty: 'normal',
      category: 'Villagers',
      prompt: `Which exact workstation block must you place next to an unemployed villager to create a ${v.job}?`,
      correct: v.site,
      distractors: VILLAGERS.filter((x) => x.site !== v.site)
        .slice(0, 4)
        .map((x) => x.site),
      explanation: `Placing a ${v.site} links a villager as a ${v.job}.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Villagers',
      prompt: `Which classic base Emerald trade belongs to a ${v.job} villager?`,
      correct: v.emeraldTrade,
      distractors: VILLAGERS.filter((x) => x.emeraldTrade !== v.emeraldTrade)
        .slice(0, 4)
        .map((x) => x.emeraldTrade),
      explanation: `${v.job}: ${v.emeraldTrade}.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Villagers',
      prompt: `Why do mid-to-late game Survival players level up a ${v.job} to Master rank?`,
      correct: v.specialty,
      distractors: VILLAGERS.filter((x) => x.specialty !== v.specialty)
        .slice(0, 4)
        .map((x) => x.specialty),
      explanation: `${v.job}: ${v.specialty}.`,
    });
  }

  // 2. Potion Brewing Recipes, Modifiers & Fermented Spider Eye Corruptions (~120 Normal Qs)
  const POTION_RECIPES: Array<{ potion: string; base: string; ing: string; extended: string; tier2: string }> = [
    { potion: 'Swiftness (Speed)', base: 'Awkward Potion (Water + Nether Wart)', ing: 'Sugar', extended: '8:00 Speed I (with Redstone Dust)', tier2: 'Speed II for 1:30 (with Glowstone Dust)' },
    { potion: 'Fire Resistance', base: 'Awkward Potion', ing: 'Magma Cream', extended: '8:00 Fire Resistance (with Redstone Dust)', tier2: 'Cannot be upgraded to Tier II!' },
    { potion: 'Night Vision', base: 'Awkward Potion', ing: 'Golden Carrot', extended: '8:00 Night Vision (with Redstone Dust)', tier2: 'No Tier II (corrupted with Fermented Spider Eye -> Invisibility)' },
    { potion: 'Healing (Instant Health)', base: 'Awkward Potion', ing: 'Glistering Melon Slice', extended: 'Instant effect — Redstone has no extension', tier2: 'Instant Health II restoring 8 HP / 4 Hearts (with Glowstone Dust)' },
    { potion: 'Strength', base: 'Awkward Potion', ing: 'Blaze Powder', extended: '8:00 Strength I (+3 HP melee)', tier2: 'Strength II for 1:30 (+6 HP melee)' },
    { potion: 'Water Breathing', base: 'Awkward Potion', ing: 'Pufferfish', extended: '8:00 underwater breathing', tier2: 'No Tier II variant' },
    { potion: 'Leaping (Jump Boost)', base: 'Awkward Potion', ing: 'Rabbit’s Foot', extended: '8:00 Jump Boost I', tier2: 'Jump Boost II for 1:30' },
    { potion: 'Regeneration', base: 'Awkward Potion', ing: 'Ghast Tear', extended: '1:30 Regeneration I', tier2: 'Regeneration II for 0:22 (Java)' },
    { potion: 'Slow Falling', base: 'Awkward Potion', ing: 'Phantom Membrane', extended: '4:00 Slow Falling (with Redstone Dust)', tier2: 'No Tier II upgrade' },
    { potion: 'Turtle Master', base: 'Awkward Potion', ing: 'Turtle Shell (Helmet)', extended: '0:40 Slowness IV + Resistance III', tier2: 'Resistance IV + Slowness VI for 0:20 (80% damage cut!)' },
    { potion: 'Poison', base: 'Awkward Potion', ing: 'Spider Eye', extended: '1:30 Poison I', tier2: 'Poison II for 0:21 (Java)' },
    { potion: 'Weakness', base: 'Plain Water Bottle (NO Nether Wart needed!)', ing: 'Fermented Spider Eye directly in Water Bottle', extended: '4:00 Weakness (used to cure Zombie Villagers)', tier2: 'No Tier II' },
  ];
  for (const pr of POTION_RECIPES) {
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `What key ingredient turns an ${pr.base} into a Potion of ${pr.potion}?`,
      correct: pr.ing,
      distractors: Array.from(new Set(POTION_RECIPES.filter((x) => x.ing !== pr.ing).map((x) => x.ing))).slice(0, 4),
      explanation: `Potion of ${pr.potion} requires ${pr.ing} brewed into ${pr.base}.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `What happens when you brew Redstone Dust into a standard Potion of ${pr.potion}?`,
      correct: pr.extended,
      distractors: Array.from(new Set(POTION_RECIPES.filter((x) => x.extended !== pr.extended).map((x) => x.extended))).slice(0, 4),
      explanation: `${pr.potion} + Redstone Dust → ${pr.extended}.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `What happens if you try to upgrade a Potion of ${pr.potion} with Glowstone Dust?`,
      correct: pr.tier2,
      distractors: Array.from(new Set(POTION_RECIPES.filter((x) => x.tier2 !== pr.tier2).map((x) => x.tier2))).slice(0, 4),
      explanation: `${pr.potion} + Glowstone Dust → ${pr.tier2}.`,
    });
  }

  // 3. Furnace Fuel Efficiency & Batch Smelting Ratios (~240 Normal Qs)
  const FUELS: Array<{ fuel: string; itemsPerFuel: number; unit: string }> = [
    { fuel: 'Coal', itemsPerFuel: 8, unit: 'pieces of Coal' },
    { fuel: 'Charcoal', itemsPerFuel: 8, unit: 'pieces of Charcoal' },
    { fuel: 'Dried Kelp Block', itemsPerFuel: 20, unit: 'Dried Kelp Blocks' },
    { fuel: 'Blaze Rod', itemsPerFuel: 12, unit: 'Blaze Rods' },
    { fuel: 'Block of Coal', itemsPerFuel: 80, unit: 'Coal Blocks' },
    { fuel: 'Lava Bucket', itemsPerFuel: 100, unit: 'Lava Buckets' },
  ];
  for (const f of FUELS) {
    for (const mult of [2, 3, 4, 5, 6, 8, 10, 12, 16, 20]) {
      const itemsSmelted = mult * f.itemsPerFuel;
      out.push({
        difficulty: 'normal',
        category: 'Mechanics',
        prompt: `How many ${f.unit} does it take to smelt exactly ${itemsSmelted} items in a Furnace without wasting fuel (${f.itemsPerFuel} items per fuel)?`,
        correct: `${mult} ${f.unit}`,
        distractors: uniqueNumericDistractors(mult, [mult * 2, Math.max(1, Math.floor(mult / 2)), mult + 3, mult + 6], f.unit),
        explanation: `${itemsSmelted} items / ${f.itemsPerFuel} items per ${f.fuel} = ${mult} ${f.unit}.`,
      });
    }
    for (const fuelCount of [2, 3, 4, 5, 6, 7, 8, 9, 12, 15]) {
      const capacity = fuelCount * f.itemsPerFuel;
      out.push({
        difficulty: 'normal',
        category: 'Mechanics',
        prompt: `If you feed ${fuelCount} ${f.unit} into a Furnace (${f.itemsPerFuel} items per fuel), how many total ores or food items can it smelt before running out?`,
        correct: `${capacity} items`,
        distractors: uniqueNumericDistractors(capacity, [capacity + f.itemsPerFuel, Math.max(8, capacity - f.itemsPerFuel), capacity * 2, fuelCount * 10], 'items'),
        explanation: `${fuelCount} × ${f.itemsPerFuel} = ${capacity} items smelted.`,
      });
    }
  }

  // 4. Enchanting Conflicts & Maximum Levels (~100 Normal Qs)
  const ENCHANT_RULES: Array<[string, string, string[], string]> = [
    ['Which sword damage enchantment CANNOT be combined with Sharpness on the same Sword?', 'Smite (or Bane of Arthropods — all 3 damage enchants are mutually exclusive!)', ['Looting III', 'Sweeping Edge III', 'Fire Aspect II'], 'Sharpness, Smite, and Bane of Arthropods conflict with each other on Swords and Axes!'],
    ['Which classic Bow enchantment conflicts with Mending on a Survival Bow?', 'Infinity (you must choose either Infinity OR Mending!)', ['Power V', 'Flame', 'Punch II'], 'Infinity and Mending are mutually exclusive on Bows (Crossbows cannot take either Infinity or Flame!).'],
    ['Which Pickaxe harvest enchantment is mutually exclusive with Fortune III?', 'Silk Touch', ['Efficiency V', 'Unbreaking III', 'Mending'], 'Fortune and Silk Touch conflict on Pickaxes, Axes, Shovels, and Hoes.'],
    ['Which armor enchantment CANNOT be stacked with Protection IV on the same armor piece?', 'Blast Protection, Fire Protection, or Projectile Protection', ['Thorns III', 'Unbreaking III', 'Mending'], 'An armor piece can only hold ONE of the four Protection types at a time!'],
    ['Which Boots enchantment conflicts with Depth Strider III?', 'Frost Walker II', ['Feather Falling IV', 'Soul Speed III', 'Swift Sneak III'], 'Depth Strider and Frost Walker cannot be applied to the same pair of Boots.'],
    ['Which Trident enchantment conflicts with Loyalty III and Channeling?', 'Riptide III', ['Impaling V', 'Unbreaking III', 'Mending'], 'Riptide cannot coexist with Loyalty or Channeling because Riptide launches the player instead of throwing the Trident!'],
    ['Which Crossbow enchantment conflicts with Multishot?', 'Piercing IV', ['Quick Charge III', 'Unbreaking III', 'Mending'], 'Crossbows take either Multishot (3 arrows) OR Piercing (up to IV), never both!'],
    ['Which 1.21 Mace enchantment conflicts with Density V?', 'Breach IV (and Smite/Bane of Arthropods)', ['Wind Burst III', 'Fire Aspect II', 'Unbreaking III'], 'Density and Breach conflict on a Mace (though Wind Burst works alongside either!).'],
    ['How many full Bookshelves placed 1 block away (air gap) around an Enchanting Table unlock maximum Level 30 offers?', '15 Bookshelves', ['12 Bookshelves', '18 Bookshelves', '30 Bookshelves'], '15 Bookshelves around the Enchanting Table unlock full Level 30 enchants!'],
    ['Does placing Carpet, Torches, or Snow layers in the 1-block gap between Bookshelves and an Enchanting Table block the bookshelves?', 'YES — ANY non-air block (even Torches, Carpets, or Grass!) blocks bookshelves behind it!', ['Only solid Stone blocks it', 'Torches never block bookshelves', 'Waterlogged slabs boost levels'], 'Keep the 1-block ring around the Enchanting Table strictly empty AIR!'],
  ];
  for (const [prompt, correct, distractors, explanation] of ENCHANT_RULES) {
    out.push({ difficulty: 'normal', category: 'Enchanting', prompt, correct, distractors, explanation });
  }

  // 5. Copper Oxidation, Grates, Bulbs & Waxing Multi-Batch Math (~160 Normal Qs)
  for (const col of COLORS_16) {
    for (const sets of [1, 2, 3, 4, 5]) {
      const leather = sets * 24;
      out.push({
        difficulty: 'normal',
        category: 'Survival',
        prompt: `Crafting ${sets} complete 4-piece Leather Armor set${sets > 1 ? 's' : ''} (Helmet 5 + Tunic 8 + Pants 7 + Boots 4 = 24 Leather) dyed ${col} consumes how much Leather?`,
        correct: `${leather} Leather`,
        distractors: uniqueNumericDistractors(leather, [sets * 20, sets * 28, leather + 12, sets * 16], 'Leather'),
        explanation: `5 + 8 + 7 + 4 = 24 Leather per set → ${sets} × 24 = ${leather} Leather.`,
      });
    }
    for (const boxes of [2, 4, 6, 8, 12]) {
      const shells = boxes * 2;
      out.push({
        difficulty: 'normal',
        category: 'Nether & End',
        prompt: `Crafting ${boxes} ${col} Shulker Boxes (2 Shulker Shells + 1 Chest each, dyed ${col}) consumes how many Shulker Shells?`,
        correct: `${shells} Shulker Shells`,
        distractors: uniqueNumericDistractors(shells, [boxes, boxes * 4, shells + 4, shells + 6], 'Shulker Shells'),
        explanation: `${boxes} Shulker Boxes × 2 Shulker Shells = ${shells} Shulker Shells.`,
      });
    }
  }
  for (let count = 4; count <= 64; count += 4) {
    const grates = count * 4;
    const honeycombs = count * 4;
    out.push({
      difficulty: 'normal',
      category: 'Crafting',
      prompt: `Using ${count} Copper Blocks on a Stonecutter (1 Copper Block → 4 Copper Grates) gives how many Copper Grates?`,
      correct: `${grates} Copper Grates`,
      distractors: uniqueNumericDistractors(grates, [count, count * 2, grates + 16, Math.max(4, grates - 16)], 'Copper Grates'),
      explanation: `Stonecutters turn 1 Copper Block into 4 Copper Grates (same 4× cut bonus as Cut Copper!): ${count} × 4 = ${grates}.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `Waxing ${honeycombs} Cut Copper blocks so they freeze at their current oxidation tier consumes how many Honeycombs?`,
      correct: `${honeycombs} Honeycombs`,
      distractors: uniqueNumericDistractors(honeycombs, [count, count * 2, honeycombs + 8, honeycombs * 2], 'Honeycombs'),
      explanation: `Waxing consumes 1 Honeycomb per Copper block (or 1 Honeycomb per block in crafting), totaling ${honeycombs} Honeycombs.`,
    });
  }

  // 6. 11 Wood Types Workstations & Storage Utility Budgets (~396 Normal Qs)
  const WORKSTATION_COSTS: Array<{ item: string; planksPerItem: number; extra: string }> = [
    { item: 'Barrels', planksPerItem: 6, extra: 'plus 2 Wooden Slabs each' },
    { item: 'Bookshelves', planksPerItem: 6, extra: 'plus 3 Books each' },
    { item: 'Looms', planksPerItem: 2, extra: 'plus 2 String each' },
    { item: 'Cartography Tables', planksPerItem: 4, extra: 'plus 2 Paper each' },
    { item: 'Fletching Tables', planksPerItem: 4, extra: 'plus 2 Flint each' },
    { item: 'Smithing Tables', planksPerItem: 4, extra: 'plus 2 Iron Ingots each' },
  ];
  for (const wood of WOODS_11) {
    for (const ws of WORKSTATION_COSTS) {
      for (const qty of [2, 4, 6, 8, 10, 12]) {
        const planks = qty * ws.planksPerItem;
        out.push({
          difficulty: 'normal',
          category: 'Villagers',
          prompt: `Building a trading hall with ${qty} ${ws.item} using ${wood} Planks (${ws.planksPerItem} Planks per ${ws.item.slice(0, -1)}, ${ws.extra}) spends how many ${wood} Planks?`,
          correct: `${planks} ${wood} Planks`,
          distractors: uniqueNumericDistractors(planks, [qty * 2, qty * 8, planks + 4, Math.max(2, planks - 4)], `${wood} Planks`),
          explanation: `${qty} × ${ws.planksPerItem} = ${planks} ${wood} Planks.`,
        });
      }
    }
  }

  // 7. Hopper Transfer Timing & Redstone Repeater Tick Budgets (~200 Normal Qs)
  for (const items of [10, 16, 20, 24, 30, 32, 40, 48, 50, 64, 80, 96, 100, 128, 160, 192, 200, 256, 320, 400]) {
    const sec = items * 0.4;
    const secStr = Number.isInteger(sec) ? `${sec}.0s` : `${sec.toFixed(1)}s`;
    out.push({
      difficulty: 'normal',
      category: 'Redstone',
      prompt: `At standard Java Hopper speed (2.5 items/second = 0.4s per item), how long does a single unlocked Hopper take to drain ${items} items?`,
      correct: secStr,
      distractors: [
        `${(items * 0.2).toFixed(1)}s`,
        `${(items * 0.8).toFixed(1)}s`,
        `${(items * 1.0).toFixed(1)}s`,
        `${(sec + 4.0).toFixed(1)}s`,
      ].filter((d) => d !== secStr),
      explanation: `${items} items / 2.5 items/sec = ${secStr}.`,
    });
    const gameTicks = items * 8;
    out.push({
      difficulty: 'normal',
      category: 'Redstone',
      prompt: `Moving ${items} items through a single Hopper (8 game ticks cooldown per item) spans how many total game ticks?`,
      correct: `${gameTicks} game ticks`,
      distractors: uniqueNumericDistractors(gameTicks, [items * 4, items * 2, items * 10, gameTicks + 16], 'game ticks'),
      explanation: `${items} items × 8 game ticks = ${gameTicks} game ticks.`,
    });
  }
  for (let repeaters = 2; repeaters <= 30; repeaters++) {
    for (const setting of [2, 3, 4]) {
      const rTicks = repeaters * setting;
      const seconds = (rTicks * 0.1).toFixed(1);
      out.push({
        difficulty: 'normal',
        category: 'Redstone',
        prompt: `A line of ${repeaters} Redstone Repeaters all clicked to ${setting} redstone ticks each creates how much total real-world signal delay?`,
        correct: `${seconds}s (${rTicks} redstone ticks)`,
        distractors: [
          `${(repeaters * 0.1).toFixed(1)}s`,
          `${((rTicks + 2) * 0.1).toFixed(1)}s`,
          `${Math.max(0.2, (rTicks - 2) * 0.1).toFixed(1)}s`,
          `${(rTicks * 0.2).toFixed(1)}s`,
        ].filter((d) => d !== `${seconds}s (${rTicks} redstone ticks)`),
        explanation: `${repeaters} × ${setting} redstone ticks = ${rTicks} redstone ticks = ${seconds}s.`,
      });
    }
  }

  // 8. Nether & End Logistics: Respawn Anchors, Eyes of Ender, Obsidian Portals (~140 Normal Qs)
  for (let portals = 2; portals <= 25; portals++) {
    const cornerless = portals * 10;
    const fullObs = portals * 14;
    out.push({
      difficulty: 'normal',
      category: 'Nether & End',
      prompt: `Constructing ${portals} standard 4×5 Nether Portals WITH corners vs WITHOUT corners saves how many Obsidian blocks total (4 saved per portal)?`,
      correct: `${portals * 4} Obsidian saved (${cornerless} vs ${fullObs})`,
      distractors: [
        `${portals * 2} Obsidian saved`,
        `${portals * 6} Obsidian saved`,
        `${portals * 8} Obsidian saved`,
        `${cornerless} Obsidian saved`,
      ].filter((d) => !d.startsWith(`${portals * 4} `)),
      explanation: `Omitting the 4 corners reduces each portal from 14 Obsidian to 10 Obsidian → ${portals} × 4 = ${portals * 4} Obsidian saved.`,
    });
  }
  for (let anchors = 2; anchors <= 25; anchors++) {
    const cryingObs = anchors * 6;
    const glowstone = anchors * 3;
    out.push({
      difficulty: 'normal',
      category: 'Nether & End',
      prompt: `Crafting ${anchors} Respawn Anchors (6 Crying Obsidian + 3 Glowstone blocks each) consumes how many Crying Obsidian blocks?`,
      correct: `${cryingObs} Crying Obsidian`,
      distractors: uniqueNumericDistractors(cryingObs, [glowstone, anchors * 4, cryingObs + 6, cryingObs + 12], 'Crying Obsidian'),
      explanation: `${anchors} × 6 = ${cryingObs} Crying Obsidian (plus ${glowstone} Glowstone blocks).`,
    });
  }
  for (let eyes = 6; eyes <= 48; eyes += 2) {
    const rodsNeeded = Math.ceil(eyes / 2);
    out.push({
      difficulty: 'normal',
      category: 'Nether & End',
      prompt: `Since 1 Blaze Rod crafts 2 Blaze Powder, how many Blaze Rods must you farm at minimum to craft ${eyes} Eyes of Ender (with ${eyes} Ender Pearls)?`,
      correct: `${rodsNeeded} Blaze Rods`,
      distractors: uniqueNumericDistractors(rodsNeeded, [eyes, eyes * 2, rodsNeeded + 3, Math.max(1, rodsNeeded - 2)], 'Blaze Rods'),
      explanation: `${eyes} Eyes need ${eyes} Blaze Powder → ${eyes} / 2 = ${rodsNeeded} Blaze Rods.`,
    });
  }

  // 9. Beacon & Conduit Base Mineral Counts + Nether Highway Rail Spacing (~160 Normal Qs)
  const BEACON_TIERS: Array<{ tier: number; blocks: number; radius: number }> = [
    { tier: 1, blocks: 9, radius: 20 },
    { tier: 2, blocks: 34, radius: 30 },
    { tier: 3, blocks: 83, radius: 40 },
    { tier: 4, blocks: 164, radius: 50 },
  ];
  for (const bt of BEACON_TIERS) {
    for (const beacons of [2, 3, 4, 5, 6]) {
      const totalBlocks = beacons * bt.blocks;
      out.push({
        difficulty: 'normal',
        category: 'Mechanics',
        prompt: `Building ${beacons} independent Tier-${bt.tier} Beacon pyramids (${bt.blocks} mineral blocks each, ${bt.radius}-block radius) consumes how many total Iron/Gold/Emerald/Diamond Blocks?`,
        correct: `${totalBlocks} Mineral Blocks`,
        distractors: uniqueNumericDistractors(totalBlocks, [bt.blocks, totalBlocks + 9, Math.max(9, totalBlocks - 9), totalBlocks * 2], 'Mineral Blocks'),
        explanation: `${beacons} × ${bt.blocks} = ${totalBlocks} Mineral Blocks.`,
      });
    }
  }
  for (let shells = 1; shells <= 16; shells++) {
    const prisms = shells * 42;
    out.push({
      difficulty: 'normal',
      category: 'World & Ores',
      prompt: `Constructing a full 42-block Prismarine ring around ${shells} Heart of the Sea Conduit${shells > 1 ? 's' : ''} (to hit maximum 96-block range) uses how many Prismarine/Sea Lantern blocks?`,
      correct: `${prisms} Prismarine blocks`,
      distractors: uniqueNumericDistractors(prisms, [shells * 16, shells * 28, prisms + 14, prisms + 21], 'Prismarine blocks'),
      explanation: `Full Conduit power requires 42 Prismarine/Sea Lantern blocks per Conduit → ${shells} × 42 = ${prisms}.`,
    });
  }

  // 10. Powered Rail & Regular Rail Highway Resource Budgets (~120 Normal Qs)
  for (let pBatches = 2; pBatches <= 31; pBatches++) {
    const railsOut = pBatches * 6;
    const goldUsed = pBatches * 6;
    out.push({
      difficulty: 'normal',
      category: 'Redstone',
      prompt: `Laying ${railsOut} Powered Rails (6 Gold Ingots + 1 Stick + 1 Redstone Dust → 6 Powered Rails) spends how many Gold Ingots?`,
      correct: `${goldUsed} Gold Ingots`,
      distractors: uniqueNumericDistractors(goldUsed, [pBatches, pBatches * 3, goldUsed + 6, goldUsed * 2], 'Gold Ingots'),
      explanation: `6 Gold Ingots produce 6 Powered Rails (1:1 ratio) → ${goldUsed} Gold Ingots.`,
    });
    const regOut = pBatches * 16;
    const ironUsed = pBatches * 6;
    out.push({
      difficulty: 'normal',
      category: 'Mechanics',
      prompt: `Laying ${regOut} regular Minecart Rails (6 Iron Ingots + 1 Stick → 16 Rails) spends how many Iron Ingots?`,
      correct: `${ironUsed} Iron Ingots`,
      distractors: uniqueNumericDistractors(ironUsed, [regOut, pBatches * 3, ironUsed + 6, ironUsed + 12], 'Iron Ingots'),
      explanation: `${pBatches} crafts × 6 Iron Ingots = ${ironUsed} Iron Ingots.`,
    });
  }

  // 11. Brewing Stand Fuel (20 Cycles per Blaze Powder) & Potion Bottle Batch Yields (~120 Normal Qs)
  for (let powder = 1; powder <= 30; powder++) {
    const ops = powder * 20;
    const bottlesPerOp = ops * 3;
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `A single Blaze Powder fuels 20 brewing cycles. How many total brewing steps can ${powder} Blaze Powder${powder > 1 ? 's' : ''} power in a Brewing Stand?`,
      correct: `${ops} brewing cycles`,
      distractors: uniqueNumericDistractors(ops, [powder * 10, powder * 16, ops + 20, ops + 40], 'brewing cycles'),
      explanation: `${powder} × 20 = ${ops} brewing cycles (worth up to ${bottlesPerOp} bottle-steps!).`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `Running ${powder} full 3-step potion recipes (Base → Effect → Modifier) inside a full 3-slot Brewing Stand consumes how many Glass Bottles per full run set (${powder * 3} finished potions)?`,
      correct: `${powder * 3} Glass Bottles`,
      distractors: uniqueNumericDistractors(powder * 3, [powder, powder * 6, powder * 3 + 3, powder * 9], 'Glass Bottles'),
      explanation: `Each batch produces 3 potions → ${powder} × 3 = ${powder * 3} Glass Bottles.`,
    });
  }

  // 12. 11 Wood Types Architectural Trim & Fence / Trapdoor / Stair Pro Audits (~330 Normal Qs)
  const ARCH_UNITS: Array<{ unit: string; outPerBatch: number; planksPerBatch: number }> = [
    { unit: 'Hanging Signs (stripped logs equiv planks)', outPerBatch: 6, planksPerBatch: 16 },
    { unit: 'Trapdoors', outPerBatch: 2, planksPerBatch: 6 },
    { unit: 'Doors', outPerBatch: 3, planksPerBatch: 6 },
    { unit: 'Stairs', outPerBatch: 4, planksPerBatch: 6 },
    { unit: 'Fences', outPerBatch: 3, planksPerBatch: 6 },
  ];
  for (const wood of WOODS_11) {
    for (const au of ARCH_UNITS) {
      for (const crafts of [3, 5, 7, 9, 11, 13]) {
        const totalOut = crafts * au.outPerBatch;
        const logsNeeded = Math.ceil((crafts * au.planksPerBatch) / 4);
        out.push({
          difficulty: 'normal',
          category: 'Survival',
          prompt: `For a large ${wood} base needing ${totalOut} ${wood} ${au.unit} (${crafts} crafting batches), what minimum whole number of ${wood} Logs covers the planks?`,
          correct: `${logsNeeded} ${wood} Logs`,
          distractors: uniqueNumericDistractors(logsNeeded, [crafts, logsNeeded + 2, logsNeeded + 5, logsNeeded * 2], `${wood} Logs`),
          explanation: `ceil(${crafts * au.planksPerBatch} Planks / 4) = ${logsNeeded} ${wood} Logs.`,
        });
      }
    }
  }

  // 13. Villager Breeding & Iron Golem Village Sizing Budgets (~120 Normal Qs)
  for (let villagers = 3; villagers <= 42; villagers += 3) {
    const golems = Math.floor(villagers / 3);
    out.push({
      difficulty: 'normal',
      category: 'Villagers',
      prompt: `In Java Edition iron farm mechanics (3 gossiping/scared villagers with beds & jobs per pod), how many independent Iron Golem summoning pods can ${villagers} villagers form?`,
      correct: `${golems} pod${golems > 1 ? 's' : ''}`,
      distractors: uniqueNumericDistractors(golems, [villagers, golems + 2, golems + 4, Math.max(1, golems * 2)], `pods`),
      explanation: `${villagers} villagers / 3 per Iron Golem pod = ${golems} pods.`,
    });
    const breadNeeded = villagers * 3;
    out.push({
      difficulty: 'normal',
      category: 'Villagers',
      prompt: `Getting ${villagers} villagers into willing-to-breed state using Loaves of Bread (3 Bread each) requires tossing how many Bread total?`,
      correct: `${breadNeeded} Bread`,
      distractors: uniqueNumericDistractors(breadNeeded, [villagers, villagers * 12, breadNeeded + 6, Math.max(3, breadNeeded - 3)], 'Bread'),
      explanation: `Each villager needs 3 Bread (or 12 Carrots/Potatoes/Beetroots) to become willing → ${villagers} × 3 = ${breadNeeded} Bread.`,
    });
  }

  // 14. Enchanting Table Lapis Budgets & Anvil Level Thresholds (~60 Normal Qs)
  for (let rolls = 2; rolls <= 31; rolls++) {
    const lapis = rolls * 3;
    const minXpLevels = 30 + (rolls - 1) * 3;
    out.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `Rolling ${rolls} consecutive Tier-3 (Level 30) Enchanting Table slots at 3 Lapis Lazuli per roll consumes how much Lapis Lazuli total?`,
      correct: `${lapis} Lapis Lazuli`,
      distractors: uniqueNumericDistractors(lapis, [rolls, rolls * 2, lapis + 6, lapis + 9], 'Lapis Lazuli'),
      explanation: `Each Tier-3 enchant spends 3 Lapis Lazuli (and 3 XP levels) → ${rolls} × 3 = ${lapis} Lapis Lazuli.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `To perform ${rolls} back-to-back Tier-3 Enchanting Table rolls (requiring Level 30 to unlock and consuming 3 levels per roll) starting with 0 refills, what starting Experience Level do you need?`,
      correct: `Level ${minXpLevels}`,
      distractors: [
        `Level ${rolls * 30}`,
        `Level ${minXpLevels + 3}`,
        `Level ${Math.max(30, minXpLevels - 3)}`,
        `Level ${minXpLevels + 9}`,
      ].filter((d) => d !== `Level ${minXpLevels}`),
      explanation: `Final roll still requires Level 30 while prior ${rolls - 1} rolls drop 3 levels each → 30 + ${rolls - 1} × 3 = Level ${minXpLevels}.`,
    });
  }

  return out;
}
