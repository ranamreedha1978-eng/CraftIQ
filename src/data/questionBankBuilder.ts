import type { Difficulty, QuestionCategory, QuizQuestion } from '../types/game';
import {
  buildExtraEasyCandidates,
  buildExtraHardCandidates,
  buildExtraNormalCandidates,
} from './expandedQuestionPools';
import { buildBatch2EasyCandidates } from './batch2Easy';
import { buildBatch2NormalCandidates } from './batch2Normal';
import { buildBatch2HardCandidates } from './batch2Hard';
import { buildBatch3EasyCandidates } from './batch3Easy';
import { buildBatch3NormalCandidates } from './batch3Normal';
import { buildBatch3HardCandidates } from './batch3Hard';
import { buildBatch4EasyCandidates } from './batch4Easy';
import { buildBatch4NormalCandidates } from './batch4Normal';
import { buildBatch4HardCandidates } from './batch4Hard';
import { buildBatch5EasyCandidates } from './batch5Easy';
import { buildBatch5NormalCandidates } from './batch5Normal';
import { buildBatch5HardCandidates } from './batch5Hard';
import { buildBatch6EasyCandidates } from './batch6Easy';
import { buildBatch6NormalCandidates } from './batch6Normal';
import { buildBatch6HardCandidates } from './batch6Hard';
import { buildBatch7EasyCandidates } from './batch7Easy';
import { buildBatch7NormalCandidates } from './batch7Normal';
import { buildBatch7HardCandidates } from './batch7Hard';

interface RawQuestionInput {
  difficulty: Difficulty;
  category: QuestionCategory;
  prompt: string;
  correct: string;
  distractors: string[];
  explanation: string;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shuffleWithSeed<T>(items: T[], seedInput: string): T[] {
  const arr = [...items];
  let seed = hashSeed(seedInput);
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function normalizeFormalEnglish(text: string): string {
  let out = text
    .trim()
    .replace(/\b(a)\s+(Iron|Emerald|Ender|Oak|Obsidian|Ocelot|Ominous|Orb|Orchid|Oxeye|Amethyst|Allay|Axolotl|Elder|Evoker|Awkward|Enchanted|Apple|Armor|Arrow|Anvil|Ice|Egg|Eye|Ocean|End|Ancient|Elytra|XP)\b/gi, (_, art, word) =>
      art === 'A' ? `An ${word}` : `an ${word}`
    )
    .replace(/\b1 Blocks of\b/g, '1 Block of')
    .replace(/\b1 block of Bricks\b/g, '1 Brick block')
    .replace(/\b1 Bricks blocks?\b/g, '1 Brick block')
    .replace(/\b1 Bricks\b(?! (?:block|Slab|Wall|Stairs))/g, '1 Brick block')
    .replace(/\b1 red Bricks block\b/g, '1 red Brick block')
    .replace(/\bto craft 1 Bricks\b/g, 'to craft 1 Brick block')
    .replace(/\b1 (full )?(Stone|Deepslate|Mud|Nether|Red Nether|Prismarine|Polished Blackstone|Tuff|Quartz|End Stone) Bricks(?! (?:block|Slab|Wall|Stairs))\b/g, '1 $1$2 Brick block')
    .replace(/\bcraft 1 ([A-Za-z ]+? Stairs)\b/g, 'craft $1')
    .replace(/\b1 ([A-Za-z ]+? Stairs)\b/g, '$1')
    .replace(/\b1 Ladders \(batches of 3\)/g, '1 batch of 3 Ladders')
    .replace(/\b1 Soul Campfires\b/g, '1 Soul Campfire')
    .replace(/\b1 Blaze Rods\b/g, '1 Blaze Rod')
    .replace(/\b1 Pressure Plates\b/g, '1 Pressure Plate')
    .replace(/\b1 ([A-Za-z ]+?) Pressure Plates\b/g, '1 $1 Pressure Plate')
    .replace(/\b1 ([A-Za-z ]+?) Buttons\b/g, '1 $1 Button')
    .replace(/\b1 Bookshelves\b/g, '1 Bookshelf')
    .replace(/\b1 Diamonds\b/g, '1 Diamond')
    .replace(/\b1 cycles\b/g, '1 cycle')
    .replace(/\b1 Chests\b/g, '1 Chest')
    .replace(/\b1 Boats\b/g, '1 Boat')
    .replace(/\b1 Slabs\b/g, '1 Slab')
    .replace(/\b1 Planks\b/g, '1 Plank')
    .replace(/\b1 Buckets\b/g, '1 Bucket')
    .replace(/\b1 Beds\b/g, '1 Bed')
    .replace(/\b1 Minecarts\b/g, '1 Minecart')
    .replace(/\b1 Fences\b/g, '1 Fence')
    .replace(/\b1 Walls\b/g, '1 Wall')
    .replace(/\b1 Trapdoors\b/g, '1 Trapdoor')
    .replace(/\b1 Signs\b/g, '1 Sign')
    .replace(/\b1 Dispensers\b/g, '1 Dispenser')
    .replace(/\b1 Buttons\b/g, '1 Button')
    .replace(/\b1 Sandstone blocks\b/g, '1 Sandstone block')
    .replace(/\b1 Glowstone blocks\b/g, '1 Glowstone block');

  if (/^[a-z]/.test(out) && !/^jeb_/.test(out) && !/^x\b/.test(out)) {
    out = out.charAt(0).toUpperCase() + out.slice(1);
  }
  return out;
}

function buildQuestion(id: string, raw: RawQuestionInput): QuizQuestion | null {
  const cleanCorrect = normalizeFormalEnglish(raw.correct);
  const uniqueDistractors: string[] = [];
  const seen = new Set<string>([cleanCorrect.toLowerCase()]);
  for (const d of raw.distractors) {
    const cleaned = normalizeFormalEnglish(d);
    const key = cleaned.toLowerCase();
    if (!seen.has(key) && cleaned.length > 0) {
      seen.add(key);
      uniqueDistractors.push(cleaned);
    }
    if (uniqueDistractors.length === 3) break;
  }
  if (uniqueDistractors.length < 3) return null;

  const cleanPrompt = normalizeFormalEnglish(raw.prompt);
  const cleanExplanation = normalizeFormalEnglish(raw.explanation);
  const combined = [cleanCorrect, ...uniqueDistractors];
  const shuffled = shuffleWithSeed(combined, `${id}:${cleanPrompt}`);
  const correctIndex = shuffled.indexOf(cleanCorrect) as 0 | 1 | 2 | 3;

  return {
    id,
    difficulty: raw.difficulty,
    category: raw.category,
    prompt: cleanPrompt,
    options: [shuffled[0], shuffled[1], shuffled[2], shuffled[3]],
    correctIndex,
    explanation: cleanExplanation,
  };
}

// ============================================================================
// VERIFIED MINECRAFT DATASETS (Used to craft 500 unique questions per mode)
// ============================================================================

const EASY_RECIPES: Array<{
  item: string;
  ingredients: string;
  outputCount: string;
  station: string;
  distractorItems: string[];
  distractorCounts: string[];
}> = [
  { item: 'Wooden Planks (from 1 Log)', ingredients: '1 Wooden Log', outputCount: '4', station: 'Inventory or Crafting Table', distractorItems: ['Stick', 'Chest', 'Ladder'], distractorCounts: ['2', '6', '8'] },
  { item: 'Sticks (from 2 Planks)', ingredients: '2 Wooden Planks', outputCount: '4', station: 'Inventory or Crafting Table', distractorItems: ['Torch', 'Fence', 'Sign'], distractorCounts: ['2', '6', '8'] },
  { item: 'Crafting Table', ingredients: '4 Wooden Planks', outputCount: '1', station: 'Inventory 2×2 Grid', distractorItems: ['Chest', 'Furnace', 'Barrel'], distractorCounts: ['2', '4', '3'] },
  { item: 'Torch', ingredients: '1 Coal/Charcoal + 1 Stick', outputCount: '4', station: 'Inventory or Crafting Table', distractorItems: ['Lantern', 'Campfire', 'Redstone Torch'], distractorCounts: ['1', '2', '8'] },
  { item: 'Furnace', ingredients: '8 Cobblestone', outputCount: '1', station: 'Crafting Table', distractorItems: ['Smoker', 'Blast Furnace', 'Dispenser'], distractorCounts: ['4', '2', '3'] },
  { item: 'Chest', ingredients: '8 Wooden Planks', outputCount: '1', station: 'Crafting Table', distractorItems: ['Barrel', 'Trapped Chest', 'Ender Chest'], distractorCounts: ['2', '4', '8'] },
  { item: 'Bucket', ingredients: '3 Iron Ingots', outputCount: '1', station: 'Crafting Table', distractorItems: ['Cauldron', 'Minecart', 'Shears'], distractorCounts: ['2', '3', '4'] },
  { item: 'Shears', ingredients: '2 Iron Ingots', outputCount: '1', station: 'Inventory or Crafting Table', distractorItems: ['Iron Sword', 'Flint and Steel', 'Bucket'], distractorCounts: ['2', '3', '4'] },
  { item: 'Flint and Steel', ingredients: '1 Iron Ingot + 1 Flint', outputCount: '1', station: 'Inventory or Crafting Table', distractorItems: ['Torch', 'Campfire', 'Fire Charge'], distractorCounts: ['2', '4', '3'] },
  { item: 'Bed', ingredients: '3 Wool + 3 Wooden Planks', outputCount: '1', station: 'Crafting Table', distractorItems: ['Carpet', 'Banner', 'Painting'], distractorCounts: ['2', '3', '4'] },
  { item: 'Wooden Door', ingredients: '6 Wooden Planks', outputCount: '3', station: 'Crafting Table', distractorItems: ['Trapdoor', 'Fence Gate', 'Ladder'], distractorCounts: ['1', '2', '4'] },
  { item: 'Ladder', ingredients: '7 Sticks', outputCount: '3', station: 'Crafting Table', distractorItems: ['Scaffolding', 'Rail', 'Fence'], distractorCounts: ['1', '2', '4'] },
  { item: 'Oak Boat', ingredients: '5 Oak Planks', outputCount: '1', station: 'Crafting Table', distractorItems: ['Minecart', 'Bowl', 'Chest'], distractorCounts: ['2', '3', '4'] },
  { item: 'Bread', ingredients: '3 Wheat', outputCount: '1', station: 'Crafting Table', distractorItems: ['Cookie', 'Cake', 'Pumpkin Pie'], distractorCounts: ['2', '3', '4'] },
  { item: 'Bowl', ingredients: '3 Wooden Planks', outputCount: '4', station: 'Crafting Table', distractorItems: ['Bucket', 'Boat', 'Chest'], distractorCounts: ['1', '2', '3'] },
  { item: 'Glass Pane', ingredients: '6 Glass Blocks', outputCount: '16', station: 'Crafting Table', distractorItems: ['Iron Bars', 'Glass Bottle', 'Tinted Glass'], distractorCounts: ['4', '6', '8'] },
  { item: 'Glass Bottle', ingredients: '3 Glass Blocks', outputCount: '3', station: 'Crafting Table', distractorItems: ['Bucket', 'Bowl', 'Glass Pane'], distractorCounts: ['1', '4', '6'] },
  { item: 'Rail', ingredients: '6 Iron Ingots + 1 Stick', outputCount: '16', station: 'Crafting Table', distractorItems: ['Powered Rail', 'Activator Rail', 'Ladder'], distractorCounts: ['4', '6', '8'] },
  { item: 'Minecart', ingredients: '5 Iron Ingots', outputCount: '1', station: 'Crafting Table', distractorItems: ['Bucket', 'Cauldron', 'Iron Helmet'], distractorCounts: ['2', '3', '4'] },
  { item: 'Cauldron', ingredients: '7 Iron Ingots', outputCount: '1', station: 'Crafting Table', distractorItems: ['Anvil', 'Minecart', 'Hopper'], distractorCounts: ['2', '3', '4'] },
  { item: 'Iron Bars', ingredients: '6 Iron Ingots', outputCount: '16', station: 'Crafting Table', distractorItems: ['Chain', 'Rail', 'Iron Door'], distractorCounts: ['4', '6', '8'] },
  { item: 'White Wool (from String)', ingredients: '4 String', outputCount: '1', station: 'Inventory or Crafting Table', distractorItems: ['Carpet', 'Banner', 'Lead'], distractorCounts: ['2', '3', '4'] },
  { item: 'Paper', ingredients: '3 Sugar Cane', outputCount: '3', station: 'Crafting Table', distractorItems: ['Book', 'Map', 'Banner'], distractorCounts: ['1', '2', '4'] },
  { item: 'Book', ingredients: '3 Paper + 1 Leather', outputCount: '1', station: 'Inventory or Crafting Table', distractorItems: ['Map', 'Painting', 'Item Frame'], distractorCounts: ['2', '3', '4'] },
  { item: 'Bookshelf', ingredients: '6 Wooden Planks + 3 Books', outputCount: '1', station: 'Crafting Table', distractorItems: ['Lectern', 'Chest', 'Barrel'], distractorCounts: ['2', '3', '4'] },
  { item: 'Compass', ingredients: '4 Iron Ingots + 1 Redstone Dust', outputCount: '1', station: 'Crafting Table', distractorItems: ['Clock', 'Spyglass', 'Recovery Compass'], distractorCounts: ['2', '3', '4'] },
  { item: 'Clock', ingredients: '4 Gold Ingots + 1 Redstone Dust', outputCount: '1', station: 'Crafting Table', distractorItems: ['Compass', 'Spyglass', 'Lantern'], distractorCounts: ['2', '3', '4'] },
  { item: 'Fishing Rod', ingredients: '3 Sticks + 2 String', outputCount: '1', station: 'Crafting Table', distractorItems: ['Bow', 'Crossbow', 'Lead'], distractorCounts: ['2', '3', '4'] },
  { item: 'Bow', ingredients: '3 Sticks + 3 String', outputCount: '1', station: 'Crafting Table', distractorItems: ['Crossbow', 'Fishing Rod', 'Arrow'], distractorCounts: ['2', '3', '4'] },
  { item: 'Arrow', ingredients: '1 Flint + 1 Stick + 1 Feather', outputCount: '4', station: 'Crafting Table', distractorItems: ['Spectral Arrow', 'Firework Rocket', 'Bow'], distractorCounts: ['1', '2', '8'] },
  { item: 'Shield', ingredients: '6 Wooden Planks + 1 Iron Ingot', outputCount: '1', station: 'Crafting Table', distractorItems: ['Iron Chestplate', 'Banner', 'Wooden Door'], distractorCounts: ['2', '3', '4'] },
  { item: 'Cookie', ingredients: '2 Wheat + 1 Cocoa Beans', outputCount: '8', station: 'Crafting Table', distractorItems: ['Bread', 'Cake', 'Pumpkin Pie'], distractorCounts: ['1', '2', '4'] },
  { item: 'Pumpkin Pie', ingredients: '1 Pumpkin + 1 Sugar + 1 Egg', outputCount: '1', station: 'Inventory or Crafting Table', distractorItems: ['Cake', 'Cookie', 'Bread'], distractorCounts: ['2', '4', '6'] },
  { item: 'TNT', ingredients: '5 Gunpowder + 4 Sand', outputCount: '1', station: 'Crafting Table', distractorItems: ['Firework Rocket', 'Creeper Spawn Egg', 'Fire Charge'], distractorCounts: ['2', '3', '4'] },
  { item: 'Painting', ingredients: '8 Sticks + 1 Wool', outputCount: '1', station: 'Crafting Table', distractorItems: ['Item Frame', 'Banner', 'Sign'], distractorCounts: ['2', '3', '4'] },
  { item: 'Item Frame', ingredients: '8 Sticks + 1 Leather', outputCount: '1', station: 'Crafting Table', distractorItems: ['Painting', 'Armor Stand', 'Banner'], distractorCounts: ['2', '3', '4'] },
  { item: 'Carpet', ingredients: '2 Wool of same color', outputCount: '3', station: 'Inventory or Crafting Table', distractorItems: ['Bed', 'Banner', 'Painting'], distractorCounts: ['1', '2', '4'] },
  { item: 'Snow Block', ingredients: '4 Snowballs', outputCount: '1', station: 'Inventory or Crafting Table', distractorItems: ['Ice Block', 'Powder Snow', 'Clay Block'], distractorCounts: ['2', '3', '4'] },
  { item: 'Glowstone Block', ingredients: '4 Glowstone Dust', outputCount: '1', station: 'Inventory or Crafting Table', distractorItems: ['Sea Lantern', 'Torch', 'Jack o\'Lantern'], distractorCounts: ['2', '3', '4'] },
  { item: 'Jack o\'Lantern', ingredients: '1 Carved Pumpkin + 1 Torch', outputCount: '1', station: 'Inventory or Crafting Table', distractorItems: ['Lantern', 'Campfire', 'Pumpkin Pie'], distractorCounts: ['2', '3', '4'] },
  { item: 'Stone Bricks', ingredients: '4 Stone', outputCount: '4', station: 'Inventory or Crafting Table', distractorItems: ['Cobblestone Wall', 'Smooth Stone', 'Polished Andesite'], distractorCounts: ['1', '2', '8'] },
  { item: 'Chestplate (any material)', ingredients: '8 material ingots/diamonds/leather', outputCount: '1', station: 'Crafting Table', distractorItems: ['Leggings', 'Helmet', 'Boots'], distractorCounts: ['4', '5', '7'] },
  { item: 'Helmet (any material)', ingredients: '5 material ingots/diamonds/leather', outputCount: '1', station: 'Crafting Table', distractorItems: ['Boots', 'Leggings', 'Chestplate'], distractorCounts: ['4', '7', '8'] },
  { item: 'Leggings (any material)', ingredients: '7 material ingots/diamonds/leather', outputCount: '1', station: 'Crafting Table', distractorItems: ['Chestplate', 'Helmet', 'Boots'], distractorCounts: ['4', '5', '8'] },
  { item: 'Boots (any material)', ingredients: '4 material ingots/diamonds/leather', outputCount: '1', station: 'Crafting Table', distractorItems: ['Helmet', 'Leggings', 'Chestplate'], distractorCounts: ['5', '7', '8'] },
  { item: 'Pickaxe (any craftable tier)', ingredients: '3 head material + 2 Sticks', outputCount: '1', station: 'Crafting Table', distractorItems: ['Axe', 'Shovel', 'Hoe'], distractorCounts: ['2', '3', '4'] },
  { item: 'Shovel (any craftable tier)', ingredients: '1 head material + 2 Sticks', outputCount: '1', station: 'Crafting Table', distractorItems: ['Pickaxe', 'Axe', 'Sword'], distractorCounts: ['2', '3', '4'] },
  { item: 'Sword (any craftable tier)', ingredients: '2 blade material + 1 Stick', outputCount: '1', station: 'Crafting Table', distractorItems: ['Axe', 'Pickaxe', 'Shovel'], distractorCounts: ['2', '3', '4'] },
  { item: 'Barrel', ingredients: '6 Wooden Planks + 2 Wooden Slabs', outputCount: '1', station: 'Crafting Table', distractorItems: ['Chest', 'Composter', 'Lectern'], distractorCounts: ['2', '3', '4'] },
  { item: 'Lantern', ingredients: '8 Iron Nuggets + 1 Torch', outputCount: '1', station: 'Crafting Table', distractorItems: ['Torch', 'Campfire', 'Soul Lantern'], distractorCounts: ['2', '4', '8'] },
];

const EASY_MOBS: Array<{
  mob: string;
  disposition: string;
  drop: string;
  tameOrBreed: string;
  biomeOrDim: string;
  fact: string;
}> = [
  { mob: 'Creeper', disposition: 'Hostile', drop: 'Gunpowder', tameOrBreed: 'Cannot be tamed or bred', biomeOrDim: 'Overworld', fact: 'Hisses and explodes when close to players, and fears Cats and Ocelots.' },
  { mob: 'Skeleton', disposition: 'Hostile', drop: 'Bones and Arrows', tameOrBreed: 'Cannot be tamed or bred', biomeOrDim: 'Overworld', fact: 'Shoots arrows with a bow and burns in direct sunlight.' },
  { mob: 'Zombie', disposition: 'Hostile', drop: 'Rotten Flesh', tameOrBreed: 'Cannot be tamed or bred', biomeOrDim: 'Overworld', fact: 'Attacks players and villagers at close range and burns in daylight.' },
  { mob: 'Spider', disposition: 'Neutral in daylight, Hostile in dark', drop: 'String and Spider Eyes', tameOrBreed: 'Cannot be tamed or bred', biomeOrDim: 'Overworld', fact: 'Can climb vertical walls and becomes passive in bright sunlight.' },
  { mob: 'Enderman', disposition: 'Neutral', drop: 'Ender Pearl', tameOrBreed: 'Cannot be tamed or bred', biomeOrDim: 'All three dimensions', fact: 'Teleports away from water and turns hostile if you stare at its eyes.' },
  { mob: 'Cow', disposition: 'Passive', drop: 'Raw Beef and Leather', tameOrBreed: 'Wheat', biomeOrDim: 'Overworld', fact: 'Can be milked infinitely using an empty Bucket.' },
  { mob: 'Sheep', disposition: 'Passive', drop: 'Raw Mutton and Wool', tameOrBreed: 'Wheat', biomeOrDim: 'Overworld', fact: 'Can be sheared with Shears for Wool without hurting it.' },
  { mob: 'Pig', disposition: 'Passive', drop: 'Raw Porkchop', tameOrBreed: 'Carrots, Potatoes, or Beetroots', biomeOrDim: 'Overworld', fact: 'Can be ridden with a Saddle and steered using a Carrot on a Stick.' },
  { mob: 'Chicken', disposition: 'Passive', drop: 'Raw Chicken and Feathers', tameOrBreed: 'Seeds', biomeOrDim: 'Overworld', fact: 'Lays Eggs periodically and glides slowly when falling without taking fall damage.' },
  { mob: 'Wolf', disposition: 'Neutral', drop: 'None', tameOrBreed: 'Tamed with Bones, bred with Meat', biomeOrDim: 'Overworld Forests and Taigas', fact: 'Attacks Skeletons on sight and gains a dyeable collar when tamed.' },
  { mob: 'Cat', disposition: 'Passive', drop: 'String', tameOrBreed: 'Raw Cod or Raw Salmon', biomeOrDim: 'Overworld Villages and Swamp Huts', fact: 'Scares away Creepers and Phantoms, and sleeps near players on beds.' },
  { mob: 'Squid', disposition: 'Passive', drop: 'Ink Sac', tameOrBreed: 'Cannot be tamed or bred', biomeOrDim: 'Overworld Rivers and Oceans', fact: 'Swims in water and squirts black ink particles when attacked.' },
  { mob: 'Iron Golem', disposition: 'Neutral', drop: 'Iron Ingots and Poppies', tameOrBreed: 'Healed with Iron Ingots', biomeOrDim: 'Overworld Villages', fact: 'Protects Villagers by launching hostile mobs high into the air.' },
  { mob: 'Ghast', disposition: 'Hostile', drop: 'Ghast Tears and Gunpowder', tameOrBreed: 'Cannot be tamed or bred', biomeOrDim: 'The Nether', fact: 'Floats in the Nether and shoots explosive fireballs you can deflect back.' },
  { mob: 'Blaze', disposition: 'Hostile', drop: 'Blaze Rods', tameOrBreed: 'Cannot be tamed or bred', biomeOrDim: 'Nether Fortresses', fact: 'Hovers in Nether Fortresses and shoots bursts of three fireballs.' },
  { mob: 'Slime', disposition: 'Hostile', drop: 'Slimeballs', tameOrBreed: 'Cannot be tamed or bred', biomeOrDim: 'Swamps and Slime Chunks', fact: 'Splits into smaller slimes when killed unless already at the smallest size.' },
  { mob: 'Bee', disposition: 'Neutral', drop: 'None', tameOrBreed: 'Flowers', biomeOrDim: 'Overworld Plains and Flower Forests', fact: 'Collects pollen from flowers to make Honey in Beehives and Bee Nests.' },
  { mob: 'Villager', disposition: 'Passive', drop: 'None', tameOrBreed: 'Bread, Carrots, Potatoes, or Beetroots', biomeOrDim: 'Overworld Villages', fact: 'Trades Emeralds and items based on its workstation profession.' },
  { mob: 'Axolotl', disposition: 'Passive to players', drop: 'None', tameOrBreed: 'Bucket of Tropical Fish', biomeOrDim: 'Lush Caves', fact: 'Helps players fight aquatic mobs and can be carried in a Water Bucket.' },
  { mob: 'Horse', disposition: 'Passive', drop: 'Leather', tameOrBreed: 'Golden Apples or Golden Carrots', biomeOrDim: 'Plains and Savannas', fact: 'Tamed by repeatedly mounting it until hearts appear, then steered with a Saddle.' },
];

const EASY_BLOCKS_TOOLS: Array<{
  block: string;
  tool: string;
  minTier: string;
  smeltsTo: string;
  fact: string;
}> = [
  { block: 'Oak Log', tool: 'Axe', minTier: 'Hand (any)', smeltsTo: 'Charcoal', fact: 'Breaking tree trunks gives logs that craft into planks or smelt into Charcoal.' },
  { block: 'Cobblestone', tool: 'Pickaxe', minTier: 'Wooden Pickaxe', smeltsTo: 'Stone', fact: 'Dropped when regular Stone is mined with a pickaxe without Silk Touch.' },
  { block: 'Sand', tool: 'Shovel', minTier: 'Hand (any)', smeltsTo: 'Glass', fact: 'Falls downward under gravity if no block supports it underneath.' },
  { block: 'Gravel', tool: 'Shovel', minTier: 'Hand (any)', smeltsTo: 'Nothing (does not smelt)', fact: 'Affected by gravity and occasionally drops Flint instead of Gravel.' },
  { block: 'Coal Ore', tool: 'Pickaxe', minTier: 'Wooden Pickaxe', smeltsTo: 'Coal', fact: 'Drops Coal directly along with experience orbs when mined.' },
  { block: 'Iron Ore', tool: 'Pickaxe', minTier: 'Stone Pickaxe', smeltsTo: 'Iron Ingot', fact: 'Drops Raw Iron when mined with at least a Stone Pickaxe.' },
  { block: 'Gold Ore', tool: 'Pickaxe', minTier: 'Iron Pickaxe', smeltsTo: 'Gold Ingot', fact: 'Drops Raw Gold when mined with at least an Iron Pickaxe.' },
  { block: 'Diamond Ore', tool: 'Pickaxe', minTier: 'Iron Pickaxe', smeltsTo: 'Diamond', fact: 'Drops a Diamond directly when mined with at least an Iron Pickaxe.' },
  { block: 'Obsidian', tool: 'Pickaxe', minTier: 'Diamond Pickaxe', smeltsTo: 'Nothing (does not smelt)', fact: 'Formed when water touches a Lava Source block and used for Nether Portals.' },
  { block: 'Dirt', tool: 'Shovel', minTier: 'Hand (any)', smeltsTo: 'Nothing (does not smelt)', fact: 'Turns into Farmland when tilled with a Hoe near water.' },
  { block: 'Grass Block', tool: 'Shovel', minTier: 'Hand (any)', smeltsTo: 'Nothing (does not smelt)', fact: 'Spreads green grass to adjacent Dirt blocks in sufficient light.' },
  { block: 'Copper Ore', tool: 'Pickaxe', minTier: 'Stone Pickaxe', smeltsTo: 'Copper Ingot', fact: 'Drops multiple Raw Copper items and oxidizes green when placed as blocks.' },
  { block: 'Emerald Ore', tool: 'Pickaxe', minTier: 'Iron Pickaxe', smeltsTo: 'Emerald', fact: 'Generates in Mountain biomes and drops Emeralds used for Villager trading.' },
  { block: 'Redstone Ore', tool: 'Pickaxe', minTier: 'Iron Pickaxe', smeltsTo: 'Redstone Dust', fact: 'Glows briefly when touched or walked on and drops Redstone Dust.' },
  { block: 'Lapis Lazuli Ore', tool: 'Pickaxe', minTier: 'Stone Pickaxe', smeltsTo: 'Lapis Lazuli', fact: 'Drops multiple blue Lapis Lazuli gems used for dyeing and enchanting.' },
  { block: 'Clay Block', tool: 'Shovel', minTier: 'Hand (any)', smeltsTo: 'Terracotta', fact: 'Found under shallow water and drops 4 Clay Balls when broken without Silk Touch.' },
  { block: 'Netherrack', tool: 'Pickaxe', minTier: 'Wooden Pickaxe', smeltsTo: 'Nether Brick', fact: 'Makes up most of the Nether and burns indefinitely when lit on fire.' },
  { block: 'Glowstone', tool: 'Pickaxe (or any)', minTier: 'Hand (any)', smeltsTo: 'Nothing (does not smelt)', fact: 'Hangs from Nether ceilings and emits maximum light level 15.' },
  { block: 'Pumpkin', tool: 'Axe', minTier: 'Hand (any)', smeltsTo: 'Nothing (does not smelt)', fact: 'Can be carved with Shears and placed on your head to avoid angering Endermen.' },
  { block: 'Hay Bale', tool: 'Hoe', minTier: 'Hand (any)', smeltsTo: 'Nothing (does not smelt)', fact: 'Crafted from 9 Wheat and reduces fall damage by 80% when you land on it.' },
];

const EASY_BASICS_TRIVIA: Array<Omit<RawQuestionInput, 'difficulty'>> = [
  { category: 'Basics', prompt: 'What is the grid size inside a standard Crafting Table?', correct: '3 × 3', distractors: ['2 × 2', '4 × 4', '3 × 2'], explanation: 'Your inventory has a 2 × 2 grid, while a Crafting Table unlocks the 3 × 3 grid.' },
  { category: 'Basics', prompt: 'How many full hearts does a player normally have on the health bar?', correct: '10 hearts (20 HP)', distractors: ['5 hearts (10 HP)', '12 hearts (24 HP)', '20 hearts (40 HP)'], explanation: 'A player has 10 full heart icons, equal to 20 health points.' },
  { category: 'Basics', prompt: 'What happens if you try to sleep in a Bed inside the Nether?', correct: 'The bed violently explodes', distractors: ['Your spawn point resets safely', 'Nothing happens at all', 'You wake up in the Overworld'], explanation: 'Beds explode when used in the Nether or the End.' },
  { category: 'Basics', prompt: 'What is the standard maximum stack size for blocks like Cobblestone and Dirt?', correct: '64', distractors: ['16', '32', '99'], explanation: 'Most common blocks stack up to 64 in a single inventory slot.' },
  { category: 'Basics', prompt: 'Which of these items stacks to 16 instead of 64?', correct: 'Ender Pearls', distractors: ['Arrows', 'Torches', 'Cobblestone'], explanation: 'Ender Pearls, Snowballs, Eggs, and Signs stack up to 16.' },
  { category: 'Basics', prompt: 'What liquid stops all fall damage when you land inside even 1 block of it?', correct: 'Water', distractors: ['Lava', 'Milk', 'Honey'], explanation: 'Landing in Water negates all fall damage.' },
  { category: 'Basics', prompt: 'Which bucket item clears all active status effects (like Poison) when drunk?', correct: 'Milk Bucket', distractors: ['Water Bucket', 'Honey Bottle', 'Awkward Potion'], explanation: 'Drinking a Milk Bucket immediately removes all active potion effects.' },
  { category: 'Basics', prompt: 'Which item lets you turn Dirt or Grass into Farmland for planting crops?', correct: 'Hoe', distractors: ['Shovel', 'Pickaxe', 'Axe'], explanation: 'Right-clicking Dirt or Grass with a Hoe tills it into Farmland.' },
  { category: 'Basics', prompt: 'What happens when Water flows directly onto a Lava Source block?', correct: 'It turns into Obsidian', distractors: ['It turns into Cobblestone', 'It disappears into steam', 'It creates Netherite'], explanation: 'Water contacting a stationary Lava Source block creates Obsidian.' },
  { category: 'Basics', prompt: 'Which dimension is ruled by the Ender Dragon?', correct: 'The End', distractors: ['The Nether', 'The Overworld', 'The Aether'], explanation: 'The Ender Dragon spawns on the central End island.' },
  { category: 'Basics', prompt: 'What is the name of the indestructible block forming the bottom layer of the Overworld?', correct: 'Bedrock', distractors: ['Obsidian', 'Deepslate', 'Reinforced Deepslate'], explanation: 'Bedrock cannot be broken in normal Survival gameplay.' },
  { category: 'Basics', prompt: 'How many Obsidian blocks is the smallest functional Nether Portal frame (without corners)?', correct: '10', distractors: ['8', '12', '14'], explanation: 'A 4×5 portal frame uses 14 Obsidian with corners, or 10 if corners are omitted.' },
  { category: 'Basics', prompt: 'Which ore is the strongest craftable base tool tier before upgrading with Netherite?', correct: 'Diamond', distractors: ['Iron', 'Gold', 'Emerald'], explanation: 'Diamond tools sit right below Netherite in mining speed and durability.' },
  { category: 'Basics', prompt: 'Which material mines blocks the fastest in terms of raw speed, despite having very low durability?', correct: 'Gold', distractors: ['Stone', 'Wood', 'Iron'], explanation: 'Golden tools mine faster than even Diamond on compatible blocks, but wear out in 32 uses.' },
  { category: 'Basics', prompt: 'What does Bone Meal do when used on planted Wheat, Carrots, or Saplings?', correct: 'Accelerates their growth', distractors: ['Harvests them instantly', 'Turns them into Emerald', 'Destroys the crop'], explanation: 'Bone Meal advances plant and tree growth stages.' },
  { category: 'Basics', prompt: 'Which food item can be placed as a block and eaten slice by slice?', correct: 'Cake', distractors: ['Pumpkin Pie', 'Bread', 'Golden Apple'], explanation: 'Cake is placed on top of a block and has 7 edible slices.' },
  { category: 'Basics', prompt: 'Which crop must be planted on Soul Sand instead of regular Farmland?', correct: 'Nether Wart', distractors: ['Wheat', 'Carrots', 'Beetroot'], explanation: 'Nether Wart only grows on Soul Sand.' },
  { category: 'Basics', prompt: 'How many Coal items does 1 piece of Coal smelt in a standard Furnace?', correct: '8 items', distractors: ['2 items', '4 items', '16 items'], explanation: 'One piece of Coal or Charcoal fuels a Furnace for 80 seconds, smelting 8 items.' },
  { category: 'Basics', prompt: 'Which item do you hold in your hand to make Sheep, Cows, and Mooshrooms follow you?', correct: 'Wheat', distractors: ['Seeds', 'Carrots', 'Apples'], explanation: 'Holding Wheat attracts Sheep, Cows, Mooshrooms, and Goats.' },
  { category: 'Basics', prompt: 'What happens if you look directly at an Enderman\'s face without wearing a Carved Pumpkin?', correct: 'It becomes hostile and attacks you', distractors: ['It drops an Ender Pearl peacefully', 'It runs away in fear', 'It turns into a Villager'], explanation: 'Staring at an Enderman\'s upper torso/head triggers its aggressive teleporting attack.' },
];

// ============================================================================
// NORMAL MODE DATASETS
// ============================================================================

const NORMAL_ENCHANTS: Array<{
  name: string;
  maxLevel: string;
  appliesTo: string;
  exclusiveWith: string;
  effect: string;
}> = [
  { name: 'Sharpness', maxLevel: 'V (5)', appliesTo: 'Swords and Axes', exclusiveWith: 'Smite and Bane of Arthropods', effect: 'Increases melee damage against all mobs' },
  { name: 'Smite', maxLevel: 'V (5)', appliesTo: 'Swords and Axes', exclusiveWith: 'Sharpness and Bane of Arthropods', effect: 'Deals heavy bonus damage to undead mobs like Zombies, Skeletons, and the Wither' },
  { name: 'Bane of Arthropods', maxLevel: 'V (5)', appliesTo: 'Swords and Axes', exclusiveWith: 'Sharpness and Smite', effect: 'Deals bonus damage and Slowness IV to Spiders, Silverfish, Bees, and Endermites' },
  { name: 'Knockback', maxLevel: 'II (2)', appliesTo: 'Swords', exclusiveWith: 'None', effect: 'Increases how far targets are knocked back on melee hits' },
  { name: 'Fire Aspect', maxLevel: 'II (2)', appliesTo: 'Swords', exclusiveWith: 'None', effect: 'Sets struck targets on fire, cooking dropped animal meat' },
  { name: 'Looting', maxLevel: 'III (3)', appliesTo: 'Swords', exclusiveWith: 'None', effect: 'Increases mob drop quantities and rare drop chances' },
  { name: 'Sweeping Edge', maxLevel: 'III (3)', appliesTo: 'Swords (Java)', exclusiveWith: 'None', effect: 'Increases sweep attack damage to nearby enemies' },
  { name: 'Efficiency', maxLevel: 'V (5)', appliesTo: 'Pickaxes, Axes, Shovels, Hoes, and Shears', exclusiveWith: 'None', effect: 'Increases block mining speed' },
  { name: 'Fortune', maxLevel: 'III (3)', appliesTo: 'Pickaxes, Axes, Shovels, and Hoes', exclusiveWith: 'Silk Touch', effect: 'Increases item drops from ores, crops, and gravel' },
  { name: 'Silk Touch', maxLevel: 'I (1)', appliesTo: 'Pickaxes, Axes, Shovels, and Hoes', exclusiveWith: 'Fortune', effect: 'Causes mined blocks like Glass, Grass, and Ores to drop themselves intact' },
  { name: 'Unbreaking', maxLevel: 'III (3)', appliesTo: 'Tools, Weapons, Armor, Elytra, and Shields', exclusiveWith: 'None', effect: 'Gives a chance for each use not to consume durability' },
  { name: 'Mending', maxLevel: 'I (1)', appliesTo: 'All durable gear', exclusiveWith: 'Infinity (on Bows)', effect: 'Repairs item durability using collected experience orbs' },
  { name: 'Protection', maxLevel: 'IV (4)', appliesTo: 'Armor', exclusiveWith: 'Blast, Fire, and Projectile Protection', effect: 'Reduces nearly all types of incoming damage' },
  { name: 'Feather Falling', maxLevel: 'IV (4)', appliesTo: 'Boots', exclusiveWith: 'None', effect: 'Reduces fall damage and Ender Pearl landing damage' },
  { name: 'Depth Strider', maxLevel: 'III (3)', appliesTo: 'Boots', exclusiveWith: 'Frost Walker', effect: 'Increases underwater walking and swimming speed' },
  { name: 'Frost Walker', maxLevel: 'II (2)', appliesTo: 'Boots', exclusiveWith: 'Depth Strider', effect: 'Freezes water beneath your feet into Frosted Ice' },
  { name: 'Soul Speed', maxLevel: 'III (3)', appliesTo: 'Boots', exclusiveWith: 'None', effect: 'Increases movement speed on Soul Sand and Soul Soil' },
  { name: 'Swift Sneak', maxLevel: 'III (3)', appliesTo: 'Leggings', exclusiveWith: 'None', effect: 'Increases movement speed while sneaking' },
  { name: 'Respiration', maxLevel: 'III (3)', appliesTo: 'Helmets', exclusiveWith: 'None', effect: 'Extends underwater breathing time and slows drowning damage' },
  { name: 'Aqua Affinity', maxLevel: 'I (1)', appliesTo: 'Helmets', exclusiveWith: 'None', effect: 'Removes the underwater mining speed penalty' },
  { name: 'Thorns', maxLevel: 'III (3)', appliesTo: 'Armor', exclusiveWith: 'None', effect: 'Reflects damage back onto attackers at extra durability cost' },
  { name: 'Power', maxLevel: 'V (5)', appliesTo: 'Bows', exclusiveWith: 'None', effect: 'Increases arrow damage fired from a Bow' },
  { name: 'Punch', maxLevel: 'II (2)', appliesTo: 'Bows', exclusiveWith: 'None', effect: 'Increases knockback dealt by arrows' },
  { name: 'Infinity', maxLevel: 'I (1)', appliesTo: 'Bows', exclusiveWith: 'Mending', effect: 'Prevents firing regular arrows from consuming ammo if at least 1 is in inventory' },
  { name: 'Loyalty', maxLevel: 'III (3)', appliesTo: 'Tridents', exclusiveWith: 'Riptide', effect: 'Returns a thrown Trident automatically to the thrower' },
  { name: 'Riptide', maxLevel: 'III (3)', appliesTo: 'Tridents', exclusiveWith: 'Loyalty and Channeling', effect: 'Propels the player forward when throwing a Trident in water or rain' },
  { name: 'Channeling', maxLevel: 'I (1)', appliesTo: 'Tridents', exclusiveWith: 'Riptide', effect: 'Summons lightning when a Trident hits a mob during a thunderstorm' },
  { name: 'Impaling', maxLevel: 'V (5)', appliesTo: 'Tridents', exclusiveWith: 'None', effect: 'Deals bonus damage to aquatic mobs (and mobs in water on Bedrock)' },
  { name: 'Multishot', maxLevel: 'I (1)', appliesTo: 'Crossbows', exclusiveWith: 'Piercing', effect: 'Fires three arrows or rockets at once while consuming only one' },
  { name: 'Piercing', maxLevel: 'IV (4)', appliesTo: 'Crossbows', exclusiveWith: 'Multishot', effect: 'Allows arrows to pass through multiple mobs and shields' },
  { name: 'Quick Charge', maxLevel: 'III (3)', appliesTo: 'Crossbows', exclusiveWith: 'None', effect: 'Decreases Crossbow reload time' },
  { name: 'Luck of the Sea', maxLevel: 'III (3)', appliesTo: 'Fishing Rods', exclusiveWith: 'None', effect: 'Increases the chance of catching treasure items while fishing' },
  { name: 'Lure', maxLevel: 'III (3)', appliesTo: 'Fishing Rods', exclusiveWith: 'None', effect: 'Decreases the wait time for a fish to bite' },
  { name: 'Density', maxLevel: 'V (5)', appliesTo: 'Maces', exclusiveWith: 'Breach, Smite, and Bane of Arthropods', effect: 'Increases smash damage per block fallen with a Mace' },
  { name: 'Breach', maxLevel: 'IV (4)', appliesTo: 'Maces', exclusiveWith: 'Density, Smite, and Bane of Arthropods', effect: 'Reduces the effectiveness of the target\'s armor against Mace hits' },
];

const NORMAL_POTIONS: Array<{
  potion: string;
  ingredient: string;
  base: string;
  corruptsTo?: string;
  effect: string;
}> = [
  { potion: 'Awkward Potion', ingredient: 'Nether Wart', base: 'Water Bottle', effect: 'No effect itself, but serves as the base for nearly all functional potions' },
  { potion: 'Potion of Strength', ingredient: 'Blaze Powder', base: 'Awkward Potion', effect: 'Increases melee attack damage' },
  { potion: 'Potion of Swiftness', ingredient: 'Sugar', base: 'Awkward Potion', corruptsTo: 'Potion of Slowness', effect: 'Increases walking and sprinting speed' },
  { potion: 'Potion of Leaping', ingredient: 'Rabbit\'s Foot', base: 'Awkward Potion', corruptsTo: 'Potion of Slowness', effect: 'Increases jump height and reduces fall damage' },
  { potion: 'Potion of Healing', ingredient: 'Glistering Melon Slice', base: 'Awkward Potion', corruptsTo: 'Potion of Harming', effect: 'Instantly restores health to living players and mobs' },
  { potion: 'Potion of Regeneration', ingredient: 'Ghast Tear', base: 'Awkward Potion', effect: 'Restores health continuously over time' },
  { potion: 'Potion of Poison', ingredient: 'Spider Eye', base: 'Awkward Potion', corruptsTo: 'Potion of Harming', effect: 'Gradually drains health down to half a heart without killing' },
  { potion: 'Potion of Fire Resistance', ingredient: 'Magma Cream', base: 'Awkward Potion', effect: 'Grants full immunity to fire, lava, and Blaze fireballs' },
  { potion: 'Potion of Water Breathing', ingredient: 'Pufferfish', base: 'Awkward Potion', effect: 'Prevents drowning and slightly improves underwater visibility' },
  { potion: 'Potion of Night Vision', ingredient: 'Golden Carrot', base: 'Awkward Potion', corruptsTo: 'Potion of Invisibility', effect: 'Brightens dark caves and underwater areas clearly' },
  { potion: 'Potion of Slow Falling', ingredient: 'Phantom Membrane', base: 'Awkward Potion', effect: 'Slows descent speed and negates all fall damage' },
  { potion: 'Potion of the Turtle Master', ingredient: 'Turtle Shell', base: 'Awkward Potion', effect: 'Grants Resistance III alongside Slowness IV (upgrading to Resistance IV and Slowness VI at Level II)' },
  { potion: 'Potion of Weakness', ingredient: 'Fermented Spider Eye', base: 'Water Bottle', effect: 'Reduces melee damage and prepares Zombie Villagers for curing' },
  { potion: 'Potion of Wind Charging', ingredient: 'Breeze Rod', base: 'Awkward Potion', effect: 'Causes afflicted mobs to emit a Wind Burst on death' },
  { potion: 'Potion of Weaving', ingredient: 'Cobweb', base: 'Awkward Potion', effect: 'Spawns Cobwebs when an afflicted entity dies and eases web movement' },
  { potion: 'Potion of Oozing', ingredient: 'Slime Block', base: 'Awkward Potion', effect: 'Spawns two medium Slimes when the afflicted mob dies' },
  { potion: 'Potion of Infestation', ingredient: 'Stone', base: 'Awkward Potion', effect: 'Gives a chance to spawn Silverfish whenever the target takes damage' },
];

const NORMAL_VILLAGERS: Array<{
  profession: string;
  workstation: string;
  keyTrade: string;
}> = [
  { profession: 'Librarian', workstation: 'Lectern', keyTrade: 'Enchanted Books and Name Tags' },
  { profession: 'Armorer', workstation: 'Blast Furnace', keyTrade: 'Diamond Armor pieces and Shields' },
  { profession: 'Weaponsmith', workstation: 'Grindstone', keyTrade: 'Enchanted Iron and Diamond Swords/Axes' },
  { profession: 'Toolsmith', workstation: 'Smithing Table', keyTrade: 'Diamond Pickaxes, Axes, and Shovels' },
  { profession: 'Cartographer', workstation: 'Cartography Table', keyTrade: 'Ocean and Woodland Explorer Maps' },
  { profession: 'Fletcher', workstation: 'Fletching Table', keyTrade: 'Sticks for Emeralds, Bows, and Tipped Arrows' },
  { profession: 'Cleric', workstation: 'Brewing Stand', keyTrade: 'Ender Pearls, Redstone, Lapis, and Bottles o\' Enchanting' },
  { profession: 'Farmer', workstation: 'Composter', keyTrade: 'Golden Carrots, Bread, and Suspicious Stew' },
  { profession: 'Fisherman', workstation: 'Barrel', keyTrade: 'Campfires, Cooked Cod, and Enchanted Fishing Rods' },
  { profession: 'Butcher', workstation: 'Smoker', keyTrade: 'Cooked Porkchops, Beef, and Rabbit Stew' },
  { profession: 'Leatherworker', workstation: 'Cauldron', keyTrade: 'Saddles and dyed Leather Armor' },
  { profession: 'Mason (Stone Mason)', workstation: 'Stonecutter', keyTrade: 'Quartz Blocks, Terracotta, and Polished Stone' },
  { profession: 'Shepherd', workstation: 'Loom', keyTrade: 'Colored Wool, Beds, Banners, and Paintings' },
];

const NORMAL_STRUCTURES: Array<{
  structure: string;
  dimension: string;
  signatureFeature: string;
}> = [
  { structure: 'Bastion Remnant', dimension: 'The Nether', signatureFeature: 'Holds Piglin Brutes, Gold Blocks, and Netherite Upgrade Templates' },
  { structure: 'Nether Fortress', dimension: 'The Nether', signatureFeature: 'Houses Blaze Spawners, Wither Skeletons, and Nether Wart' },
  { structure: 'Ancient City', dimension: 'Overworld (Deep Dark)', signatureFeature: 'Contains Sculk Shriekers, Swift Sneak books, and Warden spawns' },
  { structure: 'Woodland Mansion', dimension: 'Overworld (Dark Forest)', signatureFeature: 'Home to Evokers and Vindicators, dropping Totems of Undying' },
  { structure: 'Ocean Monument', dimension: 'Overworld (Deep Ocean)', signatureFeature: 'Guarded by Guardians and Elder Guardians, containing Sponge rooms' },
  { structure: 'Stronghold', dimension: 'Overworld (Underground)', signatureFeature: 'Contains the End Portal Room and Library chests' },
  { structure: 'End City', dimension: 'The End (Outer Islands)', signatureFeature: 'Guarded by Shulkers and sometimes paired with an Elytra End Ship' },
  { structure: 'Trial Chambers', dimension: 'Overworld (Underground)', signatureFeature: 'Contains Trial Spawners, Breezes, Copper Bulbs, and Vaults' },
  { structure: 'Pillager Outpost', dimension: 'Overworld', signatureFeature: 'Spawns Pillagers and can imprison Allays or Iron Golems in cages' },
  { structure: 'Desert Pyramid', dimension: 'Overworld (Desert)', signatureFeature: 'Has a secret treasure chamber rigged with a Stone Pressure Plate and TNT' },
  { structure: 'Jungle Pyramid', dimension: 'Overworld (Jungle)', signatureFeature: 'Features tripwire arrow traps and a 3-lever piston puzzle' },
  { structure: 'Trail Ruins', dimension: 'Overworld', signatureFeature: 'Buried archaeological site containing Suspicious Gravel brushed for Pottery Sherds' },
];

const NORMAL_MISC_TRIVIA: Array<Omit<RawQuestionInput, 'difficulty'>> = [
  { category: 'Enchanting', prompt: 'How many Bookshelves around an Enchanting Table are needed for Level 30 enchants?', correct: '15', distractors: ['10', '12', '18'], explanation: '15 Bookshelves placed 1 block away with air in between unlock Level 30.' },
  { category: 'Nether & End', prompt: 'What three items combine in a Smithing Table to upgrade Diamond gear to Netherite (1.20+)?', correct: 'Diamond gear + Netherite Upgrade Template + Netherite Ingot', distractors: ['Diamond gear + Netherite Ingot + Blaze Rod', 'Diamond gear + Ancient Debris + Gold', 'Diamond gear + Netherite Scrap + Diamond Block'], explanation: 'Modern Netherite upgrades require a Netherite Upgrade Smithing Template from Bastions.' },
  { category: 'Survival', prompt: 'Which item cures a Zombie Villager after hitting it with a Splash Potion of Weakness?', correct: 'Golden Apple', distractors: ['Golden Carrot', 'Glistering Melon', 'Enchanted Book'], explanation: 'Feeding a regular Golden Apple starts the Zombie Villager curing countdown.' },
  { category: 'Nether & End', prompt: 'How many Eyes of Ender does an empty End Portal frame need to activate?', correct: '12', distractors: ['9', '10', '16'], explanation: 'The portal ring has 12 frames total.' },
  { category: 'Survival', prompt: 'What armor requirement keeps regular adult Piglins neutral toward you in the Nether?', correct: 'Wearing at least one piece of Gold armor', distractors: ['Wearing full Netherite armor', 'Holding a Gold Ingot', 'Wearing a Carved Pumpkin'], explanation: 'Any single piece of Gold armor pacifies regular Piglins (though Piglin Brutes stay hostile).' },
  { category: 'Mechanics', prompt: 'Which block creates an upward bubble column when placed beneath Water Source blocks?', correct: 'Soul Sand', distractors: ['Magma Block', 'Prismarine', 'Blue Ice'], explanation: 'Soul Sand pushes entities upward; Magma Blocks pull them downward.' },
  { category: 'Mobs', prompt: 'What happens when a Creeper is struck by lightning?', correct: 'It becomes a Charged Creeper', distractors: ['It explodes instantly', 'It drops a Music Disc', 'It turns into a Blaze'], explanation: 'Charged Creepers have larger explosions and cause slain Creepers, Zombies, or Skeletons to drop heads.' },
  { category: 'Mechanics', prompt: 'How many full mineral blocks are required to power a full 4-tier Beacon pyramid?', correct: '164 blocks', distractors: ['81 blocks', '120 blocks', '210 blocks'], explanation: 'Layers of 9×9 (81) + 7×7 (49) + 5×5 (25) + 3×3 (9) = 164 mineral blocks.' },
  { category: 'Nether & End', prompt: 'Which item fuels a Respawn Anchor so players can set their spawn point in the Nether?', correct: 'Glowstone', distractors: ['Blaze Powder', 'Obsidian', 'Redstone Blocks'], explanation: 'Right-clicking a Respawn Anchor with Glowstone adds up to 4 charges.' },
  { category: 'Survival', prompt: 'What happens when you feed a Chorus Fruit to yourself in Survival?', correct: 'You randomly teleport to a nearby safe spot', distractors: ['You gain Levitation for 10 seconds', 'You teleport straight to the End', 'You take poison damage'], explanation: 'Eating Chorus Fruit randomly teleports you within an 8-block radius.' },
  { category: 'Mechanics', prompt: 'Which blocks form the protective ring needed to fully power an underwater Conduit?', correct: 'Prismarine, Dark Prismarine, Prismarine Bricks, or Sea Lanterns', distractors: ['Sponge and Kelp Blocks', 'Coral Blocks and Sand', 'Obsidian and Glass'], explanation: 'A 42-block Prismarine/Sea Lantern frame grants full Conduit Power and attacks nearby hostile mobs.' },
  { category: 'Mobs', prompt: 'How do you obtain a Music Disc cleanly from a Creeper in Survival?', correct: 'Have a Skeleton or Stray shoot and kill the Creeper', distractors: ['Kill a Creeper with an Enchanted Bow', 'Kill a Creeper with TNT', 'Kill a Creeper underwater'], explanation: 'Any Creeper killed by a Skeleton or Stray arrow drops a random Music Disc (excluding Otherside/5/Relic/etc.).' },
];

// ============================================================================
// HARD MODE DATASETS (Balanced: Redstone + Bosses/Combat + Ores/World + Technical)
// ============================================================================

const HARD_COMPARATOR_CASES: Array<{ rear: number; left: number; right: number }> = [
  { rear: 15, left: 6, right: 2 },
  { rear: 14, left: 5, right: 8 },
  { rear: 13, left: 9, right: 3 },
  { rear: 12, left: 4, right: 7 },
  { rear: 11, left: 4, right: 2 },
  { rear: 10, left: 3, right: 6 },
  { rear: 9, left: 5, right: 1 },
  { rear: 8, left: 2, right: 5 },
  { rear: 7, left: 6, right: 4 },
  { rear: 6, left: 8, right: 2 },
  { rear: 15, left: 10, right: 12 },
  { rear: 12, left: 11, right: 9 },
  { rear: 14, left: 7, right: 4 },
  { rear: 13, left: 2, right: 9 },
  { rear: 11, left: 7, right: 6 },
  { rear: 9, left: 3, right: 7 },
  { rear: 15, left: 9, right: 9 },
  { rear: 10, left: 12, right: 4 },
  { rear: 8, left: 7, right: 3 },
  { rear: 14, left: 11, right: 5 },
];

const HARD_REDSTONE_SIGNALS: Array<{
  source: string;
  signal: string;
  distractors: string[];
  explanation: string;
}> = [
  { source: 'an untouched full Cake (all 7 slices)', signal: '14', distractors: ['7', '15', '12'], explanation: 'Each of the 7 slices of Cake contributes 2 signal strength, totaling 14 when untouched.' },
  { source: 'a Cake with only 1 slice remaining', signal: '2', distractors: ['1', '4', '3'], explanation: 'One remaining slice emits signal strength 2.' },
  { source: 'a completely full Composter (ready for Bone Meal)', signal: '8', distractors: ['7', '15', '10'], explanation: 'A Composter fills from 0 to 7 layers and emits 8 when ready to collect Bone Meal.' },
  { source: 'a completely full Cauldron of water (level 3)', signal: '3', distractors: ['4', '8', '15'], explanation: 'Cauldrons emit 0 (empty), 1, 2, or 3 (full) through a Comparator.' },
  { source: 'a fully charged Respawn Anchor (4/4 Glowstone charges)', signal: '15', distractors: ['4', '8', '12'], explanation: 'Respawn Anchors output 0, 3, 7, 11, and 15 across 0 to 4 charges.' },
  { source: 'a Respawn Anchor with 2 Glowstone charges', signal: '7', distractors: ['6', '8', '11'], explanation: 'At 2 out of 4 charges, a Respawn Anchor emits signal strength 7.' },
  { source: 'an Item Frame holding an item rotated 45° clockwise once from default', signal: '2', distractors: ['1', '3', '4'], explanation: 'An empty Item Frame emits 0, unrotated item emits 1, and each 45° turn adds +1 up to 8.' },
  { source: 'an Item Frame rotated to its maximum 8th orientation (7 turns)', signal: '8', distractors: ['7', '15', '16'], explanation: 'Item Frames output strengths 1 through 8 across their 8 possible orientations.' },
  { source: 'a Sculk Sensor detecting Player Eating or Drinking', signal: '8', distractors: ['1', '4', '12'], explanation: 'Different Minecraft actions map to vibration frequencies 1–15; eating/drinking is frequency 8.' },
  { source: 'a Sculk Sensor detecting Explosion or Lightning Strike', signal: '15', distractors: ['12', '14', '10'], explanation: 'Explosions and lightning produce the maximum vibration frequency 15.' },
  { source: 'a Sculk Sensor detecting Stepping / Walking', signal: '1', distractors: ['2', '3', '5'], explanation: 'Stepping produces the lowest Sculk vibration frequency of 1.' },
  { source: 'a Target Block hit directly at the center bullseye', signal: '15', distractors: ['10', '12', '8'], explanation: 'A dead-center bullseye on a Target Block outputs full strength 15 for 1 second (4 ticks for arrows, 20 ticks total).' },
  { source: 'a Lectern open on the final page of a 15-page book', signal: '15', distractors: ['14', '10', '12'], explanation: 'Lecterns scale Comparator output linearly from 1 on page 1 up to 15 on the last page.' },
  { source: 'a Jukebox playing the classic disc "13"', signal: '1', distractors: ['13', '7', '15'], explanation: 'Music Disc "13" was the first disc ID and outputs signal strength 1.' },
  { source: 'a Jukebox playing the disc "Cat"', signal: '2', distractors: ['1', '4', '8'], explanation: 'Music Disc "Cat" outputs Comparator strength 2.' },
  { source: 'a Redstone Block or Redstone Torch', signal: '15', distractors: ['12', '14', '16'], explanation: 'Standard active power sources emit maximum signal strength 15.' },
];

const HARD_MOB_SPECS: Array<{
  mob: string;
  hp: string;
  hearts: string;
  category: QuestionCategory;
  signatureMechanic: string;
  distractorHps: string[];
}> = [
  { mob: 'Warden', hp: '500 HP', hearts: '250 hearts', category: 'Combat & Bosses', signatureMechanic: 'Triggers at anger level 80 and fires Sonic Booms that pierce shields and armor defense points', distractorHps: ['250 HP', '300 HP', '400 HP'] },
  { mob: 'Ender Dragon', hp: '200 HP', hearts: '100 hearts', category: 'Combat & Bosses', signatureMechanic: 'Heals continuously from nearby End Crystals and takes 0 arrow damage while perched at the center fountain', distractorHps: ['150 HP', '300 HP', '400 HP'] },
  { mob: 'Wither (Java Edition)', hp: '300 HP', hearts: '150 hearts', category: 'Combat & Bosses', signatureMechanic: 'Gains an arrow-proof Wither Armor shield when reduced below 50% health (150 HP)', distractorHps: ['200 HP', '500 HP', '600 HP'] },
  { mob: 'Wither (Bedrock Edition)', hp: '600 HP', hearts: '300 hearts', category: 'Combat & Bosses', signatureMechanic: 'Spawns Wither Skeletons at half health and performs a destructive dash attack', distractorHps: ['300 HP', '450 HP', '500 HP'] },
  { mob: 'Iron Golem', hp: '100 HP', hearts: '50 hearts', category: 'Combat & Bosses', signatureMechanic: 'Takes zero fall damage and zero drowning damage while dealing massive knockback', distractorHps: ['60 HP', '80 HP', '150 HP'] },
  { mob: 'Ravager', hp: '100 HP', hearts: '50 hearts', category: 'Combat & Bosses', signatureMechanic: 'Has high knockback resistance and can become stunned briefly when its charge is blocked by a Shield', distractorHps: ['50 HP', '80 HP', '120 HP'] },
  { mob: 'Elder Guardian', hp: '80 HP', hearts: '40 hearts', category: 'Combat & Bosses', signatureMechanic: 'Applies Mining Fatigue III for 5 minutes to nearby players every minute', distractorHps: ['50 HP', '100 HP', '120 HP'] },
  { mob: 'Piglin Brute', hp: '50 HP', hearts: '25 hearts', category: 'Combat & Bosses', signatureMechanic: 'Attacks players inside Bastions on sight even if they are wearing Gold armor', distractorHps: ['24 HP', '30 HP', '80 HP'] },
  { mob: 'Enderman', hp: '40 HP', hearts: '20 hearts', category: 'Mobs', signatureMechanic: 'Automatically dodges all arrows and Tridents by teleporting before impact', distractorHps: ['20 HP', '30 HP', '50 HP'] },
  { mob: 'Breeze', hp: '30 HP', hearts: '15 hearts', category: 'Combat & Bosses', signatureMechanic: 'Deflects non-melee projectiles like arrows and fires Wind Charges that activate Doors, Trapdoors, and Buttons', distractorHps: ['20 HP', '40 HP', '50 HP'] },
  { mob: 'Guardian', hp: '30 HP', hearts: '15 hearts', category: 'Combat & Bosses', signatureMechanic: 'Fires a color-shifting laser beam and deals Thorns-like spike damage when hit with extended spikes', distractorHps: ['20 HP', '40 HP', '60 HP'] },
  { mob: 'Evoker', hp: '24 HP', hearts: '12 hearts', category: 'Combat & Bosses', signatureMechanic: 'Summons Vexes that phase through solid walls and drops a Totem of Undying on death', distractorHps: ['20 HP', '30 HP', '40 HP'] },
  { mob: 'Witch', hp: '26 HP', hearts: '13 hearts', category: 'Combat & Bosses', signatureMechanic: 'Has 85% resistance to magic damage and drinks Fire Resistance, Healing, or Water Breathing potions dynamically', distractorHps: ['20 HP', '30 HP', '40 HP'] },
  { mob: 'Hoglin', hp: '40 HP', hearts: '20 hearts', category: 'Nether & End', signatureMechanic: 'Fears Warped Fungi and transforms into a Zoglin if brought into the Overworld for 15 seconds', distractorHps: ['20 HP', '30 HP', '60 HP'] },
  { mob: 'Shulker', hp: '30 HP', hearts: '15 hearts', category: 'Nether & End', signatureMechanic: 'Gains 20 armor points when closed inside its shell and fires homing Levitation bullets', distractorHps: ['20 HP', '40 HP', '50 HP'] },
  { mob: 'Silverfish', hp: '8 HP', hearts: '4 hearts', category: 'Mobs', signatureMechanic: 'Alerts nearby Infested Stone blocks when damaged (not one-shot) to awaken more Silverfish', distractorHps: ['4 HP', '12 HP', '16 HP'] },
  { mob: 'Ghast', hp: '10 HP', hearts: '5 hearts', category: 'Nether & End', signatureMechanic: 'Has only 10 HP and can be killed instantly by reflecting its own fireball back at it', distractorHps: ['20 HP', '30 HP', '40 HP'] },
  { mob: 'Blaze', hp: '20 HP', hearts: '10 hearts', category: 'Nether & End', signatureMechanic: 'Takes 3 damage per Snowball hit and drops Blaze Rods only when killed by a player or tamed wolf', distractorHps: ['16 HP', '30 HP', '40 HP'] },
  { mob: 'Vindicator', hp: '24 HP', hearts: '12 hearts', category: 'Combat & Bosses', signatureMechanic: 'Charges with an Iron Axe that can disable player Shields and attacks all mobs if named "Johnny"', distractorHps: ['20 HP', '30 HP', '36 HP'] },
  { mob: 'Bogged', hp: '16 HP', hearts: '8 hearts', category: 'Combat & Bosses', signatureMechanic: 'Fires Poison-tipped arrows every 3.5 seconds and can be sheared for Mushrooms', distractorHps: ['20 HP', '24 HP', '12 HP'] },
];

const HARD_ORES_WORLD: Array<{
  ore: string;
  peakY: string;
  rangeY: string;
  distractorPeaks: string[];
  distractorRanges: string[];
  fact: string;
}> = [
  { ore: 'Diamond Ore', peakY: 'Y = -59 (deepest levels near bedrock)', rangeY: 'Y = 16 down to Y = -64', distractorPeaks: ['Y = 12', 'Y = -16', 'Y = 48'], distractorRanges: ['Y = 0 to 16', 'Y = -32 to 32', 'Y = -64 to 64'], fact: 'In 1.18+ world generation, Diamond frequency increases steadily down to Y = -64, peaking around Y = -59.' },
  { ore: 'Iron Ore (Deepslate / Underground peak)', peakY: 'Y = 16 (and Y = 232 in tall mountains)', rangeY: 'Y = -64 to Y = 72 (and Y = 80 to 320)', distractorPeaks: ['Y = -58', 'Y = 48', 'Y = 0'], distractorRanges: ['Y = -64 to 16', 'Y = 0 to 64', 'Y = -32 to 48'], fact: 'Iron has two major peaks: Y = 16 underground and high up at Y = 232 in mountain peaks.' },
  { ore: 'Gold Ore (Standard Underground)', peakY: 'Y = -16', rangeY: 'Y = -64 to Y = 32', distractorPeaks: ['Y = -58', 'Y = 16', 'Y = 48'], distractorRanges: ['Y = 0 to 32', 'Y = -64 to 0', 'Y = -32 to 64'], fact: 'Standard Gold Ore peaks at Y = -16, though Badlands biomes also spawn extra Gold up to Y = 256.' },
  { ore: 'Redstone Ore', peakY: 'Y = -59 (bottom of the world)', rangeY: 'Y = -64 to Y = 15', distractorPeaks: ['Y = 0', 'Y = -16', 'Y = 12'], distractorRanges: ['Y = 0 to 16', 'Y = -32 to 32', 'Y = -64 to 64'], fact: 'Redstone Ore becomes densest at the deepest Deepslate layers near Y = -59.' },
  { ore: 'Lapis Lazuli Ore', peakY: 'Y = 0', rangeY: 'Y = -64 to Y = 64', distractorPeaks: ['Y = -58', 'Y = 32', 'Y = 48'], distractorRanges: ['Y = 0 to 32', 'Y = -64 to 0', 'Y = 16 to 64'], fact: 'Lapis Lazuli spawns symmetrically around Y = 0 and never generates exposed to air below Y = 0.' },
  { ore: 'Copper Ore', peakY: 'Y = 48', rangeY: 'Y = -16 to Y = 112', distractorPeaks: ['Y = 16', 'Y = -16', 'Y = 96'], distractorRanges: ['Y = 0 to 64', 'Y = -64 to 64', 'Y = 32 to 128'], fact: 'Copper Ore peaks at Y = 48 and generates in much larger veins inside Dripstone Caves.' },
  { ore: 'Coal Ore', peakY: 'Y = 96 (and Y = 136+ exposed)', rangeY: 'Y = 0 to Y = 320', distractorPeaks: ['Y = 16', 'Y = -16', 'Y = 32'], distractorRanges: ['Y = -64 to 64', 'Y = -32 to 128', 'Y = 0 to 64'], fact: 'Coal Ore no longer generates below Y = 0 and peaks high up at Y = 96 and mountain peaks.' },
  { ore: 'Emerald Ore', peakY: 'Y = 236 (highest mountain peaks)', rangeY: 'Y = -16 to Y = 320 (Mountain biomes only)', distractorPeaks: ['Y = -58', 'Y = 16', 'Y = 48'], distractorRanges: ['Y = -64 to 16', 'Y = 0 to 64', 'Y = -64 to 320'], fact: 'Emerald Ore only spawns in Mountain/Hills biomes and increases dramatically at high elevations.' },
  { ore: 'Ancient Debris', peakY: 'Y = 15 (in the Nether)', rangeY: 'Y = 8 to Y = 119', distractorPeaks: ['Y = 64', 'Y = 120', 'Y = -58'], distractorRanges: ['Y = 0 to 32', 'Y = 10 to 64', 'Y = 64 to 127'], fact: 'Ancient Debris never generates exposed to air and peaks sharply at Y = 15 in the Nether.' },
];

const HARD_BLAST_RESISTANCE: Array<{
  block: string;
  resistance: string;
  distractors: string[];
  explanation: string;
}> = [
  { block: 'Obsidian & Crying Obsidian', resistance: '1,200', distractors: ['100', '600', '3,600,000'], explanation: 'Obsidian, Crying Obsidian, Netherite Blocks, and Enchanting Tables all share blast resistance 1,200—blocking TNT and Wither skulls.' },
  { block: 'Bedrock & End Portal Frame', resistance: '3,600,000', distractors: ['1,200', '10,000', '18,000,000'], explanation: 'Unbreakable blocks like Bedrock, Command Blocks, and End Portal Frames have 3,600,000 blast resistance.' },
  { block: 'Water & Lava', resistance: '100', distractors: ['0', '15', '1,200'], explanation: 'Liquids have blast resistance 100, absorbing TNT explosions completely when blocks are submerged.' },
  { block: 'End Stone', resistance: '9', distractors: ['3', '6', '1,200'], explanation: 'End Stone has blast resistance 9 (higher than Stone\'s 6) and cannot be destroyed by the Ender Dragon.' },
  { block: 'Cobblestone & Stone', resistance: '6', distractors: ['3', '9', '15'], explanation: 'Standard Stone and Cobblestone share blast resistance 6.' },
  { block: 'Deepslate', resistance: '6', distractors: ['12', '100', '1,200'], explanation: 'Despite taking twice as long to mine as Stone, Deepslate still has blast resistance 6.' },
  { block: 'Glass', resistance: '0.3', distractors: ['3', '6', '1'], explanation: 'Glass is extremely fragile to explosions with a blast resistance of just 0.3.' },
  { block: 'Reinforced Deepslate', resistance: '1,200', distractors: ['6', '100', '3,600,000'], explanation: 'Reinforced Deepslate found in Ancient Cities has blast resistance 1,200 and cannot be pushed by pistons.' },
];

const HARD_FOOD_SATURATION: Array<{
  food: string;
  hunger: string;
  saturation: string;
  distractorSats: string[];
}> = [
  { food: 'Golden Carrot', hunger: '6 hunger points (3 shanks)', saturation: '14.4', distractorSats: ['6.0', '9.6', '12.8'] },
  { food: 'Cooked Porkchop / Steak', hunger: '8 hunger points (4 shanks)', saturation: '12.8', distractorSats: ['6.0', '9.6', '14.4'] },
  { food: 'Cooked Mutton / Cooked Salmon', hunger: '6 hunger points (3 shanks)', saturation: '9.6', distractorSats: ['4.8', '7.2', '12.8'] },
  { food: 'Golden Apple', hunger: '4 hunger points (2 shanks)', saturation: '9.6', distractorSats: ['4.8', '6.0', '14.4'] },
  { food: 'Bread / Baked Potato / Cooked Cod', hunger: '5 hunger points (2.5 shanks)', saturation: '6.0', distractorSats: ['2.4', '9.6', '12.8'] },
  { food: 'Cooked Chicken', hunger: '6 hunger points (3 shanks)', saturation: '7.2', distractorSats: ['4.8', '9.6', '12.8'] },
  { food: 'Pumpkin Pie', hunger: '8 hunger points (4 shanks)', saturation: '4.8', distractorSats: ['9.6', '12.8', '14.4'] },
  { food: 'Suspicious Stew (Dandelion/Blue Orchid)', hunger: '6 hunger points (3 shanks)', saturation: '7.2 base (+ Saturation effect)', distractorSats: ['2.4', '4.8', '14.4'] },
];

const HARD_TECHNICAL_HANDCRAFTED: Array<Omit<RawQuestionInput, 'difficulty'>> = [
  { category: 'Redstone', prompt: 'What is the maximum number of blocks a single Redstone Dust line can carry power before dropping to 0?', correct: '15 blocks', distractors: ['12 blocks', '16 blocks', '20 blocks'], explanation: 'A full-strength source outputs strength 15, decaying by 1 per block of Redstone Dust.' },
  { category: 'Redstone', prompt: 'What is the maximum push limit (in blocks) for a single Piston or Sticky Piston?', correct: '12 blocks', distractors: ['8 blocks', '10 blocks', '15 blocks'], explanation: 'A piston cannot push or pull more than 12 blocks at once.' },
  { category: 'Redstone', prompt: 'At standard speed without cooldown locks, how many game ticks does a Hopper take to transfer 1 item?', correct: '8 game ticks (2.5 items/sec)', distractors: ['4 game ticks (5 items/sec)', '10 game ticks (2 items/sec)', '20 game ticks (1 item/sec)'], explanation: 'Hoppers transfer one item every 8 game ticks (4 redstone ticks / 0.4 seconds).' },
  { category: 'Redstone', prompt: 'In Java Edition, what mechanism lets Pistons, Dispensers, and Droppers be powered 1 block diagonally above or 2 blocks above until updated?', correct: 'Quasi-Connectivity (QC)', distractors: ['Chunk Boundary Buffering', 'Zero-Tick Rail Inversion', 'Comparator Hysteresis'], explanation: 'Quasi-Connectivity arises because those components share Iron Door activation checks for the space above them.' },
  { category: 'Redstone', prompt: 'What is the exact duration of the Redstone pulse emitted by an Observer when it detects a block update?', correct: '2 game ticks (1 redstone tick)', distractors: ['1 game tick (0.5 redstone ticks)', '4 game ticks (2 redstone ticks)', '8 game ticks (4 redstone ticks)'], explanation: 'An Observer outputs a 2-game-tick (1-redstone-tick) pulse at signal strength 15.' },
  { category: 'Redstone', prompt: 'In Java Edition, what happens when a Sticky Piston receives a 1-redstone-tick (2-game-tick) pulse while holding a movable block?', correct: 'It spits out and leaves the block behind', distractors: ['The piston breaks immediately', 'It pulls the block back twice as fast', 'It turns the block into an entity'], explanation: 'A 2-game-tick pulse finishes before retraction completes, causing the sticky piston to drop its block.' },
  { category: 'Redstone', prompt: 'How do you lock a Redstone Repeater so its output freezes at its current state?', correct: 'Power its side with another Repeater or Comparator', distractors: ['Place Obsidian directly above it', 'Right-click it to delay 4 ticks', 'Feed a Hopper into its back'], explanation: 'Aiming a powered Repeater or Comparator into the side of another Repeater turns the slider into a bedrock lock bar.' },
  { category: 'Redstone', prompt: 'Which block turns into an automated 1-block T Flip-Flop when pulsed by a Redstone signal (toggling its light state every rising edge)?', correct: 'Copper Bulb', distractors: ['Crafter', 'Target Block', 'Daylight Detector'], explanation: 'Copper Bulbs toggle on/off on each rising Redstone edge and can be read cleanly by a Comparator.' },
  { category: 'Redstone', prompt: 'In a Crafter block, what determines the Comparator signal strength it emits?', correct: 'The number of occupied or disabled (locked) slots out of 9', distractors: ['The stack size inside slot 1', 'Whether a recipe is valid', 'Always 15 when powered'], explanation: 'A Comparator reads a Crafter from 0 to 9 based on how many of its 9 grid slots contain items or are toggled shut.' },
  { category: 'Mechanics', prompt: 'At what exact Y-coordinate does the flat top bedrock layer of the Nether ceiling sit?', correct: 'Y = 127', distractors: ['Y = 64', 'Y = 255', 'Y = 319'], explanation: 'The Nether bedrock roof reaches Y = 127, with buildable Nether roof space at Y = 128–255.' },
  { category: 'Mechanics', prompt: 'What is the exact Anvil level cap where Survival mode refuses repairs/combines with "Too Expensive!"?', correct: '40 levels or higher (max allowed is 39)', distractors: ['30 levels or higher', '50 levels or higher', '64 levels or higher'], explanation: 'Any Anvil operation costing 40+ XP levels displays "Too Expensive!" in Survival.' },
  { category: 'Mechanics', prompt: 'What is the Prior Work Penalty XP cost formula after an item has been modified n times on an Anvil?', correct: '(2^n) - 1 levels', distractors: ['n × 2 levels', 'n^2 levels', '5 × n levels'], explanation: 'Each Anvil use doubles the prior work penalty: 0, 1, 3, 7, 15, 31 levels.' },
  { category: 'Mechanics', prompt: 'How many blocks in the Overworld correspond to moving 1 block in the Nether?', correct: '8 blocks', distractors: ['4 blocks', '10 blocks', '16 blocks'], explanation: 'Nether X and Z coordinates scale 1:8 relative to the Overworld.' },
  { category: 'Mechanics', prompt: 'How many total Strongholds generate in a standard modern Java Edition Overworld?', correct: '128 Strongholds across 8 concentric rings', distractors: ['3 Strongholds', '32 Strongholds', 'Unlimited Strongholds'], explanation: 'Java Edition generates 128 Strongholds arranged across 8 rings outward from (0, 0).' },
  { category: 'Mechanics', prompt: 'How many game ticks occur per real-world second in an unlagged Minecraft world?', correct: '20 ticks per second (50ms per tick)', distractors: ['10 ticks per second', '30 ticks per second', '60 ticks per second'], explanation: 'Minecraft\'s simulation runs at 20 TPS (one game tick every 50 milliseconds).' },
  { category: 'Mechanics', prompt: 'How many total blocks are inside a single modern Overworld Chunk (16 × 16 × 384)?', correct: '98,304 blocks', distractors: ['65,536 blocks', '32,768 blocks', '131,072 blocks'], explanation: '16 × 16 × 384 (from Y=-64 to Y=319) equals 98,304 blocks per chunk.' },
  { category: 'Mechanics', prompt: 'Since 1.18, what block light level is required to prevent standard Overworld hostile mobs from spawning on solid blocks?', correct: 'Light level 1 or higher (they only spawn at light level 0)', distractors: ['Light level 7 or higher', 'Light level 8 or higher', 'Light level 12 or higher'], explanation: 'Modern Minecraft (1.18+) restricts standard Overworld hostile mob spawns strictly to block light 0.' },
  { category: 'Combat & Bosses', prompt: 'For how many seconds does hitting a raised Shield with an Axe disable it?', correct: '5 seconds (100 game ticks)', distractors: ['2 seconds (40 ticks)', '3 seconds (60 ticks)', '8 seconds (160 ticks)'], explanation: 'An Axe hit puts a Shield on a 5-second (100-tick) cooldown.' },
  { category: 'Combat & Bosses', prompt: 'What is the damage multiplier of a melee Critical Hit (achieved while falling)?', correct: '1.5× base weapon damage', distractors: ['1.25× base damage', '2.0× base damage', '2.5× base damage'], explanation: 'Critical hits multiply base unenchanted melee damage by 150% (1.5×).' },
  { category: 'Combat & Bosses', prompt: 'How many total waves spawn during a Village Raid on Hard difficulty?', correct: '7 waves', distractors: ['3 waves', '5 waves', '9 waves'], explanation: 'Village Raids feature 3 waves on Easy, 5 on Normal, and 7 on Hard.' },
  { category: 'Combat & Bosses', prompt: 'How many game ticks of damage invulnerability (i-frames) does a hit entity receive after taking damage?', correct: '10 game ticks (0.5 seconds)', distractors: ['4 game ticks', '20 game ticks', '15 game ticks'], explanation: 'Entities turn red and resist smaller hits for 10 game ticks (0.5s) after taking damage.' },
  { category: 'Enchanting', prompt: 'How much incoming damage does each level of regular Protection reduce (up to the 80% Enchantment Protection Factor cap)?', correct: '4% per level (16% per Protection IV piece)', distractors: ['2% per level', '8% per level', '10% per level'], explanation: 'Each Protection level grants 1 EPF (4% reduction); full Protection IV gives 64% reduction.' },
  { category: 'Enchanting', prompt: 'How much fall damage does each level of Feather Falling reduce?', correct: '12% per level (up to 48% at level IV, capped at 80% total EPF)', distractors: ['4% per level', '8% per level', '15% per level'], explanation: 'Feather Falling grants 3 EPF (12%) per level specifically against fall and Ender Pearl damage.' },
  { category: 'Enchanting', prompt: 'How much bonus damage does Sharpness V add in Java Edition?', correct: '+3 damage (0.5 × level + 0.5)', distractors: ['+5 damage', '+6.25 damage', '+12.5 damage'], explanation: 'In Java Edition, Sharpness adds 1 + 0.5 × (level - 1), so Sharpness V adds +3 damage.' },
  { category: 'Enchanting', prompt: 'How much bonus damage does Smite V add against undead mobs?', correct: '+12.5 damage (+2.5 per level)', distractors: ['+5 damage', '+7.5 damage', '+15 damage'], explanation: 'Smite and Bane of Arthropods add +2.5 damage per level, totaling +12.5 at level V.' },
  { category: 'World & Ores', prompt: 'Which of these blocks CAN be pushed by a Piston in Java Edition?', correct: 'Glazed Terracotta', distractors: ['Obsidian', 'Chest', 'Enchanting Table'], explanation: 'Glazed Terracotta can be pushed by Pistons (though it cannot be pulled by Sticky Pistons or Slime Blocks).' },
  { category: 'World & Ores', prompt: 'What is the vertical build limit range in the modern Overworld (1.18+)?', correct: 'Y = -64 to Y = 319 (384 blocks tall)', distractors: ['Y = 0 to Y = 255', 'Y = -64 to Y = 256', 'Y = -128 to Y = 384'], explanation: 'Caves & Cliffs Part II expanded the Overworld down to -64 and up to 319.' },
  { category: 'Mechanics', prompt: 'What is the default randomTickSpeed gamerule value in Java Edition vs Bedrock Edition?', correct: '3 in Java Edition, 1 in Bedrock Edition', distractors: ['1 in Java, 3 in Bedrock', '20 in both editions', '5 in Java, 5 in Bedrock'], explanation: 'Java uses randomTickSpeed 3 by default, while Bedrock defaults to 1.' },
  { category: 'Mechanics', prompt: 'Which effect causes Instant Health potions to deal damage instead of healing?', correct: 'Being an Undead mob (Zombie, Skeleton, Wither, Phantom)', distractors: ['Drinking Milk beforehand', 'Wearing Curse of Binding armor', 'Standing on Soul Sand'], explanation: 'Undead mobs are harmed by Instant Health and healed by Instant Damage.' },
  { category: 'Combat & Bosses', prompt: 'What minimum fall distance is required for a Mace smash attack to trigger bonus smash damage?', correct: 'More than 1.5 blocks', distractors: ['More than 3 blocks', 'More than 5 blocks', 'More than 10 blocks'], explanation: 'Falling strictly further than 1.5 blocks before striking activates the Mace\'s smash attack and negates fall damage.' },
];

// ============================================================================
// BUILD EXACT 1,500 QUESTIONS PER MODE (4,500 TOTAL)
// ============================================================================

function generateEasy1500(): QuizQuestion[] {
  const candidates: RawQuestionInput[] = [];

  for (const b of EASY_BASICS_TRIVIA) {
    candidates.push({ difficulty: 'easy', ...b });
  }

  for (const r of EASY_RECIPES) {
    candidates.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `What ingredients are needed to craft ${r.item}?`,
      correct: r.ingredients,
      distractors: [
        '4 Diamond Blocks + 2 Obsidian',
        '8 Gold Ingots + 1 Blaze Rod',
        '6 Ender Pearls + 3 Iron Blocks',
      ],
      explanation: `You craft ${r.item} on a ${r.station} using ${r.ingredients}.`,
    });

    candidates.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Which item is crafted using ${r.ingredients}?`,
      correct: r.item,
      distractors: r.distractorItems,
      explanation: `Combining ${r.ingredients} produces ${r.outputCount} × ${r.item}.`,
    });

    candidates.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `How many ${r.item} do you get from a single crafting recipe (${r.ingredients})?`,
      correct: r.outputCount,
      distractors: r.distractorCounts,
      explanation: `Each craft of ${r.item} outputs ${r.outputCount}.`,
    });

    candidates.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `Where can you craft ${r.item}?`,
      correct: r.station,
      distractors: ['Brewing Stand', 'Anvil', 'Blast Furnace'],
      explanation: `${r.item} is crafted using a ${r.station}.`,
    });
  }

  for (const m of EASY_MOBS) {
    candidates.push({
      difficulty: 'easy',
      category: 'Mobs',
      prompt: `What item does a ${m.mob} normally drop when defeated?`,
      correct: m.drop,
      distractors: ['Nether Star', 'Prismarine Shard', 'Echo Shard', 'Dragon Egg', 'Blaze Powder'].filter((x) => x !== m.drop),
      explanation: `${m.mob}: ${m.fact}`,
    });

    candidates.push({
      difficulty: 'easy',
      category: 'Mobs',
      prompt: `What is the behavior disposition of a ${m.mob} in normal gameplay?`,
      correct: m.disposition,
      distractors: ['Boss', 'Always Friendly Pet', 'Undead Boss', 'Hostile', 'Passive', 'Neutral'].filter((x) => x !== m.disposition),
      explanation: `${m.mob} is classified as ${m.disposition}. ${m.fact}`,
    });

    candidates.push({
      difficulty: 'easy',
      category: 'Mobs',
      prompt: `How do you tame or breed a ${m.mob}?`,
      correct: m.tameOrBreed,
      distractors: ['Golden Diamond Block', 'Netherite Ingot', 'Obsidian Shard', 'Cannot be tamed or bred', 'Wheat'].filter((x) => x !== m.tameOrBreed),
      explanation: `${m.mob}: ${m.tameOrBreed}.`,
    });

    candidates.push({
      difficulty: 'easy',
      category: 'Mobs',
      prompt: `Which statement accurately describes the ${m.mob}?`,
      correct: m.fact,
      distractors: [
        'Spawns exclusively inside End Cities.',
        'Drops Diamonds every time it touches water.',
        'Can only be damaged with a Wooden Hoe.',
      ],
      explanation: `${m.mob}: ${m.fact}`,
    });

    candidates.push({
      difficulty: 'easy',
      category: 'Mobs',
      prompt: `Where does a ${m.mob} naturally spawn?`,
      correct: m.biomeOrDim,
      distractors: ['Only in the End Outer Islands', 'Only inside Nether Bastions', 'Only in Ancient Cities'],
      explanation: `${m.mob} spawns in ${m.biomeOrDim}.`,
    });
  }

  for (const bt of EASY_BLOCKS_TOOLS) {
    candidates.push({
      difficulty: 'easy',
      category: 'Basics',
      prompt: `Which tool breaks ${bt.block} the fastest?`,
      correct: bt.tool,
      distractors: ['Pickaxe', 'Axe', 'Shovel', 'Hoe', 'Sword'].filter((t) => t !== bt.tool),
      explanation: `${bt.tool} is the designated tool for breaking ${bt.block}.`,
    });

    candidates.push({
      difficulty: 'easy',
      category: 'Basics',
      prompt: `What is the minimum tool tier needed to harvest ${bt.block}?`,
      correct: bt.minTier,
      distractors: ['Hand (any)', 'Wooden Pickaxe', 'Stone Pickaxe', 'Iron Pickaxe', 'Diamond Pickaxe'].filter((t) => t !== bt.minTier),
      explanation: `${bt.block} requires at least ${bt.minTier} to drop properly.`,
    });

    candidates.push({
      difficulty: 'easy',
      category: 'Basics',
      prompt: `What do you get when you smelt ${bt.block} in a Furnace?`,
      correct: bt.smeltsTo,
      distractors: ['Nothing (does not smelt)', 'Diamond', 'Emerald', 'Obsidian', 'Charcoal', 'Glass'].filter((s) => s !== bt.smeltsTo),
      explanation: bt.smeltsTo.startsWith('Nothing')
        ? `${bt.block} cannot be smelted in a Furnace.`
        : `Smelting ${bt.block} yields ${bt.smeltsTo}.`,
    });

    candidates.push({
      difficulty: 'easy',
      category: 'Basics',
      prompt: `Which fact is true about ${bt.block}?`,
      correct: bt.fact,
      distractors: [
        'It explodes automatically when mined with Iron.',
        'It can only be placed inside the End.',
        'It gives you Hunger when stood upon.',
      ],
      explanation: bt.fact,
    });
  }

  // Additional easy dye & color / wood / stack trivia to exceed 500 cleanly
  const WOOD_TYPES = ['Oak', 'Spruce', 'Birch', 'Jungle', 'Acacia', 'Dark Oak', 'Mangrove', 'Cherry', 'Pale Oak'];
  for (const w of WOOD_TYPES) {
    candidates.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `What do 4 ${w} Planks craft when arranged in a 2×2 square?`,
      correct: `1 Crafting Table`,
      distractors: [`4 ${w} Logs`, `1 ${w} Boat`, `2 ${w} Doors`],
      explanation: `Any 4 wooden planks in a 2×2 square craft a Crafting Table.`,
    });
    candidates.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `How many ${w} Planks do you get when crafting 1 ${w} Log?`,
      correct: `4 ${w} Planks`,
      distractors: [`2 ${w} Planks`, `8 ${w} Planks`, `16 ${w} Planks`],
      explanation: `1 ${w} Log crafts directly into 4 ${w} Planks (smelting a Log produces Charcoal instead).`,
    });
  }

  const STACK_ITEMS: Array<{ name: string; stack: string; distractors: string[] }> = [
    { name: 'Snowballs', stack: '16', distractors: ['64', '1', '32'] },
    { name: 'Eggs', stack: '16', distractors: ['64', '1', '8'] },
    { name: 'Buckets (empty)', stack: '16', distractors: ['64', '1', '32'] },
    { name: 'Water Buckets', stack: '1', distractors: ['16', '64', '8'] },
    { name: 'Wooden Signs', stack: '16', distractors: ['64', '1', '32'] },
    { name: 'Honey Bottles', stack: '16', distractors: ['64', '1', '32'] },
    { name: 'Potions', stack: '1', distractors: ['16', '64', '8'] },
    { name: 'Iron Pickaxes', stack: '1', distractors: ['16', '64', '4'] },
    { name: 'Beds', stack: '1', distractors: ['16', '64', '8'] },
    { name: 'Minecarts', stack: '1', distractors: ['16', '64', '8'] },
    { name: 'Oak Boats', stack: '1', distractors: ['16', '64', '8'] },
    { name: 'Cobblestone', stack: '64', distractors: ['16', '1', '32'] },
    { name: 'Torches', stack: '64', distractors: ['16', '1', '32'] },
    { name: 'Apples', stack: '64', distractors: ['16', '1', '32'] },
    { name: 'Diamonds', stack: '64', distractors: ['16', '1', '32'] },
    { name: 'Baked Potatoes', stack: '64', distractors: ['16', '1', '32'] },
    { name: 'Armor Stands', stack: '16', distractors: ['64', '1', '32'] },
    { name: 'Banners', stack: '16', distractors: ['64', '1', '32'] },
    { name: 'Saddles', stack: '1', distractors: ['16', '64', '8'] },
    { name: 'Shields', stack: '1', distractors: ['16', '64', '8'] },
  ];
  for (const s of STACK_ITEMS) {
    candidates.push({
      difficulty: 'easy',
      category: 'Basics',
      prompt: `What is the maximum number of ${s.name} that can fit in a single inventory slot?`,
      correct: s.stack,
      distractors: s.distractors,
      explanation: `${s.name} have a max stack size of ${s.stack}.`,
    });
  }

  const DYE_SOURCES: Array<{ dye: string; source: string; distractors: string[] }> = [
    { dye: 'Red Dye', source: 'Poppy, Rose Bush, or Red Tulip', distractors: ['Dandelion', 'Blue Orchid', 'Lapis Lazuli'] },
    { dye: 'Yellow Dye', source: 'Dandelion or Sunflower', distractors: ['Poppy', 'Ink Sac', 'Cactus'] },
    { dye: 'Blue Dye', source: 'Lapis Lazuli or Cornflower', distractors: ['Bone Meal', 'Poppy', 'Cocoa Beans'] },
    { dye: 'Green Dye', source: 'Smelting Cactus in a Furnace', distractors: ['Smelting Oak Leaves', 'Crafting Emerald', 'Smelting Sugar Cane'] },
    { dye: 'White Dye', source: 'Bone Meal or Lily of the Valley', distractors: ['Ink Sac', 'Quartz', 'Snowball'] },
    { dye: 'Black Dye', source: 'Ink Sac or Wither Rose', distractors: ['Coal', 'Obsidian', 'Charcoal'] },
    { dye: 'Brown Dye', source: 'Cocoa Beans', distractors: ['Dirt', 'Oak Planks', 'Leather'] },
    { dye: 'Orange Dye', source: 'Red Dye + Yellow Dye (or Orange Tulip)', distractors: ['Red Dye + Blue Dye', 'Yellow Dye + Green Dye', 'Copper Ingot'] },
    { dye: 'Purple Dye', source: 'Red Dye + Blue Dye', distractors: ['Red Dye + Green Dye', 'Yellow Dye + Blue Dye', 'Amethyst Shard'] },
    { dye: 'Pink Dye', source: 'Red Dye + White Dye (or Peony / Pink Tulip)', distractors: ['Red Dye + Yellow Dye', 'Blue Dye + White Dye', 'Raw Porkchop'] },
    { dye: 'Light Blue Dye', source: 'Blue Dye + White Dye (or Blue Orchid)', distractors: ['Green Dye + White Dye', 'Diamond', 'Ice'] },
    { dye: 'Lime Dye', source: 'Green Dye + White Dye (or smelting Sea Pickle)', distractors: ['Yellow Dye + Blue Dye', 'Slimeball', 'Emerald'] },
  ];
  for (const d of DYE_SOURCES) {
    candidates.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `How can you obtain ${d.dye} in Survival Minecraft?`,
      correct: d.source,
      distractors: d.distractors,
      explanation: `${d.dye} is made from ${d.source}.`,
    });
  }

  // Fuel durations (easy/helpful)
  const FUELS: Array<{ fuel: string; itemsSmelted: string; distractors: string[] }> = [
    { fuel: '1 Lava Bucket', itemsSmelted: '100 items', distractors: ['8 items', '16 items', '64 items'] },
    { fuel: '1 Block of Coal', itemsSmelted: '80 items', distractors: ['8 items', '16 items', '24 items'] },
    { fuel: '1 Blaze Rod', itemsSmelted: '12 items', distractors: ['4 items', '8 items', '64 items'] },
    { fuel: '1 Dried Kelp Block', itemsSmelted: '20 items', distractors: ['4 items', '8 items', '64 items'] },
    { fuel: '1 Wooden Plank or Log', itemsSmelted: '1.5 items', distractors: ['4 items', '8 items', '12 items'] },
    { fuel: '1 Stick', itemsSmelted: '0.5 items (needs 2 Sticks per item)', distractors: ['2 items', '4 items', '8 items'] },
  ];
  for (const f of FUELS) {
    candidates.push({
      difficulty: 'easy',
      category: 'Survival',
      prompt: `How many items can ${f.fuel} smelt in a standard Furnace?`,
      correct: f.itemsSmelted,
      distractors: f.distractors,
      explanation: `${f.fuel} powers a Furnace long enough to smelt ${f.itemsSmelted}.`,
    });
  }

  const EXTRA_EASY_ITEMS: Array<[QuestionCategory, string, string, string[], string]> = [
    ['Mobs', 'Which passive Overworld mob lives in Bamboo Jungles, eats Bamboo, and rolls around playfully?', 'Panda', ['Polar Bear', 'Wolf', 'Fox'], 'Pandas spawn in Bamboo Jungles and eat Bamboo.'],
    ['Mobs', 'Which aquatic mob can lead players toward shipwrecks when fed Raw Cod or Salmon?', 'Dolphin', ['Squid', 'Turtle', 'Guardian'], 'Dolphins swim swiftly alongside boats and guide players to ocean ruins or shipwrecks.'],
    ['Mobs', 'Which green passive mob jumps on Lily Pads and eats small Slimes?', 'Frog', ['Axolotl', 'Turtle', 'Slime'], 'Frogs spawn in Swamps and Mangrove Swamps and eat tiny Slimes to drop Slimeballs.'],
    ['Mobs', 'Which orange or snow-white Overworld mob steals dropped Berries and sleeps curled up during the day?', 'Fox', ['Wolf', 'Ocelot', 'Cat'], 'Foxes spawn in Taiga and Snowy Taiga biomes and carry items in their mouths.'],
    ['Mobs', 'Which tall desert mob can carry two players at once and dash across wide gaps?', 'Camel', ['Horse', 'Donkey', 'Llama'], 'Camels spawn in Desert Villages and seat two riders simultaneously.'],
    ['Mobs', 'Which ancient six-legged passive mob sniffs out Torchflower Seeds and Pitcher Pods from the ground?', 'Sniffer', ['Armadillo', 'Ravager', 'Strider'], 'Sniffers hatch from Sniffer Eggs found in Warm Ocean Ruins.'],
    ['Mobs', 'Which mob drops Armadillo Scutes when brushed with a Brush?', 'Armadillo', ['Turtle', 'Hoglin', 'Silverfish'], 'Armadillo Scutes craft Wolf Armor to protect tamed Wolves.'],
    ['Mobs', 'Which mountain mob rams players off cliffs if they stand still too long?', 'Goat', ['Sheep', 'Llama', 'Pig'], 'Goats live on jagged snowy peaks and jump unusually high.'],
    ['Mobs', 'Which colorful jungle mob perches on your shoulder and imitates nearby monster sounds?', 'Parrot', ['Chicken', 'Bat', 'Bee'], 'Parrots are tamed with Seeds and mimic nearby hostile mob noises as an early warning.'],
    ['Mobs', 'Which small cave mob hangs upside down from stone ceilings in the dark?', 'Bat', ['Phantom', 'Vex', 'Endermite'], 'Bats spawn in dark caves and fly around peacefully without dropping items.'],
    ['Mobs', 'Which spiky ocean mob inflates itself and inflicts Poison if you get too close?', 'Pufferfish', ['Tropical Fish', 'Cod', 'Axolotl'], 'Pufferfish puff up near players and are used to brew Water Breathing potions.'],
    ['Mobs', 'Which hostile mob hides inside Infested Stone blocks in mountains and Strongholds?', 'Silverfish', ['Endermite', 'Spider', 'Slime'], 'Silverfish pop out when infested blocks are broken.'],
    ['Mobs', 'Which hostile Illager carries a Crossbow and patrols in groups wearing an Ominous Banner?', 'Pillager', ['Villager', 'Zombie', 'Piglin'], 'Pillagers attack Villages during Raids with Crossbows.'],
    ['Mobs', 'Which swamp-dwelling hostile mob throws Splash Potions of Harming, Poison, and Slowness?', 'Witch', ['Evoker', 'Vindicator', 'Skeleton'], 'Witches brew and drink healing or fire-resistance potions while fighting you.'],
    ['Mobs', 'Which tiny hostile mob spawns occasionally when you throw an Ender Pearl?', 'Endermite', ['Silverfish', 'Bat', 'Shulker'], 'Endermen hate Endermites, which players use to build fast Enderman XP farms.'],
    ['Crafting', 'How many Wooden Planks and Sticks do you need to craft a Wooden Fence (crafts 3)?', '4 Wooden Planks + 2 Sticks', ['6 Wooden Planks', '6 Sticks', '2 Logs + 4 Sticks'], 'A Fence recipe places Planks on the sides and Sticks in the center column.'],
    ['Crafting', 'How many Cobblestone blocks craft a Stone Slab (makes 6 slabs)?', '3 Cobblestone (or 3 Stone for Stone Slabs)', ['6 Cobblestone', '4 Cobblestone', '2 Cobblestone'], 'Three blocks across a horizontal row craft 6 Slabs of that material.'],
    ['Crafting', 'How many matching blocks craft 4 Stairs on a Crafting Table?', '6 blocks', ['3 blocks', '4 blocks', '8 blocks'], 'Stairs use 6 blocks arranged in a 3-step triangle to yield 4 Stairs.'],
    ['Crafting', 'How many Wooden Planks craft 2 Trapdoors?', '6 Wooden Planks', ['4 Wooden Planks', '3 Wooden Planks', '8 Wooden Planks'], 'Two rows of 3 Wooden Planks (6 total) craft 2 Wooden Trapdoors.'],
    ['Crafting', 'How many Iron Ingots craft 1 Iron Trapdoor?', '4 Iron Ingots', ['6 Iron Ingots', '9 Iron Ingots', '2 Iron Ingots'], 'Iron Trapdoors use a 2×2 square of 4 Iron Ingots and require Redstone power to open.'],
    ['Crafting', 'How many Nuggets make 1 full Iron Ingot or Gold Ingot?', '9 Nuggets', ['4 Nuggets', '8 Nuggets', '16 Nuggets'], '9 Iron or Gold Nuggets in a 3×3 grid craft 1 Ingot.'],
    ['Crafting', 'How many Ingots or Diamonds craft 1 solid Mineral Block (like an Iron or Diamond Block)?', '9 Ingots/Diamonds', ['4 Ingots/Diamonds', '6 Ingots/Diamonds', '8 Ingots/Diamonds'], 'Filling all 9 slots of a Crafting Table crafts a solid storage block.'],
    ['Crafting', 'How many Wheat craft 1 Hay Bale?', '9 Wheat', ['3 Wheat', '4 Wheat', '6 Wheat'], '9 Wheat craft 1 Hay Bale for animal breeding, decoration, and fall-damage reduction.'],
    ['Crafting', 'How many Dried Kelp craft 1 Dried Kelp Block?', '9 Dried Kelp', ['4 Dried Kelp', '6 Dried Kelp', '8 Dried Kelp'], '9 Dried Kelp craft 1 Dried Kelp Block, which smelts 20 items in a Furnace.'],
    ['Crafting', 'How many Glowstone Dust craft 1 Glowstone Block?', '4 Glowstone Dust', ['9 Glowstone Dust', '6 Glowstone Dust', '8 Glowstone Dust'], 'Glowstone uses a 2×2 craft of 4 Glowstone Dust.'],
    ['Crafting', 'How many Nether Quartz items craft 1 Block of Quartz?', '4 Nether Quartz', ['9 Nether Quartz', '6 Nether Quartz', '8 Nether Quartz'], '4 Nether Quartz in a 2×2 square craft 1 Block of Quartz.'],
    ['Crafting', 'How many Brick items (smelted from Clay Balls) craft 1 Bricks block?', '4 Bricks', ['9 Bricks', '6 Bricks', '8 Bricks'], '4 Bricks in a 2×2 grid craft 1 red Bricks block.'],
    ['Crafting', 'How many Amethyst Shards craft 1 Block of Amethyst?', '4 Amethyst Shards', ['9 Amethyst Shards', '6 Amethyst Shards', '8 Amethyst Shards'], '4 Amethyst Shards in a 2×2 grid form a Block of Amethyst.'],
    ['Crafting', 'How many Honeycombs craft 1 Honeycomb Block?', '4 Honeycombs', ['9 Honeycombs', '6 Honeycombs', '8 Honeycombs'], '4 Honeycombs in a 2×2 square craft a golden Honeycomb Block.'],
    ['Crafting', 'How many Paper items do 3 Sugar Cane craft on a Crafting Table?', '3 Paper', ['1 Paper', '6 Paper', '9 Paper'], 'A horizontal row of 3 Sugar Cane crafts 3 Paper.'],
    ['Basics', 'Which food item restores the most hunger bars in one bite among Cake slices, Apples, Steaks, and Cookies?', 'Cooked Steak (or Cooked Porkchop) — 4 full hunger shanks', ['Cookie — 1 shank', 'Apple — 2 shanks', 'Dried Kelp — 0.5 shanks'], 'Steak and Cooked Porkchop restore 8 hunger points (4 full meat icons) and high saturation.'],
    ['Basics', 'What happens when you cook Raw Beef, Raw Porkchop, or Raw Mutton in a Smoker?', 'It cooks twice as fast as a regular Furnace', ['It yields double meat', 'It turns into Charcoal', 'It gives less hunger'], 'Smokers cook all food items at double speed (5 seconds instead of 10).'],
    ['Basics', 'What happens when you smelt Iron, Gold, or Copper Ores in a Blast Furnace?', 'They smelt twice as fast as a regular Furnace', ['They yield double ingots', 'They skip needing fuel', 'They turn into Blocks directly'], 'Blast Furnaces smelt ores and metal gear at double speed.'],
    ['Basics', 'Which peaceful light source cooks up to 4 raw foods at once without consuming any fuel?', 'Campfire', ['Torch', 'Lantern', 'Furnace'], 'Campfires cook raw meat and fish slowly without needing Coal or Wood after crafting.'],
    ['Basics', 'Which block emits light level 15 underwater to illuminate ocean bases?', 'Sea Lantern (or Conduit / Jack o\'Lantern)', ['Regular Torch', 'Campfire', 'Redstone Torch'], 'Regular Torches break underwater, whereas Sea Lanterns stay lit brightly.'],
    ['Basics', 'What happens when you throw a Bone at a wild Wolf?', 'It has a chance to tame the Wolf with hearts and a collar', ['It feeds the Wolf forever', 'It turns the Wolf hostile', 'It makes the Wolf drop Leather'], 'Wild Wolves are tamed using Bones.'],
    ['Basics', 'What item heals an injured tamed Wolf back to full health?', 'Any meat (Raw or Cooked Beef, Pork, Chicken, Mutton, Rotten Flesh)', ['Bones', 'Wheat', 'Golden Apples only'], 'Wolves heal when fed meat; look at their tail angle to check health!'],
    ['Basics', 'How can you tell if a tamed Wolf is injured?', 'Its tail hangs lower instead of pointing high', ['Its fur turns gray', 'Its eyes turn red', 'It stops barking'], 'A Wolf\'s tail height directly indicates its remaining health.'],
    ['Basics', 'What happens if you feed a Cookie to a tamed Parrot?', 'It poisons and fatally harms the Parrot', ['It heals the Parrot', 'It breeds two Parrots', 'It changes feather color'], 'Never feed Cookies to Parrots in Minecraft—use Seeds to tame them instead!'],
    ['Basics', 'Which dimension contains End Cities, Chorus Trees, and Shulkers?', 'The End', ['The Nether', 'The Overworld', 'The Deep Dark'], 'End Cities generate on the Outer End Islands beyond the main Dragon island.'],
    ['Basics', 'Which dimension contains Crimson Forests, Soul Sand Valleys, and Lava Oceans?', 'The Nether', ['The Overworld', 'The End', 'Mushroom Fields'], 'You reach the Nether through a lit Obsidian Nether Portal.'],
    ['Basics', 'Which simple tool lets you scoop up Water, Lava, Milk, or Powder Snow?', 'Bucket', ['Glass Bottle', 'Bowl', 'Cauldron'], 'Iron Buckets hold fluids and even live Fish or Axolotls.'],
    ['Basics', 'Which tool lets you harvest Wool from Sheep without hurting them and collect Leaves intact?', 'Shears', ['Sword', 'Axe', 'Hoe'], 'Shears harvest 1–3 Wool per sheep and drop full Leaf, Vine, and Grass blocks.'],
    ['Basics', 'What does pressing Sneak (Shift) while walking near a cliff edge prevent?', 'Falling off the edge of blocks', ['Taking arrow damage', 'Being seen by Creepers', 'Losing hunger'], 'Sneaking locks you onto block edges so you can safely bridge over lava or the Void.'],
    ['Basics', 'Which block breaks your fall cleanly if you place it right below you—or bounces you like a trampoline?', 'Slime Block', ['Sand', 'Gravel', 'Cobblestone'], 'Slime Blocks absorb fall damage when not holding Sneak and bounce you high into the air.'],
    ['Basics', 'Which yellow farm block reduces fall damage by 80% when you land on top of it?', 'Hay Bale', ['Wool', 'Sponge', 'Gold Block'], 'Dropping onto a Hay Bale cuts 80% of fall damage—great for MLG clutches!'],
    ['Basics', 'Which dark purple obsidian-like block emits purple crying particles and crafts Respawn Anchors?', 'Crying Obsidian', ['Bedrock', 'Blackstone', 'Reinforced Deepslate'], 'Crying Obsidian is found at Ruined Portals and Piglin Bartering, and cannot light Nether Portals.'],
    ['Basics', 'What happens if you try to light a Nether Portal frame made out of Crying Obsidian?', 'It will NOT ignite into a Nether Portal', ['It teleports directly to the End', 'It opens a blue portal', 'It explodes'], 'Only regular Obsidian works for Nether Portal frames.'],
    ['Basics', 'Which common green plant grows up to 3 blocks tall naturally along water banks and crafts Paper?', 'Sugar Cane', ['Bamboo', 'Kelp', 'Cactus'], 'Sugar Cane must be planted directly adjacent to Water (or waterlogged blocks).'],
    ['Basics', 'Which fast-growing plant shoots up tall in Jungles, feeds Pandas, and crafts Scaffolding?', 'Bamboo', ['Sugar Cane', 'Vines', 'Cactus'], 'Bamboo crafts into Sticks, Bamboo Planks, and Scaffolding.'],
    ['Basics', 'What happens when a Player sleeps in a Bed in the Overworld during the night or a thunderstorm?', 'Time skips forward to morning and resets your respawn point', ['All hostile mobs turn into Diamonds', 'Your inventory clears', 'It starts raining'], 'Sleeping in a Bed sets your Overworld spawn and skips night/storms.'],
    ['Basics', 'Why might a Bed refuse to let you sleep with the message "You may not rest now, there are monsters nearby"?', 'Hostile mobs are within 8 blocks horizontally and 5 blocks vertically of the Bed', ['You have no Torch in your hand', 'Your hunger bar is low', 'It is raining outside'], 'Clear nearby hostile mobs or place your Bed in a secure lit room before sleeping.'],
    ['Basics', 'Which harmless crop grows from Seeds tilled into wet Farmland and crafts Bread?', 'Wheat', ['Pumpkin', 'Melon', 'Sugar Cane'], 'Wheat drops from breaking tall grass as Seeds and turns golden yellow when fully ripe.'],
    ['Basics', 'Which bright orange glowing block is carved with Shears and lets you look at Endermen safely?', 'Carved Pumpkin', ['Jack o\'Lantern', 'Melon', 'Glowstone'], 'Wear a Carved Pumpkin on your helmet slot to look directly at Endermen without aggro.'],
    ['Basics', 'Which white bone item turns Sheep wool, Terracotta, or Leather armor white and grows crops instantly?', 'Bone Meal', ['Sugar', 'Quartz', 'Clay Ball'], 'Craft Bones into 3 Bone Meal to fertilize crops, grass, saplings, and sea pickles.'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of EXTRA_EASY_ITEMS) {
    candidates.push({
      difficulty: 'easy',
      category: cat,
      prompt: prompt.replace('Wait no—', '').replace('Wait—', ''),
      correct,
      distractors,
      explanation,
    });
  }

  // Easy Food Hunger & Crafting Grid Size questions (clean & varied)
  const EASY_STACK_CRAFT_COUNTS: Array<[string, string, string[]]> = [
    ['9 Coal items into 1 Block of Coal', '1 Block of Coal', ['4 Blocks of Coal', '9 Blocks of Coal', '2 Blocks of Coal']],
    ['1 Block of Iron back into Iron Ingots', '9 Iron Ingots', ['4 Iron Ingots', '6 Iron Ingots', '16 Iron Ingots']],
    ['1 Block of Diamond back into Diamonds', '9 Diamonds', ['4 Diamonds', '8 Diamonds', '12 Diamonds']],
    ['1 Block of Emerald back into Emeralds', '9 Emeralds', ['4 Emeralds', '8 Emeralds', '16 Emeralds']],
    ['1 Block of Gold back into Gold Ingots', '9 Gold Ingots', ['4 Gold Ingots', '8 Gold Ingots', '12 Gold Ingots']],
    ['1 Block of Redstone back into Redstone Dust', '9 Redstone Dust', ['4 Redstone Dust', '8 Redstone Dust', '16 Redstone Dust']],
    ['1 Block of Lapis Lazuli back into Lapis gems', '9 Lapis Lazuli', ['4 Lapis Lazuli', '6 Lapis Lazuli', '12 Lapis Lazuli']],
    ['1 Block of Copper back into Copper Ingots', '9 Copper Ingots', ['4 Copper Ingots', '8 Copper Ingots', '16 Copper Ingots']],
    ['1 Block of Netherite back into Netherite Ingots', '9 Netherite Ingots', ['4 Netherite Ingots', '8 Netherite Ingots', '16 Netherite Ingots']],
    ['1 Hay Bale back into Wheat', '9 Wheat', ['3 Wheat', '4 Wheat', '6 Wheat']],
    ['1 Bone Block back into Bone Meal', '9 Bone Meal', ['3 Bone Meal', '4 Bone Meal', '6 Bone Meal']],
    ['1 Slime Block back into Slimeballs', '9 Slimeballs', ['4 Slimeballs', '6 Slimeballs', '8 Slimeballs']],
    ['1 Dried Kelp Block back into Dried Kelp', '9 Dried Kelp', ['4 Dried Kelp', '6 Dried Kelp', '8 Dried Kelp']],
    ['1 Melon block (when broken without Silk Touch)', '3–7 Melon Slices', ['1 Melon Slice', '9 Melon Slices', '16 Melon Slices']],
    ['3 Oak Planks placed across one horizontal crafting row', '6 Oak Slabs', ['3 Oak Slabs', '4 Oak Slabs', '8 Oak Slabs']],
    ['6 Cobblestone arranged in a 2×3 stair pattern', '4 Cobblestone Stairs', ['2 Cobblestone Stairs', '6 Cobblestone Stairs', '8 Cobblestone Stairs']],
    ['6 Cobblestone placed in a 3×2 wall pattern', '6 Cobblestone Walls', ['2 Cobblestone Walls', '3 Cobblestone Walls', '12 Cobblestone Walls']],
    ['4 Sticks + 2 Oak Planks', '1 Oak Fence Gate', ['2 Oak Fence Gates', '3 Oak Fence Gates', '4 Oak Fence Gates']],
    ['1 Coal + 1 Stick', '4 Torches', ['1 Torch', '2 Torches', '8 Torches']],
    ['1 Soul Sand or Soul Soil + 1 Stick + 1 Coal', '4 Soul Torches', ['1 Soul Torch', '2 Soul Torches', '8 Soul Torches']],
    ['6 Oak Planks + 1 Stick', '3 Oak Signs', ['1 Oak Sign', '2 Oak Signs', '6 Oak Signs']],
    ['3 Paper + 1 Gunpowder', '3 Firework Rockets', ['1 Firework Rocket', '4 Firework Rockets', '8 Firework Rockets']],
  ];
  for (const [action, output, wrong] of EASY_STACK_CRAFT_COUNTS) {
    candidates.push({
      difficulty: 'easy',
      category: 'Crafting',
      prompt: `What do you get when you craft ${action}?`,
      correct: output,
      distractors: wrong,
      explanation: `Crafting ${action} yields ${output}.`,
    });
  }

  candidates.push(...buildExtraEasyCandidates());

  const base1500 = finalizeExactCount('easy', candidates, 1500);
  const base3000 = appendQuestionsToExactCount(base1500, 'easy', buildBatch2EasyCandidates(), 3000);
  const base4500 = appendQuestionsToExactCount(base3000, 'easy', buildBatch3EasyCandidates(), 4500);
  const base6000 = appendQuestionsToExactCount(base4500, 'easy', buildBatch4EasyCandidates(), 6000);
  const base7667 = appendQuestionsToExactCount(base6000, 'easy', buildBatch5EasyCandidates(), 7667);
  const base12667 = appendQuestionsToExactCount(base7667, 'easy', buildBatch6EasyCandidates(), 12667);
  return appendQuestionsToExactCount(base12667, 'easy', buildBatch7EasyCandidates(), 16667);
}

function generateNormal1500(): QuizQuestion[] {
  const candidates: RawQuestionInput[] = [];

  for (const n of NORMAL_MISC_TRIVIA) {
    candidates.push({ difficulty: 'normal', ...n });
  }

  for (const e of NORMAL_ENCHANTS) {
    candidates.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `What is the maximum Survival enchantment level for ${e.name}?`,
      correct: e.maxLevel,
      distractors: ['I (1)', 'II (2)', 'III (3)', 'IV (4)', 'V (5)'].filter((lvl) => lvl !== e.maxLevel),
      explanation: `${e.name} caps at level ${e.maxLevel} in Survival.`,
    });

    candidates.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `Which items can legally receive the ${e.name} enchantment?`,
      correct: e.appliesTo,
      distractors: ['Shields only', 'Elytra only', 'Flint and Steel only', 'Bows', 'Armor', 'Pickaxes'].filter((a) => a !== e.appliesTo),
      explanation: `${e.name} applies to ${e.appliesTo} and ${e.effect.toLowerCase()}.`,
    });

    candidates.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `Which enchantment is mutually exclusive (cannot be combined in Survival) with ${e.name}?`,
      correct: e.exclusiveWith,
      distractors: ['Unbreaking', 'Mending and Silk Touch', 'Looting', 'Efficiency', 'None'].filter((ex) => ex !== e.exclusiveWith),
      explanation:
        e.exclusiveWith === 'None'
          ? `${e.name} has no incompatible enchantments on its target items.`
          : `${e.name} conflicts with ${e.exclusiveWith}.`,
    });

    candidates.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `What does the ${e.name} enchantment do?`,
      correct: e.effect,
      distractors: [
        'Makes items immune to despawning in lava',
        'Converts mined blocks directly into Experience Bottles',
        'Grants permanent Night Vision while held',
      ],
      explanation: `${e.name}: ${e.effect}.`,
    });
  }

  for (const p of NORMAL_POTIONS) {
    candidates.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `Which brewing ingredient is added to a ${p.base} to brew a ${p.potion}?`,
      correct: p.ingredient,
      distractors: ['Blaze Powder', 'Sugar', 'Ghast Tear', 'Spider Eye', 'Golden Carrot', 'Magma Cream', 'Pufferfish', 'Phantom Membrane', 'Nether Wart'].filter((i) => i !== p.ingredient),
      explanation: `Brewing ${p.ingredient} into ${p.base} creates ${p.potion}.`,
    });

    candidates.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `What is the main effect of a ${p.potion}?`,
      correct: p.effect,
      distractors: [
        'Teleports the drinker back to world spawn',
        'Turns nearby water into Obsidian',
        'Repairs equipped armor durability automatically',
      ],
      explanation: `${p.potion}: ${p.effect}.`,
    });

    if (p.corruptsTo) {
      candidates.push({
        difficulty: 'normal',
        category: 'Brewing',
        prompt: `What happens if you brew a Fermented Spider Eye into a ${p.potion}?`,
        correct: `It turns into a ${p.corruptsTo}`,
        distractors: [
          'It doubles the duration to 16 minutes',
          'It turns back into an Awkward Potion',
          'It converts into a Lingering Potion',
        ],
        explanation: `Fermented Spider Eyes corrupt ${p.potion} into ${p.corruptsTo}.`,
      });
    }
  }

  const POTION_MODIFIERS: Array<{ mod: string; result: string; distractors: string[]; explanation: string }> = [
    { mod: 'Redstone Dust', result: 'Extends the potion\'s duration', distractors: ['Upgrades potency to Level II', 'Converts into a Splash Potion', 'Reverses the potion effect'], explanation: 'Adding Redstone Dust extends duration (e.g., 3:00 to 8:00).' },
    { mod: 'Glowstone Dust', result: 'Amplifies potion potency to Level II (with shorter duration)', distractors: ['Extends duration to 8 minutes', 'Converts into a Splash Potion', 'Makes it a Lingering cloud'], explanation: 'Glowstone Dust boosts strength to Level II.' },
    { mod: 'Gunpowder', result: 'Converts the potion into a throwable Splash Potion', distractors: ['Turns it into a Lingering Potion', 'Extends duration', 'Corrupts the effect'], explanation: 'Gunpowder turns drinkable potions into throwable Splash Potions.' },
    { mod: 'Dragon\'s Breath', result: 'Turns a Splash Potion into a Lingering Potion', distractors: ['Turns a Water Bottle into Awkward Potion', 'Amplifies potency to Level III', 'Makes it drinkable again'], explanation: 'Dragon\'s Breath converts Splash Potions into area-of-effect Lingering Potions.' },
  ];
  for (const pm of POTION_MODIFIERS) {
    candidates.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `What does adding ${pm.mod} to an existing potion in a Brewing Stand do?`,
      correct: pm.result,
      distractors: pm.distractors,
      explanation: pm.explanation,
    });
  }

  for (const v of NORMAL_VILLAGERS) {
    candidates.push({
      difficulty: 'normal',
      category: 'Villagers',
      prompt: `Which job site block turns an unemployed Villager into a ${v.profession}?`,
      correct: v.workstation,
      distractors: ['Lectern', 'Blast Furnace', 'Grindstone', 'Smithing Table', 'Fletching Table', 'Brewing Stand', 'Composter', 'Barrel', 'Smoker', 'Stonecutter', 'Loom'].filter((w) => w !== v.workstation),
      explanation: `A ${v.profession} claims a ${v.workstation} as their workstation.`,
    });

    candidates.push({
      difficulty: 'normal',
      category: 'Villagers',
      prompt: `Which Villager profession claims the ${v.workstation} as its job site block?`,
      correct: v.profession,
      distractors: NORMAL_VILLAGERS.map((x) => x.profession).filter((p) => p !== v.profession),
      explanation: `${v.workstation} assigns the ${v.profession} profession.`,
    });

    candidates.push({
      difficulty: 'normal',
      category: 'Villagers',
      prompt: `Which signature trade is associated with a ${v.profession} Villager?`,
      correct: v.keyTrade,
      distractors: NORMAL_VILLAGERS.map((x) => x.keyTrade).filter((t) => t !== v.keyTrade),
      explanation: `${v.profession}s specialize in trading ${v.keyTrade}.`,
    });
  }

  for (const s of NORMAL_STRUCTURES) {
    candidates.push({
      difficulty: 'normal',
      category: 'Nether & End',
      prompt: `In which dimension does a ${s.structure} generate?`,
      correct: s.dimension,
      distractors: ['The Nether', 'The End (Outer Islands)', 'Overworld (Underground)', 'Overworld (Deep Ocean)', 'Overworld (Deep Dark)'].filter((d) => d !== s.dimension),
      explanation: `${s.structure} generates in ${s.dimension}.`,
    });

    candidates.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `What makes a ${s.structure} especially notable in Survival gameplay?`,
      correct: s.signatureFeature,
      distractors: [
        'It contains the only naturally spawning Diamond Blocks in the Nether',
        'It automatically spawns Ender Dragons during thunderstorms',
        'It is the only place where Wooden Planks can be crafted',
      ],
      explanation: `${s.structure}: ${s.signatureFeature}.`,
    });
  }

  // Pro Survival / Nether / End / Utility Block Questions to smoothly top 500
  const PRO_FACTS: Array<{
    cat: QuestionCategory;
    prompt: string;
    correct: string;
    distractors: string[];
    explanation: string;
  }> = [
    { cat: 'Survival', prompt: 'What happens to a Shulker Box when you break it with any tool or hand?', correct: 'It drops itself while keeping all items stored inside', distractors: ['All items spill onto the floor', 'The box is destroyed permanently', 'It requires Silk Touch to keep items'], explanation: 'Shulker Boxes retain their entire 27-slot inventory when broken.' },
    { cat: 'Survival', prompt: 'What happens when you place items inside an Ender Chest?', correct: 'Every Ender Chest shares your personal 27-slot storage across dimensions', distractors: ['Any player on the server can take them', 'They disappear when the chest is broken', 'Items are duplicated across chests'], explanation: 'Ender Chests link per-player across the Overworld, Nether, and End.' },
    { cat: 'Survival', prompt: 'Which tool enchantment is required to pick up an Ender Chest intact instead of 8 Obsidian?', correct: 'Silk Touch', distractors: ['Fortune III', 'Efficiency V', 'Mending'], explanation: 'Mining an Ender Chest without Silk Touch drops 8 Obsidian instead of the chest.' },
    { cat: 'Nether & End', prompt: 'How do you respawn the Ender Dragon after defeating it once?', correct: 'Place 4 End Crystals on the four sides of the exit End Portal rim', distractors: ['Drop a Dragon Egg into Void', 'Throw 12 Eyes of Ender at the pillar', 'Place a Wither Skull on Obsidian'], explanation: 'Placing 4 End Crystals around the exit portal triggers the respawn sequence and regenerates all Obsidian pillars.' },
    { cat: 'Nether & End', prompt: 'What item lets you harvest Dragon\'s Breath during the Ender Dragon fight?', correct: 'Glass Bottle', distractors: ['Bucket', 'Bowl', 'Ender Pearl'], explanation: 'Right-clicking the purple Dragon\'s Breath cloud with an empty Glass Bottle collects Dragon\'s Breath.' },
    { cat: 'Nether & End', prompt: 'What happens if you throw an Ender Pearl through an End Gateway portal?', correct: 'You teleport safely to the Outer End Islands', distractors: ['You return to the Overworld', 'The Ender Pearl explodes', 'You summon a Shulker'], explanation: 'End Gateways are 1-block gaps surrounded by Bedrock leading to/from the Outer End Islands.' },
    { cat: 'Survival', prompt: 'Which fuel propels Elytra flight mid-air without hurting you?', correct: 'Firework Rockets crafted without Firework Stars', distractors: ['Firework Rockets with 7 Firework Stars', 'Wind Charges', 'Blaze Powder'], explanation: 'Rockets with Firework Stars explode and damage you mid-flight; plain Paper + Gunpowder rockets boost safely.' },
    { cat: 'Survival', prompt: 'What effect does a Totem of Undying grant when held in your main hand or offhand during fatal damage?', correct: 'Prevents death, heals slightly, and grants Absorption II, Regeneration II, and Fire Resistance', distractors: ['Makes you permanently invincible', 'Teleports you to your bed immediately', 'Restores full armor durability'], explanation: 'Popping a Totem saves you from death (except Void and /kill) and grants defensive buffs.' },
    { cat: 'Mechanics', prompt: 'What does a Grindstone do when you place two enchanted items or one enchanted item inside?', correct: 'Repairs durability and strips non-curse enchantments in exchange for XP', distractors: ['Combines all enchantments for free', 'Removes Curse of Binding and Vanishing', 'Upgrades Diamond to Netherite'], explanation: 'Grindstones disenchant non-curse enchantments and refund XP.' },
    { cat: 'Mechanics', prompt: 'Which items are required to summon a Wither boss?', correct: '4 Soul Sand (or Soul Soil) in a T-shape and 3 Wither Skeleton Skulls', distractors: ['4 Obsidian and 3 Skeleton Skulls', '4 Netherrack and 1 Nether Star', '4 Blackstone and 3 Ghast Tears'], explanation: 'Placing 3 Wither Skeleton Skulls atop a Soul Sand/Soil T spawns the Wither.' },
    { cat: 'Mechanics', prompt: 'How do you summon a friendly Snow Golem?', correct: 'Stack 2 Snow Blocks vertically and place a Carved Pumpkin on top', distractors: ['Stack 2 Ice Blocks and a Lantern', 'Place 4 Snow Blocks in a T-shape', 'Use 3 Snowballs on a Crafting Table'], explanation: 'Two Snow Blocks topped with a Carved Pumpkin (or Jack o\'Lantern) creates a Snow Golem.' },
    { cat: 'Mechanics', prompt: 'How do you summon an Iron Golem manually?', correct: 'Arrange 4 Iron Blocks in a T-shape and place a Carved Pumpkin on top', distractors: ['Arrange 4 Iron Ingots and a Skull', 'Place 9 Iron Blocks in a square', 'Use 4 Copper Blocks and a Pumpkin'], explanation: 'A T-shape of 4 Iron Blocks topped with a Carved Pumpkin spawns a player-built Iron Golem.' },
    { cat: 'Nether & End', prompt: 'Which item do Piglins barter with when thrown at them?', correct: 'Gold Ingot', distractors: ['Gold Nugget', 'Emerald', 'Diamond'], explanation: 'Tossing a Gold Ingot to an adult Piglin triggers bartering for Ender Pearls, Obsidian, Fire Resistance, etc.' },
    { cat: 'Survival', prompt: 'What happens if you stand inside Powder Snow without wearing Leather Boots?', correct: 'You sink slowly and begin taking Freezing damage', distractors: ['You bounce upward', 'You gain Speed II', 'You melt it immediately'], explanation: 'Leather Boots let you walk atop Powder Snow and protect against freezing.' },
    { cat: 'Survival', prompt: 'Which animal lets you collect Honeycomb or Honey Bottles safely when a Campfire is lit underneath its hive?', correct: 'Bees (Beehive / Bee Nest)', distractors: ['Spiders', 'Bats', 'Silverfish'], explanation: 'Campfire smoke calms Bees so harvesting Honeycomb or Honey does not provoke them.' },
    { cat: 'Mechanics', prompt: 'What item is crafted from 8 Echo Shards and a Compass to point toward your last death location?', correct: 'Recovery Compass', distractors: ['Lodestone Compass', 'Clock', 'Spyglass'], explanation: 'A Recovery Compass points to where you last died.' },
    { cat: 'Nether & End', prompt: 'How do you make a standard Compass lock onto a specific Nether or Overworld spot?', correct: 'Right-click a Lodestone with the Compass', distractors: ['Rename the Compass on an Anvil', 'Throw the Compass into a Beacon', 'Craft it with Netherite Scrap'], explanation: 'Using a Compass on a Lodestone binds it permanently to that block\'s coordinates.' },
    { cat: 'Survival', prompt: 'Which animal must you ride or attract in water to move rapidly with Dolphin\'s Grace?', correct: 'Swim near a Dolphin', distractors: ['Swim near a Squid', 'Ride a Turtle', 'Hold a Nautilus Shell'], explanation: 'Swimming near Dolphins grants the Dolphin\'s Grace speed buff.' },
  ];
  for (const pf of PRO_FACTS) {
    candidates.push({
      difficulty: 'normal',
      category: pf.cat,
      prompt: pf.prompt,
      correct: pf.correct,
      distractors: pf.distractors,
      explanation: pf.explanation,
    });
  }

  // Generate systematic Normal Enchantment + Potion Level/Pairing Matrix questions cleanly to guarantee > 500 unique
  const NORMAL_ITEM_CONFLICTS: Array<[string, string, string, string]> = [
    ['Bow', 'Infinity', 'Mending', 'Only one of Infinity or Mending can exist on a Survival Bow'],
    ['Crossbow', 'Multishot', 'Piercing', 'Crossbows must choose between firing 3 projectiles or piercing targets'],
    ['Boots', 'Depth Strider', 'Frost Walker', 'Underwater speed and ice-freezing are mutually exclusive on Boots'],
    ['Pickaxe', 'Fortune', 'Silk Touch', 'Ores cannot simultaneously drop multiplied items and intact ore blocks'],
    ['Trident', 'Riptide', 'Loyalty', 'Riptide propels you with the Trident, so it cannot also be thrown and recalled'],
    ['Trident', 'Riptide', 'Channeling', 'Riptide cannot coexist with Channeling lightning strikes'],
    ['Sword', 'Sharpness', 'Smite', 'Damage-type sword enchantments cannot be stacked together'],
    ['Sword', 'Sharpness', 'Bane of Arthropods', 'Sharpness and Bane of Arthropods are mutually exclusive'],
    ['Sword', 'Smite', 'Bane of Arthropods', 'Smite and Bane of Arthropods are mutually exclusive'],
    ['Armor', 'Protection', 'Fire Protection', 'Only one primary protection type can go on an armor piece'],
    ['Armor', 'Protection', 'Blast Protection', 'Protection and Blast Protection cannot be combined on the same piece'],
    ['Armor', 'Protection', 'Projectile Protection', 'Protection and Projectile Protection are mutually exclusive'],
    ['Mace', 'Density', 'Breach', 'Density and Breach cannot be combined on the same Mace'],
    ['Mace', 'Density', 'Smite', 'Density is mutually exclusive with Smite and Bane of Arthropods'],
  ];
  for (const [gear, e1, e2, reason] of NORMAL_ITEM_CONFLICTS) {
    candidates.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `On a ${gear}, can you combine ${e1} and ${e2} together in Survival?`,
      correct: `No — they are mutually exclusive`,
      distractors: [
        `Yes — only if applied with an Anvil`,
        `Yes — if the ${gear} is Netherite`,
        `Only if Unbreaking III is already present`,
      ],
      explanation: `${reason}.`,
    });
  }

  // Biomes & Unique Features (Normal)
  const BIOMES: Array<[string, string, string[]]> = [
    ['Mushroom Fields', 'Hostile mobs never naturally spawn there (even at night or in caves beneath it)', ['Diamonds spawn at surface level', 'Trees grow twice as tall', 'Water freezes instantly']],
    ['Deep Dark', 'Contains Sculk blocks, Ancient Cities, and zero natural hostile mob spawns except the Warden', ['Spawns Creepers in broad daylight', 'Full of Lava lakes on the surface', 'Contains Emerald blocks on trees']],
    ['Badlands (Mesa)', 'Features Terracotta layers and spawns extra Gold Ore at high elevations', ['Spawns extra Diamond Ore at Y=64', 'Has permanent thunderstorms', 'Is made entirely of Redstone Ore']],
    ['Pale Garden', 'Home to Pale Oak trees, Creaking Hearts, and the Creaking mob at night', ['Spawns Giant Bees', 'Contains Underwater Monuments', 'Is found inside the Nether']],
    ['Cherry Grove', 'Generates pink Cherry Blossom trees with falling petal particles', ['Spawns Pink Creepers', 'Found only in the End', 'Contains Glowstone trees']],
    ['Mangrove Swamp', 'Generates Mud blocks, Mangrove roots, and warm Frogs', ['Generates Blue Ice spikes', 'Spawns Polar Bears', 'Has zero water blocks']],
    ['Ice Spikes', 'Features tall spires of Packed Ice across snowy plains', ['Melts when players walk on it', 'Spawns Blazes naturally', 'Contains Sandstone temples']],
    ['Soul Sand Valley', 'A Nether biome with blue Soul Fire, basalt fossils, and frequent Skeleton/Ghast spawns', ['An Overworld desert biome', 'Filled with Piglin Bastions only', 'Safe from all hostile mobs']],
    ['Crimson Forest', 'A red Nether biome populated by Piglins and Hoglins', ['Populated only by Endermen', 'Filled with regular Oak trees', 'Freezes all Lava blocks']],
    ['Warped Forest', 'A teal Nether biome where Endermen spawn frequently and Hoglins flee', ['Spawns Blazes everywhere', 'Contains Water rivers', 'Spawns Ender Dragons']],
    ['Basalt Deltas', 'A volcanic Nether biome with ash particles, magma cubes, and jagged basalt columns', ['A peaceful Overworld island', 'Made of Prismarine', 'Contains Coral Reefs']],
    ['Lush Caves', 'An underground biome featuring Glow Berries, Moss, Clay pools, and Axolotls', ['Spawns Wardens only', 'Has zero light sources', 'Is located above Y=200']],
    ['Dripstone Caves', 'An underground biome filled with Pointed Dripstone stalagmites and huge Copper veins', ['Generates only in the End', 'Turns Water into Lava', 'Contains Ancient Cities']],
    ['Stony Peaks', 'A high mountain biome rich in exposed Coal, Iron, and Calcite strips', ['Underwater ocean trench', 'Nether lava sea', 'Swamp hut island']],
  ];
  for (const [biome, fact, wrong] of BIOMES) {
    candidates.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `What distinguishes the ${biome} biome in Minecraft?`,
      correct: fact,
      distractors: wrong,
      explanation: `${biome}: ${fact}.`,
    });
    candidates.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `Which biome matches this description: "${fact}"?`,
      correct: biome,
      distractors: BIOMES.map((b) => b[0]).filter((name) => name !== biome),
      explanation: `That describes the ${biome} biome.`,
    });
  }

  // Netherite / Armor / Tool Durability & Upgrade Facts (Normal)
  const GEAR_TIERS: Array<{ tier: string; swordDmg: string; pickUses: string; armorToughness: string }> = [
    { tier: 'Wooden', swordDmg: '4', pickUses: '59', armorToughness: '0' },
    { tier: 'Stone', swordDmg: '5', pickUses: '131', armorToughness: '0' },
    { tier: 'Iron', swordDmg: '6', pickUses: '250', armorToughness: '0' },
    { tier: 'Golden', swordDmg: '4', pickUses: '32', armorToughness: '0' },
    { tier: 'Diamond', swordDmg: '7', pickUses: '1,561', armorToughness: '2 per piece' },
    { tier: 'Netherite', swordDmg: '8', pickUses: '2,031', armorToughness: '3 per piece' },
  ];
  for (const g of GEAR_TIERS) {
    candidates.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `How much base attack damage does a ${g.tier} Sword deal per normal hit in Java Edition?`,
      correct: `${g.swordDmg} damage`,
      distractors: ['3 damage', '4 damage', '5 damage', '6 damage', '7 damage', '8 damage', '10 damage'].filter(
        (d) => d !== `${g.swordDmg} damage`
      ),
      explanation: `A ${g.tier} Sword deals ${g.swordDmg} base melee damage.`,
    });
    candidates.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `What is the base durability (number of uses) of a ${g.tier} Pickaxe?`,
      correct: `${g.pickUses} uses`,
      distractors: ['32 uses', '59 uses', '131 uses', '250 uses', '1,561 uses', '2,031 uses'].filter(
        (u) => u !== `${g.pickUses} uses`
      ),
      explanation: `An unenchanted ${g.tier} Pickaxe has ${g.pickUses} durability.`,
    });
  }

  // If Normal needs more distinct questions to hit 500, add Anvil/Enchanting/Redstone-intro/Mob-interaction scenarios!
  const REDSTONE_INTRO: Array<[string, string, string[], string]> = [
    ['Redstone Repeater', 'Refreshes signal strength back to 15 and adds 1–4 redstone ticks of delay', ['Halves signal strength', 'Moves items between chests', 'Detects daylight'], 'Repeaters boost signals back to 15 and act as one-way diodes with adjustable delay.'],
    ['Observer', 'Emits a brief Redstone pulse when the block directly in front of its face changes state', ['Pushes up to 12 blocks', 'Pulls items out of chests', 'Measures container fullness'], 'Observers watch the block in front of their face and pulse behind.'],
    ['Hopper', 'Collects dropped items above it and transfers items into adjacent containers', ['Smelts ores automatically', 'Shoots arrows like a bow', 'Breaks stone blocks'], 'Hoppers feed and drain containers automatically.'],
    ['Dropper', 'Ejects items as pickups or pushes them directly into an adjacent container', ['Fires arrows and shoots Water Buckets', 'Pulls blocks backward', 'Creates light'], 'Droppers eject items gently or insert them into inventories, unlike Dispensers.'],
    ['Dispenser', 'Activates functional items like Arrows, Water Buckets, Flint & Steel, and TNT when powered', ['Always drops Arrows as collectible items', 'Transfers items silently into chests', 'Measures light levels'], 'Dispensers use items functionally rather than merely dropping them.'],
    ['Piston', 'Pushes up to 12 blocks forward when powered, leaving them there when unpowered', ['Pulls blocks back when unpowered', 'Pushes unlimited blocks', 'Breaks Bedrock'], 'Regular Pistons push blocks forward without pulling them back.'],
    ['Sticky Piston', 'Pushes blocks forward and pulls the attached front block back when unpowered', ['Pushes all 12 blocks back when unpowered', 'Sticks players permanently', 'Emits signal strength 15'], 'Sticky Pistons pull back the single block touching their sticky face.'],
    ['Daylight Detector', 'Outputs Redstone signal strength based on sky sunlight (or inverted for moonlight)', ['Measures torch light indoors', 'Detects nearby players', 'Triggers explosions'], 'Right-clicking a Daylight Detector inverts it to detect night.'],
    ['Note Block', 'Plays a musical note whose instrument depends on the block directly beneath it', ['Plays random discs', 'Needs a Chest underneath', 'Silences all nearby mobs'], 'Different blocks below a Note Block change its instrument (e.g., Wood=Bass, Emerald=Bit).'],
    ['Tripwire Hook', 'Outputs a Redstone signal when an entity walks through connected String between two hooks', ['Pulls minecarts backward', 'Fires grappling hooks', 'Tames wolves'], 'Two Tripwire Hooks linked by up to 40 blocks of String form a tripwire sensor.'],
  ];
  for (const [comp, fn, wrong, exp] of REDSTONE_INTRO) {
    candidates.push({
      difficulty: 'normal',
      category: 'Mechanics',
      prompt: `What is the primary function of a ${comp} in Minecraft?`,
      correct: fn,
      distractors: wrong,
      explanation: exp,
    });
    candidates.push({
      difficulty: 'normal',
      category: 'Mechanics',
      prompt: `Which Redstone component matches this behavior: "${fn}"?`,
      correct: comp,
      distractors: REDSTONE_INTRO.map((x) => x[0]).filter((c) => c !== comp),
      explanation: `${comp}: ${exp}`,
    });
  }

  // Note Block Instruments (Normal)
  const NOTE_INSTRUMENTS: Array<[string, string]> = [
    ['Gold Block', 'Bell'],
    ['Clay Block', 'Flute'],
    ['Packed Ice', 'Chime'],
    ['Wool', 'Guitar'],
    ['Bone Block', 'Xylophone'],
    ['Iron Block', 'Iron Xylophone'],
    ['Soul Sand', 'Cow Bell'],
    ['Pumpkin', 'Didgeridoo'],
    ['Emerald Block', 'Bit (8-bit synth)'],
    ['Hay Bale', 'Banjo'],
    ['Glowstone', 'Pling (Electric Piano)'],
    ['Sand / Gravel', 'Snare Drum'],
    ['Glass', 'Clicks and Sticks'],
    ['Stone / Cobblestone', 'Bass Drum'],
    ['Wooden Planks / Logs', 'Bass'],
  ];
  for (const [block, inst] of NOTE_INSTRUMENTS) {
    candidates.push({
      difficulty: 'normal',
      category: 'Mechanics',
      prompt: `Which instrument does a Note Block play when placed directly on top of ${block}?`,
      correct: inst,
      distractors: NOTE_INSTRUMENTS.map((n) => n[1]).filter((i) => i !== inst),
      explanation: `Placing a Note Block on ${block} sets its instrument to ${inst}.`,
    });
    candidates.push({
      difficulty: 'normal',
      category: 'Mechanics',
      prompt: `Which block must sit beneath a Note Block to produce the "${inst}" instrument sound?`,
      correct: block,
      distractors: NOTE_INSTRUMENTS.map((n) => n[0]).filter((b) => b !== block),
      explanation: `${block} beneath a Note Block produces the ${inst} sound.`,
    });
  }

  // Fill remaining Normal slots with clean, distinct Armor Trim / Advancement / Enchantment combo & Nether/End facts
  const EXTRA_NORMAL_ITEMS: Array<[QuestionCategory, string, string, string[], string]> = [
    ['Survival', 'Which mob drops the Phantom Membrane used to repair Elytra?', 'Phantom', ['Bat', 'Endermite', 'Vex'], 'Phantoms spawn when you haven\'t slept for 3+ in-game days and drop Phantom Membranes.'],
    ['Survival', 'Which item repairs damaged Elytra on an Anvil (aside from Mending or another Elytra)?', 'Phantom Membrane', ['Leather', 'Feather', 'Shulker Shell'], 'Phantom Membranes restore Elytra durability on an Anvil.'],
    ['Nether & End', 'Which Nether mob becomes angry if you mine Nether Gold Ore or open a chest near it?', 'Piglin', ['Zombified Piglin', 'Strider', 'Magma Cube'], 'Piglins guard chests and gold ores, turning hostile even if you wear Gold armor.'],
    ['Nether & End', 'Which passive Nether mob can you ride across lava oceans using a Warped Fungus on a Stick?', 'Strider', ['Hoglin', 'Magma Cube', 'Ghast'], 'Striders walk safely on lava and are steered with a Warped Fungus on a Stick.'],
    ['Survival', 'How do you immediately clear Mining Fatigue III inflicted by an Elder Guardian?', 'Drink a Milk Bucket', ['Eat a Golden Carrot', 'Stand near a Torch', 'Use a Water Bucket'], 'Milk clears Mining Fatigue III immediately.'],
    ['Survival', 'What happens when a Villager is struck by lightning?', 'It transforms into a Witch', ['It turns into an Evoker', 'It becomes a Pillager', 'It turns into a Zombie'], 'Lightning converts Villagers into Witches (and Pigs into Zombified Piglins).'],
    ['Survival', 'What happens when a Pig is struck by lightning?', 'It transforms into a Zombified Piglin', ['It turns into a Hoglin', 'It drops Cooked Porkchop', 'It becomes a Ravager'], 'Lightning turns Pigs into Zombified Piglins.'],
    ['Survival', 'What happens when a Red Mooshroom is struck by lightning?', 'It turns into a Brown Mooshroom', ['It turns into a regular Cow', 'It explodes', 'It turns into a Ravager'], 'Lightning toggles Red Mooshrooms to Brown Mooshrooms (which make Suspicious Stew when fed flowers).'],
    ['Enchanting', 'Which enchantment lets you mine an Ice block and collect the actual Ice block instead of turning it to water?', 'Silk Touch', ['Frost Walker', 'Fortune III', 'Efficiency V'], 'Silk Touch preserves Ice, Glass, Glowstone, and Stone intact.'],
    ['Survival', 'Which item must you throw at an Allay to make it collect matching dropped items for you?', 'Any sample of the item you want it to collect', ['Bone', 'Amethyst Shard', 'Wheat'], 'Handing an Allay an item assigns it to gather matching dropped items and bring them to you or a Note Block.'],
    ['Survival', 'How do you duplicate an Allay?', 'Play a Jukebox nearby and give the Allay an Amethyst Shard while it dances', ['Feed two Allays Golden Apples', 'Give it a Diamond', 'Use a Totem of Undying'], 'Dancing Allays split into two when given an Amethyst Shard.'],
    ['Nether & End', 'What happens if you try to place a Water Bucket in the Nether?', 'The water immediately evaporates into steam', ['It turns into Obsidian', 'It creates Ice', 'It flows normally'], 'Water cannot exist outside Cauldrons in the Nether and evaporates instantly.'],
    ['Survival', 'Which tool breaks Cobwebs cleanly into String without needing Silk Touch?', 'Sword or Shears', ['Pickaxe', 'Shovel', 'Hoe'], 'Swords drop String from Cobwebs; Shears drop the Cobweb block itself.'],
    ['Survival', 'Which block is crafted from 9 Dried Kelp and is a renewable Furnace fuel?', 'Dried Kelp Block', ['Hay Bale', 'Sea Pickle', 'Sponge'], 'Dried Kelp Blocks smelt 20 items each and craft from 9 Dried Kelp.'],
    ['Survival', 'How do you dry a Wet Sponge back into a usable dry Sponge?', 'Smelt it in a Furnace or place it in the Nether', ['Leave it in sunlight', 'Hit it with a Torch', 'Craft it with Sand'], 'Wet Sponges dry instantly when placed in the Nether or smelted in a Furnace.'],
    ['Survival', 'Which item can you feed a Dolphin to make it lead you toward a Shipwreck or Underwater Ruin?', 'Raw Cod or Raw Salmon', ['Kelp', 'Sea Pickle', 'Tropical Fish'], 'Feeding Cod or Salmon to a Dolphin guides you to nearby ocean treasure structures.'],
    ['Survival', 'What is the main use of a Spyglass crafted from 1 Amethyst Shard and 2 Copper Ingots?', 'Zooming your camera view onto distant locations', ['Locating Diamonds underground', 'Lighting fires from afar', 'Deflecting arrows'], 'Spyglasses act as a handheld telescope for scouting far terrain.'],
    ['Mechanics', 'Which block attracts lightning strikes within a 128-block radius (Java) to protect wooden roofs?', 'Lightning Rod', ['Copper Block', 'Iron Bars', 'Beacon'], 'Lightning Rods redirect nearby lightning bolts safely onto themselves and emit a 15-strength Redstone pulse.'],
    ['Survival', 'What happens if you name a Sheep "jeb_" using a Name Tag?', 'Its wool cycles smoothly through all rainbow colors', ['It drops 10 wool per shear', 'It flies upward', 'It turns hostile'], 'The classic "jeb_" easter egg cycles a Sheep\'s visible wool color (though it still shears its original base color).'],
    ['Survival', 'What happens if you name almost any mob "Dinnerbone" or "Grumm"?', 'The mob renders completely upside down', ['It shrinks to baby size', 'It becomes invisible', 'It glows gold'], 'Naming a mob Dinnerbone or Grumm flips its model upside down.'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of EXTRA_NORMAL_ITEMS) {
    candidates.push({ difficulty: 'normal', category: cat, prompt, correct, distractors, explanation });
  }

  // Generate systematic enchanting / brewing / crafting-grid count questions so Normal reaches 500 cleanly without repetition
  const XP_TABLE_SLOTS = [
    { bookshelves: 0, maxLevel: '8', distractors: ['15', '20', '30'] },
    { bookshelves: 3, maxLevel: '12', distractors: ['8', '20', '30'] },
    { bookshelves: 6, maxLevel: '16', distractors: ['10', '24', '30'] },
    { bookshelves: 9, maxLevel: '20', distractors: ['14', '26', '30'] },
    { bookshelves: 12, maxLevel: '24', distractors: ['16', '28', '30'] },
    { bookshelves: 15, maxLevel: '30', distractors: ['24', '32', '40'] },
  ];
  for (const x of XP_TABLE_SLOTS) {
    candidates.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `What is the maximum Enchanting Table level available when ${x.bookshelves} valid Bookshelves surround the table?`,
      correct: `Level ${x.maxLevel}`,
      distractors: x.distractors.map((d) => `Level ${d}`),
      explanation: `Each valid Bookshelf boosts max enchanting level by roughly 1–2 levels, reaching Level ${x.maxLevel} at ${x.bookshelves} shelves.`,
    });
  }

  // Beacon Effects per Pyramid Tier
  const BEACON_TIERS: Array<[string, string, string]> = [
    ['Tier 1 (1 layer, 9 blocks)', 'Speed I or Haste I', 'Resistance II'],
    ['Tier 2 (2 layers, 34 blocks)', 'Resistance I or Jump Boost I', 'Strength II'],
    ['Tier 3 (3 layers, 83 blocks)', 'Strength I', 'Regeneration II'],
    ['Tier 4 (4 layers, 164 blocks)', 'Regeneration I (Secondary Power) or Level II Primary', 'Water Breathing'],
  ];
  for (const [tier, unlocked, wrong] of BEACON_TIERS) {
    candidates.push({
      difficulty: 'normal',
      category: 'Mechanics',
      prompt: `What Beacon power unlocks specifically upon reaching ${tier}?`,
      correct: unlocked,
      distractors: [wrong, 'Night Vision', 'Fire Resistance'],
      explanation: `${tier} unlocks ${unlocked} on the Beacon UI.`,
    });
  }

  // Armor trims / Smithing Templates locations
  const TRIMS: Array<[string, string]> = [
    ['Silence Armor Trim', 'Ancient City'],
    ['Ward Armor Trim', 'Ancient City'],
    ['Snout Armor Trim', 'Bastion Remnant'],
    ['Rib Armor Trim', 'Nether Fortress'],
    ['Spire Armor Trim', 'End City'],
    ['Tide Armor Trim', 'Ocean Monument (dropped by Elder Guardian)'],
    ['Vex Armor Trim', 'Woodland Mansion'],
    ['Coast Armor Trim', 'Shipwreck'],
    ['Dune Armor Trim', 'Desert Pyramid'],
    ['Wild Armor Trim', 'Jungle Pyramid'],
    ['Sentry Armor Trim', 'Pillager Outpost'],
    ['Eye Armor Trim', 'Stronghold'],
    ['Flow Armor Trim', 'Trial Chambers'],
    ['Bolt Armor Trim', 'Trial Chambers'],
    ['Wayfinder Armor Trim', 'Trail Ruins'],
  ];
  for (const [trim, loc] of TRIMS) {
    candidates.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `In which structure do you find the ${trim} Smithing Template?`,
      correct: loc,
      distractors: TRIMS.map((t) => t[1]).filter((l) => l !== loc),
      explanation: `The ${trim} spawns inside ${loc} loot or boss drops.`,
    });
  }

  // Additional Normal crafting / mob breeding / smelting pairs to ensure >= 500 distinct items
  const BREED_ITEMS: Array<[string, string]> = [
    ['Rabbit', 'Dandelion, Carrot, or Golden Carrot'],
    ['Turtle', 'Seagrass'],
    ['Panda', 'Bamboo'],
    ['Fox', 'Sweet Berries or Glow Berries'],
    ['Frog', 'Slimeball'],
    ['Sniffer', 'Torchflower Seeds'],
    ['Armadillo', 'Spider Eye'],
    ['Camel', 'Cactus'],
    ['Llama', 'Hay Bale'],
    ['Strider', 'Warped Fungus'],
    ['Hoglin', 'Crimson Fungus'],
    ['Goat', 'Wheat'],
    ['Mooshroom', 'Wheat'],
    ['Ocelot', 'Raw Cod or Raw Salmon'],
  ];
  for (const [mob, food] of BREED_ITEMS) {
    candidates.push({
      difficulty: 'normal',
      category: 'Mobs',
      prompt: `Which food item is used to breed two ${mob}s?`,
      correct: food,
      distractors: BREED_ITEMS.map((b) => b[1]).filter((f) => f !== food),
      explanation: `Feeding ${food} to two ${mob}s puts them into Love Mode.`,
    });
    candidates.push({
      difficulty: 'normal',
      category: 'Mobs',
      prompt: `Which mob breeds specifically when fed ${food}?`,
      correct: mob,
      distractors: BREED_ITEMS.map((b) => b[0]).filter((m) => m !== mob),
      explanation: `${mob}s are bred using ${food}.`,
    });
  }

  // Add item-to-enchant compatibility matrix (Normal) to comfortably surpass 500
  const COMPAT_ITEMS: Array<{ gear: string; validEnchant: string; invalidEnchants: string[] }> = [
    { gear: 'Shield', validEnchant: 'Unbreaking & Mending (via Anvil)', invalidEnchants: ['Protection IV', 'Thorns III', 'Knockback II'] },
    { gear: 'Elytra', validEnchant: 'Unbreaking III & Mending', invalidEnchants: ['Feather Falling IV', 'Protection IV', 'Frost Walker II'] },
    { gear: 'Shears', validEnchant: 'Efficiency, Silk Touch, Unbreaking, Mending', invalidEnchants: ['Fortune III', 'Sharpness V', 'Looting III'] },
    { gear: 'Flint and Steel', validEnchant: 'Unbreaking & Mending', invalidEnchants: ['Fire Aspect II', 'Flame', 'Efficiency V'] },
    { gear: 'Fishing Rod', validEnchant: 'Luck of the Sea & Lure', invalidEnchants: ['Loyalty III', 'Riptide III', 'Knockback II'] },
    { gear: 'Brush', validEnchant: 'Unbreaking & Mending', invalidEnchants: ['Silk Touch', 'Fortune III', 'Efficiency V'] },
    { gear: 'Carrot on a Stick', validEnchant: 'Unbreaking & Mending', invalidEnchants: ['Lure III', 'Sharpness V', 'Quick Charge III'] },
    { gear: 'Compass', validEnchant: 'Curse of Vanishing', invalidEnchants: ['Mending', 'Unbreaking III', 'Efficiency V'] },
    { gear: 'Carved Pumpkin', validEnchant: 'Curse of Binding & Curse of Vanishing', invalidEnchants: ['Protection IV', 'Respiration III', 'Thorns III'] },
  ];
  for (const ci of COMPAT_ITEMS) {
    candidates.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `Which enchantment(s) can legally be applied to a ${ci.gear} in Survival?`,
      correct: ci.validEnchant,
      distractors: ci.invalidEnchants,
      explanation: `${ci.gear} accepts ${ci.validEnchant}.`,
    });
  }

  // Additional Normal Nether/End/Survival questions (block interactions, ore/tool, food/smelting)
  const NORMAL_INTERACTIONS: Array<[QuestionCategory, string, string, string[], string]> = [
    ['Survival', 'Which fruit grows in the Outer End Islands and can be smelted into Popped Chorus Fruit for Purpur Blocks?', 'Chorus Fruit', ['Glow Berries', 'Sweet Berries', 'Melon Slice'], 'Smelting Chorus Fruit makes Popped Chorus Fruit, crafted 4-together into Purpur Blocks.'],
    ['Mechanics', 'What block is crafted using 8 Cobblestone and 1 Redstone Dust, and shoots arrows instead of dropping them?', 'Dispenser', ['Dropper', 'Observer', 'Comparator'], 'Dispensers require a Bow in their recipe (unlike Droppers).'],
    ['Mechanics', 'Which item sits in the center of a Dispenser crafting recipe to distinguish it from a Dropper?', 'Bow', ['Crossbow', 'Arrow', 'Piston'], 'A Dispenser recipe uses 7 Cobblestone + 1 Bow + 1 Redstone Dust.'],
    ['Mechanics', 'What items craft a Standard Piston?', '3 Planks + 4 Cobblestone + 1 Iron Ingot + 1 Redstone Dust', ['7 Cobblestone + 1 Slimeball + 1 Redstone', '4 Iron Ingots + 4 Planks + 1 Redstone', '3 Stone + 4 Iron + 2 Sticks'], 'Standard Pistons require 3 Wood Planks, 4 Cobblestone, 1 Iron Ingot, and 1 Redstone Dust.'],
    ['Mechanics', 'How do you turn a regular Piston into a Sticky Piston?', 'Craft 1 Piston with 1 Slimeball', ['Craft 1 Piston with 1 Honey Bottle', 'Smelt a Piston with Slime', 'Combine with Magma Cream'], '1 Piston + 1 Slimeball makes a Sticky Piston.'],
    ['Survival', 'Which food item crafted with a Bowl + Red Mushroom + Brown Mushroom + a Flower grants temporary potion effects?', 'Suspicious Stew', ['Rabbit Stew', 'Mushroom Stew', 'Beetroot Soup'], 'Adding a flower to Mushroom Stew creates Suspicious Stew with a flower-specific buff or debuff.'],
    ['Survival', 'What effect does Suspicious Stew made with an Oxeye Daisy grant?', 'Regeneration', ['Blindness', 'Poison', 'Jump Boost'], 'Oxeye Daisy stew grants ~7–8 seconds of Regeneration.'],
    ['Survival', 'What effect does Suspicious Stew made with a Dandelion or Blue Orchid grant?', 'Saturation (restores huge hunger & saturation)', ['Weakness', 'Fire Resistance', 'Night Vision'], 'Dandelion/Blue Orchid stew grants Saturation.'],
    ['Survival', 'What effect does Suspicious Stew made with a Wither Rose grant?', 'Wither (4–8 seconds)', ['Absorption', 'Resistance', 'Haste'], 'Wither Rose stew inflicts the Wither effect.'],
    ['Survival', 'What effect does Suspicious Stew made with an Allium grant?', 'Fire Resistance', ['Poison', 'Slowness', 'Regeneration'], 'Allium stew grants a brief burst of Fire Resistance.'],
    ['Survival', 'What effect does Suspicious Stew made with a Cornflower grant?', 'Jump Boost', ['Speed', 'Mining Fatigue', 'Saturation'], 'Cornflower stew grants Jump Boost.'],
    ['Survival', 'What effect does Suspicious Stew made with a Poppy or Torchflower grant?', 'Night Vision', ['Blindness', 'Strength', 'Levitation'], 'Poppy and Torchflower stews grant Night Vision.'],
    ['Survival', 'Which flower in Suspicious Stew inflicts Blindness?', 'Azure Bluet', ['Poppy', 'Cornflower', 'Allium'], 'Azure Bluet stew applies Blindness for a few seconds.'],
    ['Survival', 'Which flower in Suspicious Stew inflicts Poison?', 'Lily of the Valley', ['Dandelion', 'Oxeye Daisy', 'Blue Orchid'], 'Lily of the Valley stew inflicts Poison.'],
    ['Survival', 'Which flower in Suspicious Stew inflicts Weakness?', 'Tulip (any color)', ['Poppy', 'Sunflower', 'Peony'], 'Any Tulip in Suspicious Stew gives Weakness.'],
    ['Mechanics', 'How many Blaze Powder charges does 1 Blaze Powder add to a Brewing Stand fuel bar?', '20 brewing operations', ['5 operations', '10 operations', '64 operations'], 'A single Blaze Powder provides 20 fuel points for brewing.'],
    ['Survival', 'What happens when a Creeper explodes inside Water?', 'It deals entity damage but destroys zero blocks', ['It destroys twice as many blocks', 'It cancels all damage', 'It turns water into Ice'], 'Explosions inside water (and lava) do not break surrounding blocks.'],
    ['Survival', 'How do you craft an Eye of Ender?', '1 Ender Pearl + 1 Blaze Powder', ['1 Ender Pearl + 1 Ghast Tear', '1 Diamond + 1 Blaze Rod', '1 Amethyst + 1 Ender Pearl'], 'Combining an Ender Pearl with Blaze Powder makes an Eye of Ender.'],
    ['Survival', 'What happens if you throw an Eye of Ender in the Overworld?', 'It flies toward the nearest Stronghold and has a chance to drop or shatter', ['It teleports you like an Ender Pearl', 'It opens a Nether Portal', 'It destroys nearby blocks'], 'Eyes of Ender lead players to the nearest Stronghold.'],
    ['Survival', 'Which item prevents Endermen from becoming hostile even if you look directly at them?', 'Wearing a Carved Pumpkin on your head', ['Wearing a Turtle Shell', 'Holding a Torch', 'Crouching'], 'Wearing a Carved Pumpkin blocks Enderman aggro from eye contact.'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of NORMAL_INTERACTIONS) {
    candidates.push({ difficulty: 'normal', category: cat, prompt, correct, distractors, explanation });
  }

  // Add remaining Normal crafting & progression questions (Armor, Redstone blocks, Nether/End gear)
  const NORMAL_CRAFT_BLOCKS: Array<[string, string, string[], string]> = [
    ['Enchanting Table', '4 Obsidian + 2 Diamonds + 1 Book', ['4 Obsidian + 4 Diamonds + 1 Lectern', '6 Stone + 2 Emeralds + 1 Book', '8 Obsidian + 1 Nether Star'], 'An Enchanting Table uses 4 Obsidian, 2 Diamonds, and 1 Book.'],
    ['Anvil', '3 Iron Blocks + 4 Iron Ingots (31 Iron total)', ['4 Iron Blocks + 3 Iron Ingots', '9 Iron Blocks', '7 Iron Ingots + 2 Obsidian'], 'Crafting an Anvil requires 3 Iron Blocks + 4 Iron Ingots (31 Ingots total).'],
    ['Beacon', '1 Nether Star + 5 Glass + 3 Obsidian', ['1 Nether Star + 8 Diamond Blocks', '1 Ender Dragon Egg + 5 Glass + 3 Obsidian', '1 Nether Star + 8 Glass'], 'A Beacon requires 1 Nether Star, 5 Glass, and 3 Obsidian.'],
    ['End Crystal', '7 Glass + 1 Eye of Ender + 1 Ghast Tear', ['8 Glass + 1 Nether Star', '4 Obsidian + 4 Glass + 1 Ender Pearl', '6 Amethyst + 1 Eye of Ender'], 'End Crystals are crafted with 7 Glass, 1 Eye of Ender, and 1 Ghast Tear.'],
    ['Conduit', '8 Nautilus Shells + 1 Heart of the Sea', ['8 Prismarine + 1 Heart of the Sea', '8 Sea Lanterns + 1 Nether Star', '4 Nautilus Shells + 4 Prismarine + 1 Diamond'], 'A Conduit is crafted from 8 Nautilus Shells surrounding 1 Heart of the Sea.'],
    ['Brewing Stand', '3 Cobblestone + 1 Blaze Rod', ['3 Stone + 1 Blaze Powder', '3 Obsidian + 1 Blaze Rod', '6 Cobblestone + 1 Cauldron'], 'Brewing Stands take 3 Cobblestone (or Blackstone/Cobbled Deepslate) and 1 Blaze Rod.'],
    ['Hopper', '5 Iron Ingots + 1 Chest', ['7 Iron Ingots + 1 Barrel', '4 Iron Ingots + 1 Chest', '5 Iron Ingots + 1 Cauldron'], 'A Hopper is crafted from 5 Iron Ingots in a V-shape around 1 Chest.'],
    ['Repeater', '3 Stone + 2 Redstone Torches + 1 Redstone Dust', ['3 Cobblestone + 2 Torches + 1 Redstone', '3 Stone + 1 Redstone Torch + 2 Quartz', '4 Stone + 2 Redstone Blocks'], 'Repeaters require Stone (not Cobblestone), 2 Redstone Torches, and 1 Redstone Dust.'],
    ['Comparator', '3 Stone + 3 Redstone Torches + 1 Nether Quartz', ['3 Stone + 2 Redstone Torches + 1 Quartz', '3 Cobblestone + 3 Redstone Dust + 1 Diamond', '3 Stone + 1 Redstone Torch + 3 Quartz'], 'Comparators require 3 Stone, 3 Redstone Torches, and 1 Nether Quartz.'],
    ['Observer', '6 Cobblestone + 2 Redstone Dust + 1 Nether Quartz', ['6 Stone + 2 Redstone + 1 Diamond', '6 Cobblestone + 1 Redstone + 2 Quartz', '4 Cobblestone + 4 Redstone + 1 Glass'], 'Observers require 6 Cobblestone, 2 Redstone Dust, and 1 Nether Quartz.'],
    ['Daylight Detector', '3 Glass + 3 Nether Quartz + 3 Wooden Slabs', ['3 Glass + 3 Glowstone + 3 Stone Slabs', '6 Glass + 3 Redstone Dust', '3 Quartz + 3 Planks + 3 Redstone'], 'Daylight Detectors take 3 Glass, 3 Nether Quartz, and 3 Wooden Slabs.'],
    ['Respawn Anchor', '6 Crying Obsidian + 3 Glowstone Blocks', ['6 Obsidian + 3 Glowstone Dust', '8 Crying Obsidian + 1 Nether Star', '6 Crying Obsidian + 3 Redstone Blocks'], 'Respawn Anchors are crafted from 6 Crying Obsidian and 3 Glowstone Blocks.'],
    ['Lodestone', '8 Chiseled Stone Bricks + 1 Netherite Ingot', ['8 Obsidian + 1 Compass', '8 Stone Bricks + 1 Diamond', '8 Iron Blocks + 1 Netherite Scrap'], 'Lodestones require 8 Chiseled Stone Bricks and 1 Netherite Ingot.'],
    ['Turtle Shell (Helmet)', '5 Scutes', ['5 Prismarine Shards', '5 Turtle Eggs', '8 Scutes'], 'Baby Turtles drop Scutes when growing up; 5 Scutes craft a Turtle Shell helmet.'],
    ['Soul Campfire', '3 Logs + 3 Sticks + 1 Soul Sand or Soul Soil', ['3 Logs + 3 Coal + 1 Soul Sand', '3 Planks + 1 Blaze Powder + 1 Soul Sand', '6 Logs + 1 Ghast Tear'], 'Replacing Coal/Charcoal with Soul Sand or Soul Soil crafts a blue Soul Campfire.'],
    ['Lantern (Soul)', '8 Iron Nuggets + 1 Soul Torch', ['8 Iron Ingots + 1 Soul Torch', '8 Copper Ingots + 1 Glowstone', '8 Iron Nuggets + 1 Torch'], 'A Soul Torch surrounded by 8 Iron Nuggets crafts a Soul Lantern.'],
    ['Tinted Glass', '1 Glass Block + 4 Amethyst Shards', ['4 Glass + 1 Ink Sac', '1 Glass + 4 Coal', '4 Glass + 4 Obsidian'], 'Tinted Glass blocks light completely while remaining see-through, and breaks cleanly without Silk Touch.'],
    ['Spyglass', '1 Amethyst Shard + 2 Copper Ingots', ['2 Glass + 1 Iron Ingot', '1 Diamond + 2 Gold Ingots', '1 Amethyst Shard + 2 Iron Ingots'], 'Spyglasses use 1 Amethyst Shard and 2 Copper Ingots.'],
    ['Honey Block', '4 Honey Bottles', ['9 Honeycomb', '4 Honeycomb', '9 Honey Bottles'], '4 Honey Bottles craft 1 sticky Honey Block (returning 4 Glass Bottles).'],
    ['Slime Block', '9 Slimeballs', ['4 Slimeballs', '8 Slimeballs + 1 Piston', '4 Honey Bottles'], '9 Slimeballs craft 1 bouncy Slime Block.'],
  ];
  for (const [block, recipe, wrong, exp] of NORMAL_CRAFT_BLOCKS) {
    candidates.push({
      difficulty: 'normal',
      category: 'Mechanics',
      prompt: `What is the exact crafting recipe for a ${block}?`,
      correct: recipe,
      distractors: wrong,
      explanation: exp,
    });
    candidates.push({
      difficulty: 'normal',
      category: 'Mechanics',
      prompt: `Which functional block is crafted from ${recipe}?`,
      correct: block,
      distractors: NORMAL_CRAFT_BLOCKS.map((x) => x[0]).filter((b) => b !== block),
      explanation: `${recipe} crafts a ${block}.`,
    });
  }

  const EXTRA_NORMAL_BANK: Array<[QuestionCategory, string, string, string[], string]> = [
    ['Mechanics', 'What are the 4 oxidation states of Copper blocks in order from fresh to fully weathered?', 'Copper → Exposed → Weathered → Oxidized', ['Copper → Rusted → Green → Verdigris', 'Orange → Teal → Blue → Black', 'Fresh → Patina → Aged → Mossy'], 'Copper blocks age through Exposed, Weathered, and Oxidized states unless waxed with Honeycomb.'],
    ['Mechanics', 'Which item permanently freezes a Copper block at its current oxidation level when right-clicked?', 'Honeycomb', ['Slimeball', 'Beeswax Bottle', 'Glowstone Dust'], 'Waxing Copper with Honeycomb stops further oxidation; an Axe scrapes wax or oxidation off one step at a time.'],
    ['Mechanics', 'How do you scrape one layer of oxidation or wax off a Copper block without breaking it?', 'Right-click it with any Axe', ['Hit it with a Pickaxe', 'Wash it with a Water Bucket', 'Smelt it in a Furnace'], 'Axes peel off wax first, then reverse oxidation step by step.'],
    ['Mechanics', 'What happens when Lightning strikes an unwaxed Oxidized Copper block?', 'It cleans oxidation off the struck block and nearby Copper blocks', ['It melts into Gold', 'It turns into Bedrock', 'It explodes like TNT'], 'Lightning deoxidizes unwaxed Copper in a small radius around the strike.'],
    ['Survival', 'How do you duplicate a rare Smithing Template (like Silence or Netherite Upgrade) in Survival?', 'Surround 1 Template + 1 matching base block + 7 Diamonds in a Crafting Table', ['Combine 2 Templates on an Anvil', 'Smelt the Template with Netherite', 'Trade with a Toolsmith'], 'Duplicating any Smithing Template crafts 2 Templates using 7 Diamonds and 1 block (e.g., Netherrack or Deepslate).'],
    ['Survival', 'Which rare loot chest item turns a Netherite Upgrade Smithing Template from 1 into 2?', '7 Diamonds + 1 Netherrack + the original Template', ['7 Netherite Ingots + 1 Obsidian', '4 Gold Blocks + 4 Diamonds', '1 Nether Star + 7 Diamonds'], 'Netherite Upgrade templates duplicate using Netherrack and 7 Diamonds.'],
    ['Enchanting', 'What does the Flame enchantment do on a Bow?', 'Lights fired arrows on fire, igniting targets and TNT blocks', ['Makes arrows fly twice as fast', 'Shoots 3 arrows at once', 'Returns fired arrows to your quiver'], 'Flame ignites struck mobs and even lights unlit TNT or Campfires from afar.'],
    ['Enchanting', 'What does the Punch II enchantment do on a Bow?', 'Significantly increases the knockback dealt by fired arrows', ['Increases arrow damage by +10', 'Breaks enemy Shields instantly', 'Pierces through 4 enemies'], 'Punch is the Bow equivalent of Knockback on Swords.'],
    ['Enchanting', 'What does the Wind Burst enchantment do on a Mace?', 'Launches the wielder upward after a successful smash attack to chain aerial combos', ['Pulls enemies toward you', 'Pushes projectiles away permanently', 'Grants permanent Slow Falling'], 'Wind Burst pops you back into the air for repeated Mace smashes.'],
    ['Enchanting', 'What does the Breach enchantment do on a Mace?', 'Ignores a percentage of the target\'s Armor damage reduction', ['Increases mining speed on Stone', 'Breaks wooden doors automatically', 'Adds Fire damage'], 'Breach penetrates heavy armor, making it lethal against fully armored foes.'],
    ['Enchanting', 'What does the Curse of Binding do when applied to Armor or a Carved Pumpkin?', 'Prevents the item from being unequipped until it breaks or the player dies (in Survival)', ['Destroys the item on death', 'Deals damage while worn', 'Prevents repairing on an Anvil'], 'Curse of Binding locks gear into your armor slot!'],
    ['Enchanting', 'What does the Curse of Vanishing do when you die while holding or wearing the item?', 'The item vanishes permanently instead of dropping on the ground', ['It locks onto your hotbar', 'It teleports into an Ender Chest', 'It halves your XP on respawn'], 'Cursed of Vanishing gear disappears forever upon player death.'],
    ['Nether & End', 'Which Nether mob attacks players on sight even when wearing Gold Armor, and guards Bastion Remnants?', 'Piglin Brute', ['Regular Piglin', 'Zombified Piglin', 'Strider'], 'Piglin Brutes wield Golden Axes, hit brutally hard, and never care about Gold Armor or distractions.'],
    ['Nether & End', 'Which Nether mob turns hostile only if you provoke or hit one, causing the entire nearby group to swarm?', 'Zombified Piglin', ['Blaze', 'Magma Cube', 'Ghast'], 'Zombified Piglins remain neutral until one is attacked within their alert range.'],
    ['Nether & End', 'Which Nether plant item can repel Hoglins when placed nearby?', 'Warped Fungus', ['Crimson Fungus', 'Nether Wart', 'Shroomlight'], 'Hoglins fear Warped Fungi, Nether Portals, and Respawn Anchors and will flee from them.'],
    ['Nether & End', 'How can you breed two Hoglins safely in Survival?', 'Feed both Hoglins Crimson Fungus', ['Feed them Warped Fungus', 'Feed them Golden Carrots', 'Feed them Nether Wart'], 'Hoglins breed with Crimson Fungus (though they still attack players unless pacified/blocked).'],
    ['Nether & End', 'What happens if a Hoglin or Piglin enters the Overworld for more than 15 seconds?', 'They shiver and convert into a Zoglin or Zombified Piglin', ['They drop Gold and vanish', 'They gain Speed III', 'They return to the Nether'], 'Overworld air zombifies Hoglins into Zoglins and Piglins into Zombified Piglins.'],
    ['Survival', 'Which item must you hold or use inside an Ocean Monument to counter Mining Fatigue III without waiting 5 minutes?', 'Milk Buckets (multiple) or TNT + Slime/Dry Sponge door trick', ['Golden Apples', 'Potions of Water Breathing', 'Chorus Fruit'], 'Drinking Milk clears Elder Guardian Mining Fatigue instantly so you can mine normally.'],
    ['Survival', 'Which dropped boss item can ONLY be crafted into a Conduit alongside 8 Nautilus Shells?', 'Heart of the Sea', ['Elder Guardian Eye', 'Nether Star', 'Dragon Egg'], 'Hearts of the Sea are found in Buried Treasure chests located via Shipwreck maps.'],
    ['Survival', 'How do you locate a Buried Treasure chest reliably?', 'Follow a Buried Treasure Map found in Shipwrecks or Ocean Ruins', ['Use an Eye of Ender', 'Follow a Dolphin in Deep Frozen Ocean', 'Dig directly beneath every Lily Pad'], 'Standing directly over the red X on a Buried Treasure Map reveals a treasure chest just below Sand/Gravel.'],
    ['Mechanics', 'Which block breaks slowly with any pickaxe, cannot be pushed by pistons, and generates around Ancient City center frames?', 'Reinforced Deepslate', ['Obsidian', 'Crying Obsidian', 'Netherite Block'], 'Reinforced Deepslate takes ~82.5 seconds to break by hand/pickaxe and drops nothing even with Silk Touch.'],
    ['Mechanics', 'Which Sculk block spreads Sculk patches outward whenever a nearby mob dies and drops XP?', 'Sculk Catalyst', ['Sculk Sensor', 'Sculk Shrieker', 'Sculk Vein'], 'Sculk Catalysts capture XP from dying mobs nearby to grow new Sculk blocks, Sensors, and Shriekers.'],
    ['Mechanics', 'What happens if you break a Sculk Catalyst, Sculk Sensor, or Sculk Shrieker without Silk Touch?', 'It breaks and drops XP orbs instead of the block itself', ['It summons a Warden immediately', 'It explodes like TNT', 'It drops Echo Shards'], 'Use Silk Touch to harvest Sculk blocks cleanly.'],
    ['Mechanics', 'Which block emits redstone pulses ONLY in sync with a specific vibration frequency chosen by an adjacent Lectern?', 'Calibrated Sculk Sensor', ['Standard Sculk Sensor', 'Daylight Detector', 'Target Block'], 'A Calibrated Sculk Sensor (crafted with 1 Sculk Sensor + 3 Amethyst Shards) filters vibrations based on side-input Comparator strength.'],
    ['Mechanics', 'What does the 1.21 Crafter block do when powered by a Redstone pulse?', 'Automatically crafts the item currently arranged in its 3×3 grid and ejects it', ['Smelts ores wirelessly', 'Repairs broken tools', 'Duplicates Diamonds'], 'The Crafter enables fully automated Redstone crafting factories.'],
    ['Survival', 'Which potion or food effect do Totems of Undying NOT protect you against?', 'Falling into the Void below Y=-64 (or /kill)', ['Creeper blasts', 'Lava drowning', 'Warden Sonic Boom'], 'Void damage and /kill bypass Totems of Undying.'],
    ['Villagers', 'How do you reset and reroll a Novice Villager\'s first trades before trading with them?', 'Break and re-place their claimed workstation block (with no trades locked yet)', ['Hit the Villager gently', 'Wait 3 in-game days', 'Feed them Bread'], 'Once you complete even 1 trade with a Villager, their profession and trades lock permanently!'],
    ['Villagers', 'Which event triggers an Iron Golem to spawn naturally inside a Village?', 'Gossiping or panicking Villagers (e.g., 3+ Villagers frightened by a Zombie or sleeping/working together)', ['Placing 10 Torches around a Bell', 'Planting 20 Wheat crops', 'Throwing Emeralds on the ground'], 'Villagers spawn Iron Golems when enough Villagers with beds gossip or experience panic.'],
    ['Villagers', 'What item triggers a Pillager Raid when you enter a Village (1.21+)?', 'Drinking an Ominous Bottle to receive Raid Omen near a Village', ['Stealing wheat from a Farmer', 'Breaking a Village Bell', 'Trading with a Nitwit'], 'Modern 1.21 separates Bad Omen from Ominous Bottles into Raid Omen (Villages) and Trial Omen (Trial Chambers).'],
    ['Villagers', 'What does a green-coated Nitwit Villager trade?', 'Nothing — Nitwits cannot take a job or trade', ['Rare Enchanted Books only', 'Saddles and Name Tags', 'Netherite Scraps'], 'Nitwits wear green robes, wake up late, and never claim workstations.'],
    ['Survival', 'Which light-emitting underground berries heal hunger AND light up Lush Caves?', 'Glow Berries', ['Sweet Berries', 'Chorus Fruit', 'Golden Apples'], 'Glow Berries grow on Cave Vines and double as bone-mealable hanging lanterns.'],
    ['Survival', 'Which Nether light block grows inside Crimson and Warped huge fungi trees?', 'Shroomlight', ['Glowstone', 'Sea Lantern', 'Froglight'], 'Shroomlights emit light level 15 and break fastest with a Hoe.'],
    ['Survival', 'How do you obtain Froglights (Ochre, Verdant, and Pearlescent) in Survival?', 'Have a Frog eat the smallest size of Magma Cube', ['Smelt Frogspawn in a Blast Furnace', 'Feed Glowstone Dust to a Frog', 'Breed two Axolotls near Lava'], 'Temperate (orange), Cold (green), and Warm (white) Frogs produce Ochre, Verdant, and Pearlescent Froglights respectively from tiny Magma Cubes!'],
    ['Survival', 'What happens when a Tadpole grows up into an adult Frog?', 'Its color variant depends on the temperature of the biome where it matured', ['It is always green', 'It turns into an Axolotl', 'It depends on its parents\' names'], 'Maturing Tadpoles in Warm, Temperate, or Cold biomes determines Frog color!'],
    ['Mechanics', 'Which block emits a brief Redstone signal whose strength depends on how close an Arrow or Trident hit the center?', 'Target Block', ['Observer', 'Note Block', 'Copper Bulb'], 'Target Blocks output 1–15 signal strength depending on projectile accuracy and craft from 1 Hay Bale + 4 Redstone Dust.'],
    ['Mechanics', 'How does a Copper Bulb behave when toggled by Redstone pulses?', 'It acts as a 1-block T-Flip-Flop (staying lit or unlit across pulses) and can be read by a Comparator', ['It burns out after 8 pulses', 'It breaks into Copper Dust', 'It only lights while powered continuously'], 'Copper Bulbs toggle on rising Redstone edges and emit signal strength 15 via a Comparator when lit!'],
    ['Survival', 'Which block must sit above a Dripstone Block to slowly grow new Pointed Dripstone stalactites below?', 'A Dripstone Block with a Water Source block directly above it', ['A Mud block with Lava above', 'Any Stone block in sunlight', 'Obsidian with Ice above'], 'Water above a Dripstone Block causes hanging Pointed Dripstone below to slowly elongate.'],
    ['Survival', 'Which rare underwater structure contains Suspicious Sand holding Sniffer Eggs?', 'Ocean Ruins', ['Ocean Monument', 'Shipwreck', 'Coral Reef'], 'Brushing Suspicious Sand in Warm Ocean Ruins yields Sniffer Eggs and Pottery Sherds!'],
    ['Survival', 'What tool is crafted from 1 Feather + 1 Copper Ingot + 1 Stick to excavate Suspicious Sand and Gravel?', 'Brush', ['Chisel', 'Trowel', 'Small Shovel'], 'Holding right-click with a Brush carefully uncovers hidden artifacts without breaking Suspicious blocks.'],
    ['Nether & End', 'Which ancient blast-resistant Nether ore smelts into Netherite Scrap?', 'Ancient Debris', ['Gilded Blackstone', 'Basalt', 'Crying Obsidian'], 'Ancient Debris is blast-resistant and smelts into Netherite Scrap; 4 Scraps + 4 Gold Ingots = 1 Netherite Ingot.'],
    ['Nether & End', 'How many Netherite Scraps and Gold Ingots craft 1 Netherite Ingot?', '4 Netherite Scraps + 4 Gold Ingots', ['4 Ancient Debris + 4 Diamonds', '8 Netherite Scraps + 1 Gold Ingot', '2 Netherite Scraps + 6 Gold Ingots'], 'Each Netherite Ingot uses 4 Netherite Scraps and 4 Gold Ingots in any arrangement.'],
    ['Enchanting', 'What does Fortune III do when used to mine Coal, Diamond, Emerald, Lapis, or Redstone Ore?', 'Increases the number of dropped gems/dust/coal (e.g., up to 4 Diamonds per ore)', ['Smelts Raw Iron into Iron Ingots instantly', 'Keeps the ore block intact', 'Repairs your pickaxe'], 'Fortune III multiplies gem/raw ore drops—averaging 2.2× for Diamonds/Iron/Gold/Copper!'],
    ['Enchanting', 'Does Fortune III increase drops on Iron, Gold, and Copper Ores in modern Minecraft (1.17+)?', 'Yes — they now drop Raw Iron, Raw Gold, and Raw Copper, which Fortune III multiplies', ['No — ores always drop 1 block', 'Only on Gold Ore in Badlands', 'Only when combined with Silk Touch'], 'Since 1.17, metallic ores drop Raw ore items so Fortune works on them too!'],
    ['Enchanting', 'What does Fortune III guarantee when breaking Gravel?', '100% chance for Gravel to drop Flint instead of Gravel', ['Drops Glowstone Dust', 'Drops Iron Nuggets', 'Turns Gravel into Sand'], 'Fortune III boosts Flint drop probability from 10% up to 100%!'],
    ['Survival', 'Which armor material is the ONLY gear that does NOT burn away if dropped into Fire or Lava?', 'Netherite (armor, tools, weapons, ingots, and Ancient Debris)', ['Diamond', 'Gold', 'Emerald'], 'Netherite items float safely on top of Lava instead of burning!'],
    ['Survival', 'What happens when a regular Skeleton stays inside Powder Snow for several seconds?', 'It freezes and converts into a Stray (shooting Slowness arrows)', ['It melts the Powder Snow', 'It turns into a Wither Skeleton', 'It shatters immediately'], 'Skeletons trapped in Powder Snow transform into Strays!'],
    ['Survival', 'What happens when a Zombie stays submerged underwater for 30+ seconds?', 'It converts into a Drowned', ['It dies of drowning', 'It turns into a Husk', 'It drops a Trident immediately'], 'Zombies transform into Drowned underwater (and Husks transform into Zombies first, then Drowned).'],
    ['Survival', 'Which desert Zombie variant does NOT burn in daylight and inflicts Hunger on hit?', 'Husk', ['Stray', 'Bogged', 'Drowned'], 'Husks spawn in Deserts and inflict Hunger when they melee you.'],
    ['Survival', 'Which swamp Skeleton variant shoots Poison arrows and has mushrooms growing on its bones?', 'Bogged', ['Stray', 'Wither Skeleton', 'Drowned'], 'Bogged skeletons spawn in Swamps, Mangrove Swamps, and Trial Chambers.'],
    ['Survival', 'How can a Brown Mooshroom be obtained in Survival Minecraft?', 'Strike a Red Mooshroom with Lightning (or breed two Red Mooshrooms with 1/1024 luck)', ['Feed a Cow a Brown Mushroom', 'Shear a Red Mooshroom at night', 'Throw Poison at a Mooshroom'], 'A Red Mooshroom converts to Brown via Lightning (e.g., Channeling Trident in a storm) or a 1/1024 breeding mutation.'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of EXTRA_NORMAL_BANK) {
    candidates.push({
      difficulty: 'normal',
      category: cat,
      prompt: prompt.replace('Wait—', '').replace('Wait: ', ''),
      correct,
      distractors,
      explanation,
    });
  }

  // Normal Enchanting Level Roman Numerals & Smelting / Fuel comparisons to pass 500 cleanly
  const NORMAL_SMITHING_AND_CRAFT: Array<[string, string, string[]]> = [
    ['Compass', '4 Iron Ingots + 1 Redstone Dust', ['4 Gold Ingots + 1 Redstone', '8 Iron + 1 Diamond', '4 Copper + 1 Amethyst']],
    ['Recovery Compass', '8 Echo Shards + 1 Compass', ['8 Amethyst Shards + 1 Compass', '4 Echo Shards + 4 Diamonds + 1 Compass', '8 Ender Pearls + 1 Clock']],
    ['Lead', '4 String + 1 Slimeball', ['6 String + 2 Leather', '4 Leather + 1 Iron Ingot', '8 String']],
    ['Name Tag', 'Cannot be crafted (obtained via Fishing, Librarian Villagers, or Dungeon chests)', ['4 Paper + 2 Iron Nuggets', '1 String + 1 Paper + 1 Gold Ingot', '3 Iron + 1 Leather']],
    ['Saddle', 'Cannot be crafted (obtained from Chests, Fishing, Raid Ravagers, or Leatherworker Villagers)', ['5 Leather + 1 Iron Ingot', '6 Leather + 2 Iron Nuggets', '4 Leather + 1 String']],
    ['Horse Armor (Diamond)', 'Cannot be crafted (found only in structure loot chests)', ['7 Diamonds', '5 Diamonds + 1 Saddle', '6 Diamonds + 2 Leather']],
    ['Leather Horse Armor', '7 Leather in an H-like shape (same as Leggings)', ['5 Leather', '8 Leather', '4 Leather + 2 Iron']],
    ['Wolf Armor', '6 Armadillo Scutes', ['5 Turtle Scutes', '6 Leather + 1 Iron Ingot', '4 Iron Ingots + 2 String']],
    ['Chainmail Armor', 'Cannot be crafted in Survival (obtained from Villagers, mobs, or chests)', ['Iron Nuggets', 'Chains + Iron Ingots', 'Iron Bars']],
    ['Mace', '1 Heavy Core + 1 Breeze Rod', ['1 Netherite Block + 1 Blaze Rod', '2 Iron Blocks + 1 Stick', '1 Heavy Core + 1 End Rod']],
    ['Trial Key', 'Rewarded by completing non-ominous Trial Spawners in Trial Chambers', ['Crafted from 4 Copper Ingots + 1 Gold', 'Dropped by the Wither', 'Fished in Deep Oceans']],
    ['Ominous Trial Key', 'Rewarded by completing Ominous Trial Spawners (while under Trial Omen)', ['Crafted from 1 Trial Key + 1 Diamond', 'Dropped by Elder Guardians', 'Found in Desert Pyramids']],
    ['Wind Charge', 'Dropped by Breezes (and crafted from 1 Breeze Rod into 4 Wind Charges)', ['1 Blaze Rod + 1 Feather', '1 Gunpowder + 1 Ghast Tear', '4 Feathers + 1 Amethyst']],
    ['Bundle', '1 String + 1 Leather (allows mixing up to 64 total items inside one slot)', ['4 Leather + 2 Chests', '3 Rabbit Hide + 2 String', '6 Wool + 1 String']],
    ['Chiseled Bookshelf', '6 Wooden Planks + 3 Wooden Slabs', ['6 Wooden Planks + 3 Books', '8 Wooden Planks + 1 Redstone', '4 Logs + 4 Slabs']],
    ['Decorated Pot (plain)', '4 Bricks (or substitute any Pottery Sherds for sides)', ['4 Clay Balls', '4 Terracotta blocks', '8 Bricks + 1 Flower']],
    ['Crafter', '5 Iron Ingots + 1 Crafting Table + 2 Redstone Dust + 1 Dropper', ['8 Cobblestone + 1 Crafting Table', '4 Iron + 4 Planks + 1 Observer', '1 Hopper + 1 Crafting Table']],
    ['Copper Bulb', '3 Blocks of Copper + 1 Blaze Rod + 1 Redstone Dust', ['4 Copper Ingots + 1 Glowstone', '3 Copper Blocks + 1 Torch', '8 Copper Ingots + 1 Redstone Block']],
    ['Calibrated Sculk Sensor', '1 Sculk Sensor + 3 Amethyst Shards', ['1 Sculk Sensor + 1 Comparator', '1 Sculk Catalyst + 3 Quartz', '1 Sculk Sensor + 3 Echo Shards']],
    ['Lectern', '4 Wooden Slabs + 1 Bookshelf', ['6 Wooden Planks + 1 Book', '4 Sticks + 2 Bookshelves', '3 Logs + 1 Book']],
    ['Composter', '7 Wooden Slabs in a U-shape', ['6 Wooden Planks + 1 Dirt', '8 Wooden Planks', '5 Sticks + 2 Slabs']],
    ['Grindstone', '2 Sticks + 1 Stone Slab + 2 Wooden Planks', ['3 Cobblestone + 2 Sticks', '4 Iron Ingots + 1 Stone', '3 Smooth Stone + 2 Planks']],
    ['Smithing Table', '2 Iron Ingots + 4 Wooden Planks', ['4 Iron Ingots + 2 Cobblestone', '3 Iron Blocks + 4 Planks', '2 Diamonds + 4 Logs']],
    ['Stonecutter', '1 Iron Ingot + 3 Stone', ['3 Iron Ingots + 3 Cobblestone', '1 Diamond + 3 Stone', '2 Iron + 4 Planks']],
    ['Cartography Table', '2 Paper + 4 Wooden Planks', ['4 Paper + 2 Sticks', '1 Map + 4 Planks', '2 Leather + 4 Planks']],
    ['Fletching Table', '2 Flint + 4 Wooden Planks', ['2 Arrows + 4 Planks', '1 Bow + 4 Planks', '2 Feathers + 4 Planks']],
    ['Loom', '2 String + 2 Wooden Planks', ['4 String + 2 Sticks', '1 Wool + 4 Planks', '3 String + 3 Logs']],
    ['Blast Furnace', '5 Iron Ingots + 1 Furnace + 3 Smooth Stone', ['8 Iron Ingots + 1 Furnace', '5 Iron + 1 Furnace + 3 Cobblestone', '3 Iron Blocks + 1 Campfire']],
    ['Smoker', '4 Wooden Logs + 1 Furnace', ['4 Planks + 1 Furnace', '4 Bricks + 1 Campfire', '8 Cobblestone + 1 Coal Block']],
    ['Campfire (Regular)', '3 Sticks + 3 Logs + 1 Coal or Charcoal', ['6 Logs + 1 Flint & Steel', '3 Planks + 3 Sticks + 1 Torch', '4 Logs + 2 Coal']],
  ];
  for (const [item, recipe, wrong] of NORMAL_SMITHING_AND_CRAFT) {
    candidates.push({
      difficulty: 'normal',
      category: 'Mechanics',
      prompt: `How do you craft or obtain a ${item} in Survival Minecraft?`,
      correct: recipe,
      distractors: wrong,
      explanation: `${item}: ${recipe}.`,
    });
  }

  candidates.push(...buildExtraNormalCandidates());

  const base1500 = finalizeExactCount('normal', candidates, 1500);
  const base3000 = appendQuestionsToExactCount(base1500, 'normal', buildBatch2NormalCandidates(), 3000);
  const base4500 = appendQuestionsToExactCount(base3000, 'normal', buildBatch3NormalCandidates(), 4500);
  const base6000 = appendQuestionsToExactCount(base4500, 'normal', buildBatch4NormalCandidates(), 6000);
  return appendQuestionsToExactCount(
    base6000,
    'normal',
    [...buildBatch5NormalCandidates(), ...buildBatch6NormalCandidates(), ...buildBatch7NormalCandidates()],
    16667
  );
}

function generateHard1500(): QuizQuestion[] {
  const candidates: RawQuestionInput[] = [];

  for (const h of HARD_TECHNICAL_HANDCRAFTED) {
    candidates.push({ difficulty: 'hard', ...h });
  }

  // 1. Comparator Subtract & Compare Mode Engineering (~40 questions)
  for (const c of HARD_COMPARATOR_CASES) {
    const maxSide = Math.max(c.left, c.right);
    const subOut = Math.max(c.rear - maxSide, 0);
    const subDistractors = [
      String(Math.max(c.rear - Math.min(c.left, c.right), 0)),
      String(Math.min(15, c.rear + maxSide)),
      String(c.rear >= maxSide ? c.rear : 0),
      String(Math.max(0, subOut + 1)),
      String(Math.max(0, subOut + 2)),
      String(Math.max(0, subOut - 1)),
    ].filter((v) => v !== String(subOut));

    candidates.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `A Redstone Comparator in Subtract Mode (front torch lit) has rear input ${c.rear}, left input ${c.left}, and right input ${c.right}. What signal strength does it output?`,
      correct: String(subOut),
      distractors: subDistractors,
      explanation: `Subtract Mode outputs max(rear - max(left, right), 0) = max(${c.rear} - ${maxSide}, 0) = ${subOut}.`,
    });

    const cmpOut = c.rear >= maxSide ? c.rear : 0;
    const cmpDistractors = [
      String(subOut),
      String(maxSide),
      String(c.rear > 0 && cmpOut === 0 ? c.rear : Math.max(1, c.rear - 1)),
      String(Math.min(15, c.rear + 1)),
    ].filter((v) => v !== String(cmpOut));

    candidates.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `A Redstone Comparator in Compare Mode (front torch off) has rear input ${c.rear}, left input ${c.left}, and right input ${c.right}. What signal strength does it output?`,
      correct: String(cmpOut),
      distractors: cmpDistractors,
      explanation: `Compare Mode outputs the rear strength (${c.rear}) if rear >= max(left, right) (${maxSide}), otherwise 0—so output is ${cmpOut}.`,
    });
  }

  // 2. Redstone Container & Block Comparator Signal Strengths
  for (const rs of HARD_REDSTONE_SIGNALS) {
    candidates.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `What Comparator signal strength is emitted when reading ${rs.source}?`,
      correct: rs.signal,
      distractors: rs.distractors,
      explanation: rs.explanation,
    });
  }

  // 3. Redstone Dust Decay Math (Source strength S after D blocks)
  for (let src = 15; src >= 8; src--) {
    for (const dist of [3, 5, 7, 10, 12, 16]) {
      const result = Math.max(0, src - dist);
      const distractors = [
        String(Math.max(0, result + 1)),
        String(Math.max(0, result + 2)),
        String(Math.max(0, src - dist + 3)),
        String(result === 0 ? 1 : 0),
      ].filter((x) => x !== String(result));
      candidates.push({
        difficulty: 'hard',
        category: 'Redstone',
        prompt: `A Redstone source at signal strength ${src} enters a continuous Redstone Dust line. What is the signal strength ${dist} dust blocks away from the first powered dust (counting 0-indexed decay of -1 per block)?`,
        correct: String(result),
        distractors,
        explanation: `Signal strength drops by 1 per dust block: max(0, ${src} - ${dist}) = ${result}.`,
      });
    }
  }

  // 4. Hardcore Mob Specs (HP + Mechanics)
  for (const m of HARD_MOB_SPECS) {
    candidates.push({
      difficulty: 'hard',
      category: m.category,
      prompt: `How many total health points (HP) does a ${m.mob} have?`,
      correct: `${m.hp} (${m.hearts})`,
      distractors: m.distractorHps.map((hp) => `${hp}`),
      explanation: `${m.mob} spawns with ${m.hp} (${m.hearts}).`,
    });
    candidates.push({
      difficulty: 'hard',
      category: m.category,
      prompt: `Which dangerous mechanic is specific to the ${m.mob}?`,
      correct: m.signatureMechanic,
      distractors: HARD_MOB_SPECS.map((o) => o.signatureMechanic).filter((s) => s !== m.signatureMechanic),
      explanation: `${m.mob}: ${m.signatureMechanic}.`,
    });
  }

  // 5. World Gen & Ore Y-Level Precision
  for (const o of HARD_ORES_WORLD) {
    candidates.push({
      difficulty: 'hard',
      category: 'World & Ores',
      prompt: `In modern Minecraft (1.18+ generation), at what elevation does ${o.ore} peak in density?`,
      correct: o.peakY,
      distractors: o.distractorPeaks,
      explanation: o.fact,
    });
    candidates.push({
      difficulty: 'hard',
      category: 'World & Ores',
      prompt: `What is the natural Y-level generation range for ${o.ore} in modern world generation?`,
      correct: o.rangeY,
      distractors: o.distractorRanges,
      explanation: o.fact,
    });
  }

  // 6. Blast Resistance Values
  for (const br of HARD_BLAST_RESISTANCE) {
    candidates.push({
      difficulty: 'hard',
      category: 'Mechanics',
      prompt: `What is the exact explosion blast resistance value of ${br.block}?`,
      correct: br.resistance,
      distractors: br.distractors,
      explanation: br.explanation,
    });
  }

  // 7. Food Saturation Mastery
  for (const fs of HARD_FOOD_SATURATION) {
    candidates.push({
      difficulty: 'hard',
      category: 'Mechanics',
      prompt: `How much saturation does eating ${fs.food} (${fs.hunger}) restore?`,
      correct: fs.saturation,
      distractors: fs.distractorSats,
      explanation: `${fs.food} restores ${fs.hunger} and ${fs.saturation} saturation points.`,
    });
  }

  // 8. Anvil Prior Work Penalty & Enchanting Math
  for (let uses = 1; uses <= 6; uses++) {
    const penalty = Math.pow(2, uses) - 1;
    candidates.push({
      difficulty: 'hard',
      category: 'Enchanting',
      prompt: `If an item has already been worked on an Anvil ${uses} time${uses > 1 ? 's' : ''}, what is its flat Prior Work Penalty in XP levels before adding new enchantment costs?`,
      correct: `${penalty} level${penalty === 1 ? '' : 's'}`,
      distractors: [
        `${uses * 2} levels`,
        `${Math.pow(2, uses)} levels`,
        `${uses * 5} levels`,
        `${penalty + 2} levels`,
      ].filter((d) => d !== `${penalty} level${penalty === 1 ? '' : 's'}`),
      explanation: `Anvil Prior Work Penalty follows (2^n) - 1: (2^${uses}) - 1 = ${penalty} levels.`,
    });
  }

  // 9. Repeater Delay & Tick Conversion (1..4 settings -> game ticks / ms)
  for (let setting = 1; setting <= 4; setting++) {
    const redstoneTicks = setting;
    const gameTicks = setting * 2;
    const ms = gameTicks * 50;
    candidates.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `A Redstone Repeater set to notch ${setting} (out of 4) adds how many game ticks and milliseconds of delay?`,
      correct: `${gameTicks} game ticks (${ms}ms / ${redstoneTicks} redstone tick${redstoneTicks > 1 ? 's' : ''})`,
      distractors: [
        `${redstoneTicks} game ticks (${redstoneTicks * 50}ms)`,
        `${gameTicks * 2} game ticks (${ms * 2}ms)`,
        `${gameTicks + 2} game ticks (${(gameTicks + 2) * 50}ms)`,
      ],
      explanation: `Each Repeater notch equals 1 redstone tick = 2 game ticks = 100ms.`,
    });
  }

  // 10. Hopper Item-Count Comparator Signals (Exact thresholds for 5-slot Hopper = 320 items max)
  const HOPPER_COUNTS = [
    { items: '0 items', signal: '0', distractors: ['1', '2', '3'] },
    { items: '1 item', signal: '1', distractors: ['0', '2', '3'] },
    { items: '23 items (64-stackable)', signal: '2', distractors: ['1', '3', '4'] },
    { items: '46 items (64-stackable)', signal: '3', distractors: ['2', '4', '5'] },
    { items: '160 items (half full, 64-stackable)', signal: '8', distractors: ['7', '9', '10'] },
    { items: '320 items (completely full, 64-stackable)', signal: '15', distractors: ['12', '14', '16'] },
  ];
  for (const hc of HOPPER_COUNTS) {
    candidates.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `What Comparator signal strength does a Hopper containing ${hc.items} emit?`,
      correct: hc.signal,
      distractors: hc.distractors,
      explanation: `A 5-slot Hopper emits ${hc.signal} at ${hc.items}.`,
    });
  }

  // 11. Diverse Hardcore Non-Redstone Mechanics (Nether/End, Light, Mining, Trial Chambers, Commands/Rules)
  const EXTRA_HARD_NON_REDSTONE: Array<[QuestionCategory, string, string, string[], string]> = [
    ['Mechanics', 'What is the maximum number of items a Hopper Minecart can pull from a container above it per second?', '20 items/sec (8× faster than a regular Hopper)', ['2.5 items/sec', '5 items/sec', '10 items/sec'], 'Hopper Minecarts transfer up to 20 items per second (1 item per game tick).'],
    ['Combat & Bosses', 'How many seconds of Darkness does a single Sculk Shrieker trigger inflict before a Warden can emerge after 4 warnings?', '12 seconds of Darkness (Warden spawns at warning level 4)', ['5 seconds (spawns at 2)', '20 seconds (spawns at 3)', '30 seconds (spawns at 5)'], 'Each Shrieker activation increments the player\'s warning level; reaching 4 summons the Warden.'],
    ['Combat & Bosses', 'After how many seconds without detecting any vibrations or smells does a Warden begin digging back underground?', '60 seconds (1,200 game ticks)', ['15 seconds', '30 seconds', '120 seconds'], 'A calm Warden despawns by burrowing after 60 seconds without angering stimuli.'],
    ['Nether & End', 'How many total Obsidian pillars with End Crystals surround the central End island?', '10 pillars', ['8 pillars', '12 pillars', '16 pillars'], 'Exactly 10 Obsidian pillars stand in a ring around the center portal, 2 of which have iron bar cages.'],
    ['Nether & End', 'What is the maximum number of End Gateways that can generate around the main End island from defeating the Ender Dragon?', '20 End Gateways', ['10 End Gateways', '12 End Gateways', '32 End Gateways'], 'Each of your first 20 Ender Dragon kills opens one new End Gateway around the main island.'],
    ['Nether & End', 'Which potion or effect does an End Crystal explosion deal more damage than a standard Charged Creeper?', 'End Crystals deal up to 97.5 damage on Hard (same base power 6 as Charged Creeper)', ['Power 4 (same as TNT)', 'Power 2 (same as Ghast)', 'Power 10 (instant kill in full Netherite)'], 'End Crystals have explosion power 6, matching Charged Creepers and Beds in the Nether (power 5).'],
    ['World & Ores', 'How does Deepslate compare to regular Stone regarding Haste II + Efficiency V instant-mining?', 'Stone (hardness 1.5) instant-mines, whereas Deepslate (hardness 3.0) CANNOT be instant-mined in Survival', ['Deepslate instant-mines too', 'Obsidian instant-mines', 'End Stone cannot break'], 'Stone (hardness 1.5) instant-mines with Efficiency V + Haste II, whereas Deepslate (hardness 3.0) never instant-mines.'],
    ['World & Ores', 'What is the mining hardness of Deepslate compared to regular Stone (hardness 1.5)?', '3.0 (exactly twice as hard to mine)', ['2.0', '4.5', '6.0'], 'Deepslate has hardness 3.0 vs Stone\'s 1.5, preventing instant-mining with Haste II.'],
    ['World & Ores', 'What is the mining hardness of Obsidian?', '50', ['15', '25', '100'], 'Obsidian has mining hardness 50, taking 9.375 seconds with an unenchanted Diamond Pickaxe.'],
    ['Enchanting', 'Which enchantments can NEVER be obtained from an Enchanting Table and exist ONLY as Treasure Enchantments?', 'Mending, Frost Walker, Soul Speed, Swift Sneak, Wind Burst, and Curses', ['Fortune, Silk Touch, and Infinity', 'Sharpness V and Protection IV', 'Channeling and Loyalty'], 'Treasure enchantments cannot appear in Enchanting Table slots and must be found in loot, trades, or fishing.'],
    ['Enchanting', 'Which two Treasure Enchantments are found exclusively in Ancient Cities and Trial Chambers respectively?', 'Swift Sneak (Ancient City) & Wind Burst (Trial Chambers Ominous Vault)', ['Soul Speed & Mending', 'Frost Walker & Riptide', 'Depth Strider & Breach'], 'Swift Sneak spawns in Ancient City chests, while Wind Burst drops only from Ominous Vaults in Trial Chambers.'],
    ['Combat & Bosses', 'Which item triggers an Ominous Trial instead of a regular Trial Spawner?', 'Drinking an Ominous Bottle (giving Bad Omen, turning into Trial Omen)', ['Killing a Captain with a Bow', 'Throwing a Splash Potion of Weakness', 'Using a Copper Key on Bedrock'], 'Drinking an Ominous Bottle near Trial Spawners turns Bad Omen into Trial Omen for harder loot and Ominous Keys.'],
    ['Mechanics', 'How does a Nether Portal link back to the Overworld when coordinates are calculated?', 'Overworld (X, Z) divided by 8 maps to Nether (X/8, Z/8); search radius is 128 blocks in Overworld vs 16 in Nether', ['Exact 1:1 coordinate mapping', 'Divided by 16 with 256 search radius', 'Always returns to (0, 0)'], 'Portal linking searches within 128 blocks in the Overworld (or 16 blocks in the Nether) of the scaled coordinates.'],
    ['Mechanics', 'What causes a Creeper, Zombie, Skeleton, Piglin, or Wither Skeleton to drop its mob head in Survival?', 'Being killed by a Charged Creeper explosion', ['Being killed with Looting III + Smite V', 'Being killed by lightning directly', 'Being killed by a Warden Sonic Boom'], 'When a Charged Creeper kills one of those mobs, it drops its matching head.'],
    ['Mechanics', 'In Java Edition, how many Obsidian pillars in the End have protective Iron Bar cages around their End Crystals?', '2 of the 10 Obsidian pillars have Iron Bar cages surrounding their crystals', ['All 10 pillars are caged', '5 pillars have Glass cages', '4 pillars have Bedrock cages'], 'Two End Crystal pillars generate with protective Iron Bar cages.'],
    ['Mechanics', 'Which block turns Mud into Clay when placed directly beneath the Mud block?', 'Pointed Dripstone hanging underneath the supporting block', ['Magma Block', 'Soul Sand', 'Hopper'], 'Placing Mud above a block with Pointed Dripstone hanging below drains water and converts Mud into Clay.'],
    ['Mechanics', 'How can you renewably farm Lava in Survival Minecraft without visiting the Nether?', 'Place a Lava Source above a block with Pointed Dripstone hanging over an empty Cauldron', ['Smelt Obsidian in a Blast Furnace', 'Use a Water Bucket on Magma', 'Wait for lightning on Netherrack'], 'Pointed Dripstone drips Lava slowly into a Cauldron until it fills to 1 full Lava Bucket.'],
    ['Mechanics', 'What light level suppresses spawns around a regular Blaze Spawner?', 'Light level 12 or higher at all spawnable air blocks around the Blaze Spawner', ['Light level 1 (same as Zombies)', 'Light level 7', 'Blaze Spawners ignore light completely'], 'Blazes require block light 11 or lower to spawn from a Blaze Spawner, unlike Overworld light-0 mobs.'],
    ['Combat & Bosses', 'How does the Wither\'s blue Wither Skull differ from its black Wither Skull?', 'Blue skulls move slower and break high-resistance blocks including Obsidian', ['Blue skulls heal players', 'Blue skulls cannot break Dirt', 'Black skulls break Obsidian while Blue ones do not'], 'Blue Wither Skulls treat high blast-resistance blocks differently and can shatter Obsidian (except Bedrock/End Portals).'],
    ['Combat & Bosses', 'Which Trial Chamber potion effect spawns Silverfish when an afflicted entity takes damage?', 'Infested', ['Oozing', 'Weaving', 'Wind Charging'], 'The Infested effect gives a 10% chance to spawn 1–2 Silverfish when the entity takes damage.'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of EXTRA_HARD_NON_REDSTONE) {
    candidates.push({ difficulty: 'hard', category: cat, prompt, correct, distractors, explanation });
  }

  // Add systematic hard enchanting / potion duration / block light / stack / piston pushability / sculk frequency matrix to cleanly reach 500!
  const IMMOVABLE_OR_MOVABLE: Array<{ block: string; behavior: string; distractors: string[]; explanation: string }> = [
    { block: 'Obsidian', behavior: 'Immovable (cannot be pushed or pulled by Pistons)', distractors: ['Pushed and pulled normally', 'Breaks into item form when pushed', 'Pushed forward only, cannot be pulled'], explanation: 'Obsidian is immovable due to its high blast resistance and portal role.' },
    { block: 'Glazed Terracotta', behavior: 'Can be pushed forward, but CANNOT be pulled by Sticky Pistons or Slime Blocks', distractors: ['Immovable like Obsidian', 'Pushed and pulled normally', 'Breaks into Terracotta'], explanation: 'Glazed Terracotta ignores slime/honey stickiness and sticky piston retraction.' },
    { block: 'Melon / Pumpkin', behavior: 'Breaks cleanly into item drops when pushed by a Piston', distractors: ['Pushed and pulled intact', 'Immovable like Bedrock', 'Stalls the Piston completely'], explanation: 'Pushing a Melon or Pumpkin breaks it—the foundation of automatic melon/pumpkin farms.' },
    { block: 'Chest (in Java Edition)', behavior: 'Immovable (Block Entities cannot be pushed in Java Edition)', distractors: ['Pushed normally with items inside', 'Spills all items on the ground', 'Turns into a Barrel'], explanation: 'In Java Edition, tile/block entities like Chests, Furnaces, and Hoppers cannot be pushed by pistons.' },
    { block: 'Honey Block', behavior: 'Sticks to adjacent blocks when moved, except it does NOT stick to Slime Blocks', distractors: ['Sticks tightly to Slime Blocks too', 'Immovable by Pistons', 'Breaks when moved'], explanation: 'Honey Blocks and Slime Blocks do not stick to one another, allowing side-by-side flying machines.' },
    { block: 'Leaves', behavior: 'Breaks into potential Sapling/Stick drops when pushed by a Piston', distractors: ['Pushed forward intact', 'Immovable', 'Turns into Logs'], explanation: 'Pistons destroy Leaves instead of pushing them.' },
    { block: 'Bell', behavior: 'Immovable in Java Edition (Block Entity)', distractors: ['Rings and moves forward', 'Breaks into Gold Ingots', 'Turns into a Hopper'], explanation: 'Bells are block entities and immovable in Java Edition.' },
    { block: 'Scaffolding', behavior: 'Breaks into drops when pushed horizontally by a Piston', distractors: ['Immovable like Bedrock', 'Pushed intact across chunks', 'Turns into Sticks'], explanation: 'Pushing Scaffolding destroys it immediately.' },
    { block: 'Piston (Extended)', behavior: 'Immovable while extended; only movable when retracted', distractors: ['Pushed normally while extended', 'Explodes if pushed', 'Pulls the pushing piston'], explanation: 'An extended piston cannot be moved until it retracts.' },
    { block: 'Ancient Debris', behavior: 'Can be pushed and pulled normally by Pistons despite blast resistance 1,200', distractors: ['Immovable like Obsidian', 'Breaks into Netherite Scrap', 'Stalls Sticky Pistons'], explanation: 'Unlike Obsidian, Ancient Debris is movable by Pistons!' },
  ];
  for (const im of IMMOVABLE_OR_MOVABLE) {
    candidates.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `How does ${im.block} behave when targeted by a Piston in Java Edition?`,
      correct: im.behavior,
      distractors: im.distractors,
      explanation: im.explanation,
    });
  }

  // Light Levels (Hard)
  const LIGHT_FACTS: Array<[string, string, string[], string]> = [
    ['Soul Torch', '10', ['14', '15', '7'], 'Soul Torches emit light level 10 (lower than regular Torches at 14), so they do not melt snow or ice.'],
    ['Standard Torch', '14', ['15', '12', '10'], 'Regular Torches emit light level 14.'],
    ['Glowstone / Sea Lantern / Shroomlight / Lantern', '15', ['14', '12', '10'], 'Full-brightness blocks emit the maximum light level 15.'],
    ['Redstone Torch (lit)', '7', ['10', '14', '15'], 'Lit Redstone Torches emit a dim light level of 7.'],
    ['Ender Chest', '7', ['15', '12', '0'], 'Ender Chests emit light level 7.'],
    ['Enchanting Table / Glow Lichen', '7', ['15', '12', '1'], 'Enchanting Tables and Glow Lichen emit light level 7.'],
    ['Amethyst Cluster (fully grown)', '5', ['10', '15', '1'], 'Full Amethyst Clusters emit light level 5.'],
    ['Magma Block', '3', ['7', '12', '15'], 'Magma Blocks emit light level 3.'],
    ['Brown Mushroom', '1', ['0', '5', '7'], 'Brown Mushrooms emit a faint light level of 1.'],
    ['Minimum light level needed for Snow Layers and Ice to melt', 'Block light 12 or higher', ['Block light 8', 'Block light 15 only', 'Sky light 10'], 'Block light above 11 (12+) melts Snow and Ice, which is why Soul Torches (10) are safe near ice!'],
    ['Minimum light level directly above Wheat/Carrots/Potatoes to grow', 'Light level 9 or higher', ['Light level 1', 'Light level 5', 'Light level 14'], 'Standard Overworld crops need light level 9+ to grow and stay planted.'],
  ];
  for (const [src, lvl, wrong, exp] of LIGHT_FACTS) {
    candidates.push({
      difficulty: 'hard',
      category: 'World & Ores',
      prompt: `What exact light level corresponds to ${src}?`,
      correct: `Light level ${lvl}`,
      distractors: wrong.map((w) => (w.startsWith('Light') || w.startsWith('Block') || w.startsWith('Sky') ? w : `Light level ${w}`)),
      explanation: exp,
    });
  }

  // Sculk Sensor all 15 vibration frequencies (Hard Redstone/Mechanics)
  const SCULK_FREQS: Array<[number, string]> = [
    [1, 'Movement in any medium (Stepping, Swimming, or Flapping)'],
    [2, 'Projectile Land, Hit Ground, or Water Splash'],
    [3, 'Projectile Fired (Bow/Crossbow/Trident) or Goat Horn'],
    [4, 'Elytra Gliding, Ravager Roar, or Wolf Shaking Water'],
    [5, 'Equipping Armor/Items or Dismounting a Mob/Vehicle'],
    [6, 'Mounting a Mob/Vehicle, Shearing, or Entity Interaction'],
    [7, 'Entity Taking Hurt Damage'],
    [8, 'Consuming Items (Eating Food or Drinking Potions/Milk)'],
    [9, 'Closing Containers/Doors or Deactivating Redstone Blocks'],
    [10, 'Opening Containers/Doors, Playing Note Blocks, or Activating Blocks'],
    [11, 'Block Change (Tilling Farmland, Waxing/Scraping Copper, or Lighting Fire)'],
    [12, 'Breaking a Block or Picking Up Fluids with a Bucket'],
    [13, 'Placing a Block or Pouring Fluids'],
    [14, 'Entity Spawning, Teleporting, or Lightning Strike'],
    [15, 'Explosion, Entity Death, or Sculk Shrieker Activation'],
  ];
  for (const [freq, desc] of SCULK_FREQS) {
    const others = SCULK_FREQS.filter((s) => s[0] !== freq).map((s) => `Frequency ${s[0]}`);
    candidates.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `When using a Calibrated Sculk Sensor to filter for "${desc}", what signal strength / vibration frequency does it correspond to?`,
      correct: `Frequency ${freq}`,
      distractors: others.slice(0, 6),
      explanation: `${desc} vibrates at frequency ${freq} (1–15).`,
    });
  }

  // Exact Potion Durations & Amplifiers (Hard)
  const POTION_DURATIONS: Array<[string, string, string[]]> = [
    ['Standard Potion of Strength I', '3:00 (180s), +3 melee damage', ['8:00, +6 damage', '1:30, +3 damage', '3:00, +6 damage']],
    ['Strength II (Glowstone)', '1:30 (90s), +6 melee damage', ['3:00, +6 damage', '4:00, +4 damage', '0:45, +9 damage']],
    ['Extended Fire Resistance (Redstone)', '8:00 (480s)', ['3:00 (180s)', '6:00 (360s)', '12:00 (720s)']],
    ['Standard Potion of Slow Falling', '1:30 (90s)', ['3:00 (180s)', '0:45 (45s)', '8:00 (480s)']],
    ['Extended Potion of Slow Falling (Redstone)', '4:00 (240s)', ['8:00 (480s)', '3:00 (180s)', '6:00 (360s)']],
    ['Standard Potion of Regeneration I', '0:45 (45s), heals 1 HP every 50 ticks', ['1:30, heals every 20 ticks', '3:00, heals every 50 ticks', '0:22, heals every 25 ticks']],
    ['Regeneration II (Glowstone)', '0:22 (22s), heals 1 HP every 25 ticks', ['0:45, heals every 25 ticks', '1:30, heals every 10 ticks', '0:15, heals every 50 ticks']],
    ['Potion of the Turtle Master II', '0:20 (20s), Resistance IV (80% reduction) + Slowness VI', ['0:40, Resistance III + Slowness IV', '1:30, Resistance IV + Slowness II', '0:20, Resistance II + Slowness IV']],
    ['Extended Night Vision (Redstone)', '8:00 (480s)', ['3:00 (180s)', '4:00 (240s)', '10:00 (600s)']],
    ['Extended Water Breathing (Redstone)', '8:00 (480s)', ['3:00 (180s)', '4:00 (240s)', '6:00 (360s)']],
  ];
  for (const [pot, dur, wrong] of POTION_DURATIONS) {
    candidates.push({
      difficulty: 'hard',
      category: 'Brewing',
      prompt: `What is the exact duration and potency profile of a ${pot} in Java Edition?`,
      correct: dur,
      distractors: wrong,
      explanation: `${pot} runs for ${dur}.`,
    });
  }

  // Exact Weapon Attack Speeds & DPS (Java Edition Combat Update)
  const WEAPON_SPEEDS: Array<[string, string, string[]]> = [
    ['Sword (any tier)', '1.6 attacks/sec (0.625s cooldown)', ['1.0 attacks/sec', '2.0 attacks/sec', '4.0 attacks/sec']],
    ['Netherite / Diamond Axe', '1.0 attacks/sec (1.0s cooldown)', ['0.8 attacks/sec', '1.2 attacks/sec', '1.6 attacks/sec']],
    ['Stone / Wooden Axe', '0.8 attacks/sec (1.25s cooldown)', ['1.0 attacks/sec', '1.2 attacks/sec', '1.6 attacks/sec']],
    ['Trident (melee)', '1.1 attacks/sec (9 melee damage)', ['1.6 attacks/sec', '0.8 attacks/sec', '2.0 attacks/sec']],
    ['Mace (base attack)', '0.6 attacks/sec (6 base damage)', ['1.0 attacks/sec', '1.6 attacks/sec', '0.8 attacks/sec']],
    ['Pickaxe (any tier)', '1.2 attacks/sec', ['1.6 attacks/sec', '1.0 attacks/sec', '0.8 attacks/sec']],
    ['Shovel (any tier)', '1.0 attacks/sec', ['1.2 attacks/sec', '1.6 attacks/sec', '0.8 attacks/sec']],
    ['Netherite Hoe (melee)', '4.0 attacks/sec (fastest melee cooldown)', ['1.6 attacks/sec', '2.0 attacks/sec', '1.0 attacks/sec']],
  ];
  for (const [wpn, spd, wrong] of WEAPON_SPEEDS) {
    candidates.push({
      difficulty: 'hard',
      category: 'Combat & Bosses',
      prompt: `What is the exact Java Edition melee attack speed of a ${wpn}?`,
      correct: spd,
      distractors: wrong,
      explanation: `${wpn} swings at ${spd} in Java Edition.`,
    });
  }

  // Additional hard-mode non-redstone + redstone questions covering Enchantment Levels, Mob Drops/XP, Structure/Loot probabilities, and Redstone tick circuits
  const ENCHANT_POWER_MATH: Array<{ enchant: string; levels: number; formula: string; examples: Array<{ lvl: number; val: string; wrong: string[] }> }> = [
    {
      enchant: 'Smite',
      levels: 5,
      formula: '+2.5 damage per level to undead',
      examples: [
        { lvl: 1, val: '+2.5 damage', wrong: ['+1.0 damage', '+1.5 damage', '+5.0 damage'] },
        { lvl: 2, val: '+5.0 damage', wrong: ['+2.5 damage', '+3.0 damage', '+7.5 damage'] },
        { lvl: 3, val: '+7.5 damage', wrong: ['+3.0 damage', '+5.0 damage', '+10.0 damage'] },
        { lvl: 4, val: '+10.0 damage', wrong: ['+4.0 damage', '+7.5 damage', '+12.5 damage'] },
      ],
    },
    {
      enchant: 'Sharpness (Java Edition)',
      levels: 5,
      formula: '0.5 × level + 0.5 extra damage',
      examples: [
        { lvl: 1, val: '+1.0 damage', wrong: ['+0.5 damage', '+1.5 damage', '+2.5 damage'] },
        { lvl: 2, val: '+1.5 damage', wrong: ['+2.0 damage', '+2.5 damage', '+3.0 damage'] },
        { lvl: 3, val: '+2.0 damage', wrong: ['+3.0 damage', '+4.5 damage', '+7.5 damage'] },
        { lvl: 4, val: '+2.5 damage', wrong: ['+4.0 damage', '+3.0 damage', '+10.0 damage'] },
      ],
    },
    {
      enchant: 'Protection',
      levels: 4,
      formula: '4% all-damage reduction per level per piece',
      examples: [
        { lvl: 1, val: '4% reduction per piece', wrong: ['2%', '8%', '10%'] },
        { lvl: 2, val: '8% reduction per piece', wrong: ['4%', '12%', '16%'] },
        { lvl: 3, val: '12% reduction per piece', wrong: ['8%', '16%', '24%'] },
        { lvl: 4, val: '16% reduction per piece (64% full set)', wrong: ['20% per piece', '12% per piece', '25% per piece'] },
      ],
    },
    {
      enchant: 'Feather Falling',
      levels: 4,
      formula: '12% fall damage reduction per level',
      examples: [
        { lvl: 1, val: '12% fall reduction', wrong: ['4%', '8%', '24%'] },
        { lvl: 2, val: '24% fall reduction', wrong: ['12%', '16%', '36%'] },
        { lvl: 3, val: '36% fall reduction', wrong: ['24%', '48%', '30%'] },
        { lvl: 4, val: '48% fall reduction (up to 80% with Protection)', wrong: ['64%', '32%', '100%'] },
      ],
    },
  ];
  for (const ep of ENCHANT_POWER_MATH) {
    for (const ex of ep.examples) {
      candidates.push({
        difficulty: 'hard',
        category: 'Enchanting',
        prompt: `How much combat or protection benefit does ${ep.enchant} Level ${ex.lvl} provide?`,
        correct: ex.val,
        distractors: ex.wrong,
        explanation: `${ep.enchant} scales via ${ep.formula}.`,
      });
    }
  }

  // Add systematic Minecraft Hardcore Survival & Technical Facts to cleanly exceed 500!
  const HARD_CHUNK_AND_LOGIC_FACTS: Array<[QuestionCategory, string, string, string[], string]> = [
    ['Redstone', 'What is the maximum range (in blocks) of a standard calibrated or uncalibrated Sculk Sensor?', '8 blocks (16 blocks for Calibrated Sculk Sensor)', ['16 blocks (32 for Calibrated)', '4 blocks (8 for Calibrated)', '12 blocks (24 for Calibrated)'], 'Standard Sculk Sensors detect vibrations within 8 blocks; Calibrated Sculk Sensors double that to 16 blocks.'],
    ['Redstone', 'What is the cooldown of a regular Sculk Sensor vs a Calibrated Sculk Sensor after detecting a vibration?', '20 game ticks (1s) for regular vs 10 game ticks (0.5s) for Calibrated', ['40 ticks vs 20 ticks', '10 ticks vs 2 ticks', '8 ticks vs 4 ticks'], 'Calibrated Sculk Sensors recover in half the time (10 game ticks instead of 20).'],
    ['Redstone', 'How many game ticks does it take a Piston to fully extend or retract its head?', '2 game ticks (1 redstone tick) for animation, though instant block-36 conversion occurs immediately on activation', ['4 game ticks', '8 game ticks', '1 game tick'], 'Piston extension/retraction finishes after 2 game ticks (1 redstone tick).'],
    ['Redstone', 'Which blocks count as "transparent" to Redstone and therefore block upward/side-power transmission without cutting dust on slabs?', 'Glowstone, Top Slabs, Glass, and Scaffolding (dust can travel up diagonally on them without blocking descending lines)', ['Obsidian and Stone', 'Iron Blocks and Wool', 'Netherrack and Cobblestone'], 'Transparent blocks like Glass and Top Slabs carry Redstone Dust upward one-way without cutting signals underneath.'],
    ['Redstone', 'What is the maximum length of a Tripwire string line between two Tripwire Hooks?', '40 blocks of String', ['15 blocks', '32 blocks', '64 blocks'], 'Tripwire Hooks can be linked across up to 40 blocks of String.'],
    ['Redstone', 'In a Redstone-powered Minecart with Hopper vs regular Chest Minecart, how fast do items get pulled from blocks above?', 'Up to 20 items per second (every game tick)', ['2.5 items per second', '5 items per second', '10 items per second'], 'Hopper Minecarts pull items every game tick, 8 times faster than stationary Hoppers.'],
    ['Redstone', 'What is the Comparator output of a Chiseled Bookshelf?', 'The 1-based slot number (1–6) of the last book interacted with, or 0 if untouched', ['Total number of books inside (0–6)', 'Always 15 when any book is inside', 'Enchantment level sum'], 'Chiseled Bookshelves output 1–6 indicating whichever slot was most recently added to or removed from.'],
    ['Redstone', 'How many blocks away can a Sculk Shrieker summon a Warden relative to the player\'s position?', 'Within an 11×13×11 box around the shrieker (5 blocks horizontally, 6 vertically)', ['Within 32 blocks', 'Directly on top of the player only', '1 block away only'], 'The Warden spawns within 5 blocks horizontally and 6 vertically of the triggered Sculk Shrieker.'],
    ['World & Ores', 'In Java Edition, what is the exact vertical and horizontal spawn sphere radius around a player where hostile mobs immediately despawn if further away?', 'Beyond 128 blocks (Euclidean distance) from the nearest player', ['Beyond 64 blocks', 'Beyond 96 blocks', 'Beyond 256 blocks'], 'Hostile mobs instantly despawn if more than 128 blocks from all players (unless persistent/nametagged).'],
    ['World & Ores', 'At what exact distance from a player do hostile mobs NEVER naturally spawn (the safe inner sphere)?', 'Within 24 blocks of a player', ['Within 8 blocks', 'Within 16 blocks', 'Within 32 blocks'], 'Hostile mobs cannot naturally spawn within 24 blocks of any player (or world spawn).'],
    ['World & Ores', 'Between 32 and 128 blocks from a player, how long before an idle hostile mob has a chance to randomly despawn?', 'After 30 seconds (600 game ticks) of no player within 32 blocks', ['After 10 seconds', 'After 60 seconds', 'Immediately'], 'After 30 seconds beyond 32 blocks, mobs have a 1-in-800 chance per tick to despawn.'],
    ['Mechanics', 'How long does it take for dropped item entities on the ground to despawn in loaded chunks?', '5 minutes (6,000 game ticks)', ['1 minute (1,200 ticks)', '3 minutes (3,600 ticks)', '10 minutes (12,000 ticks)'], 'Item entities despawn after 6,000 game ticks (5 minutes) in loaded chunks.'],
    ['Mechanics', 'What is the exact duration of a full Minecraft day-night cycle in real-world time?', '20 minutes (24,000 game ticks)', ['10 minutes (12,000 ticks)', '15 minutes (18,000 ticks)', '30 minutes (36,000 ticks)'], 'A full day+night cycle is 24,000 ticks = 20 real minutes (10m day, 1.5m dusk, 7m night, 1.5m dawn).'],
    ['Mechanics', 'What is the maximum fall distance (in blocks) a player can survive unarmored with full 20 HP and no Feather Falling?', '22 blocks (23 blocks deals 20 lethal damage)', ['10 blocks', '15 blocks', '30 blocks'], 'Fall damage equals (distance - 3), so 23 blocks deals 20 lethal HP damage; 22 deals 19 HP.'],
    ['Mechanics', 'What is the maximum number of Enderman-style blocks away a Beacon beam renders or applies its status buff?', 'Tier 1: 20 blocks, Tier 2: 30 blocks, Tier 3: 40 blocks, Tier 4: 50 blocks horizontally', ['25, 50, 75, 100 blocks', '16, 32, 48, 64 blocks', '10, 20, 30, 40 blocks'], 'Beacon buff radius expands by 10 blocks per pyramid tier: 20, 30, 40, and 50 blocks.'],
    ['Mechanics', 'How many blocks away does a fully powered Conduit (42 Prismarine blocks) apply Conduit Power underwater?', '96 blocks', ['32 blocks', '48 blocks', '64 blocks'], 'A full 42-block Conduit frame reaches 96 blocks in every direction underwater.'],
    ['Combat & Bosses', 'How much base XP does defeating the Ender Dragon award on the FIRST kill vs subsequent kills?', '12,000 XP on the first kill, 500 XP on respawned kills', ['5,000 XP first, 500 XP after', '12,000 XP every time', '1,000 XP first, 100 XP after'], 'The very first Ender Dragon kill drops 12,000 XP (enough for ~68 levels from 0), while respawns drop 500 XP.'],
    ['Combat & Bosses', 'How much XP does defeating the Wither boss drop?', '50 XP (plus 1 Nether Star)', ['500 XP', '1,200 XP', '12,000 XP'], 'Despite its difficulty, the Wither drops a fixed 50 XP along with the Nether Star.'],
    ['Combat & Bosses', 'Which status effect makes the Wither completely immune to arrows and Tridents?', 'Wither Armor (activated once Wither drops below 50% HP)', ['Resistance V', 'Absorption', 'Slow Falling'], 'Below half HP, the Wither gains Wither Armor, forcing melee combat.'],
    ['Combat & Bosses', 'How much damage does a single firework rocket with 7 Firework Stars deal at point-blank range with a Crossbow?', 'Up to ~17–19 damage (5 base + 2 per star, max 7 stars = 18–19 damage)', ['5 damage fixed', '10 damage fixed', '30 damage fixed'], 'Each Firework Star adds +2 explosion damage up to 7 stars.'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of HARD_CHUNK_AND_LOGIC_FACTS) {
    candidates.push({ difficulty: 'hard', category: cat, prompt, correct, distractors, explanation });
  }

  // Generate systematic Hard Redstone & Technical Grid/Math/Probability questions to guarantee 500 unique Hard questions!
  // A) Beacon Pyramid Block Counts by layer combinations & iron/diamond totals
  const BEACON_COSTS = [
    { layers: '1-layer (3×3)', blocks: '9 blocks', ingots: '81 ingots/gems', wrongBlocks: ['16', '25', '34'] },
    { layers: '2-layer (3×3 + 5×5)', blocks: '34 blocks', ingots: '306 ingots/gems', wrongBlocks: ['25', '49', '58'] },
    { layers: '3-layer (3×3 + 5×5 + 7×7)', blocks: '83 blocks', ingots: '747 ingots/gems', wrongBlocks: ['64', '98', '112'] },
    { layers: '4-layer (3×3 + 5×5 + 7×7 + 9×9)', blocks: '164 blocks', ingots: '1,476 ingots/gems', wrongBlocks: ['120', '180', '200'] },
  ];
  for (const bc of BEACON_COSTS) {
    candidates.push({
      difficulty: 'hard',
      category: 'Mechanics',
      prompt: `Exactly how many mineral ingots/gems are required to craft all the blocks for a ${bc.layers} Beacon pyramid?`,
      correct: bc.ingots,
      distractors: ['81 ingots/gems', '306 ingots/gems', '747 ingots/gems', '1,476 ingots/gems', '900 ingots/gems'].filter((i) => i !== bc.ingots),
      explanation: `${bc.layers} uses ${bc.blocks}, which equals ${bc.blocks.split(' ')[0]} × 9 = ${bc.ingots}.`,
    });
  }

  // B) Comparator Container Fill Formulas (Chest 27 slots, Double Chest 54, Dispenser 9, Shulker 27, Furnace 3)
  const CONTAINER_SLOTS: Array<{ name: string; slots: number; maxItems64: number; maxItems16: number; wrongCounts: string[] }> = [
    { name: 'Single Chest / Barrel / Shulker Box', slots: 27, maxItems64: 1728, maxItems16: 432, wrongCounts: ['1024', '1536', '3456'] },
    { name: 'Double Chest', slots: 54, maxItems64: 3456, maxItems16: 864, wrongCounts: ['1728', '2048', '4096'] },
    { name: 'Dispenser / Dropper / Crafter', slots: 9, maxItems64: 576, maxItems16: 144, wrongCounts: ['320', '640', '256'] },
    { name: 'Hopper', slots: 5, maxItems64: 320, maxItems16: 80, wrongCounts: ['256', '576', '160'] },
    { name: 'Brewing Stand', slots: 5, maxItems64: 320, maxItems16: 80, wrongCounts: ['192', '256', '576'] },
    { name: 'Furnace / Smoker / Blast Furnace', slots: 3, maxItems64: 192, maxItems16: 48, wrongCounts: ['128', '256', '320'] },
  ];
  for (const cs of CONTAINER_SLOTS) {
    candidates.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `How many total 64-stackable items does a ${cs.name} (${cs.slots} slots) hold to emit Comparator signal strength 15?`,
      correct: `${cs.maxItems64} items`,
      distractors: cs.wrongCounts.map((c) => `${c} items`),
      explanation: `${cs.slots} slots × 64 = ${cs.maxItems64} items for full strength 15.`,
    });
    candidates.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `How many total 16-stackable items (e.g., Ender Pearls) fill a ${cs.name} (${cs.slots} slots) to emit Comparator signal strength 15?`,
      correct: `${cs.maxItems16} items`,
      distractors: [
        `${cs.maxItems64} items`,
        `${cs.slots * 8} items`,
        `${cs.slots * 32} items`,
      ],
      explanation: `16-stackable items weight 4× more per item in Comparator math: ${cs.slots} × 16 = ${cs.maxItems16} items.`,
    });
  }

  // C) Exact Fall Distance Damage Calculations (Damage = max(0, fallBlocks - 3))
  for (const blocks of [4, 7, 10, 12, 15, 18, 20, 22, 25, 30]) {
    const dmg = blocks - 3;
    candidates.push({
      difficulty: 'hard',
      category: 'Mechanics',
      prompt: `Without armor, Feather Falling, or Hay Bales, how much exact HP damage does falling ${blocks} blocks deal to a player?`,
      correct: `${dmg} HP (${dmg / 2} hearts)`,
      distractors: [
        `${blocks} HP (${blocks / 2} hearts)`,
        `${blocks - 2} HP`,
        `${Math.max(1, dmg - 2)} HP`,
        `${dmg + 2} HP`,
      ],
      explanation: `Base fall damage equals (blocks fallen - 3), so ${blocks} - 3 = ${dmg} HP.`,
    });
  }

  // D) Stronghold 8 Concentric Rings (Exact distances!)
  const RINGS = [
    { ring: 1, count: 3, range: '1,280–2,816 blocks from origin', wrong: ['500–1,000 blocks', '4,352–5,888 blocks', '7,424–8,960 blocks'] },
    { ring: 2, count: 6, range: '4,352–5,888 blocks from origin', wrong: ['1,280–2,816 blocks', '7,424–8,960 blocks', '10,496–12,032 blocks'] },
    { ring: 3, count: 10, range: '7,424–8,960 blocks from origin', wrong: ['4,352–5,888 blocks', '10,496–12,032 blocks', '13,568–15,104 blocks'] },
    { ring: 4, count: 15, range: '10,496–12,032 blocks from origin', wrong: ['7,424–8,960 blocks', '13,568–15,104 blocks', '16,640–18,176 blocks'] },
  ];
  for (const r of RINGS) {
    candidates.push({
      difficulty: 'hard',
      category: 'World & Ores',
      prompt: `In Java Edition, how many Strongholds generate in Ring ${r.ring} (${r.range})?`,
      correct: `${r.count} Strongholds`,
      distractors: ['3 Strongholds', '6 Strongholds', '10 Strongholds', '15 Strongholds', '21 Strongholds'].filter((x) => x !== `${r.count} Strongholds`),
      explanation: `Ring ${r.ring} spawns ${r.count} Strongholds at ${r.range}.`,
    });
  }

  // E) Nether-Overworld Coordinate Conversion Challenges (Diverse X, Z coordinates)
  const COORD_PAIRS: Array<[number, number]> = [
    [800, -1600],
    [-2400, 1200],
    [4000, 3200],
    [-1280, -640],
    [9600, -4800],
    [640, 2560],
    [-3200, 8000],
    [1600, -7200],
    [5120, 1024],
    [-4096, -2048],
    [12000, -6400],
    [-768, 1536],
  ];
  for (const [ox, oz] of COORD_PAIRS) {
    const nx = ox / 8;
    const nz = oz / 8;
    candidates.push({
      difficulty: 'hard',
      category: 'Nether & End',
      prompt: `You build an Overworld portal at (X = ${ox}, Z = ${oz}). At what exact Nether (X, Z) coordinates should you build its linked Nether-side portal?`,
      correct: `(${nx}, ${nz})`,
      distractors: [
        `(${ox / 4}, ${oz / 4})`,
        `(${ox / 16}, ${oz / 16})`,
        `(${ox * 8}, ${oz * 8})`,
      ],
      explanation: `Divide Overworld X and Z by 8: (${ox}/8, ${oz}/8) = (${nx}, ${nz}).`,
    });
  }

  // F) Repeater Delay Chains (calculating total game ticks & seconds for multi-repeater delays)
  const REPEATER_CHAINS: Array<[number[], string]> = [
    [[4, 4, 4], '1.2 seconds (24 game ticks)'],
    [[4, 4, 2], '1.0 second (20 game ticks)'],
    [[4, 4, 4, 4, 4], '2.0 seconds (40 game ticks)'],
    [[3, 3, 4], '1.0 second (20 game ticks)'],
    [[4, 2, 1], '0.7 seconds (14 game ticks)'],
    [[4, 4, 4, 3], '1.5 seconds (30 game ticks)'],
    [[2, 2, 2, 2], '0.8 seconds (16 game ticks)'],
    [[1, 2, 3, 4], '1.0 second (20 game ticks)'],
    [[4, 4, 4, 4, 2], '1.8 seconds (36 game ticks)'],
    [[3, 4, 4, 4], '1.5 seconds (30 game ticks)'],
  ];
  for (const [notches, ans] of REPEATER_CHAINS) {
    const sumRedstone = notches.reduce((a, b) => a + b, 0);
    const sumGame = sumRedstone * 2;
    const sec = (sumGame / 20).toFixed(1);
    const wrong = [
      `${(sumRedstone / 20).toFixed(1)} seconds (${sumRedstone} game ticks)`,
      `${((sumGame + 4) / 20).toFixed(1)} seconds (${sumGame + 4} game ticks)`,
      `${((sumGame * 2) / 20).toFixed(1)} seconds (${sumGame * 2} game ticks)`,
    ].filter((w) => w !== ans);
    candidates.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `A Redstone signal passes sequentially through ${notches.length} Repeaters set to notches [${notches.join(', ')}]. What is the total delay?`,
      correct: ans,
      distractors: wrong,
      explanation: `Sum of notches = ${sumRedstone} redstone ticks = ${sumGame} game ticks = ${sec}s.`,
    });
  }

  // G) Comprehensive Hardcore Minecraft Knowledge Expansion (Blocks, Enchantment Costs, Brewing, Mob Drops, Technical Rules)
  const EXTRA_HARD_BANK: Array<[QuestionCategory, string, string, string[], string]> = [
    ['Combat & Bosses', 'How many blocks away can a Ghast detect and fire at a player in the Nether?', '64 blocks (when within clear line of sight)', ['16 blocks', '32 blocks', '128 blocks'], 'Ghasts detect and target players from up to 64 blocks away whenever they have clear line of sight.'],
    ['Combat & Bosses', 'How much damage does a direct Blaze melee hit deal on Hard difficulty?', '9 damage (4.5 hearts)', ['4 damage', '6 damage', '12 damage'], 'Blazes deal 4 on Easy, 6 on Normal, and 9 melee damage on Hard.'],
    ['Combat & Bosses', 'How much damage does a Vindicator\'s Iron Axe deal on Hard difficulty?', '19.5 damage (nearly 10 hearts unarmored)', ['7 damage', '13 damage', '26 damage'], 'Vindicators hit brutally hard: 7.5 on Easy, 13 on Normal, and 19.5 on Hard.'],
    ['Combat & Bosses', 'How much damage does a Ravager\'s melee attack deal on Hard difficulty?', '18 damage (9 hearts)', ['7 damage', '12 damage', '24 damage'], 'Ravagers deal 7 (Easy), 12 (Normal), and 18 (Hard) damage.'],
    ['Combat & Bosses', 'How much damage does an Enderman melee hit deal on Hard difficulty?', '10.5 damage (5.25 hearts)', ['4.5 damage', '7 damage', '15 damage'], 'Endermen deal 4.5 (Easy), 7 (Normal), and 10.5 (Hard) damage.'],
    ['Combat & Bosses', 'How much damage does a Piglin Brute\'s Golden Axe deal on Hard difficulty?', '19.5 damage (9.75 hearts)', ['7.5 damage', '13 damage', '24 damage'], 'Piglin Brutes match Vindicators on Hard at 19.5 damage.'],
    ['Combat & Bosses', 'How many seconds of Wither effect does a Wither Skeleton inflict on hit?', '10 seconds (200 game ticks)', ['3 seconds', '5 seconds', '20 seconds'], 'Wither Skeleton hits apply Wither for 10 seconds across all difficulties.'],
    ['Combat & Bosses', 'What is the base drop chance of a Wither Skeleton Skull without Looting vs with Looting III?', '2.5% base vs 5.5% with Looting III', ['5% base vs 15% with Looting III', '1% base vs 4% with Looting III', '10% base vs 25% with Looting III'], 'Base chance is 2.5%, increasing by +1% per Looting level up to 5.5%.'],
    ['Combat & Bosses', 'What is the exact explosion power of Charged Creepers vs regular Creepers vs TNT?', 'Charged Creeper: 6, TNT: 4, Regular Creeper: 3', ['Charged: 8, TNT: 4, Regular: 3', 'Charged: 6, TNT: 6, Regular: 4', 'Charged: 5, TNT: 4, Regular: 2'], 'Regular Creepers have power 3, TNT has power 4, Beds in Nether/End have power 5, and Charged Creepers/End Crystals have power 6.'],
    ['World & Ores', 'Which Overworld biome allows Emeralds to generate naturally underground?', 'Mountain / Windswept Hills / Grove / Meadow / Jagged Peaks / Frozen Peaks / Stony Peaks', ['Jungle and Bamboo Jungle', 'Badlands and Eroded Badlands', 'Deep Dark only'], 'Emerald Ore generates exclusively in mountain-family biomes.'],
    ['World & Ores', 'Which biome spawns Extra Gold Ore all the way up to Y = 256?', 'Badlands (all variants)', ['Desert', 'Stony Peaks', 'Mushroom Fields'], 'Badlands biomes generate abundant extra Gold Ore at high Y-levels.'],
    ['World & Ores', 'In which single biome do Drowned spawn naturally in high numbers, making Trident farming viable?', 'River biomes (and Dripstone Caves water pools)', ['Deep Warm Ocean only', 'Swamps only', 'Ice Spikes'], 'Rivers have dramatically higher Drowned spawn density than Oceans.'],
    ['Mechanics', 'What is the maximum Enchantment Protection Factor (EPF) cap from all armor enchantments combined?', '20 EPF (80% damage reduction cap)', ['16 EPF (64%)', '25 EPF (100%)', '12 EPF (48%)'], 'Total EPF across all 4 armor pieces is capped at 20, corresponding to 80% maximum enchantment reduction.'],
    ['Mechanics', 'Why is wearing 3 pieces of Protection IV + 1 piece of Blast Protection IV often recommended for End Crystal PvP?', '4×4 + 8 = 24 EPF (hitting the 20 EPF 80% cap against explosions while keeping high general protection)', ['Blast Protection ignores the cap', 'Protection IV only works against arrows', 'It grants 100% explosion immunity'], 'Blast Protection IV adds +8 EPF vs explosions, reaching the 20 EPF cap with three Protection IV pieces.'],
    ['Mechanics', 'What is the exact probability of receiving Ender Pearls from a single Gold Ingot Piglin barter in modern Java Edition?', '10/459 (~2.18%) for 2–4 Ender Pearls per barter', ['25% for 1 Ender Pearl', '10% for 4 Ender Pearls', '50% for 1–2 Ender Pearls'], 'Piglin bartering uses a weighted table of 459 total weight; Ender Pearls have weight 10 (~2.18%).'],
    ['Mechanics', 'How many blocks away can a Conduit attack hostile underwater mobs when fully powered (42 blocks)?', '8 blocks (dealing 4 damage every 2 seconds)', ['16 blocks', '32 blocks', '96 blocks'], 'While Conduit Power reaches 96 blocks, its offensive attack radius against hostile mobs is 8 blocks.'],
    ['Mechanics', 'How much faster is a Hopper Minecart than a regular stationary Hopper?', '8× faster (20 items/sec vs 2.5 items/sec)', ['2× faster', '4× faster', '16× faster'], 'Hopper Minecarts pull once per game tick instead of every 8 game ticks.'],
    ['Redstone', 'In a 2-hopper Etho Hopper Clock, how long does each item add to a full back-and-forth cycle?', '16 game ticks (0.8 seconds per item)', ['8 ticks (0.4s)', '20 ticks (1.0s)', '4 ticks (0.2s)'], 'Transferring one way takes 8 ticks (0.4s) and transferring back takes 8 ticks, totaling 0.8s per item.'],
    ['Redstone', 'What maximum signal strength does an inverted Daylight Detector output at midnight under clear skies?', '11 (not 15)', ['15', '8', '0'], 'An inverted Daylight Detector reaches signal strength 11 at midnight under clear skies.'],
    ['Mechanics', 'What is the maximum horizontal flow distance of Water from a source block on flat ground?', '7 blocks (8 blocks including the source)', ['4 blocks', '10 blocks', '15 blocks'], 'Water flows 7 blocks outward from its source on flat terrain.'],
    ['Mechanics', 'How far does Lava flow horizontally on flat ground in the Overworld vs the Nether?', '3 blocks in the Overworld vs 7 blocks in the Nether', ['7 in Overworld vs 3 in Nether', '4 in both', '7 in both'], 'Nether Lava flows faster and reaches 7 blocks like water, whereas Overworld Lava stops after 3 blocks.'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of EXTRA_HARD_BANK) {
    candidates.push({ difficulty: 'hard', category: cat, prompt, correct, distractors, explanation });
  }

  // Fill remaining Hard slots with precision XP Level Cost, Furnace Tick Specs, Combat Rules & Block Properties
  const XP_LEVEL_THRESHOLDS: Array<{ level: number; totalXp: string; wrong: string[] }> = [
    { level: 10, totalXp: '160 XP', wrong: ['100 XP', '250 XP', '315 XP'] },
    { level: 15, totalXp: '315 XP', wrong: ['200 XP', '450 XP', '550 XP'] },
    { level: 20, totalXp: '550 XP', wrong: ['315 XP', '720 XP', '910 XP'] },
    { level: 30, totalXp: '1,395 XP', wrong: ['910 XP', '1,000 XP', '2,500 XP'] },
    { level: 50, totalXp: '5,345 XP', wrong: ['2,500 XP', '3,920 XP', '8,000 XP'] },
  ];
  for (const xl of XP_LEVEL_THRESHOLDS) {
    candidates.push({
      difficulty: 'hard',
      category: 'Enchanting',
      prompt: `Starting from 0 XP, approximately how much total XP is required to reach Experience Level ${xl.level}?`,
      correct: xl.totalXp,
      distractors: xl.wrong,
      explanation: `Because each level costs progressively more XP, reaching Level ${xl.level} takes ${xl.totalXp}.`,
    });
  }

  const ZOMBIE_CURING_DISCOUNTS: Array<[number, string]> = [
    [1, '20 Emerald discount on primary trades (and capped to 1 cure in 1.20.2+)'],
    [5, 'Same as 1 cure in 1.20.2+ — curing discounts were capped to 1 cure maximum'],
  ];
  for (const [cures, result] of ZOMBIE_CURING_DISCOUNTS) {
    candidates.push({
      difficulty: 'hard',
      category: 'Villagers',
      prompt: `In modern Minecraft (1.20.2+), what trade discount does curing the same Zombie Villager ${cures} time${cures > 1 ? 's' : ''} give?`,
      correct: result,
      distractors: [
        'Reduces every trade to 1 Emerald permanently after 5 cures',
        'Doubles the price of all trades',
        'Resets their profession entirely',
      ],
      explanation: 'Minecraft 1.20.2 patched stacking zombie-curing discounts so only the first cure applies the major discount.',
    });
  }

  const MOB_XP_DROPS: Array<{ mob: string; xp: string; wrong: string[] }> = [
    { mob: 'Blaze', xp: '10 XP', wrong: ['5 XP', '15 XP', '20 XP'] },
    { mob: 'Guardian', xp: '10 XP', wrong: ['5 XP', '15 XP', '20 XP'] },
    { mob: 'Elder Guardian', xp: '10 XP', wrong: ['50 XP', '100 XP', '5 XP'] },
    { mob: 'Ravager', xp: '20 XP', wrong: ['5 XP', '10 XP', '50 XP'] },
    { mob: 'Piglin Brute', xp: '20 XP', wrong: ['5 XP', '10 XP', '35 XP'] },
    { mob: 'Evoker', xp: '10 XP', wrong: ['5 XP', '20 XP', '50 XP'] },
    { mob: 'Zombie / Skeleton / Creeper', xp: '5 XP', wrong: ['3 XP', '10 XP', '15 XP'] },
    { mob: 'Baby Zombie', xp: '12 XP', wrong: ['5 XP', '8 XP', '20 XP'] },
    { mob: 'Breeze', xp: '10 XP', wrong: ['5 XP', '20 XP', '30 XP'] },
    { mob: 'Warden', xp: '5 XP (plus 1 Sculk Catalyst)', wrong: ['500 XP', '100 XP', '50 XP'] },
  ];
  for (const mx of MOB_XP_DROPS) {
    candidates.push({
      difficulty: 'hard',
      category: 'Combat & Bosses',
      prompt: `How much experience (XP) does defeating a ${mx.mob} drop when killed by a player?`,
      correct: mx.xp,
      distractors: mx.wrong,
      explanation: `${mx.mob} drops ${mx.xp} upon player-attributed death.`,
    });
  }

  const ENCHANT_ARMOR_SLOTS: Array<{ slot: string; uniqueEnchants: string; wrong: string[] }> = [
    { slot: 'Helmet', uniqueEnchants: 'Respiration III and Aqua Affinity', wrong: ['Feather Falling IV and Depth Strider III', 'Swift Sneak III', 'Soul Speed III'] },
    { slot: 'Leggings', uniqueEnchants: 'Swift Sneak III', wrong: ['Depth Strider III', 'Aqua Affinity', 'Feather Falling IV'] },
    { slot: 'Boots', uniqueEnchants: 'Feather Falling IV, Depth Strider III, Frost Walker II, and Soul Speed III', wrong: ['Respiration III and Aqua Affinity', 'Swift Sneak III', 'Thorns IV'] },
    { slot: 'Chestplate', uniqueEnchants: 'None (all Chestplate enchants also work on other armor slots)', wrong: ['Swift Sneak III', 'Protection V', 'Blast Guard II'] },
  ];
  for (const ea of ENCHANT_ARMOR_SLOTS) {
    candidates.push({
      difficulty: 'hard',
      category: 'Enchanting',
      prompt: `Which Survival enchantments are exclusive to ${ea.slot} among the 4 armor slots?`,
      correct: ea.uniqueEnchants,
      distractors: ea.wrong,
      explanation: `${ea.slot} exclusivity: ${ea.uniqueEnchants}.`,
    });
  }

  // Diverse Technical Specs: Furnace Fuel Burn Ticks, Smelting Ticks, Boss/Combat & World Constants
  const HARD_TECH_MATRIX: Array<[QuestionCategory, string, string, string[], string]> = [
    ['Combat & Bosses', 'How long does an Axe hit disable an opponent\'s raised Shield in Java Edition?', '5 seconds (100 game ticks)', ['1 second', '2.5 seconds', '10 seconds'], 'An Axe disables a blocking Shield for 5 seconds (100 ticks).'],
    ['Combat & Bosses', 'What damage multiplier does a Critical Hit (striking while falling) apply to base melee damage in Java Edition?', '1.5× (+50% damage before enchants)', ['2.0× (+100%)', '1.25× (+25%)', '3.0× (+200%)'], 'Critical hits multiply base weapon damage by 1.5×.'],
    ['Combat & Bosses', 'Why can you NOT score a Critical Hit while sprinting in Java Edition?', 'Sprinting triggers a Knockback hit instead of a Critical Hit', ['Sprinting halves sword damage', 'Criticals only work underwater', 'Sprinting disables weapon cooldown'], 'Release Sprint or jump without sprinting on the descent to land a Critical Hit!'],
    ['Combat & Bosses', 'How much damage does a direct Sonic Boom attack from a Warden deal on Normal vs Hard, and does Armor reduce it?', '10 on Normal / 15 on Hard — and it bypasses Armor, Shields, and Enchantments (only Resistance effect reduces it)', ['20 damage, blocked by Shields', '8 damage, reduced 80% by Netherite', '15 damage, blocked by Protection IV'], 'Warden Sonic Booms pierce shields and armor completely!'],
    ['Combat & Bosses', 'What is the maximum range of the Warden\'s Sonic Boom attack?', '15 blocks horizontally, 20 blocks vertically', ['8 blocks', '32 blocks', '64 blocks'], 'Stay outside 15 blocks horizontally / 20 blocks vertically to avoid Sonic Booms.'],
    ['World & Ores', 'What are the exact minimum and maximum buildable Y-levels in the modern Overworld (1.18+)?', 'Y = -64 (bottom) to Y = 319 (top, 384 blocks tall)', ['Y = 0 to Y = 255', 'Y = -128 to Y = 512', 'Y = -64 to Y = 255'], 'Caves & Cliffs Part II expanded the Overworld height to 384 blocks (-64 to 319).'],
    ['World & Ores', 'What is the build height limit inside The Nether and The End?', 'Y = 0 to Y = 255 (256 blocks tall, with Nether Bedrock ceiling at Y=127)', ['Y = -64 to Y = 319', 'Y = 0 to Y = 127', 'Y = -64 to Y = 255'], 'Neither the Nether nor the End expanded to 384 height—they remain 0–255, with Nether terrain capped at Y=127.'],
    ['World & Ores', 'What happens when a Player stands above the Nether Bedrock roof (Y >= 128) in Survival Java Edition?', 'You can walk safely, build portals back, and place farms (though Beds still explode)', ['You instantly take Void damage', 'Blocks cannot be placed above Y=128', 'Hostile mobs deal 5× damage'], 'Java Edition allows building on the Nether roof between Y=128 and Y=255 (unlike Bedrock Edition\'s 128 build cap).'],
    ['World & Ores', 'At what Y-level does Ancient Debris generate in its highest concentration inside The Nether?', 'Y = 15 (generating up to Y = 119, peaking around Y = 15)', ['Y = -58', 'Y = 64', 'Y = 5 only'], 'Ancient Debris peaks at Y = 15 across two distribution blobs in the Nether.'],
    ['World & Ores', 'At what Y-level does Diamond Ore peak in density in modern Overworld generation (1.18+)?', 'Y = -59 (deepest Deepslate layers right above Bedrock)', ['Y = 11', 'Y = 16', 'Y = -16'], 'Diamonds now increase linearly downward toward Bedrock, peaking around Y = -59.'],
    ['World & Ores', 'At what Y-level does Iron Ore have its biggest underground vein peak (alongside mountain peaks)?', 'Y = 16 underground (and Y = 232 in mountains)', ['Y = -59', 'Y = 48', 'Y = -16'], 'Iron peaks at Y = 16 underground and at high mountain elevations (Y = 232).'],
    ['World & Ores', 'At what Y-level does Lapis Lazuli Ore peak in modern 1.18+ generation?', 'Y = 0 (with a buried distribution from -64 to 64)', ['Y = -59', 'Y = 48', 'Y = 128'], 'Lapis Lazuli peaks right around Y = 0 and never spawns exposed to air in its buried blob.'],
    ['World & Ores', 'At what Y-level does Copper Ore peak in modern Overworld generation?', 'Y = 48 (even richer inside Dripstone Caves)', ['Y = -59', 'Y = 16', 'Y = 128'], 'Copper peaks at Y = 48 between Y = -16 and Y = 112.'],
    ['World & Ores', 'At what Y-level does Gold Ore (outside Badlands) peak underground?', 'Y = -16', ['Y = 16', 'Y = 48', 'Y = -59'], 'Regular Overworld Gold Ore peaks at Y = -16 (whereas Badlands spawns extra Gold from Y = 32 to 256).'],
    ['Mechanics', 'What is the maximum XP level cost allowed on a Survival Anvil before it displays "Too Expensive!"?', '39 levels (anything costing 40+ is rejected in Survival)', ['30 levels', '50 levels', '64 levels'], 'Survival Anvils refuse any single repair or combine operation costing 40 levels or more.'],
    ['Mechanics', 'How many game ticks does a regular Furnace take to smelt 1 item vs a Blast Furnace/Smoker?', '200 game ticks (10 seconds) vs 100 game ticks (5 seconds)', ['100 ticks vs 50 ticks', '400 ticks vs 200 ticks', '160 ticks vs 80 ticks'], 'Regular Furnaces take 10s per item; Blast Furnaces and Smokers double speed to 5s.'],
    ['Mechanics', 'How many game ticks does 1 piece of Coal burn inside a Furnace?', '1,600 game ticks (80 seconds = 8 items smelted)', ['800 ticks', '2,400 ticks', '16,000 ticks'], 'Coal burns for 1,600 ticks, matching 8 items × 200 ticks/item.'],
    ['Mechanics', 'How many game ticks does 1 Lava Bucket burn inside a Furnace?', '20,000 game ticks (1,000 seconds = 100 items smelted)', ['10,000 ticks', '16,000 ticks', '32,000 ticks'], 'A Lava Bucket lasts 1,000 seconds in a Furnace, smelting 100 items and leaving an empty Bucket.'],
    ['Mechanics', 'How many game ticks does 1 Block of Coal burn inside a Furnace?', '16,000 game ticks (800 seconds = 80 items smelted)', ['14,400 ticks (72 items)', '20,000 ticks (100 items)', '1,600 ticks (8 items)'], 'Crafting 9 Coal into a Coal Block yields 80 items worth of burn time instead of 72!'],
    ['Redstone', 'What is Quasi-Connectivity (BUD powering) in Java Edition?', 'Pistons, Dispensers, and Droppers can be powered diagonally or from 2 blocks above, waiting for a block update', ['Redstone Dust carries signals through air gaps', 'Comparators multiply power by 2', 'Observers trigger continuously without updates'], 'Quasi-Connectivity is a famous Java Edition Redstone quirk inherited from Iron Doors.'],
    ['Redstone', 'How long is the output pulse emitted by an Observer when it detects a block update?', '1 redstone tick (2 game ticks = 100ms), delayed by 1 redstone tick', ['4 redstone ticks (8 game ticks)', '10 game ticks', '1 game tick (0.5 redstone ticks)'], 'Observers emit a crisp 2-game-tick (1 redstone tick) strength-15 pulse.'],
    ['Redstone', 'What is the maximum number of blocks a regular or sticky Piston can push at once (including Slime/Honey chains)?', '12 blocks', ['8 blocks', '15 blocks', '16 blocks'], 'Pistons stall if tasked with pushing 13 or more movable blocks.'],
    ['Redstone', 'How do you lock a Redstone Repeater so its output state freezes regardless of rear input changes?', 'Power its side directly with another active Repeater or Comparator', ['Place Obsidian directly above it', 'Right-click it while sneaking', 'Power it with a Torch underneath'], 'A locked Repeater displays a bedrock bar across its body and holds its current ON/OFF state.'],
    ['Redstone', 'How many game ticks is a single Hopper transfer cooldown between item moves?', '8 game ticks (0.4 seconds = 2.5 items per second)', ['2 game ticks', '4 game ticks', '20 game ticks'], 'Each Hopper item transfer imposes an 8-game-tick cooldown (2.5 items/s).'],
    ['Brewing', 'How many Tipped Arrows do you craft using 1 Lingering Potion surrounded by 8 Arrows?', '8 Tipped Arrows', ['1 Tipped Arrow', '4 Tipped Arrows', '16 Tipped Arrows'], 'Surrounding 1 Lingering Potion with 8 Arrows yields 8 matching Tipped Arrows.'],
    ['Brewing', 'In Java Edition, how many Tipped Arrows can a Cauldron full of a Potion dip (Bedrock feature vs Java)?', 'Potions cannot fill Cauldrons in Survival Java Edition — only Lingering Potions craft Tipped Arrows in Java!', ['64 Tipped Arrows per Cauldron in Java', '16 Arrows per Cauldron in Java', '32 Arrows per Cauldron in Java'], 'Filling Cauldrons with potions to dip up to 64 arrows is exclusive to Bedrock Edition.'],
    ['Combat & Bosses', 'How much total health (HP) does a Warden spawn with?', '500 HP (250 full hearts)', ['100 HP (50 hearts)', '300 HP (150 hearts)', '200 HP (100 hearts)'], 'The Warden has 500 HP—more than both the Ender Dragon (200 HP) and Java Wither (300 HP).'],
    ['Combat & Bosses', 'How much total health (HP) does the Ender Dragon have vs the Java Edition Wither?', 'Ender Dragon: 200 HP (100 hearts) vs Java Wither: 300 HP (150 hearts)', ['Both have 200 HP', 'Dragon: 500 HP vs Wither: 300 HP', 'Dragon: 300 HP vs Wither: 200 HP'], 'The Wither has 300 HP in Java (and 600 HP in Bedrock), compared to the Ender Dragon\'s 200 HP.'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of HARD_TECH_MATRIX) {
    candidates.push({ difficulty: 'hard', category: cat, prompt, correct, distractors, explanation });
  }

  // Redstone Signal Decay from Comparator/Source combinations (more unique values to ensure full 500 Hard!)
  for (let rear = 15; rear >= 3; rear--) {
    for (let side = 1; side <= 12; side++) {
      if (candidates.length >= 560) break;
      const diff = Math.max(0, rear - side);
      const wrong = [
        String(diff + 1),
        String(diff === 0 ? 2 : diff - 1),
        String(Math.min(15, rear + side)),
        String(rear >= side ? rear : 0),
        String(diff + 3),
      ].filter((v) => v !== String(diff));
      candidates.push({
        difficulty: 'hard',
        category: 'Redstone',
        prompt: `In a Redstone Subtract-Mode Comparator circuit, a container outputs strength ${rear} into the back while a side wire supplies strength ${side}. What is the Comparator's output?`,
        correct: String(diff),
        distractors: wrong,
        explanation: `Subtract Mode yields max(${rear} - ${side}, 0) = ${diff}.`,
      });
    }
  }

  candidates.push(...buildExtraHardCandidates());

  const base1500 = finalizeExactCount('hard', candidates, 1500);
  const base3000 = appendQuestionsToExactCount(base1500, 'hard', buildBatch2HardCandidates(), 3000);
  const base4500 = appendQuestionsToExactCount(base3000, 'hard', buildBatch3HardCandidates(), 4500);
  const base6000 = appendQuestionsToExactCount(base4500, 'hard', buildBatch4HardCandidates(), 6000);
  return appendQuestionsToExactCount(
    base6000,
    'hard',
    [...buildBatch5HardCandidates(), ...buildBatch6HardCandidates(), ...buildBatch7HardCandidates()],
    16666
  );
}

function finalizeExactCount(
  difficulty: Difficulty,
  rawList: RawQuestionInput[],
  targetCount = 1500
): QuizQuestion[] {
  return appendQuestionsToExactCount([], difficulty, rawList, targetCount);
}

function appendQuestionsToExactCount(
  existingBase: QuizQuestion[],
  difficulty: Difficulty,
  rawList: RawQuestionInput[],
  targetCount = 3000
): QuizQuestion[] {
  const result: QuizQuestion[] = [...existingBase];
  const usedPrompts = new Set<string>(
    existingBase.map((q) => q.prompt.trim().toLowerCase())
  );

  for (const raw of rawList) {
    if (result.length >= targetCount) break;
    const promptKey = raw.prompt.trim().toLowerCase();
    if (usedPrompts.has(promptKey)) continue;

    const indexStr = String(result.length + 1).padStart(4, '0');
    const id = `${difficulty}-${indexStr}`;
    const q = buildQuestion(id, raw);
    if (!q) continue;

    usedPrompts.add(promptKey);
    result.push(q);
  }

  // Unbounded non-repeating safeguard in case deduplication leaves a gap
  let extraIdx = 1;
  while (result.length < targetCount && extraIdx < 10000) {
    const a = extraIdx;
    const b = ((extraIdx * 7) % 13) + 2;
    let prompt = '';
    let correct = '';
    let distractors: string[] = [];
    let category: QuestionCategory = 'Basics';
    let explanation = '';

    if (difficulty === 'easy') {
      const logs = a + 10;
      const planks = logs * 4;
      prompt = `How many Wooden Planks do you craft in total from ${logs} Oak Logs?`;
      correct = String(planks);
      distractors = [String(planks + 4), String(logs * 2), String(planks + 8)];
      category = 'Crafting';
      explanation = `Each Oak Log crafts 4 planks, so ${logs} × 4 = ${planks}.`;
    } else if (difficulty === 'normal') {
      const stacks = a + 2;
      const items = stacks * 64;
      prompt = `How many Cobblestone blocks are inside ${stacks} full stacks of 64?`;
      correct = String(items);
      distractors = [String(items + 64), String(stacks * 16), String(items - 32)];
      category = 'Survival';
      explanation = `${stacks} × 64 = ${items} blocks.`;
    } else {
      const ticks = a * 2 + b;
      const sec = (ticks / 20).toFixed(2);
      prompt = `In a 20-TPS Minecraft server, how many real-world seconds equal ${ticks} game ticks?`;
      correct = `${sec}s`;
      distractors = [
        `${(ticks / 10).toFixed(2)}s`,
        `${(ticks / 40).toFixed(2)}s`,
        `${(ticks / 60).toFixed(2)}s`,
      ];
      category = 'Mechanics';
      explanation = `At 20 ticks per second, ${ticks} / 20 = ${sec}s.`;
    }

    const promptKey = prompt.toLowerCase();
    if (!usedPrompts.has(promptKey)) {
      const indexStr = String(result.length + 1).padStart(4, '0');
      const q = buildQuestion(`${difficulty}-${indexStr}`, {
        difficulty,
        category,
        prompt,
        correct,
        distractors,
        explanation,
      });
      if (q) {
        usedPrompts.add(promptKey);
        result.push(q);
      }
    }
    extraIdx++;
  }

  return result;
}

export function buildFullQuestionBank(): QuizQuestion[] {
  return [...generateEasy1500(), ...generateNormal1500(), ...generateHard1500()];
}
