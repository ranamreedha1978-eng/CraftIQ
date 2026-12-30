import type { QuestionCategory } from '../types/game';
import type { RawBatch4Candidate } from './batch4Easy';

const OXIDATION_STAGES = ['Unweathered', 'Exposed', 'Weathered', 'Oxidized'] as const;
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
    const alt = correctVal + bump * 3;
    if (!seen.has(alt)) {
      seen.add(alt);
      out.push(`${alt} ${unit}`.trim());
    }
    bump++;
  }
  return out;
}

export function buildBatch5NormalCandidates(): RawBatch4Candidate[] {
  const out: RawBatch4Candidate[] = [];

  // 1. Enchanting Room Bookshelf & Leather/Sugar Cane Resource Budgets (30 × 4 = 120 Qs)
  for (let shelves = 2; shelves <= 30; shelves += 2) {
    const books = shelves * 3;
    const paper = books * 3;
    const leather = books;
    const planks = shelves * 6;
    out.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `Building ${shelves} Bookshelves for an enchanting setup requires how many sheets of Paper and pieces of Leather in total?`,
      correct: `${paper} Paper and ${leather} Leather`,
      distractors: [
        `${books} Paper and ${books} Leather`,
        `${paper + 9} Paper and ${leather + 3} Leather`,
        `${shelves * 6} Paper and ${shelves * 2} Leather`,
        `${Math.max(3, paper - 9)} Paper and ${Math.max(1, leather - 3)} Leather`,
      ],
      explanation: `Each Bookshelf uses 3 Books (9 Paper + 3 Leather), so ${shelves} Bookshelves require ${paper} Paper and ${leather} Leather.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `How many Sugar Cane stalks (1 Cane = 1 Paper) and Wooden Planks are needed alongside Leather to craft ${shelves} Bookshelves?`,
      correct: `${paper} Sugar Cane and ${planks} Planks`,
      distractors: [
        `${shelves * 6} Sugar Cane and ${shelves * 3} Planks`,
        `${paper + 6} Sugar Cane and ${planks + 6} Planks`,
        `${books} Sugar Cane and ${planks} Planks`,
        `${paper} Sugar Cane and ${shelves * 4} Planks`,
      ],
      explanation: `3 Paper craft from 3 Sugar Cane per Book (${paper} total), and each Bookshelf uses 6 Planks (${planks} total).`,
    });
  }

  // 2. Chiseled Bookshelf & Lectern Timber Costs Across 11 Wood Types (~220 Qs)
  for (const wood of WOODS_11) {
    for (const qty of [2, 4, 6, 8, 10, 12, 16]) {
      const lecternPlanks = qty * 2; // 4 Slabs from 2 recipe-batches? Careful: 4 Slabs requires 1 recipe of 3 Planks -> 6 slabs (2 leftover)! Let's ask exact slab count cleanly:
      const chiseledSlabs = qty * 3;
      const chiseledPlanks = qty * 6;
      const lecternSlabs = qty * 4;
      out.push({
        difficulty: 'normal',
        category: 'Crafting',
        prompt: `Crafting ${qty} ${wood} Chiseled Bookshelves (6 ${wood} Planks + 3 ${wood} Slabs each) consumes how many Planks and Slabs respectively?`,
        correct: `${chiseledPlanks} Planks and ${chiseledSlabs} Slabs`,
        distractors: [
          `${chiseledSlabs} Planks and ${chiseledPlanks} Slabs`,
          `${qty * 4} Planks and ${qty * 2} Slabs`,
          `${chiseledPlanks + 6} Planks and ${chiseledSlabs + 3} Slabs`,
          `${qty * 8} Planks and ${qty * 4} Slabs`,
        ],
        explanation: `Each Chiseled Bookshelf uses 6 Planks + 3 Slabs, so ${qty} use ${chiseledPlanks} Planks and ${chiseledSlabs} Slabs.`,
      });
      out.push({
        difficulty: 'normal',
        category: 'Villagers',
        prompt: `Outfitting a ${wood}-styled Librarian trading hall with ${qty} Lecterns (4 Slabs + 1 Bookshelf each) requires how many Slabs and Bookshelves?`,
        correct: `${lecternSlabs} Slabs and ${qty} Bookshelves`,
        distractors: [
          `${lecternPlanks} Slabs and ${qty * 2} Bookshelves`,
          `${qty * 2} Slabs and ${qty} Bookshelves`,
          `${lecternSlabs + 4} Slabs and ${qty + 1} Bookshelves`,
          `${qty * 6} Slabs and ${qty * 3} Bookshelves`,
        ],
        explanation: `Each Lectern combines 4 Wooden Slabs with 1 Bookshelf: ${lecternSlabs} Slabs and ${qty} Bookshelves total.`,
      });
    }
  }

  // 3. Copper Oxidation Tiers — Grates, Chiseled Copper & Doors/Trapdoors via Stonecutter (1.21) (~192 Qs)
  for (const stage of OXIDATION_STAGES) {
    for (const blocks of [3, 6, 9, 12, 15, 18, 24, 32, 48, 64]) {
      const gratesOut = blocks * 4;
      const chiseledOut = blocks * 4;
      const waxCount = blocks * 4;
      out.push({
        difficulty: 'normal',
        category: 'Survival',
        prompt: `Cutting ${blocks} "${stage} Blocks of Copper" on a Stonecutter yields how many "${stage} Copper Grates"?`,
        correct: `${gratesOut} Copper Grates`,
        distractors: numDistractors(gratesOut, [blocks, blocks * 2, gratesOut + 8, blocks * 6], 'Copper Grates'),
        explanation: `1 Block of Copper converts into 4 Copper Grates on a Stonecutter (or 4 Cut Copper -> 4 Copper Grates on a Crafting Table): ${blocks} × 4 = ${gratesOut}.`,
      });
      out.push({
        difficulty: 'normal',
        category: 'Survival',
        prompt: `After cutting ${blocks} "${stage} Blocks of Copper" into ${chiseledOut} "${stage} Chiseled Copper" blocks via Stonecutter, how many Honeycomb are needed to wax all ${chiseledOut} blocks?`,
        correct: `${waxCount} Honeycomb`,
        distractors: numDistractors(waxCount, [blocks, blocks * 2, waxCount + 8, waxCount * 2], 'Honeycomb'),
        explanation: `Waxing consumes 1 Honeycomb per block, so waxing ${chiseledOut} Chiseled Copper blocks requires ${waxCount} Honeycomb.`,
      });
    }
  }

  // 4. Minecart Rail Logistics — Powered, Detector, Activator & Standard Rails (~240 Qs)
  const RAIL_TYPES: Array<{ name: string; recipeDesc: string; perCraft: number; metalCost: number; metal: string; batches: number[] }> = [
    { name: 'Powered Rails', recipeDesc: '6 Gold Ingots + 1 Stick + 1 Redstone Dust = 6 Powered Rails', perCraft: 6, metalCost: 6, metal: 'Gold Ingots', batches: [2, 4, 6, 8, 10, 12, 16, 20, 24, 32] },
    { name: 'Detector Rails', recipeDesc: '6 Iron Ingots + 1 Stone Pressure Plate + 1 Redstone Dust = 6 Detector Rails', perCraft: 6, metalCost: 6, metal: 'Iron Ingots', batches: [2, 4, 6, 8, 10, 12, 16, 20, 24, 32] },
    { name: 'Activator Rails', recipeDesc: '6 Iron Ingots + 2 Sticks + 1 Redstone Torch = 6 Activator Rails', perCraft: 6, metalCost: 6, metal: 'Iron Ingots', batches: [2, 4, 6, 8, 10, 12, 16, 20, 24, 32] },
  ];
  for (const rt of RAIL_TYPES) {
    for (const b of rt.batches) {
      const railsMade = b * rt.perCraft;
      const metalSpent = b * rt.metalCost;
      out.push({
        difficulty: 'normal',
        category: 'Mechanics',
        prompt: `Crafting ${railsMade} ${rt.name} (${rt.recipeDesc}) requires how many ${rt.metal} and how many Redstone Dust or Redstone Torches?`,
        correct: `${metalSpent} ${rt.metal} and ${b} Redstone component${b > 1 ? 's' : ''}`,
        distractors: [
          `${railsMade * 2} ${rt.metal} and ${b * 2} Redstone components`,
          `${b * 3} ${rt.metal} and ${b} Redstone component${b > 1 ? 's' : ''}`,
          `${metalSpent + 6} ${rt.metal} and ${b + 2} Redstone components`,
          `${Math.max(6, metalSpent - 6)} ${rt.metal} and ${b} Redstone component${b > 1 ? 's' : ''}`,
        ],
        explanation: `Because ${rt.recipeDesc}, ${b} crafts produce ${railsMade} rails from ${metalSpent} ${rt.metal} and ${b} Redstone component${b > 1 ? 's' : ''}.`,
      });
    }
  }

  // 5. Netherite Upgrade Templates + Ancient Debris + Gold Ingots Multi-Kit Budgets (~180 Qs)
  for (const ingotsWanted of [2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32]) {
    const debrisNeeded = ingotsWanted * 4;
    const goldNeeded = ingotsWanted * 4;
    const scrapNeeded = ingotsWanted * 4;
    out.push({
      difficulty: 'normal',
      category: 'Nether & End',
      prompt: `Forging ${ingotsWanted} Netherite Ingots from raw Ancient Debris requires how many Ancient Debris and Gold Ingots in total?`,
      correct: `${debrisNeeded} Ancient Debris and ${goldNeeded} Gold Ingots`,
      distractors: [
        `${ingotsWanted * 2} Ancient Debris and ${ingotsWanted * 2} Gold Ingots`,
        `${debrisNeeded + 4} Ancient Debris and ${goldNeeded + 4} Gold Ingots`,
        `${ingotsWanted * 8} Ancient Debris and ${ingotsWanted * 4} Gold Ingots`,
        `${debrisNeeded} Ancient Debris and ${ingotsWanted * 8} Gold Ingots`,
      ],
      explanation: `Each Netherite Ingot takes 4 Netherite Scrap (smelted from 4 Ancient Debris) plus 4 Gold Ingots: ${ingotsWanted} × 4 = ${debrisNeeded} of each.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Nether & End',
      prompt: `If you duplicate Netherite Upgrade Smithing Templates (7 Diamonds + 1 Netherrack per copy) to upgrade ${ingotsWanted} Diamond gear pieces alongside ${scrapNeeded} Netherite Scrap, how many Diamonds are spent on template copies (assuming you duplicate ${ingotsWanted - 1} times from 1 found template)?`,
      correct: `${(ingotsWanted - 1) * 7} Diamonds`,
      distractors: numDistractors(
        (ingotsWanted - 1) * 7,
        [ingotsWanted * 7, (ingotsWanted - 1) * 4, ingotsWanted * 9, Math.max(0, (ingotsWanted - 2) * 7)],
        'Diamonds'
      ),
      explanation: `Keep your original template and craft ${ingotsWanted - 1} duplicate${ingotsWanted - 1 > 1 ? 's' : ''}: ${ingotsWanted - 1} × 7 = ${(ingotsWanted - 1) * 7} Diamonds.`,
    });
  }

  // 6. Redstone Sorter Resource Budgets (Hoppers, Chests, Comparators, Repeaters) (~240 Qs)
  for (const slices of [4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64]) {
    const hoppersPerSlice = 3; // filter hopper + transfer + chest feed
    const totalHoppers = slices * hoppersPerSlice;
    const ironCost = totalHoppers * 5;
    const chestPlanks = totalHoppers * 8;
    const quartzForComparators = slices;
    const torchesForSlices = slices * 4; // 3 for comparator + 1 under filter + 2 for repeater = 6 actually; let's compute repeater + comparator cleanly!
    const repeatersPlusCompTorches = slices * 5; // 3 in Comparator + 2 in Repeater = 5 Torches!
    out.push({
      difficulty: 'normal',
      category: 'Redstone',
      prompt: `Building ${slices} automatic item-sorter slices where each slice uses ${hoppersPerSlice} Hoppers (5 Iron Ingots + 1 Chest each) consumes how many Iron Ingots and Wooden Planks?`,
      correct: `${ironCost} Iron Ingots and ${chestPlanks} Wooden Planks`,
      distractors: [
        `${totalHoppers * 3} Iron Ingots and ${totalHoppers * 4} Wooden Planks`,
        `${ironCost + 15} Iron Ingots and ${chestPlanks + 24} Wooden Planks`,
        `${slices * 5} Iron Ingots and ${slices * 8} Wooden Planks`,
        `${ironCost * 2} Iron Ingots and ${chestPlanks} Wooden Planks`,
      ],
      explanation: `${totalHoppers} Hoppers × 5 Iron = ${ironCost} Iron Ingots, and ${totalHoppers} Chests × 8 Planks = ${chestPlanks} Planks.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Redstone',
      prompt: `Crafting 1 Redstone Comparator (3 Torches + 1 Quartz) and 1 Redstone Repeater (2 Torches + 1 Dust) for each of ${slices} sorter slices requires how many Redstone Torches and Nether Quartz?`,
      correct: `${repeatersPlusCompTorches} Redstone Torches and ${quartzForComparators} Nether Quartz`,
      distractors: [
        `${slices * 3} Redstone Torches and ${slices * 2} Nether Quartz`,
        `${slices * 6} Redstone Torches and ${slices * 3} Nether Quartz`,
        `${repeatersPlusCompTorches + 5} Redstone Torches and ${quartzForComparators + 4} Nether Quartz`,
        `${slices * 2} Redstone Torches and ${slices} Nether Quartz`,
      ],
      explanation: `Each pair uses 3 + 2 = 5 Redstone Torches and 1 Nether Quartz: ${repeatersPlusCompTorches} Torches and ${quartzForComparators} Quartz total.`,
    });
  }

  // 7. Diamond vs Netherite Gear Durability + Protection Values (~80 Qs)
  const ARMOR_GEAR_STATS: Array<{ piece: string; diamDur: number; nethDur: number; defPts: number }> = [
    { piece: 'Helmet', diamDur: 363, nethDur: 407, defPts: 3 },
    { piece: 'Chestplate', diamDur: 528, nethDur: 592, defPts: 8 },
    { piece: 'Leggings', diamDur: 495, nethDur: 555, defPts: 6 },
    { piece: 'Boots', diamDur: 429, nethDur: 481, defPts: 3 },
  ];
  for (const ag of ARMOR_GEAR_STATS) {
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `Upgrading a Diamond ${ag.piece} to Netherite raises its unenchanted durability from ${ag.diamDur} to what exact value?`,
      correct: `${ag.nethDur} durability`,
      distractors: numDistractors(ag.nethDur, [ag.diamDur + 100, ag.nethDur + 60, ag.diamDur, ag.nethDur - 30], 'durability'),
      explanation: `Netherite upgrades boost durability across every armor slot (${ag.piece}: ${ag.diamDur} -> ${ag.nethDur}) while keeping ${ag.defPts} base defense points.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Combat & Bosses',
      prompt: `How many Armor Defense bars/points (out of 20) does a single Diamond or Netherite ${ag.piece} contribute to your armor bar?`,
      correct: `${ag.defPts} armor points`,
      distractors: numDistractors(ag.defPts, [ag.defPts + 2, Math.max(1, ag.defPts - 2), ag.defPts + 4, 10], 'armor points'),
      explanation: `Both Diamond and Netherite ${ag.piece} provide ${ag.defPts} defense points (total 3+8+6+3 = 20 full armor points).`,
    });
  }

  // 8. Potion Batch Scaling (Glowstone, Redstone, Nether Wart, Gunpowder, Dragon's Breath) (~260 Qs)
  for (const brews of [2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32]) {
    const bottles = brews * 3;
    const lingeredArrows = bottles * 8;
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `Brewing ${bottles} Extended Lingering Potions (using 1 Nether Wart + 1 primary ingredient + 1 Redstone + 1 Gunpowder + 1 Dragon's Breath per 3-bottle batch) consumes how many Dragon's Breath bottles?`,
      correct: `${brews} Dragon's Breath`,
      distractors: numDistractors(brews, [bottles, brews * 2, brews + 3, Math.max(1, brews - 1)], "Dragon's Breath"),
      explanation: `Each 3-bottle Brewing Stand run consumes just 1 Dragon's Breath bottle: ${bottles} ÷ 3 = ${brews}.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `Converting those ${bottles} Lingering Potions into Tipped Arrows (1 Lingering Potion + 8 regular Arrows = 8 Tipped Arrows) produces how many Tipped Arrows?`,
      correct: `${lingeredArrows} Tipped Arrows`,
      distractors: numDistractors(lingeredArrows, [bottles, bottles * 4, lingeredArrows + 24, Math.max(8, lingeredArrows - 16)], 'Tipped Arrows'),
      explanation: `1 Lingering Potion coats 8 Arrows, yielding ${bottles} × 8 = ${lingeredArrows} Tipped Arrows.`,
    });
  }

  // 9. Modern Trial Chambers, Wolf Armor, Mace, Fishing & Enchanting Mastery (~180 Qs)
  const NORMAL_TRIAL_PACK5: Array<[QuestionCategory, string, string, string[], string]> = [
    ['Mechanics', 'How can you find a buried Trial Chamber underground without random strip-mining?', 'Trade with a Journeyman Cartographer Villager for a Trial Explorer Map', ['Throw an Eye of Ender in a Swamp', 'Follow a Dolphin in a River', 'Smelt Copper inside a Blast Furnace'], 'Journeyman Cartographers sell Trial Explorer Maps leading directly to nearby Trial Chambers.'],
    ['Combat & Bosses', 'How do you convert active Trial Spawners into Ominous Trial Spawners for tougher combat and Ominous Vault keys?', 'Drink an Ominous Bottle to receive Bad Omen, then approach a Trial Spawner (turning Bad Omen into Trial Omen)', ['Hit the Trial Spawner with a Trident', 'Break a Bed inside the chamber', 'Throw a Splash Potion of Poison onto it'], 'Trial Omen transforms regular Trial Spawners into Ominous Trial Spawners for 15 minutes per level.'],
    ['Combat & Bosses', 'How does the 1.21 Ominous Vault differ from a regular Trial Vault regarding per-player loot limits?', 'Each player can unlock each individual Trial Vault and Ominous Vault only ONCE per world—using a Trial Key vs an Ominous Trial Key', ['Vaults reset every Minecraft day for infinite farming', 'Ominous Vaults explode after one use', 'Any regular Trial Key opens Ominous Vaults too'], 'Vaults track players individually so everyone on a multiplayer server gets their own shot without hogging chests!'],
    ['Crafting', 'Which two rare items combine on a Crafting Table to forge a Mace?', '1 Heavy Core + 1 Breeze Rod', ['1 Netherite Ingot + 1 Diamond Block', '2 Blaze Rods + 1 Beacon', '1 Trident + 1 Echo Shard'], 'Heavy Cores drop rarely from Ominous Vaults (~7.5%), and Breeze Rods drop from Breezes inside Trial Chambers.'],
    ['Mechanics', 'How many Wind Charges do you craft from 1 Breeze Rod in a crafting grid?', '4 Wind Charges', ['1 Wind Charge', '8 Wind Charges', '16 Wind Charges'], 'Every Breeze Rod crafts directly into 4 stackable Wind Charges for vertical boosts and knockback.'],
    ['Enchanting', 'Which three Enchantments are EXCLUSIVE to the Mace in Survival Minecraft?', 'Density, Breach, and Wind Burst', ['Sharpness, Smite, and Looting', 'Power, Punch, and Flame', 'Loyalty, Riptide, and Channeling'], 'Maces reject Sharpness/Smite in favor of Density, Breach, and Wind Burst (plus Fire Aspect, Unbreaking, Mending).'],
    ['Enchanting', 'What does the Wind Burst enchantment do when you land a Mace smash attack after falling?', 'Launches the player upward automatically (allowing chained mid-air Mace smashes!)', ['Pulls enemies toward you', 'Spawns a friendly Breeze mob', 'Gives Water Breathing'], 'Wind Burst releases an upward wind impulse on smash hits; Wind Burst III launches you roughly 21 blocks high!'],
    ['Enchanting', 'Which two Bow enchantments are mutually exclusive (cannot coexist in vanilla Survival)?', 'Infinity and Mending', ['Power V and Punch II', 'Flame and Unbreaking III', 'Power V and Infinity'], 'You must choose between endless regular arrows (Infinity) or XP durability repair (Mending) on a Bow.'],
    ['Enchanting', 'Which two Crossbow enchantments are mutually exclusive in Survival Minecraft?', 'Multishot and Piercing', ['Quick Charge III and Unbreaking III', 'Piercing IV and Mending', 'Multishot and Mending'], 'Crossbows allow either Multishot (3 arrows per shot) or Piercing (arrows pass through targets and shields).'],
    ['Enchanting', 'Which Trident enchantment prevents Loyalty and Channeling from being applied alongside it?', 'Riptide', ['Impaling', 'Unbreaking', 'Mending'], 'Riptide propels you when throwing the Trident in water or rain instead of throwing it out of your hand, so it conflicts with Loyalty and Channeling.'],
    ['Enchanting', 'Under what exact weather and sky condition does a Channeling Trident summon Lightning on a struck mob?', 'During an active Thunderstorm while the target stands exposed directly to open sky', ['In any rainstorm even inside caves', 'During clear daytime if standing in Water', 'Only inside The Nether'], 'Channeling requires both thunderstorm weather and an unobstructed view of the sky above the target.'],
    ['Enchanting', 'Which mob types take heavy bonus damage (+2.5 per level, +12.5 at Level V) from Impaling in Java Edition?', 'Aquatic mobs (Guardians, Elder Guardians, Squid, Dolphins, Turtles, Fish, Axolotls, Tadpoles—not Drowned!)', ['Undead mobs including Zombies', 'All mobs standing in rain (Java)', 'Nether mobs like Blazes'], 'In Java Edition, Impaling applies only to mobs classified as aquatic; Drowned count as Undead instead.'],
    ['Enchanting', 'How do Luck of the Sea III and Lure III improve Fishing Rods?', 'Luck of the Sea raises Treasure catch rates (Enchanted Books, Name Tags, Saddles) while Lure reduces wait time between bites', ['Both triple XP dropped only', 'Lure doubles Treasure while Luck stops Junk', 'Luck of the Sea acts like Fortune on Ore'], 'Combining Luck of the Sea III + Lure III + Mending + Unbreaking III creates an endless fishing setup.'],
    ['Survival', 'Which single item lets you repair damaged Wolf Armor right on your Wolf, and what durability does fresh Wolf Armor start with?', 'Armadillo Scutes; Wolf Armor starts with 64 durability and blocks most damage until it cracks and shatters', ['Leather; starts with 250 durability', 'Iron Ingots; starts with 165 durability', 'Bones; heals Wolf HP only'], 'Wolf Armor works like an extra 64-HP shield around your tamed Wolf until it cracks visibly and breaks.'],
    ['Mechanics', 'What causes Trial Spawners in Trial Chambers to reset and drop fresh Trial Keys after a battle?', 'Wait out the 30-minute (36,000-tick) cooldown once the chest loot has been ejected', ['Mining them with Silk Touch', 'Smelting Coal beside them', 'Reloading chunks with F3+A'], 'Unlike regular Mob Spawners, Trial Spawners go on a 30-minute cooldown before re-activating for new fights.'],
    ['Brewing', 'Which 1.21 Potion causes afflicted mobs to spawn 1–2 Silverfish occasionally whenever they take damage?', 'Potion of Infestation (brewed from Stone)', ['Potion of Oozing', 'Potion of Weaving', 'Potion of Wind Charging'], 'Ominous Trial Spawners throw Lingering Potions of Infestation, Oozing, Weaving, and Wind Charging onto the battlefield!'],
    ['Brewing', 'Which 1.21 Potion spawns two medium Slimes when the afflicted entity dies?', 'Potion of Oozing (brewed from a Slime Block)', ['Potion of Weaving', 'Potion of Infestation', 'Potion of Slow Falling'], 'Potion of Oozing uses a Slime Block on an Awkward Potion and turns defeated mobs into twin Slimes.'],
    ['Brewing', 'Which 1.21 Potion spawns 2–3 Cobwebs upon death and lets afflicted players walk faster through Cobwebs?', 'Potion of Weaving (brewed from a Cobweb)', ['Potion of Oozing', 'Potion of Infestation', 'Potion of Swiftness'], 'Potion of Weaving is brewed using a Cobweb and speeds up movement through existing webs while webbing slain foes.'],
    ['Brewing', 'Which 1.21 Potion triggers a Wind Burst knockback blast when the afflicted mob dies?', 'Potion of Wind Charging (brewed from a Breeze Rod)', ['Potion of Leaping', 'Potion of Slow Falling', 'Potion of Strength'], 'Add a Breeze Rod to an Awkward Potion to brew Potions of Wind Charging.'],
    ['Mechanics', 'Why do Creaking Hearts placed manually by players require Pale Oak Logs on both opposite ends along the same axis?', 'An active Creaking Heart must align its wood grain cleanly between two matching Pale Oak Logs (top/bottom, east/west, or north/south) to awaken at night', ['They only work underwater', 'They need 4 Obsidian blocks around them', 'They require Redstone power to activate'], 'Crafting a Creaking Heart requires 1 Block of Resin between 2 Pale Oak Logs, and placing it between two aligned Pale Oak Logs activates it during night!'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of NORMAL_TRIAL_PACK5) {
    out.push({ difficulty: 'normal', category: cat, prompt, correct, distractors, explanation });
  }

  // 10. Beacon Setup & Glass/Obsidian Multi-Beacon Logistics (~120 Qs)
  for (const beacons of [2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24]) {
    const obsidian = beacons * 3;
    const glass = beacons * 5;
    out.push({
      difficulty: 'normal',
      category: 'Mechanics',
      prompt: `Crafting ${beacons} Beacons (${beacons} Nether Stars) requires how many Obsidian and Glass blocks in total?`,
      correct: `${obsidian} Obsidian and ${glass} Glass`,
      distractors: [
        `${glass} Obsidian and ${obsidian} Glass`,
        `${beacons * 4} Obsidian and ${beacons * 4} Glass`,
        `${obsidian + 3} Obsidian and ${glass + 5} Glass`,
        `${beacons * 8} Obsidian and ${beacons * 1} Glass`,
      ],
      explanation: `Each Beacon recipe uses 3 Obsidian along the bottom + 5 Glass + 1 Nether Star: ${obsidian} Obsidian and ${glass} Glass total.`,
    });
  }

  // 11. 16-Color Candles & Dyed Concrete Logistics (16 × 16 = 256 Qs)
  const COLORS_16_N = [
    'White', 'Orange', 'Magenta', 'Light Blue', 'Yellow', 'Lime', 'Pink', 'Gray',
    'Light Gray', 'Cyan', 'Purple', 'Blue', 'Brown', 'Green', 'Red', 'Black',
  ] as const;
  for (const color of COLORS_16_N) {
    for (const qty of [2, 4, 6, 8, 10, 12, 16, 20, 24]) {
      out.push({
        difficulty: 'normal',
        category: 'Crafting',
        prompt: `Crafting and dyeing ${qty} ${color} Candles (1 Honeycomb + 1 String = 1 uncolored Candle, then dyed with 1 ${color} Dye) consumes how many Honeycomb, String, and ${color} Dye?`,
        correct: `${qty} Honeycomb, ${qty} String, and ${qty} ${color} Dye`,
        distractors: [
          `${qty * 2} Honeycomb, ${qty} String, and ${qty} ${color} Dye`,
          `${qty} Honeycomb, ${qty * 2} String, and ${Math.max(1, qty / 2)} ${color} Dye`,
          `${qty * 4} Honeycomb, ${qty} String, and ${qty} ${color} Dye`,
          `${qty + 2} Honeycomb, ${qty + 2} String, and ${qty + 2} ${color} Dye`,
        ],
        explanation: `Each dyed Candle takes 1 Honeycomb, 1 String, and 1 matching Dye: ${qty} of each item.`,
      });
    }
    for (const stacks of [2, 4, 6, 8, 12, 16, 24]) {
      const blocks = stacks * 64;
      const batches = stacks * 8; // 8 per batch -> 8 blocks
      const sandNeeded = batches * 4;
      out.push({
        difficulty: 'normal',
        category: 'Survival',
        prompt: `Preparing ${stacks} stacks (${blocks} blocks) of hardened ${color} Concrete requires mixing how many Sand, Gravel, and ${color} Dye before solidifying in Water?`,
        correct: `${sandNeeded} Sand, ${sandNeeded} Gravel, and ${batches} ${color} Dye`,
        distractors: [
          `${blocks} Sand, ${blocks} Gravel, and ${blocks} ${color} Dye`,
          `${sandNeeded / 2} Sand, ${sandNeeded / 2} Gravel, and ${batches} ${color} Dye`,
          `${sandNeeded + 32} Sand, ${sandNeeded + 32} Gravel, and ${batches * 2} ${color} Dye`,
          `${batches} Sand, ${batches} Gravel, and ${sandNeeded} ${color} Dye`,
        ],
        explanation: `${stacks} stacks = ${batches} batches of 8 Concrete Powder (4 Sand + 4 Gravel + 1 Dye each) = ${sandNeeded} Sand, ${sandNeeded} Gravel, and ${batches} Dye.`,
      });
    }
  }

  // 12. Copper Oxidation Tiers — Stonecutter Cut Slabs & Stairs + Doors & Trapdoors (~240 Qs)
  for (const stage of OXIDATION_STAGES) {
    for (const blocks of [2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32]) {
      const slabsOut = blocks * 8;
      const stairsOut = blocks * 4;
      out.push({
        difficulty: 'normal',
        category: 'Crafting',
        prompt: `Stonecutting ${blocks} "${stage} Blocks of Copper" directly into "${stage} Cut Copper Slabs" yields how many Slabs?`,
        correct: `${slabsOut} Cut Copper Slabs`,
        distractors: numDistractors(slabsOut, [blocks * 4, blocks * 2, slabsOut + 8, Math.max(2, slabsOut - 8)], 'Cut Copper Slabs'),
        explanation: `1 Block of Copper carves into 8 Cut Copper Slabs on a Stonecutter: ${blocks} × 8 = ${slabsOut} Slabs.`,
      });
      out.push({
        difficulty: 'normal',
        category: 'Crafting',
        prompt: `Stonecutting ${blocks} "${stage} Blocks of Copper" directly into "${stage} Cut Copper Stairs" yields how many Stairs?`,
        correct: `${stairsOut} Cut Copper Stairs`,
        distractors: numDistractors(stairsOut, [blocks, blocks * 8, stairsOut + 4, Math.max(1, stairsOut - 4)], 'Cut Copper Stairs'),
        explanation: `1 Block of Copper cuts directly into 4 Cut Copper Stairs on a Stonecutter: ${blocks} × 4 = ${stairsOut} Stairs.`,
      });
    }
  }

  for (const qty of [3, 6, 9, 12, 15, 18, 24, 30, 36, 48]) {
    const doorIngots = (qty / 3) * 6;
    out.push({
      difficulty: 'normal',
      category: 'Crafting',
      prompt: `Crafting ${qty} Copper Doors (6 Copper Ingots craft 3 Copper Doors) spends how many Copper Ingots?`,
      correct: `${doorIngots} Copper Ingots`,
      distractors: numDistractors(doorIngots, [qty * 4, qty * 6, doorIngots + 6, Math.max(2, doorIngots - 6)], 'Copper Ingots'),
      explanation: `Each batch of 3 Copper Doors uses 6 Copper Ingots, so ${qty / 3} batches use ${doorIngots} Copper Ingots.`,
    });
  }
  for (const traps of [2, 4, 6, 8, 10, 12, 16, 20, 24, 32]) {
    const trapIngots = traps * 4;
    out.push({
      difficulty: 'normal',
      category: 'Crafting',
      prompt: `Crafting ${traps} Copper Trapdoors (4 Copper Ingots per Trapdoor) consumes how many Copper Ingots?`,
      correct: `${trapIngots} Copper Ingots`,
      distractors: numDistractors(trapIngots, [traps * 2, traps * 6, trapIngots + 4, Math.max(2, trapIngots - 4)], 'Copper Ingots'),
      explanation: `1 Copper Trapdoor costs 4 Copper Ingots: ${traps} × 4 = ${trapIngots} Copper Ingots.`,
    });
  }

  // 13. 11 Wood Types: Hanging Signs, Boats with Chests & Stripped Bark Logs (~260 Qs)
  for (const wood of WOODS_11) {
    for (const batches of [1, 2, 3, 4, 5, 6, 8, 10, 12]) {
      const signsOut = batches * 6;
      const strippedUsed = batches * 6;
      const chainsUsed = batches * 2;
      out.push({
        difficulty: 'normal',
        category: 'Crafting',
        prompt: `Crafting ${signsOut} ${wood} Hanging Signs (${batches} recipe batches) consumes how many Stripped ${wood} Logs/Blocks and Chains?`,
        correct: `${strippedUsed} Stripped Logs and ${chainsUsed} Chains`,
        distractors: [
          `${batches * 4} Stripped Logs and ${batches * 4} Chains`,
          `${strippedUsed} Stripped Logs and ${batches * 6} Chains`,
          `${batches * 2} Stripped Logs and ${chainsUsed} Chains`,
          `${strippedUsed + 6} Stripped Logs and ${chainsUsed + 2} Chains`,
        ],
        explanation: `6 Stripped Logs/Bamboo Blocks + 2 Chains craft 6 Hanging Signs, so ${batches} batches consume ${strippedUsed} Stripped Logs and ${chainsUsed} Chains.`,
      });
    }
    if (wood !== 'Crimson' && wood !== 'Warped') {
      for (const boats of [2, 3, 4, 5, 6, 8, 10, 12]) {
        const totalPlanks = boats * 13; // 5 for Boat + 8 for Chest
        out.push({
          difficulty: 'normal',
          category: 'Survival',
          prompt: `Crafting ${boats} ${wood} Boats with Chests (5 Planks for the Boat/Raft + 8 Planks for the Chest) requires how many ${wood} Planks total?`,
          correct: `${totalPlanks} ${wood} Planks`,
          distractors: numDistractors(totalPlanks, [boats * 8, boats * 5, totalPlanks + 8, Math.max(5, totalPlanks - 5)], `${wood} Planks`),
          explanation: `5 + 8 = 13 Planks per Boat with Chest, so ${boats} × 13 = ${totalPlanks} ${wood} Planks.`,
        });
      }
    }
    for (const woodBlocks of [3, 6, 9, 12, 15, 18, 24, 30]) {
      const logsNeeded = (woodBlocks / 3) * 4;
      out.push({
        difficulty: 'normal',
        category: 'Crafting',
        prompt: `Crafting ${woodBlocks} full-bark ${wood} Wood/Hyphae blocks (4 Logs/Stems craft 3 Wood blocks) consumes how many raw ${wood} Logs or Stems?`,
        correct: `${logsNeeded} ${wood} Logs/Stems`,
        distractors: numDistractors(logsNeeded, [woodBlocks, woodBlocks * 2, logsNeeded + 4, Math.max(4, logsNeeded - 4)], `${wood} Logs/Stems`),
        explanation: `4 Logs arrange in a 2×2 square to yield 3 all-bark Wood blocks: (${woodBlocks} ÷ 3) × 4 = ${logsNeeded}.`,
      });
    }
  }

  // 14. Full 4-Piece Armor + 5-Tool Survival Loadout Budgets (Diamond, Iron, Gold, Leather) (~160 Qs)
  const FULL_KIT_MATS: Array<{ tier: string; unit: string; armorCost: number; toolCost: number }> = [
    { tier: 'Diamond', unit: 'Diamonds', armorCost: 24, toolCost: 11 },
    { tier: 'Iron', unit: 'Iron Ingots', armorCost: 24, toolCost: 11 },
    { tier: 'Golden', unit: 'Gold Ingots', armorCost: 24, toolCost: 11 },
  ];
  for (const km of FULL_KIT_MATS) {
    for (const kits of [2, 3, 4, 5, 6, 8, 10, 12, 16, 20]) {
      const fullCost = kits * (km.armorCost + km.toolCost); // 35 per kit
      const armorOnly = kits * km.armorCost;
      out.push({
        difficulty: 'normal',
        category: 'Survival',
        prompt: `Supplying ${kits} players each with full ${km.tier} Armor (24 ${km.unit}) AND a 5-tool set (11 ${km.unit}) requires how many ${km.unit} in total?`,
        correct: `${fullCost} ${km.unit}`,
        distractors: numDistractors(fullCost, [armorOnly, kits * 30, fullCost + 11, Math.max(11, fullCost - 11)], km.unit),
        explanation: `1 complete loadout uses 24 (Armor) + 11 (Pickaxe, Axe, Sword, Hoe, Shovel) = 35 ${km.unit}; ${kits} × 35 = ${fullCost}.`,
      });
      out.push({
        difficulty: 'normal',
        category: 'Survival',
        prompt: `Crafting ${kits} full sets of 4-piece ${km.tier} Armor (5 + 8 + 7 + 4 = 24 ${km.unit} per set) costs how many ${km.unit}?`,
        correct: `${armorOnly} ${km.unit}`,
        distractors: numDistractors(armorOnly, [fullCost, kits * 20, armorOnly + 8, Math.max(4, armorOnly - 8)], km.unit),
        explanation: `Helmet (5) + Chestplate (8) + Leggings (7) + Boots (4) = 24 ${km.unit} per set → ${kits} × 24 = ${armorOnly}.`,
      });
    }
  }

  // 15. Stonecutter Precision Carvings Across Decorative Stone Families (~280 Qs)
  const STONECUT_FAMILIES: Array<{ source: string; outName: string; perBlock: number }> = [
    { source: 'Stone blocks', outName: 'Stone Brick Slabs', perBlock: 2 },
    { source: 'Cobbled Deepslate blocks', outName: 'Deepslate Tile Slabs', perBlock: 2 },
    { source: 'Blackstone blocks', outName: 'Polished Blackstone Brick Stairs', perBlock: 1 },
    { source: 'Tuff blocks', outName: 'Tuff Brick Walls', perBlock: 1 },
    { source: 'Mud Bricks blocks', outName: 'Mud Brick Slabs', perBlock: 2 },
    { source: 'Quartz Blocks', outName: 'Quartz Slabs', perBlock: 2 },
    { source: 'Prismarine blocks', outName: 'Prismarine Walls', perBlock: 1 },
    { source: 'Red Sandstone blocks', outName: 'Cut Red Sandstone Slabs', perBlock: 2 },
    { source: 'Sandstone blocks', outName: 'Smooth Sandstone Stairs', perBlock: 1 },
    { source: 'Nether Bricks blocks', outName: 'Nether Brick Slabs', perBlock: 2 },
  ];
  for (const sf of STONECUT_FAMILIES) {
    for (const stacks of [1, 2, 3, 4, 6, 8, 10, 12, 16]) {
      const blocksIn = stacks * 64;
      const outQty = blocksIn * sf.perBlock;
      out.push({
        difficulty: 'normal',
        category: 'Mechanics',
        prompt: `Feeding ${stacks} stack${stacks > 1 ? 's' : ''} (${blocksIn} blocks) of ${sf.source} through a Stonecutter to carve "${sf.outName}" produces how many blocks?`,
        correct: `${outQty.toLocaleString()} ${sf.outName}`,
        distractors: [
          `${(blocksIn * (sf.perBlock === 2 ? 1 : 2)).toLocaleString()} ${sf.outName}`,
          `${Math.round(blocksIn * 0.5).toLocaleString()} ${sf.outName}`,
          `${(outQty + 64).toLocaleString()} ${sf.outName}`,
          `${(outQty + 128).toLocaleString()} ${sf.outName}`,
        ].filter((d) => d !== `${outQty.toLocaleString()} ${sf.outName}`),
        explanation: `Each input block yields ${sf.perBlock} ${sf.outName} on a Stonecutter: ${blocksIn} × ${sf.perBlock} = ${outQty.toLocaleString()}.`,
      });
    }
  }

  // 16. Enchanting Table Lapis Lazuli + XP Level Cost Planning (~120 Qs)
  for (const rolls of [5, 10, 15, 20, 25, 30, 45, 50, 60, 75, 100]) {
    const lvl1Lapis = rolls; // 1 lapis, 1 level deducted
    const lvl2Lapis = rolls * 2;
    const lvl3Lapis = rolls * 3;
    out.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `Performing ${rolls} Tier-3 Enchanting Table rolls (requires 15 Bookshelves and Level 30+, deducting 3 Lapis and 3 XP levels per roll) consumes how many Lapis Lazuli and total XP levels?`,
      correct: `${lvl3Lapis} Lapis Lazuli and ${lvl3Lapis} XP levels`,
      distractors: [
        `${rolls} Lapis Lazuli and ${rolls * 30} XP levels`,
        `${lvl2Lapis} Lapis Lazuli and ${lvl2Lapis} XP levels`,
        `${lvl3Lapis + 15} Lapis Lazuli and ${rolls} XP levels`,
        `${lvl1Lapis} Lapis Lazuli and ${lvl3Lapis} XP levels`,
      ],
      explanation: `Tier-3 rolls deduct 3 Lapis Lazuli and 3 XP levels per roll (not all 30 levels): ${rolls} × 3 = ${lvl3Lapis} of each.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `Performing ${rolls} Tier-2 Enchanting Table rolls (middle slot: 2 Lapis and 2 XP levels deducted) consumes how many Lapis Lazuli?`,
      correct: `${lvl2Lapis} Lapis Lazuli`,
      distractors: numDistractors(lvl2Lapis, [lvl1Lapis, lvl3Lapis, lvl2Lapis + 10, rolls * 4], 'Lapis Lazuli'),
      explanation: `Middle-slot Tier-2 enchants always consume 2 Lapis Lazuli per roll: ${rolls} × 2 = ${lvl2Lapis} Lapis.`,
    });
  }

  // 17. Brewing Multi-Ingredient Potions & Duration Conversions (~180 Qs)
  const BREW_EXT_SETS: Array<{ potion: string; mainIng: string; modDesc: string }> = [
    { potion: 'Fire Resistance (8:00)', mainIng: 'Magma Cream', modDesc: 'Redstone Dust' },
    { potion: 'Night Vision (8:00)', mainIng: 'Golden Carrot', modDesc: 'Redstone Dust' },
    { potion: 'Water Breathing (8:00)', mainIng: 'Pufferfish', modDesc: 'Redstone Dust' },
    { potion: 'Strength II (1:30)', mainIng: 'Blaze Powder', modDesc: 'Glowstone Dust' },
    { potion: 'Swiftness II (1:30)', mainIng: 'Sugar', modDesc: 'Glowstone Dust' },
    { potion: 'Regeneration II (0:22)', mainIng: 'Ghast Tear', modDesc: 'Glowstone Dust' },
    { potion: 'Instant Health II (+8 HP)', mainIng: 'Glistering Melon Slice', modDesc: 'Glowstone Dust' },
    { potion: 'Slow Falling (4:00)', mainIng: 'Phantom Membrane', modDesc: 'Redstone Dust' },
    { potion: 'Turtle Master II (0:20, Res IV / Slow VI)', mainIng: 'Turtle Shell', modDesc: 'Glowstone Dust' },
  ];
  for (const bes of BREW_EXT_SETS) {
    for (const bottles of [6, 9, 12, 15, 18, 24, 27, 30, 36, 48, 54]) {
      const runs = bottles / 3;
      out.push({
        difficulty: 'normal',
        category: 'Brewing',
        prompt: `Brewing ${bottles} bottles of Potion of ${bes.potion} in 3-bottle runs requires how many Nether Wart, ${bes.mainIng}, and ${bes.modDesc}?`,
        correct: `${runs} Nether Wart, ${runs} ${bes.mainIng}, and ${runs} ${bes.modDesc}`,
        distractors: [
          `${bottles} Nether Wart, ${bottles} ${bes.mainIng}, and ${bottles} ${bes.modDesc}`,
          `${runs} Nether Wart, ${bottles} ${bes.mainIng}, and ${runs} ${bes.modDesc}`,
          `${runs * 2} Nether Wart, ${runs} ${bes.mainIng}, and ${runs * 2} ${bes.modDesc}`,
          `${runs + 2} Nether Wart, ${runs + 2} ${bes.mainIng}, and ${runs + 2} ${bes.modDesc}`,
        ],
        explanation: `Each Brewing Stand run brews 3 Water Bottles simultaneously using 1 item per step: ${bottles} ÷ 3 = ${runs} of each ingredient.`,
      });
    }
  }

  // 18. Villager Emerald Conversion Budgets Across 13 Professions (~160 Qs)
  const EMERALD_RATES: Array<{ prof: string; item: string; perEmerald: number }> = [
    { prof: 'Fletcher', item: 'Sticks', perEmerald: 32 },
    { prof: 'Librarian', item: 'Paper sheets', perEmerald: 24 },
    { prof: 'Farmer', item: 'Wheat items', perEmerald: 20 },
    { prof: 'Farmer', item: 'Carrots', perEmerald: 22 },
    { prof: 'Farmer', item: 'Potatoes', perEmerald: 26 },
    { prof: 'Mason', item: 'Clay Balls', perEmerald: 10 },
    { prof: 'Cleric', item: 'Rotten Flesh', perEmerald: 32 },
    { prof: 'Cartographer', item: 'Glass Panes', perEmerald: 11 },
    { prof: 'Armorer / Toolsmith / Weaponsmith', item: 'Iron Ingots', perEmerald: 4 },
    { prof: 'Fisherman', item: 'String', perEmerald: 20 },
    { prof: 'Butcher', item: 'Coal', perEmerald: 15 },
    { prof: 'Leatherworker', item: 'Leather', perEmerald: 6 },
    { prof: 'Shepherd', item: 'White Wool', perEmerald: 18 },
  ];
  for (const er of EMERALD_RATES) {
    for (const emeralds of [4, 6, 8, 10, 12, 16, 20, 24, 32]) {
      const itemsNeeded = emeralds * er.perEmerald;
      out.push({
        difficulty: 'normal',
        category: 'Villagers',
        prompt: `At standard un-discounted prices (${er.perEmerald} ${er.item} → 1 Emerald), earning ${emeralds} Emeralds from a ${er.prof} takes how many ${er.item}?`,
        correct: `${itemsNeeded.toLocaleString()} ${er.item}`,
        distractors: [
          `${(itemsNeeded + er.perEmerald * 2).toLocaleString()} ${er.item}`,
          `${Math.max(er.perEmerald, itemsNeeded - er.perEmerald * 2).toLocaleString()} ${er.item}`,
          `${(emeralds * 16).toLocaleString()} ${er.item}`,
          `${(itemsNeeded * 2).toLocaleString()} ${er.item}`,
        ].filter((d) => d !== `${itemsNeeded.toLocaleString()} ${er.item}`),
        explanation: `${emeralds} Emeralds × ${er.perEmerald} ${er.item} per Emerald = ${itemsNeeded.toLocaleString()} ${er.item}.`,
      });
    }
  }

  return out;
}
