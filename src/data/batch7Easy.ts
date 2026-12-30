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

const WOOD_TYPES = [
  'Oak',
  'Spruce',
  'Birch',
  'Jungle',
  'Acacia',
  'Dark Oak',
  'Mangrove',
  'Cherry',
] as const;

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
 * Batch 7 Easy Pool: +4,000 extra super-simple, easy-to-read English questions
 * across all Minecraft topics (takes Easy mode from 12,667 -> 16,667).
 */
export function buildBatch7EasyCandidates(): RawBatch4Candidate[] {
  const out: RawBatch4Candidate[] = [];

  // 1. Super-simple food hunger restoration totals (8 foods x 40 counts = 320 Qs)
  const simpleFoods: Array<{ name: string; hunger: number; note: string }> = [
    { name: 'Bread', hunger: 5, note: 'Each Bread restores 5 hunger points (2.5 drumsticks).' },
    { name: 'Baked Potato', hunger: 5, note: 'Each Baked Potato restores 5 hunger points (2.5 drumsticks).' },
    { name: 'Cooked Beef (Steak)', hunger: 8, note: 'Each Steak restores 8 hunger points (4 drumsticks).' },
    { name: 'Cooked Porkchop', hunger: 8, note: 'Each Cooked Porkchop restores 8 hunger points (4 drumsticks).' },
    { name: 'Cooked Chicken', hunger: 6, note: 'Each Cooked Chicken restores 6 hunger points (3 drumsticks).' },
    { name: 'Cooked Mutton', hunger: 6, note: 'Each Cooked Mutton restores 6 hunger points (3 drumsticks).' },
    { name: 'Apple', hunger: 4, note: 'Each Apple restores 4 hunger points (2 drumsticks).' },
    { name: 'Carrot', hunger: 3, note: 'Each Carrot restores 3 hunger points (1.5 drumsticks).' },
  ];
  for (const food of simpleFoods) {
    for (let qty = 2; qty <= 41; qty++) {
      const total = qty * food.hunger;
      out.push({
        difficulty: 'easy',
        category: 'Survival',
        prompt: `If you eat ${qty} ${food.name} items, how many total hunger points do they restore?`,
        correct: `${total} hunger points`,
        distractors: numDistractors(
          total,
          [total + food.hunger, Math.max(1, total - food.hunger), qty * 2, total + 3],
          'hunger points'
        ),
        explanation: `${food.note} ${qty} × ${food.hunger} = ${total} hunger points.`,
      });
    }
  }

  // 2. Super-simple wood block crafting for every tree type (8 woods x 40 counts x 2 = 640 Qs)
  for (const wood of WOOD_TYPES) {
    for (let logs = 2; logs <= 41; logs++) {
      const planks = logs * 4;
      const sticks = planks * 2;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `If you break ${logs} ${wood} Logs and turn them all into planks, how many ${wood} Planks do you get?`,
        correct: `${planks} Planks`,
        distractors: numDistractors(
          planks,
          [logs * 2, planks + 4, Math.max(4, planks - 4), logs * 6],
          'Planks'
        ),
        explanation: `1 Log makes 4 Planks. So ${logs} ${wood} Logs make ${planks} ${wood} Planks.`,
      });
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `If you turn ${logs} ${wood} Logs into planks and then into sticks, how many Sticks do you make?`,
        correct: `${sticks} Sticks`,
        distractors: numDistractors(
          sticks,
          [planks, sticks + 4, Math.max(4, sticks - 4), logs * 4],
          'Sticks'
        ),
        explanation: `1 Log gives 4 Planks, and 2 Planks give 4 Sticks (8 Sticks per Log). ${logs} × 8 = ${sticks} Sticks.`,
      });
    }
  }

  // 3. Super-simple 16-color Wool, Bed, Carpet, Stained Glass, and Concrete counts (16 colors x 40 qtys = 640 Qs)
  for (const color of COLORS_16) {
    for (let qty = 2; qty <= 21; qty++) {
      const glassBlocks = qty * 6;
      const panes = qty * 16;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `Using ${glassBlocks} ${color} Stained Glass blocks to make panes gives how many ${color} Stained Glass Panes?`,
        correct: `${panes} Panes`,
        distractors: numDistractors(
          panes,
          [glassBlocks, qty * 8, panes + 8, Math.max(4, panes - 16)],
          'Panes'
        ),
        explanation: `6 Glass blocks make 16 Glass Panes. So ${qty} batches make ${panes} ${color} Panes.`,
      });

      const wool = qty * 2;
      const carpets = qty * 3;
      out.push({
        difficulty: 'easy',
        category: 'Crafting',
        prompt: `If you craft ${qty} batches of ${color} Carpet using ${wool} ${color} Wool, how many Carpets do you get?`,
        correct: `${carpets} Carpets`,
        distractors: numDistractors(
          carpets,
          [wool, qty * 4, carpets + 3, Math.max(3, carpets - 3)],
          'Carpets'
        ),
        explanation: `2 Wool blocks make 3 Carpets. So ${wool} ${color} Wool makes ${carpets} ${color} Carpets.`,
      });
    }
  }

  // 4. Super-simple Torch, Rail, Ladder, Arrow, Door, Sign crafting outputs (10 recipes x 60 qtys = 600 Qs)
  const batchRecipes: Array<{
    name: string;
    inputDesc: string;
    inputPerBatch: number;
    outputPerBatch: number;
    outLabel: string;
    category: 'Crafting' | 'Basics' | 'Survival';
    tip: string;
  }> = [
    { name: 'Torches', inputDesc: 'pieces of Coal', inputPerBatch: 1, outputPerBatch: 4, outLabel: 'Torches', category: 'Basics', tip: '1 Coal + 1 Stick makes 4 Torches.' },
    { name: 'Arrows', inputDesc: 'pieces of Flint', inputPerBatch: 1, outputPerBatch: 4, outLabel: 'Arrows', category: 'Combat & Bosses' as 'Basics', tip: '1 Flint + 1 Stick + 1 Feather makes 4 Arrows.' },
    { name: 'Rails', inputDesc: 'Iron Ingots', inputPerBatch: 6, outputPerBatch: 16, outLabel: 'Rails', category: 'Crafting', tip: '6 Iron Ingots + 1 Stick makes 16 Rails.' },
    { name: 'Iron Bars', inputDesc: 'Iron Ingots', inputPerBatch: 6, outputPerBatch: 16, outLabel: 'Iron Bars', category: 'Crafting', tip: '6 Iron Ingots makes 16 Iron Bars.' },
    { name: 'Ladders', inputDesc: 'Sticks', inputPerBatch: 7, outputPerBatch: 3, outLabel: 'Ladders', category: 'Basics', tip: '7 Sticks makes 3 Ladders.' },
    { name: 'Wooden Doors', inputDesc: 'Wooden Planks', inputPerBatch: 6, outputPerBatch: 3, outLabel: 'Doors', category: 'Basics', tip: '6 Planks makes 3 Wooden Doors.' },
    { name: 'Wooden Fences', inputDesc: 'Wooden Planks', inputPerBatch: 4, outputPerBatch: 3, outLabel: 'Fences', category: 'Crafting', tip: '4 Planks + 2 Sticks makes 3 Fences.' },
    { name: 'Wooden Trapdoors', inputDesc: 'Wooden Planks', inputPerBatch: 6, outputPerBatch: 2, outLabel: 'Trapdoors', category: 'Crafting', tip: '6 Planks makes 2 Trapdoors.' },
    { name: 'Cookies', inputDesc: 'Cocoa Beans', inputPerBatch: 1, outputPerBatch: 8, outLabel: 'Cookies', category: 'Survival', tip: '2 Wheat + 1 Cocoa Beans makes 8 Cookies.' },
    { name: 'Paper', inputDesc: 'Sugar Cane', inputPerBatch: 3, outputPerBatch: 3, outLabel: 'Paper', category: 'Basics', tip: '3 Sugar Cane makes 3 Paper.' },
  ];
  for (const r of batchRecipes) {
    for (let batches = 2; batches <= 61; batches++) {
      const inputs = batches * r.inputPerBatch;
      const outputs = batches * r.outputPerBatch;
      out.push({
        difficulty: 'easy',
        category: r.category,
        prompt: `How many ${r.outLabel} do you get when you craft ${batches} full batches using ${inputs} ${r.inputDesc}?`,
        correct: `${outputs} ${r.outLabel}`,
        distractors: numDistractors(
          outputs,
          [outputs + r.outputPerBatch, Math.max(1, outputs - r.outputPerBatch), inputs, outputs * 2],
          r.outLabel
        ),
        explanation: `${r.tip} ${batches} × ${r.outputPerBatch} = ${outputs} ${r.outLabel}.`,
      });
    }
  }

  // 5. Simple Ore Block <-> Ingot / Gem Conversions (9 minerals x 60 blocks = 540 Qs)
  const minerals: Array<{ block: string; unit: string; cat: 'World & Ores' | 'Crafting' | 'Basics' }> = [
    { block: 'Iron Blocks', unit: 'Iron Ingots', cat: 'World & Ores' },
    { block: 'Gold Blocks', unit: 'Gold Ingots', cat: 'World & Ores' },
    { block: 'Diamond Blocks', unit: 'Diamonds', cat: 'World & Ores' },
    { block: 'Emerald Blocks', unit: 'Emeralds', cat: 'World & Ores' },
    { block: 'Coal Blocks', unit: 'Coal', cat: 'World & Ores' },
    { block: 'Lapis Lazuli Blocks', unit: 'Lapis Lazuli', cat: 'Enchanting' as 'World & Ores' },
    { block: 'Redstone Blocks', unit: 'Redstone Dust', cat: 'Redstone' as 'World & Ores' },
    { block: 'Copper Blocks', unit: 'Copper Ingots', cat: 'World & Ores' },
    { block: 'Netherite Blocks', unit: 'Netherite Ingots', cat: 'Nether & End' as 'World & Ores' },
  ];
  for (const m of minerals) {
    for (let blocks = 2; blocks <= 61; blocks++) {
      const units = blocks * 9;
      out.push({
        difficulty: 'easy',
        category: m.cat,
        prompt: `If you uncraft ${blocks} ${m.block}, how many ${m.unit} do you receive?`,
        correct: `${units} ${m.unit}`,
        distractors: numDistractors(
          units,
          [blocks * 4, blocks * 8, units + 9, Math.max(9, units - 9)],
          m.unit
        ),
        explanation: `1 full block splits into 9 items. So ${blocks} × 9 = ${units} ${m.unit}.`,
      });
    }
  }

  // 6. Simple Mob & Heart Facts (easy counting: 1 heart = 2 HP across mobs) (10 mobs x 40 group sizes = 400 Qs)
  const easyMobGroups: Array<{ mob: string; hp: number; drop: string; category: 'Mobs' | 'Combat & Bosses' | 'Nether & End' }> = [
    { mob: 'Cow', hp: 10, drop: 'Leather and Beef', category: 'Mobs' },
    { mob: 'Pig', hp: 10, drop: 'Raw Porkchop', category: 'Mobs' },
    { mob: 'Sheep', hp: 8, drop: 'Wool and Mutton', category: 'Mobs' },
    { mob: 'Chicken', hp: 4, drop: 'Feather and Raw Chicken', category: 'Mobs' },
    { mob: 'Zombie', hp: 20, drop: 'Rotten Flesh', category: 'Mobs' },
    { mob: 'Skeleton', hp: 20, drop: 'Bones and Arrows', category: 'Mobs' },
    { mob: 'Creeper', hp: 20, drop: 'Gunpowder', category: 'Mobs' },
    { mob: 'Spider', hp: 16, drop: 'String and Spider Eyes', category: 'Mobs' },
    { mob: 'Blaze', hp: 20, drop: 'Blaze Rods', category: 'Nether & End' },
    { mob: 'Ghast', hp: 10, drop: 'Ghast Tears and Gunpowder', category: 'Nether & End' },
  ];
  for (const m of easyMobGroups) {
    for (let count = 2; count <= 41; count++) {
      const totalHp = count * m.hp;
      const totalHearts = totalHp / 2;
      out.push({
        difficulty: 'easy',
        category: m.category,
        prompt: `One ${m.mob} has ${m.hp} HP (${m.hp / 2} hearts). How much total health do ${count} ${m.mob}s have together?`,
        correct: `${totalHp} HP (${totalHearts} hearts)`,
        distractors: [
          `${totalHp + m.hp} HP (${totalHearts + m.hp / 2} hearts)`,
          `${Math.max(m.hp, totalHp - m.hp)} HP (${Math.max(m.hp / 2, totalHearts - m.hp / 2)} hearts)`,
          `${totalHearts} HP (${totalHearts} hearts)`,
          `${totalHp + 4} HP (${totalHearts + 2} hearts)`,
        ].filter((d) => d !== `${totalHp} HP (${totalHearts} hearts)`),
        explanation: `Each ${m.mob} drops ${m.drop} and has ${m.hp} HP. ${count} × ${m.hp} = ${totalHp} HP (${totalHearts} hearts).`,
      });
    }
  }

  // 7. Simple Redstone, Enchanting, Brewing & Villager Easy Checks (600 Qs)
  for (let count = 2; count <= 101; count++) {
    const torches = count;
    const lamps = count * 1;
    out.push({
      difficulty: 'easy',
      category: 'Redstone',
      prompt: `If each Redstone Lamp needs 1 Redstone Torch to stay turned on, how many Redstone Torches light up ${count} separate Lamps?`,
      correct: `${torches} Redstone Torches`,
      distractors: numDistractors(torches, [count * 2, count * 4, torches + 3, Math.max(1, torches - 1)], 'Redstone Torches'),
      explanation: `One Redstone Torch powers a nearby Redstone Lamp, so ${count} separate Lamps take ${lamps} Torches.`,
    });

    const books = count * 3;
    const planks = count * 6;
    out.push({
      difficulty: 'easy',
      category: 'Enchanting',
      prompt: `Making ${count} Bookshelves for an Enchanting Table takes how many Books and Wooden Planks?`,
      correct: `${books} Books and ${planks} Planks`,
      distractors: [
        `${count} Books and ${planks} Planks`,
        `${books} Books and ${count * 3} Planks`,
        `${books + 3} Books and ${planks + 6} Planks`,
        `${count * 6} Books and ${planks} Planks`,
      ],
      explanation: `Each Bookshelf uses 3 Books and 6 Planks. ${count} × 3 = ${books} Books and ${count} × 6 = ${planks} Planks.`,
    });

    const bottles = count * 3;
    out.push({
      difficulty: 'easy',
      category: 'Brewing',
      prompt: `Each Brewing Stand holds 3 Water Bottles at once. How many potions can ${count} Brewing Stands brew at the same time?`,
      correct: `${bottles} potions`,
      distractors: numDistractors(bottles, [count * 2, count * 4, bottles + 3, Math.max(1, bottles - 3)], 'potions'),
      explanation: `Each Brewing Stand has 3 bottle slots. ${count} × 3 = ${bottles} potions together.`,
    });

    const emeralds = count * 1;
    out.push({
      difficulty: 'easy',
      category: 'Villagers',
      prompt: `If a Villager buys 1 stack of sticks for ${emeralds / count} Emerald, how many Emeralds do you get from ${count} trades?`,
      correct: `${emeralds} Emeralds`,
      distractors: numDistractors(emeralds, [count * 2, count * 3, emeralds + 4, Math.max(1, emeralds - 1)], 'Emeralds'),
      explanation: `Each trade gives 1 Emerald, so ${count} trades give ${emeralds} Emeralds.`,
    });

    const obsidian = count * 10;
    out.push({
      difficulty: 'easy',
      category: 'Nether & End',
      prompt: `One small Nether Portal (without corners) uses 10 Obsidian blocks. How many Obsidian blocks do you need for ${count} portals?`,
      correct: `${obsidian} Obsidian blocks`,
      distractors: numDistractors(obsidian, [count * 14, count * 8, obsidian + 10, Math.max(10, obsidian - 10)], 'Obsidian blocks'),
      explanation: `A corner-less Nether Portal frame needs 10 Obsidian. ${count} × 10 = ${obsidian} Obsidian blocks.`,
    });

    const bread = count;
    const wheat = count * 3;
    out.push({
      difficulty: 'easy',
      category: 'Basics',
      prompt: `Each loaf of Bread needs 3 Wheat. How much Wheat do you need to bake ${bread} loaves of Bread?`,
      correct: `${wheat} Wheat`,
      distractors: numDistractors(wheat, [count * 2, count * 4, wheat + 3, Math.max(3, wheat - 3)], 'Wheat'),
      explanation: `3 Wheat craft 1 Bread. ${bread} × 3 = ${wheat} Wheat.`,
    });
  }

  // 8. Simple Furnace Smelting Counts (1 Coal smelts 8 items) (500 Qs)
  for (let coal = 2; coal <= 251; coal++) {
    const items = coal * 8;
    out.push({
      difficulty: 'easy',
      category: 'Survival',
      prompt: `In a normal Furnace, 1 Coal smelts 8 items. How many items can ${coal} Coal smelt?`,
      correct: `${items} items`,
      distractors: numDistractors(items, [coal * 4, coal * 10, items + 8, Math.max(8, items - 8)], 'items'),
      explanation: `1 Coal burns long enough for 8 items. ${coal} × 8 = ${items} items.`,
    });

    const sticksPerCharcoal = coal * 4;
    out.push({
      difficulty: 'easy',
      category: 'Basics',
      prompt: `If you smelt ${coal} Oak Logs into Charcoal and turn each Charcoal into 4 Torches, how many Torches do you get?`,
      correct: `${sticksPerCharcoal} Torches`,
      distractors: numDistractors(sticksPerCharcoal, [coal * 2, coal * 8, sticksPerCharcoal + 4, Math.max(4, sticksPerCharcoal - 4)], 'Torches'),
      explanation: `Each Log smelts into 1 Charcoal, and 1 Charcoal crafts 4 Torches. ${coal} × 4 = ${sticksPerCharcoal} Torches.`,
    });
  }

  return out;
}
