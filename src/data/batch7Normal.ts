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
    const candidate = correct + bump * 3;
    if (!seen.has(candidate)) {
      seen.add(candidate);
      out.push(unit ? `${candidate} ${unit}` : String(candidate));
    }
    bump++;
  }
  return out;
}

/**
 * Batch 7 Normal Pool: +4,000 extra clear, easy-to-read English questions
 * covering all Minecraft topics at medium difficulty (12,667 -> 16,667).
 */
export function buildBatch7NormalCandidates(): RawBatch4Candidate[] {
  const out: RawBatch4Candidate[] = [];

  // 1. Full Armor + Tool Team Supply Budgets (6 materials x 40 squad sizes x 2 = 480 Qs)
  const gearTiers: Array<{ name: string; unit: string; category: 'Crafting' | 'Combat & Bosses' | 'Survival' }> = [
    { name: 'Iron', unit: 'Iron Ingots', category: 'Survival' },
    { name: 'Diamond', unit: 'Diamonds', category: 'Combat & Bosses' },
    { name: 'Gold', unit: 'Gold Ingots', category: 'Crafting' },
    { name: 'Leather', unit: 'Leather', category: 'Survival' },
  ];
  for (const tier of gearTiers) {
    for (let players = 2; players <= 41; players++) {
      const armorTotal = players * 24;
      out.push({
        difficulty: 'normal',
        category: tier.category,
        prompt: `How many ${tier.unit} are needed to craft full ${tier.name} armor (Helmet, Chestplate, Leggings, Boots) for ${players} players?`,
        correct: `${armorTotal} ${tier.unit}`,
        distractors: numDistractors(
          armorTotal,
          [players * 20, players * 28, armorTotal + 24, Math.max(24, armorTotal - 24)],
          tier.unit
        ),
        explanation: `One full armor set takes 5 + 8 + 7 + 4 = 24 pieces. ${players} × 24 = ${armorTotal} ${tier.unit}.`,
      });
      if (tier.name !== 'Leather') {
        const toolSet = players * 11; // Pickaxe 3 + Axe 3 + Sword 2 + Hoe 2 + Shovel 1 = 11
        out.push({
          difficulty: 'normal',
          category: 'Crafting',
          prompt: `Making a full set of 5 ${tier.name} tools (Pickaxe, Axe, Sword, Shovel, Hoe) for ${players} players uses how many ${tier.unit}?`,
          correct: `${toolSet} ${tier.unit}`,
          distractors: numDistractors(
            toolSet,
            [players * 9, players * 13, toolSet + 11, Math.max(11, toolSet - 11)],
            tier.unit
          ),
          explanation: `One tool set takes 3 + 3 + 2 + 1 + 2 = 11 ${tier.unit}. ${players} × 11 = ${toolSet}.`,
        });
      }
    }
  }

  // 2. Farming & Cooking Project Budgets (10 recipes x 60 batches = 600 Qs)
  const foodBudgets: Array<{
    item: string;
    ingredient: string;
    needPer: number;
    yieldPer: number;
    explain: string;
  }> = [
    { item: 'Golden Carrots', ingredient: 'Gold Nuggets', needPer: 8, yieldPer: 1, explain: '1 Carrot + 8 Gold Nuggets makes 1 Golden Carrot.' },
    { item: 'Golden Apples', ingredient: 'Gold Ingots', needPer: 8, yieldPer: 1, explain: '1 Apple + 8 Gold Ingots makes 1 Golden Apple.' },
    { item: 'Cakes', ingredient: 'Wheat', needPer: 3, yieldPer: 1, explain: 'Each Cake needs 3 Wheat, 2 Sugar, 1 Egg, and 3 Milk Buckets.' },
    { item: 'Pumpkin Pies', ingredient: 'Sugar', needPer: 1, yieldPer: 1, explain: 'Each Pumpkin Pie needs 1 Pumpkin, 1 Sugar, and 1 Egg.' },
    { item: 'Glistering Melon Slices', ingredient: 'Gold Nuggets', needPer: 8, yieldPer: 1, explain: '1 Melon Slice + 8 Gold Nuggets makes 1 Glistering Melon Slice.' },
    { item: 'Hay Bales', ingredient: 'Wheat', needPer: 9, yieldPer: 1, explain: '9 Wheat makes 1 Hay Bale.' },
    { item: 'Rabbit Stew', ingredient: 'Cooked Rabbit', needPer: 1, yieldPer: 1, explain: 'Each Rabbit Stew uses 1 Cooked Rabbit, 1 Carrot, 1 Baked Potato, 1 Mushroom, and 1 Bowl.' },
    { item: 'Mushroom Stew', ingredient: 'Bowls', needPer: 1, yieldPer: 1, explain: '1 Red Mushroom + 1 Brown Mushroom + 1 Bowl makes 1 Mushroom Stew.' },
    { item: 'Beetroot Soup', ingredient: 'Beetroots', needPer: 6, yieldPer: 1, explain: '6 Beetroots + 1 Bowl makes 1 Beetroot Soup.' },
    { item: 'Dried Kelp Blocks', ingredient: 'Dried Kelp', needPer: 9, yieldPer: 1, explain: '9 Dried Kelp makes 1 Dried Kelp Block.' },
  ];
  for (const fb of foodBudgets) {
    for (let qty = 2; qty <= 61; qty++) {
      const needed = qty * fb.needPer;
      out.push({
        difficulty: 'normal',
        category: 'Survival',
        prompt: `To craft ${qty} ${fb.item}, how many ${fb.ingredient} do you need?`,
        correct: `${needed} ${fb.ingredient}`,
        distractors: numDistractors(
          needed,
          [needed + fb.needPer, Math.max(1, needed - fb.needPer), qty * 4, needed + 5],
          fb.ingredient
        ),
        explanation: `${fb.explain} For ${qty}, you need ${qty} × ${fb.needPer} = ${needed} ${fb.ingredient}.`,
      });
    }
  }

  // 3. Villager Job & Emerald Trade Math (10 professions x 45 trades = 450 Qs)
  const trades: Array<{ job: string; item: string; cost: number; gives: number; desc: string }> = [
    { job: 'Cartographer', item: 'Glass Panes', cost: 11, gives: 1, desc: 'Apprentice Cartographers buy 11 Glass Panes for 1 Emerald.' },
    { job: 'Fisherman', item: 'String', cost: 20, gives: 1, desc: 'Novice Fishermen buy 20 String for 1 Emerald.' },
    { job: 'Fisherman', item: 'Coal', cost: 10, gives: 1, desc: 'Fishermen buy 10 Coal for 1 Emerald.' },
    { job: 'Shepherd', item: 'White Wool', cost: 18, gives: 1, desc: 'Novice Shepherds buy 18 Wool for 1 Emerald.' },
    { job: 'Leatherworker', item: 'Leather', cost: 6, gives: 1, desc: 'Novice Leatherworkers buy 6 Leather for 1 Emerald.' },
    { job: 'Butcher', item: 'Raw Porkchop', cost: 7, gives: 1, desc: 'Novice Butchers buy 7 Raw Porkchops for 1 Emerald.' },
    { job: 'Farmer', item: 'Pumpkins', cost: 6, gives: 1, desc: 'Apprentice Farmers buy 6 Pumpkins for 1 Emerald.' },
    { job: 'Farmer', item: 'Melons', cost: 4, gives: 1, desc: 'Journeyman Farmers buy 4 Melon blocks for 1 Emerald.' },
    { job: 'Armorer', item: 'Coal', cost: 15, gives: 1, desc: 'Novice Armorers buy 15 Coal for 1 Emerald.' },
    { job: 'Fletcher', item: 'Flint', cost: 26, gives: 1, desc: 'Apprentice Fletchers buy 26 Flint for 1 Emerald.' },
  ];
  for (const t of trades) {
    for (let em = 2; em <= 46; em++) {
      const total = em * t.cost;
      out.push({
        difficulty: 'normal',
        category: 'Villagers',
        prompt: `With no discounts, how many ${t.item} do you trade to a ${t.job} to earn ${em} Emeralds (${t.cost} per Emerald)?`,
        correct: `${total} ${t.item}`,
        distractors: numDistractors(
          total,
          [total + t.cost, Math.max(t.cost, total - t.cost), em * 10, total + 8],
          t.item
        ),
        explanation: `${t.desc} ${em} × ${t.cost} = ${total} ${t.item}.`,
      });
    }
  }

  // 4. Smelting Speed Comparisons: Regular Furnace vs Blast Furnace vs Smoker (3 speeds x 120 items = 360 Qs)
  for (let items = 10; items <= 129; items++) {
    const normalSec = items * 10;
    const fastSec = items * 5;
    const saved = normalSec - fastSec;
    out.push({
      difficulty: 'normal',
      category: 'Mechanics',
      prompt: `Smelting ${items} Raw Iron in a Blast Furnace (5s each) instead of a regular Furnace (10s each) saves how many seconds?`,
      correct: `${saved} seconds saved`,
      distractors: numDistractors(saved, [normalSec, saved + 10, Math.max(5, saved - 10), items * 2], 'seconds saved'),
      explanation: `Regular Furnace takes ${normalSec}s; Blast Furnace takes ${fastSec}s. You save ${saved} seconds.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `Cooking ${items} Raw Beef in a Smoker takes how many seconds total (5 seconds per meat)?`,
      correct: `${fastSec} seconds`,
      distractors: numDistractors(fastSec, [normalSec, fastSec + 15, Math.max(5, fastSec - 10), items * 2], 'seconds'),
      explanation: `A Smoker cooks food twice as fast at 5 seconds per item. ${items} × 5 = ${fastSec} seconds.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Crafting',
      prompt: `Smelting ${items} Sand blocks into Glass in a regular Furnace (10 seconds each) takes how many seconds?`,
      correct: `${normalSec} seconds`,
      distractors: numDistractors(normalSec, [fastSec, normalSec + 20, Math.max(10, normalSec - 20), items * 4], 'seconds'),
      explanation: `A regular Furnace smelts 1 block every 10 seconds. ${items} × 10 = ${normalSec} seconds.`,
    });
  }

  // 5. Simple Redstone Repeater, Piston & Signal Basics (600 Qs)
  for (let repeaters = 2; repeaters <= 151; repeaters++) {
    const minDelayMs = repeaters * 100;
    const maxDelayMs = repeaters * 400;
    out.push({
      difficulty: 'normal',
      category: 'Redstone',
      prompt: `A line of ${repeaters} Redstone Repeaters all set to their fastest setting (0.1s each) delays a signal by how many milliseconds?`,
      correct: `${minDelayMs} ms`,
      distractors: numDistractors(minDelayMs, [maxDelayMs, repeaters * 50, minDelayMs + 100, Math.max(100, minDelayMs - 100)], 'ms'),
      explanation: `At 1-tick delay, each Repeater adds 0.1s (100 ms). ${repeaters} × 100 = ${minDelayMs} ms.`,
    });

    out.push({
      difficulty: 'normal',
      category: 'Redstone',
      prompt: `A line of ${repeaters} Redstone Repeaters all set to their slowest setting (0.4s each) delays a signal by how many milliseconds?`,
      correct: `${maxDelayMs} ms`,
      distractors: numDistractors(maxDelayMs, [minDelayMs, repeaters * 200, maxDelayMs + 400, Math.max(400, maxDelayMs - 400)], 'ms'),
      explanation: `At 4-tick delay, each Repeater adds 0.4s (400 ms). ${repeaters} × 400 = ${maxDelayMs} ms.`,
    });

    const maxBlocks = repeaters * 12;
    out.push({
      difficulty: 'normal',
      category: 'Redstone',
      prompt: `One Piston can push up to 12 blocks at once. Together, ${repeaters} separate Pistons pushing separate rows can move how many blocks at most?`,
      correct: `${maxBlocks} blocks`,
      distractors: numDistractors(maxBlocks, [repeaters * 10, repeaters * 15, maxBlocks + 12, Math.max(12, maxBlocks - 12)], 'blocks'),
      explanation: `Each Piston pushes at most 12 blocks. ${repeaters} × 12 = ${maxBlocks} blocks total.`,
    });

    const dustSpan = repeaters * 15;
    out.push({
      difficulty: 'normal',
      category: 'Redstone',
      prompt: `If each Repeater resets Redstone strength to 15 so it travels 15 more blocks, ${repeaters} full segments carry a signal how many blocks?`,
      correct: `${dustSpan} blocks`,
      distractors: numDistractors(dustSpan, [repeaters * 16, repeaters * 12, dustSpan + 15, Math.max(15, dustSpan - 15)], 'blocks'),
      explanation: `Redstone dust fades by 1 per block across 15 blocks per segment. ${repeaters} × 15 = ${dustSpan} blocks.`,
    });
  }

  // 6. Nether & End, Brewing, Enchanting, World & Ores Mixed Normal Checks (1,800 Qs)
  for (let n = 2; n <= 301; n++) {
    // Nether portal 1:8 travel distance
    const ow = n * 8;
    out.push({
      difficulty: 'normal',
      category: 'Nether & End',
      prompt: `Walking ${n} blocks straight along the X axis inside the Nether equals how many blocks in the Overworld?`,
      correct: `${ow} Overworld blocks`,
      distractors: numDistractors(ow, [n * 4, n * 16, ow + 8, Math.max(8, ow - 8)], 'Overworld blocks'),
      explanation: `Every 1 block in the Nether equals 8 blocks in the Overworld. ${n} × 8 = ${ow} blocks.`,
    });

    // End portal frame Eyes of Ender (12 per portal)
    const eyes = n * 12;
    out.push({
      difficulty: 'normal',
      category: 'Nether & End',
      prompt: `If each empty End Portal needs 12 Eyes of Ender to light, how many Eyes of Ender activate ${n} empty End Portals?`,
      correct: `${eyes} Eyes of Ender`,
      distractors: numDistractors(eyes, [n * 10, n * 16, eyes + 12, Math.max(12, eyes - 12)], 'Eyes of Ender'),
      explanation: `Each End Portal frame has 12 sockets. ${n} × 12 = ${eyes} Eyes of Ender.`,
    });

    // Enchanting Table Bookshelf + Lapis combos
    const lapis = n * 3;
    out.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `Doing ${n} Level-30 enchants (each costs 3 Lapis Lazuli and 3 XP levels) spends how many Lapis Lazuli?`,
      correct: `${lapis} Lapis Lazuli`,
      distractors: numDistractors(lapis, [n * 2, n * 4, lapis + 3, Math.max(3, lapis - 3)], 'Lapis Lazuli'),
      explanation: `Each top-slot enchant uses 3 Lapis Lazuli. ${n} × 3 = ${lapis} Lapis Lazuli.`,
    });

    // Brewing Blaze Powder capacity (20 brews per Blaze Powder)
    const brews = n * 20;
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `One Blaze Powder powers 20 brewing cycles in a Brewing Stand. How many cycles can ${n} Blaze Powder run?`,
      correct: `${brews} cycles`,
      distractors: numDistractors(brews, [n * 10, n * 16, brews + 20, Math.max(20, brews - 20)], 'cycles'),
      explanation: `1 Blaze Powder fuels 20 brewing steps. ${n} × 20 = ${brews} cycles.`,
    });

    // Chunk size (16x16 = 256 surface blocks per chunk)
    const chunkSurface = n * 256;
    out.push({
      difficulty: 'normal',
      category: 'World & Ores',
      prompt: `One Minecraft chunk is 16 × 16 blocks wide (256 surface blocks). How many surface blocks are inside ${n} chunks?`,
      correct: `${chunkSurface} blocks`,
      distractors: numDistractors(chunkSurface, [n * 16, n * 128, chunkSurface + 256, Math.max(256, chunkSurface - 256)], 'blocks'),
      explanation: `Each chunk covers 16 × 16 = 256 horizontal blocks. ${n} × 256 = ${chunkSurface} blocks.`,
    });

    // Ender Dragon XP or Boss HP simple multiples
    const dragonHp = n * 200;
    out.push({
      difficulty: 'normal',
      category: 'Combat & Bosses',
      prompt: `The Ender Dragon has 200 HP in Java Edition. How much HP do ${n} Ender Dragons have combined?`,
      correct: `${dragonHp} HP`,
      distractors: numDistractors(dragonHp, [n * 100, n * 300, dragonHp + 200, Math.max(200, dragonHp - 200)], 'HP'),
      explanation: `Each Ender Dragon spawns with 200 HP (100 hearts). ${n} × 200 = ${dragonHp} HP.`,
    });
  }

  return out;
}
