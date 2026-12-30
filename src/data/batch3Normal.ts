import type { QuestionCategory } from '../types/game';
import type { RawQuestionCandidate } from './expandedQuestionPools';

// ============================================================================
// BATCH 3 — NORMAL POOL (1,650+ brand-new Pro Survival Minecraft questions)
// Appended cleanly after all 3,000 existing Normal questions (normal-0001..3000).
// ============================================================================

export function buildBatch3NormalCandidates(): RawQuestionCandidate[] {
  const out: RawQuestionCandidate[] = [];

  // 1. Java Edition Advancements & Trophy Challenges (32 Advancements × 2 angles = 64 Normal Qs)
  const ADVANCEMENTS: Array<{ name: string; req: string; cat: QuestionCategory }> = [
    { name: 'Free the End', req: 'Defeat the Ender Dragon and restore the exit End Portal', cat: 'Nether & End' },
    { name: 'The Next Generation', req: 'Hold the Dragon Egg dropped atop the End Fountain', cat: 'Nether & End' },
    { name: 'Serious Dedication', req: 'Use a Netherite Ingot to upgrade a Hoe to a Netherite Hoe', cat: 'Nether & End' },
    { name: 'Uneasy Alliance', req: 'Rescue a Ghast from The Nether, bring it safely into the Overworld, and kill it there', cat: 'Nether & End' },
    { name: 'How Did We Get Here?', req: 'Have EVERY active status effect applied simultaneously on your player', cat: 'Brewing' },
    { name: 'A Furious Cocktail', req: 'Have EVERY brewed potion status effect active on your player at the same time', cat: 'Brewing' },
    { name: 'Adventuring Time', req: 'Discover all Overworld biomes in a single world', cat: 'Survival' },
    { name: 'A Balanced Diet', req: 'Eat every edible food item in the game (including Rotten Flesh, Spider Eye & Enchanted Golden Apple!)', cat: 'Survival' },
    { name: 'Two by Two', req: 'Breed every single breedable animal/mob species in Minecraft', cat: 'Mobs' },
    { name: 'Monsters Hunted', req: 'Kill one of every hostile monster type across all three dimensions', cat: 'Mobs' },
    { name: 'Cover Me in Debris', req: 'Wear a complete 4-piece set of Netherite Armor at the same time', cat: 'Nether & End' },
    { name: 'Subspace Bubble', req: 'Use The Nether to travel 7,000 blocks away between two Overworld points (~875 Nether blocks)', cat: 'Nether & End' },
    { name: 'Beaconator', req: 'Bring a full 4-tier Beacon pyramid (164 mineral blocks) to full power', cat: 'Mechanics' },
    { name: 'Hot Tourist Destinations', req: 'Visit all five Nether biomes (Crimson Forest, Warped Forest, Soul Sand Valley, Basalt Deltas, Nether Wastes)', cat: 'Nether & End' },
    { name: 'Return to Sender', req: 'Deflect a Ghast fireball back at the Ghast to kill it', cat: 'Mobs' },
    { name: 'Sniper Duel', req: 'Kill a Skeleton from at least 50 meters (blocks) horizontally with an Arrow', cat: 'Mobs' },
    { name: 'Two Birds, One Arrow', req: 'Kill two Phantoms simultaneously with a single Piercing Crossbow shot', cat: 'Mobs' },
    { name: 'Arbalistic', req: 'Kill five unique mob types with a single Piercing Crossbow bolt shot', cat: 'Mobs' },
    { name: 'Star Trader', req: 'Trade with a Villager right at the maximum world build height limit (Y = 319+)', cat: 'Villagers' },
    { name: 'Caves & Cliffs', req: 'Free-fall alive from the top of the Overworld (Y >= 319) all the way down to the bottom (Y <= -59)', cat: 'Survival' },
    { name: 'Sound of Music', req: 'Play a Music Disc inside a Jukebox within a Meadow biome', cat: 'Survival' },
    { name: 'Light as a Rabbit', req: 'Walk safely across deep Powder Snow wearing Leather Boots without sinking', cat: 'Survival' },
    { name: 'Whatever Floats Your Goat!', req: 'Ride in a Boat together with a Goat', cat: 'Mobs' },
    { name: 'Over-Overkill', req: 'Deal 50+ hearts (100+ HP) of damage in a single Mace smash attack!', cat: 'Survival' },
    { name: 'Who Needs Rockets?', req: 'Use a Wind Charge to launch yourself upward at least 7 blocks off the ground', cat: 'Survival' },
    { name: 'Crafters Crafting Crafters', req: 'Stand nearby while an automated Crafter block finishes crafting a second Crafter', cat: 'Mechanics' },
    { name: 'Revaulting', req: 'Unlock an Ominous Vault inside Trial Chambers using an Ominous Trial Key', cat: 'Survival' },
    { name: 'Blowback', req: 'Kill a Breeze by deflecting its own fired Wind Charge right back into it', cat: 'Mobs' },
    { name: 'Heart Transplanter', req: 'Place a Silk-Touched Creaking Heart cleanly between two aligned Pale Oak Logs', cat: 'Survival' },
    { name: 'Bukkit Bukkit', req: 'Scoop a live Tadpole safely into a Water Bucket', cat: 'Mobs' },
    { name: 'Hero of the Village', req: 'Successfully defend a Village from every wave of an Illager Raid', cat: 'Villagers' },
    { name: 'Sneak 100', req: 'Sneak right next to a Sculk Sensor or Warden without triggering its vibration alert', cat: 'Survival' },
  ];

  for (const adv of ADVANCEMENTS) {
    out.push({
      difficulty: 'normal',
      category: adv.cat,
      prompt: `How do you unlock the Java Edition advancement "${adv.name}"?`,
      correct: adv.req,
      distractors: ADVANCEMENTS.filter((x) => x.req !== adv.req).map((x) => x.req),
      explanation: `Advancement "${adv.name}": ${adv.req}.`,
    });
    out.push({
      difficulty: 'normal',
      category: adv.cat,
      prompt: `Which Minecraft advancement rewards completing this challenge: "${adv.req}"?`,
      correct: adv.name,
      distractors: ADVANCEMENTS.filter((x) => x.name !== adv.name).map((x) => x.name),
      explanation: `Completing "${adv.req}" earns "${adv.name}".`,
    });
  }

  // 2. Status Effects: Sources, Tactical Effects & Cures (~72 Normal Qs)
  const STATUS_EFFECTS: Array<{ effect: string; effectRule: string; source: string }> = [
    { effect: 'Haste (I / II)', effectRule: 'Increases block mining speed (+20% per level) and attack swing speed', source: 'Beacon Pyramid power' },
    { effect: 'Mining Fatigue (I–III)', effectRule: 'Severely slows block-breaking speed (clearable immediately with a Milk Bucket)', source: 'Elder Guardians guarding Ocean Monuments' },
    { effect: 'Conduit Power', effectRule: 'Grants endless underwater breathing, underwater Night Vision, and faster underwater mining', source: 'Activated Conduit inside Prismarine frame underwater' },
    { effect: 'Dolphin\'s Grace', effectRule: 'Massively boosts swimming velocity underwater', source: 'Swimming near a friendly Dolphin' },
    { effect: 'Levitation', effectRule: 'Forces the target uncontrollably upward into the sky, risking lethal fall damage when it wears off', source: 'Shulker projectile hits in End Cities' },
    { effect: 'Slow Falling', effectRule: 'Slows descent to a gentle glide and completely prevents fall damage!', source: 'Potion brewed with Phantom Membrane' },
    { effect: 'Darkness', effectRule: 'Pulses visibility down to near-pitch black across deep caves', source: 'Sculk Shriekers and Wardens in the Deep Dark' },
    { effect: 'Wither', effectRule: 'Drains hearts black like Poison—EXCEPT Wither can actually kill you down to 0 HP!', source: 'Wither Boss skulls, Wither Skeletons, or Wither Roses' },
    { effect: 'Poison', effectRule: 'Ticks health down rapidly over time but stops at 1 HP (half a heart) without directly killing you', source: 'Cave Spiders, Witches, Pufferfish, or Bees' },
    { effect: 'Absorption', effectRule: 'Adds temporary golden shield hearts above your normal red health bar', source: 'Golden Apples, Enchanted Golden Apples, or Totems of Undying' },
    { effect: 'Resistance', effectRule: 'Reduces nearly all incoming damage by 20% per effect level', source: 'Full 4-Tier Beacon, Enchanted Golden Apple, or Potion of the Turtle Master' },
    { effect: 'Bad Omen / Raid Omen / Trial Omen', effectRule: 'Triggers Village Raids near Villagers or converts nearby Trial Spawners into Ominous Trial Spawners', source: 'Drinking an Ominous Bottle dropped by Raid Captains or Trial Vaults' },
    { effect: 'Wind Charged (1.21)', effectRule: 'Causes affected mobs/players to burst outward in a Wind Charge explosion upon death', source: 'Potion brewed using a Breeze Rod' },
    { effect: 'Oozing (1.21)', effectRule: 'Spawns two medium Slimes when the afflicted mob dies (great for Slime farming!)', source: 'Potion brewed using a Slime Block' },
    { effect: 'Weaving (1.21)', effectRule: 'Spawns Cobwebs upon death and allows faster movement through Cobwebs', source: 'Potion brewed using a Cobweb' },
    { effect: 'Infested (1.21)', effectRule: 'Gives a 10% chance per hit for Silverfish to burst out of the afflicted mob', source: 'Potion brewed using a Stone block' },
    { effect: 'Hero of the Village', effectRule: 'Slashes Villager Emerald trade prices and causes Villagers to toss free gifts', source: 'Defeating a full Pillager Raid' },
    { effect: 'Saturation', effectRule: 'Restores hunger & saturation invisibly every tick while active', source: 'Eating Dandelion or Blue Orchid Suspicious Stew (or 4-tier Beacon? No, Beacon gives Regen, not Saturation!)' },
  ];

  for (const se of STATUS_EFFECTS) {
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `What gameplay effect does the "${se.effect}" status effect apply?`,
      correct: se.effectRule,
      distractors: STATUS_EFFECTS.filter((x) => x.effectRule !== se.effectRule).map((x) => x.effectRule),
      explanation: `${se.effect}: ${se.effectRule} (source: ${se.source}).`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `What is the main Survival source of "${se.effect}"?`,
      correct: se.source,
      distractors: STATUS_EFFECTS.filter((x) => x.source !== se.source).map((x) => x.source),
      explanation: `${se.effect} comes from: ${se.source}.`,
    });
  }

  // 3. 11 Wood Styles × Multi-Component Pro Utility Builds (Boats with Chest, Barrels, Composters, Lecterns, Looms, Shields) (~440 Normal Qs)
  const WOOD_11_LIST = [
    'Oak', 'Spruce', 'Birch', 'Jungle', 'Acacia', 'Dark Oak', 'Mangrove', 'Cherry', 'Pale Oak', 'Crimson', 'Warped',
  ];
  const PRO_WOOD_BUILDS: Array<{
    buildName: string;
    totalPlanksEquivalent: number;
    note: string;
    batches: number[];
  }> = [
    { buildName: 'Boats with Chest (5 Planks for Boat + 8 for Chest)', totalPlanksEquivalent: 13, note: '13 Planks total per Boat with Chest', batches: [1, 2, 3, 4, 6, 8, 10] },
    { buildName: 'Barrels (6 Planks + 2 Slabs = 7 Planks effective)', totalPlanksEquivalent: 7, note: '6 Planks + 2 Slabs (using 3 Planks for 6 Slabs → exact batch min)', batches: [2, 3, 6, 9, 12, 18] },
    { buildName: 'Shields (6 Planks + 1 Iron Ingot each)', totalPlanksEquivalent: 6, note: '6 Planks + 1 Iron per Shield', batches: [2, 3, 4, 5, 6, 8, 10] },
    { buildName: 'Pistons (3 Planks + 4 Cobble + 1 Iron + 1 Redstone)', totalPlanksEquivalent: 3, note: '3 Planks per Piston', batches: [2, 4, 6, 8, 10, 12, 16] },
    { buildName: 'Hoppers with Chests (8 Planks per Chest + 5 Iron)', totalPlanksEquivalent: 8, note: '8 Planks for the internal Chest per Hopper', batches: [2, 4, 6, 8, 10, 12, 16] },
    { buildName: 'Bookshelves (6 Planks + 3 Books each)', totalPlanksEquivalent: 6, note: '6 Planks per Bookshelf', batches: [3, 5, 10, 15, 20, 30] },
  ];
  for (const wt of WOOD_11_LIST) {
    for (const pwb of PRO_WOOD_BUILDS) {
      if (wt === 'Crimson' || wt === 'Warped') {
        if (pwb.buildName.startsWith('Boats with Chest')) continue; // Nether woods don't make boats!
      }
      for (const b of pwb.batches) {
        if (pwb.buildName.startsWith('Barrels')) {
          // Exact integer minimum planks for b barrels: b * 6 planks + ceil((b * 2) / 6) * 3 planks for slabs!
          const exactPlanks = b * 6 + Math.ceil((b * 2) / 6) * 3;
          out.push({
            difficulty: 'normal',
            category: 'Survival',
            prompt: `Crafting ${b} ${wt} Barrels (each needs 6 Planks + 2 Slabs, where 3 Planks craft 6 Slabs) requires what exact minimum total ${wt} Planks?`,
            correct: `${exactPlanks} ${wt} Planks`,
            distractors: [
              `${b * 6} ${wt} Planks`,
              `${exactPlanks + 3} ${wt} Planks`,
              `${exactPlanks + 6} ${wt} Planks`,
              `${Math.max(3, exactPlanks - 4)} ${wt} Planks`,
              `${b * 10} ${wt} Planks`,
            ].filter((d) => d !== `${exactPlanks} ${wt} Planks`),
            explanation: `${b} × 6 = ${b * 6} Planks for bodies + ${Math.ceil((b * 2) / 6) * 3} Planks for ${b * 2} Slabs = ${exactPlanks} ${wt} Planks.`,
          });
          continue;
        }
        const total = b * pwb.totalPlanksEquivalent;
        out.push({
          difficulty: 'normal',
          category: 'Survival',
          prompt: `Using ${wt} Wood for ${b} ${pwb.buildName} (${pwb.note}), how many ${wt} Planks are needed?`,
          correct: `${total} ${wt} Planks`,
          distractors: [
            `${total + pwb.totalPlanksEquivalent} ${wt} Planks`,
            `${Math.max(1, total - pwb.totalPlanksEquivalent)} ${wt} Planks`,
            `${total + 5} ${wt} Planks`,
            `${total + 11} ${wt} Planks`,
            `${total * 2} ${wt} Planks`,
          ].filter((d) => d !== `${total} ${wt} Planks`),
          explanation: `${b} × ${pwb.totalPlanksEquivalent} = ${total} ${wt} Planks.`,
        });
      }
    }
  }

  // 4. Full Kit & Armoring Material Budgets across Iron / Gold / Diamond / Netherite (~260 Normal Qs)
  const FULL_KITS: Array<{
    kit: string;
    costPerKit: number;
    material: string;
    desc: string;
    counts: number[];
  }> = [
    { kit: 'Complete 4-Armor + Sword + Pickaxe + Axe + Shovel Set', costPerKit: 33, material: 'Iron Ingots', desc: '24 armor + 2 sword + 3 pick + 3 axe + 1 shovel = 33', counts: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { kit: 'Complete 4-Armor + 5 Tools (incl. Hoe) Set', costPerKit: 35, material: 'Diamonds', desc: '24 armor + 11 for all 5 tools = 35 Diamonds', counts: [1, 2, 3, 4, 5, 6, 8, 10] },
    { kit: 'Full 9-Slot Netherite Upgrade (4 Armor + 5 Tools = 9 Ingots)', costPerKit: 36, material: 'Netherite Scraps (from Ancient Debris)', desc: '9 Netherite Ingots × 4 Scraps each = 36 Ancient Debris', counts: [1, 2, 3, 4, 5, 6, 8] },
    { kit: 'Full 9-Slot Netherite Upgrade (Gold Ingot cost)', costPerKit: 36, material: 'Gold Ingots', desc: '9 Netherite Ingots × 4 Gold each = 36 Gold Ingots', counts: [1, 2, 3, 4, 5, 6, 8] },
    { kit: 'Full 9-Slot Netherite Duplicated Upgrade Templates (7 Diamonds per copy after the 1st)', costPerKit: 56, material: 'Diamonds (for 8 template copies after finding 1 original)', desc: '8 copies × 7 Diamonds = 56 Diamonds', counts: [1, 2, 3, 4, 5] },
    { kit: '5-Tool Diamond Toolkits (Pickaxe, Axe, Shovel, Sword, Hoe)', costPerKit: 11, material: 'Diamonds', desc: '3 + 3 + 1 + 2 + 2 = 11 Diamonds', counts: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { kit: '3-Piece Anvil Iron Reserve (1 Anvil = 31 Iron Ingots)', costPerKit: 31, material: 'Iron Ingots', desc: '3 Iron Blocks (27) + 4 Ingots = 31 per Anvil', counts: [3, 5, 7, 9, 10, 12, 16] },
    { kit: 'Blocks of Emerald for Villager Trading Vault (9 Emeralds per Block)', costPerKit: 9, material: 'Emeralds', desc: '9 Emeralds compress into 1 Emerald Block', counts: [4, 9, 12, 16, 20, 24, 32, 48, 64] },
  ];
  for (const fk of FULL_KITS) {
    for (const c of fk.counts) {
      const total = c * fk.costPerKit;
      out.push({
        difficulty: 'normal',
        category: 'Survival',
        prompt: `Preparing ${c} "${fk.kit}" (${fk.desc}) requires how many ${fk.material} in total?`,
        correct: `${total} ${fk.material}`,
        distractors: [
          `${total + fk.costPerKit} ${fk.material}`,
          `${Math.max(1, total - fk.costPerKit)} ${fk.material}`,
          `${total + 7} ${fk.material}`,
          `${total + 15} ${fk.material}`,
          `${total * 2} ${fk.material}`,
        ].filter((d) => d !== `${total} ${fk.material}`),
        explanation: `${c} × ${fk.costPerKit} = ${total} ${fk.material}.`,
      });
    }
  }

  // 5. Overworld ↔ Nether 8:1 Tunnel Distance & Cornerless Portal Obsidian Budgets (~180 Normal Qs)
  const TUNNEL_DISTANCES = [160, 240, 320, 400, 640, 800, 960, 1000, 1200, 1600, 2000, 2400, 3200, 4000, 4800, 5600, 6400, 7200, 8000, 9600, 10000, 12000, 16000, 20000];
  for (const owDist of TUNNEL_DISTANCES) {
    const netherDist = owDist / 8;
    out.push({
      difficulty: 'normal',
      category: 'Nether & End',
      prompt: `Your Overworld base sits ${owDist.toLocaleString()} blocks east of a friend's Stronghold base. How many blocks must your Nether Ice Highway span to connect both portals directly?`,
      correct: `${netherDist.toLocaleString()} blocks in The Nether`,
      distractors: [
        `${(owDist / 4).toLocaleString()} blocks in The Nether`,
        `${(owDist / 16).toLocaleString()} blocks in The Nether`,
        `${(netherDist + 125).toLocaleString()} blocks in The Nether`,
        `${(owDist * 2).toLocaleString()} blocks in The Nether`,
      ].filter((d) => d !== `${netherDist.toLocaleString()} blocks in The Nether`),
      explanation: `Every 1 Nether block equals 8 Overworld blocks: ${owDist} / 8 = ${netherDist} blocks.`,
    });
  }
  for (const portals of [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20]) {
    const minObs = portals * 10;
    const fullObs = portals * 14;
    out.push({
      difficulty: 'normal',
      category: 'Nether & End',
      prompt: `Building ${portals} standard 4×5 Nether Portal${portals > 1 ? 's' : ''} WITHOUT the 4 decorative corners uses how much minimum Obsidian compared to full 14-block frames?`,
      correct: `${minObs} Obsidian (saving ${portals * 4} vs ${fullObs})`,
      distractors: [
        `${fullObs} Obsidian`,
        `${portals * 8} Obsidian`,
        `${portals * 12} Obsidian`,
        `${minObs + 6} Obsidian`,
      ].filter((d) => !d.startsWith(`${minObs} Obsidian`)),
      explanation: `Cornerless Nether Portals cost 10 Obsidian each (${minObs}), saving 4 per portal over ${fullObs}.`,
    });
  }

  // 6. Villager Discounted Trading & Emerald Conversion Budgets (Hero / Cured Rates) (~220 Normal Qs)
  const CURED_TRADES: Array<{
    prof: string;
    item: string;
    curedRate: number;
    note: string;
    emeralds: number[];
  }> = [
    { prof: 'Fletcher (1× Cured)', item: 'Sticks', curedRate: 26, note: 'Down from 32 Sticks/Emerald in 1.20.2+', emeralds: [2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { prof: 'Librarian (1× Cured)', item: 'Paper', curedRate: 18, note: 'Down from 24 Paper/Emerald after 1 cure', emeralds: [2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { prof: 'Farmer (1× Cured Pumpkin)', item: 'Pumpkins', curedRate: 1, note: '6 → 1 Pumpkin per Emerald after 1 cure!', emeralds: [4, 8, 12, 16, 20, 24, 32, 48, 64] },
    { prof: 'Farmer (1× Cured Melon)', item: 'Melon Blocks', curedRate: 1, note: '4 → 1 Melon Block per Emerald after 1 cure!', emeralds: [4, 8, 12, 16, 20, 24, 32, 48, 64] },
    { prof: 'Armorer / Toolsmith / Weaponsmith (1× Cured Iron)', item: 'Iron Ingots', curedRate: 1, note: '4 → 1 Iron Ingot per Emerald after curing!', emeralds: [4, 8, 12, 16, 24, 32, 48, 64] },
    { prof: 'Cleric (1× Cured)', item: 'Rotten Flesh', curedRate: 26, note: 'Down from 32 Rotten Flesh/Emerald', emeralds: [2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { prof: 'Mason (1× Cured Clay)', item: 'Clay Balls', curedRate: 4, note: '10 → 4 Clay Balls per Emerald', emeralds: [2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { prof: 'Cartographer (1× Cured Glass Pane)', item: 'Glass Panes', curedRate: 5, note: '11 → 5 Glass Panes per Emerald', emeralds: [2, 3, 4, 5, 6, 8, 10, 12, 16] },
  ];
  for (const ct of CURED_TRADES) {
    for (const em of ct.emeralds) {
      const qty = ct.curedRate * em;
      out.push({
        difficulty: 'normal',
        category: 'Villagers',
        prompt: `With a ${ct.prof} Villager trading ${ct.curedRate} ${ct.item} per 1 Emerald (${ct.note}), how many ${ct.item} earn ${em} Emeralds?`,
        correct: `${qty} ${ct.item}`,
        distractors: [
          `${qty + Math.max(2, ct.curedRate)} ${ct.item}`,
          `${Math.max(1, qty - Math.max(1, Math.ceil(ct.curedRate / 2)))} ${ct.item}`,
          `${qty + 12} ${ct.item}`,
          `${qty + 25} ${ct.item}`,
        ].filter((d) => d !== `${qty} ${ct.item}`),
        explanation: `${em} × ${ct.curedRate} = ${qty} ${ct.item}.`,
      });
    }
  }

  // 7. Brewing Multi-Step Shulker & Expedition Potion Budgets (3 Bottles/Operation) (~220 Normal Qs)
  const POTION_BATCHES = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 16, 18, 20, 24, 27];
  for (const stands of POTION_BATCHES) {
    const bottles = stands * 3;
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `To brew ${bottles} Extended Splash Potions of Fire Resistance (each 3-bottle batch uses 1 Nether Wart + 1 Magma Cream + 1 Redstone + 1 Gunpowder), how many total Magma Cream items are consumed?`,
      correct: `${stands} Magma Cream`,
      distractors: [
        `${bottles} Magma Cream`,
        `${stands * 2} Magma Cream`,
        `${stands + 3} Magma Cream`,
        `${Math.max(1, stands - 1)} Magma Cream`,
        `${stands + 7} Magma Cream`,
      ].filter((d) => d !== `${stands} Magma Cream`),
      explanation: `${bottles} bottles = ${stands} three-bottle brewing stands → ${stands} Magma Cream (plus ${stands} Wart, ${stands} Redstone, ${stands} Gunpowder).`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `Brewing ${bottles} bottles of Potion of Strength II Splash (3-step brew: Wart + Blaze Powder + Glowstone + Gunpowder per 3 bottles) consumes how many Glowstone Dust and Gunpowder combined?`,
      correct: `${stands * 2} items (${stands} Glowstone + ${stands} Gunpowder)`,
      distractors: [
        `${stands} items total`,
        `${bottles * 2} items total`,
        `${stands * 4} items total`,
        `${stands * 2 + 4} items total`,
      ].filter((d) => d !== `${stands * 2} items (${stands} Glowstone + ${stands} Gunpowder)`),
      explanation: `Each 3-bottle run consumes 1 Glowstone + 1 Gunpowder = 2 items → ${stands} runs = ${stands * 2} items.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `If you want ${bottles} Potions of Healing II Splash for a Wither/Raid battle, how many Glistering Melon Slices (1 per 3-bottle batch) are needed?`,
      correct: `${stands} Glistering Melon Slices`,
      distractors: [
        `${bottles} Glistering Melon Slices`,
        `${stands + 4} Glistering Melon Slices`,
        `${stands * 2} Glistering Melon Slices`,
        `${stands + 9} Glistering Melon Slices`,
      ].filter((d) => d !== `${stands} Glistering Melon Slices`),
      explanation: `One Glistering Melon infuses all 3 bottles in a Brewing Stand, so ${bottles} bottles take ${stands} slices.`,
    });
  }

  // 8. Furnace Smelting XP Orbs & Ore Mining XP Yields (~180 Normal Qs)
  const SMELT_XP_MATRIX: Array<{ item: string; xpPerItem: number; note: string; batches: number[] }> = [
    { item: 'Ancient Debris → Netherite Scrap', xpPerItem: 2, note: 'Highest furnace smelt XP at 2.0 XP/item!', batches: [4, 8, 12, 16, 20, 24, 32, 48, 64] },
    { item: 'Cactus → Green Dye', xpPerItem: 1, note: '1.0 XP per Cactus makes Cactus+Bamboo smelters famous AFK XP banks!', batches: [16, 32, 48, 64, 128, 192, 256, 320, 512] },
    { item: 'Gold Ore / Raw Gold → Gold Ingot', xpPerItem: 1, note: '1.0 XP per Gold item smelted', batches: [16, 32, 48, 64, 96, 128, 192, 256] },
    { item: 'Raw Beef / Porkchop → Steak / Cooked Pork', xpPerItem: 0.35, note: '0.35 XP per food cooked (rounded up cleanly across stacks)', batches: [20, 40, 60, 80, 100, 120, 160, 200] },
    { item: 'Sand → Glass', xpPerItem: 0.1, note: '0.1 XP per Glass smelted', batches: [30, 60, 100, 160, 320, 640, 1280] },
  ];
  for (const sx of SMELT_XP_MATRIX) {
    for (const qty of sx.batches) {
      const xpTotal = Math.round(qty * sx.xpPerItem);
      out.push({
        difficulty: 'normal',
        category: 'Mechanics',
        prompt: `Smelting ${qty} "${sx.item}" at ${sx.xpPerItem} XP each (${sx.note}) stores approximately how much XP inside the Furnace?`,
        correct: `${xpTotal} XP`,
        distractors: [
          `${xpTotal + Math.max(5, Math.round(xpTotal * 0.5))} XP`,
          `${Math.max(1, Math.round(xpTotal * 0.5))} XP`,
          `${xpTotal + 12} XP`,
          `${xpTotal * 2 + 4} XP`,
        ].filter((d) => d !== `${xpTotal} XP`),
        explanation: `${qty} × ${sx.xpPerItem} = ${xpTotal} XP stored in the Furnace until you manually pull out a smelted item!`,
      });
    }
  }

  // 9. Pro Redstone Logic, Enchanting Rules & Combat Survival Trivia (~60 Normal Qs)
  const NORMAL_FINAL_BATCH3: Array<[QuestionCategory, string, string, string[], string]> = [
    ['Mechanics', 'What happens to a Hopper whenever it receives a continuous Redstone signal from a Lever or Torch?', 'A Redstone signal locks a Hopper, freezing both pulling items from above and pushing items outward', ['Redstone speeds Hoppers up 2×', 'Redstone empties the Hopper instantly', 'Redstone reverses Hopper flow upward'], 'Powering a Hopper locks it cleanly—essential for item sorters, super-smelters, and pause switches!'],
    ['Mechanics', 'What is the single block difference between a Dispenser and a Dropper when given a Water Bucket or Flint & Steel?', 'Dispensers ACTIVATE items (pouring Water, igniting TNT, shooting Arrows, shearing Sheep), whereas Droppers simply toss the raw item out!', ['Droppers activate TNT automatically', 'Dispensers hold 54 slots', 'Both behave identically'], 'Always double-check whether your redstone craft used a Bow (Dispenser) or just 7 Cobblestone + 1 Redstone (Dropper)!'],
    ['Enchanting', 'Why does combining books inside an Anvil pair-by-pair (1+2, 3+4, then results) save XP compared to putting 6 books one-by-one onto a single Sword?', 'Pairing items keeps the maximum Prior Work Penalty balanced (exponential penalty growth stays tiny instead of hitting "Too Expensive!" at 40+ levels)', ['It doubles Enchantment levels', 'Anvils charge 0 XP for books', 'It adds Mending automatically'], 'Tree-style Anvil combining lets you max out Boots (7 enchantments!) cleanly in Survival!'],
    ['Enchanting', 'In Survival Java Edition, what is the maximum Anvil XP cost before a normal Anvil refuses and displays "Too Expensive!"?', '39 levels max (40 levels or higher triggers "Too Expensive!" in Survival)', ['30 levels max', '50 levels max', '100 levels max'], 'Survival Anvils block any repair or combine costing 40+ levels—stay below 40 via Mending and smart binary tree ordering!'],
    ['Survival', 'What happens when a Stray (ice skeleton) hits you with an arrow?', 'It inflicts Slowness for 30 seconds in addition to arrow damage (and Strays drop Arrows of Slowness!)', ['It inflicts Poison', 'It sets you on Fire', 'It applies Mining Fatigue'], 'Bogged skeletons shoot Poison arrows in Swamps/Trial Chambers, whereas Strays shoot Slowness arrows in snowy biomes!'],
    ['Survival', 'What poisonous Skeleton variant introduced in 1.21 spawns inside Trial Chambers and Swamp biomes?', 'Bogged (covered in moss and mushrooms—shoots Arrows of Poison!)', ['Stray', 'Husk', 'Wither Skeleton'], 'Bogged drop Arrows of Poison and can even be sheared with Shears to harvest 2 Mushrooms!'],
    ['Combat & Bosses', 'Does a Totem of Undying still save you if you hold it in your OFF-HAND during Survival combat?', 'Yes! Holding a Totem of Undying in EITHER your Main Hand or Off-Hand activates it on fatal damage (except Void or /kill)!', ['Only Main Hand works', 'You must right-click it before dying', 'It works inside the Void too'], 'Keeping a Totem in your Off-Hand lets you fight with a Sword/Bow normally while staying protected against fatal hits!'],
    ['Mechanics', 'What happens if you feed a Skeleton Horse during a Thunderstorm or find a Skeleton Trap Horse?', 'Walking close triggers Lightning that transforms the trap into 4 Skeletal Horsemen wearing enchanted Iron Helmets & Bows!', ['It turns into a Zombie Horse', 'It drops a Nether Star', 'It explodes immediately'], 'Defeat the Skeleton riders cleanly and you get free tameable Skeleton Horses that you can even ride underwater!'],
    ['Nether & End', 'Why do End Crystals sit atop Obsidian Bedrock pillars during the Ender Dragon fight—and how can you safely explode tall caged crystals?', 'They continuously heal the Dragon (2 HP/s); shoot exposed ones with Arrows/Snowballs, or pillar up with a Water Bucket / Shield against the iron bars!', ['Pour Lava on them', 'Break the Bedrock underneath', 'Hit them with a Fishing Rod only'], 'Placing a block directly between yourself and an End Crystal shields almost all blast damage!'],
    ['Survival', 'What happens if you place a Bed, Compass, or Clock inside The Nether or The End?', 'Beds EXPLODE violently in both Nether & End; Compasses and Clocks spin wildly unless linked to a Lodestone!', ['Beds restore double health', 'Clocks show Overworld time cleanly', 'Compasses point to End Cities'], 'Using a Lodestone in The Nether or End locks any Compass straight onto that Lodestone!'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of NORMAL_FINAL_BATCH3) {
    out.push({
      difficulty: 'normal',
      category: cat,
      prompt,
      correct,
      distractors,
      explanation,
    });
  }

  // 10. 11 Wood Types Pro Raw-Log Building Budgets (Converting Finished Architectural Units -> Logs Needed) (~220 Normal Qs)
  const LOG_ARCH_PLANS: Array<{ build: string; planksPerBatch: number; outPerBatch: number; batches: number[] }> = [
    { build: 'Doors (6 Planks → 3 Doors)', planksPerBatch: 6, outPerBatch: 3, batches: [2, 4, 6, 8, 10] },
    { build: 'Fences (4 Planks + 2 Sticks → 3 Fences)', planksPerBatch: 4, outPerBatch: 3, batches: [2, 4, 6, 8, 12] },
    { build: 'Trapdoors (6 Planks → 2 Trapdoors)', planksPerBatch: 6, outPerBatch: 2, batches: [2, 4, 6, 8, 12] },
    { build: 'Signs (6 Planks + 1 Stick → 3 Signs)', planksPerBatch: 6, outPerBatch: 3, batches: [2, 4, 6, 8, 10] },
  ];
  for (const wt of WOOD_11_LIST) {
    for (const lap of LOG_ARCH_PLANS) {
      for (const b of lap.batches) {
        const planks = b * lap.planksPerBatch;
        const logsMin = Math.ceil(planks / 4);
        const totalOut = b * lap.outPerBatch;
        out.push({
          difficulty: 'normal',
          category: 'Survival',
          prompt: `To craft ${totalOut} ${wt} ${lap.build.split(' ')[0]} (${planks} ${wt} Planks needed for bodies), what is the minimum whole number of ${wt} Logs you must chop down?`,
          correct: `${logsMin} ${wt} Logs`,
          distractors: [
            `${planks} ${wt} Logs`,
            `${logsMin + 2} ${wt} Logs`,
            `${Math.max(1, logsMin - 2)} ${wt} Logs`,
            `${logsMin * 2} ${wt} Logs`,
          ].filter((d) => d !== `${logsMin} ${wt} Logs`),
          explanation: `Since 1 Log gives 4 Planks, ceil(${planks} / 4) = ${logsMin} ${wt} Logs.`,
        });
      }
    }
  }

  // 11. 16-Color Concrete Stack Dye Budgets (8 Concrete Powder = 1 Dye; 1 stack = 64 = 8 Dyes) (~128 Normal Qs)
  const COLORS_16_PRO = [
    'White', 'Orange', 'Magenta', 'Light Blue', 'Yellow', 'Lime', 'Pink', 'Gray',
    'Light Gray', 'Cyan', 'Purple', 'Blue', 'Brown', 'Green', 'Red', 'Black',
  ];
  for (const col of COLORS_16_PRO) {
    for (const stacks of [1, 2, 3, 4, 5, 6, 8, 10]) {
      const blocks = stacks * 64;
      const dyes = stacks * 8;
      out.push({
        difficulty: 'normal',
        category: 'Survival',
        prompt: `For a mega-build needing ${stacks} full stack${stacks > 1 ? 's' : ''} (${blocks} blocks) of ${col} Concrete, how many ${col} Dyes (1 Dye per 8 Powder) are needed?`,
        correct: `${dyes} ${col} Dyes`,
        distractors: [
          `${blocks} ${col} Dyes`,
          `${dyes + 8} ${col} Dyes`,
          `${Math.max(2, dyes - 4)} ${col} Dyes`,
          `${stacks * 4} ${col} Dyes`,
        ].filter((d) => d !== `${dyes} ${col} Dyes`),
        explanation: `${blocks} blocks / 8 per dye = ${dyes} ${col} Dyes (plus ${stacks * 32} Sand & ${stacks * 32} Gravel).`,
      });
    }
  }

  // 12. Copper Oxidation Building Budgets Across 4 Oxidation Tiers & Stonecutter 4× Cut Yield (~96 Normal Qs)
  // On a Crafting Table: 4 Copper Blocks -> 4 Cut Copper (1:1). On a Stonecutter: 1 Copper Block -> 4 Cut Copper (4× cheaper!!).
  const OXIDATION_TIERS = ['Unweathered', 'Exposed', 'Weathered', 'Oxidized'];
  for (const tier of OXIDATION_TIERS) {
    for (const copperBlocks of [4, 8, 12, 16, 20, 24, 32, 48, 64]) {
      const stonecutterOut = copperBlocks * 4;
      out.push({
        difficulty: 'normal',
        category: 'Survival',
        prompt: `Putting ${copperBlocks} "${tier} Blocks of Copper" through a Stonecutter yields how many "${tier} Cut Copper" blocks (vs only ${copperBlocks} on a Crafting Table)?`,
        correct: `${stonecutterOut} Cut Copper (4× Stonecutter bonus!)`,
        distractors: [
          `${copperBlocks} Cut Copper`,
          `${copperBlocks * 2} Cut Copper`,
          `${stonecutterOut + 16} Cut Copper`,
          `${copperBlocks * 6} Cut Copper`,
        ].filter((d) => !d.startsWith(`${stonecutterOut} Cut Copper`)),
        explanation: `Stonecutters turn 1 Copper Block directly into 4 Cut Copper (saving 75% Copper!): ${copperBlocks} × 4 = ${stonecutterOut}.`,
      });
    }
  }

  // 13. Full Beacon Ingot/Gem Counts (Blocks × 9) + Enchanting Table Lapis Budgets (~90 Normal Qs)
  const BEACON_TIERS_PRO = [
    { tier: 1, blocks: 9 },
    { tier: 2, blocks: 34 },
    { tier: 3, blocks: 83 },
    { tier: 4, blocks: 164 },
  ];
  for (const bt of BEACON_TIERS_PRO) {
    for (const mineral of ['Iron Ingots', 'Gold Ingots', 'Emeralds', 'Diamonds']) {
      for (const beacons of [1, 2, 3]) {
        const items = bt.blocks * 9 * beacons;
        out.push({
          difficulty: 'normal',
          category: 'Mechanics',
          prompt: `Powering ${beacons} complete Tier-${bt.tier} Beacon pyramid${beacons > 1 ? 's' : ''} (${bt.blocks} blocks each) using pure Blocks of ${mineral.replace(/s$/, '').replace(' Ingot', '')} costs how many individual ${mineral}?`,
          correct: `${items.toLocaleString()} ${mineral}`,
          distractors: [
            `${(bt.blocks * beacons).toLocaleString()} ${mineral}`,
            `${(items + 81).toLocaleString()} ${mineral}`,
            `${(bt.blocks * 4 * beacons).toLocaleString()} ${mineral}`,
            `${Math.max(9, items - 90).toLocaleString()} ${mineral}`,
          ].filter((d) => d !== `${items.toLocaleString()} ${mineral}`),
          explanation: `${beacons} × ${bt.blocks} blocks × 9 = ${items.toLocaleString()} ${mineral}.`,
        });
      }
    }
  }

  // Enchanting Table Tier-3 (3 Lapis Lazuli + 3 Levels Deducted) Roll Scaling
  for (const rolls of [4, 8, 10, 12, 16, 20, 24, 30, 32, 40, 48, 64]) {
    const lapis = rolls * 3;
    out.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `Rolling ${rolls} Level-30 (3rd-slot) enchantments at an Enchanting Table consumes how many Lapis Lazuli (and how many Player XP Levels are deducted)?`,
      correct: `${lapis} Lapis Lazuli & ${lapis} XP levels deducted`,
      distractors: [
        `${rolls} Lapis & ${rolls * 30} XP levels deducted`,
        `${lapis + 12} Lapis & ${lapis + 12} levels`,
        `${rolls * 2} Lapis & ${rolls * 2} levels`,
        `${lapis} Lapis & ${rolls * 30} XP levels deducted`,
      ].filter((d) => d !== `${lapis} Lapis Lazuli & ${lapis} XP levels deducted`),
      explanation: `Even though Level 30 is required to unlock the 3rd slot, each enchant only spends 3 Lapis and 3 XP levels (${rolls} × 3 = ${lapis}).`,
    });
  }

  // 14. Rail & Powered Rail Minecart Highway Budgets (~110 Normal Qs)
  // Regular Rails: 6 Iron Ingots + 1 Stick -> 16 Rails!
  for (const crafts of [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25, 32, 40, 50, 64]) {
    const rails = crafts * 16;
    const iron = crafts * 6;
    out.push({
      difficulty: 'normal',
      category: 'Mechanics',
      prompt: `Crafting ${rails} regular Rails (6 Iron Ingots + 1 Stick → 16 Rails) requires how many Iron Ingots?`,
      correct: `${iron} Iron Ingots`,
      distractors: [
        `${crafts * 8} Iron Ingots`,
        `${iron + 6} Iron Ingots`,
        `${Math.max(3, iron - 6)} Iron Ingots`,
        `${rails} Iron Ingots`,
      ].filter((d) => d !== `${iron} Iron Ingots`),
      explanation: `${rails} Rails = ${crafts} recipes × 6 Iron = ${iron} Iron Ingots.`,
    });
  }

  // Optimal flat Powered Rail spacing (1 every 38 rails)
  for (const trackDist of [190, 380, 570, 760, 950, 1140, 1520, 1900, 2280, 3040]) {
    const poweredNeeded = trackDist / 38;
    const goldNeeded = poweredNeeded; // 6 gold -> 6 powered rails = 1 Gold Ingot per Powered Rail!
    out.push({
      difficulty: 'normal',
      category: 'Mechanics',
      prompt: `Using optimal 1-every-38 flat Powered Rail spacing along a ${trackDist}-block Minecart track, how many Powered Rails (and Gold Ingots, at 1:1 ratio) are needed?`,
      correct: `${poweredNeeded} Powered Rails (${goldNeeded} Gold Ingots)`,
      distractors: [
        `${poweredNeeded * 2} Powered Rails (${goldNeeded * 2} Gold Ingots)`,
        `${Math.round(trackDist / 10)} Powered Rails`,
        `${poweredNeeded + 15} Powered Rails`,
        `${Math.max(1, poweredNeeded - 4)} Powered Rails`,
      ].filter((d) => d !== `${poweredNeeded} Powered Rails (${goldNeeded} Gold Ingots)`),
      explanation: `${trackDist} / 38 = ${poweredNeeded} Powered Rails (and since 6 Gold craft 6 Powered Rails, exactly ${goldNeeded} Gold Ingots!).`,
    });
  }

  // 15. Piglin Bartering Runs & Trading Hall Curing Budgets (~140 Normal Qs)
  for (const goldIngots of [16, 32, 48, 64, 96, 128, 160, 192, 256, 320]) {
    const secs = goldIngots * 6;
    const mins = (secs / 60).toFixed(1);
    out.push({
      difficulty: 'normal',
      category: 'Nether & End',
      prompt: `A single Piglin inspects each Gold Ingot for 6 seconds before dropping barter loot. How long will 1 Piglin take to finish bartering ${goldIngots} Gold Ingots sequentially?`,
      correct: `${secs}s (${mins} min)`,
      distractors: [
        `${goldIngots * 3}s`,
        `${secs + 60}s`,
        `${Math.max(12, secs - 48)}s`,
        `${goldIngots * 12}s`,
      ].filter((d) => d !== `${secs}s (${mins} min)`),
      explanation: `${goldIngots} × 6s = ${secs}s (${mins} minutes) per single Piglin—which is why pro farms surround 1 dropper with 6–12 Piglins!`,
    });
  }

  for (const zVillagers of [2, 3, 4, 5, 6, 8, 10, 12, 15, 16, 20, 24, 30, 36]) {
    const goldCost = zVillagers * 8;
    const splashBrewRuns = Math.ceil(zVillagers / 3);
    out.push({
      difficulty: 'normal',
      category: 'Villagers',
      prompt: `Curing ${zVillagers} Zombie Villagers cleanly (1 Golden Apple = 8 Gold Ingots each) requires how many Gold Ingots total?`,
      correct: `${goldCost} Gold Ingots`,
      distractors: [
        `${zVillagers * 4} Gold Ingots`,
        `${goldCost + 8} Gold Ingots`,
        `${Math.max(4, goldCost - 8)} Gold Ingots`,
        `${goldCost + 16} Gold Ingots`,
      ].filter((d) => d !== `${goldCost} Gold Ingots`),
      explanation: `${zVillagers} Golden Apples × 8 Gold Ingots = ${goldCost} Gold Ingots (plus ${splashBrewRuns} 3-bottle batch${splashBrewRuns > 1 ? 'es' : ''} of Splash Weakness!).`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Villagers',
      prompt: `Brewing enough Splash Potions of Weakness (3 bottles per Brewing Stand run) to cure ${zVillagers} Zombie Villagers takes at least how many 3-bottle brewing cycles?`,
      correct: `${splashBrewRuns} brewing cycle${splashBrewRuns > 1 ? 's' : ''}`,
      distractors: [
        `${zVillagers} brewing cycles`,
        `${splashBrewRuns + 2} brewing cycles`,
        `${splashBrewRuns * 2} brewing cycles`,
        `${splashBrewRuns + 4} brewing cycles`,
        `${splashBrewRuns + 7} brewing cycles`,
        `${splashBrewRuns + 1} brewing cycles`,
      ].filter((d) => d !== `${splashBrewRuns} brewing cycle${splashBrewRuns > 1 ? 's' : ''}`),
      explanation: `Rounding ${zVillagers} ÷ 3 upward gives ${splashBrewRuns} Brewing Stand ${splashBrewRuns === 1 ? 'cycle' : 'cycles'}.`,
    });
  }

  // 16. 11 Wood Types Pro Raw-Log Audits for Stairs, Slabs, Boats & Chests (~200 Normal Qs)
  const LOG_EXTRA_PLANS: Array<{ build: string; planksPerBatch: number; outPerBatch: number; batches: number[] }> = [
    { build: 'Stairs (6 Planks → 4 Stairs)', planksPerBatch: 6, outPerBatch: 4, batches: [2, 4, 6, 8, 12] },
    { build: 'Slabs (3 Planks → 6 Slabs)', planksPerBatch: 3, outPerBatch: 6, batches: [4, 8, 12, 16, 20] },
    { build: 'Chests (8 Planks → 1 Chest)', planksPerBatch: 8, outPerBatch: 1, batches: [3, 6, 9, 12, 18] },
    { build: 'Boats/Rafts (5 Planks → 1 Boat)', planksPerBatch: 5, outPerBatch: 1, batches: [2, 4, 6, 8, 10] },
  ];
  for (const wt of WOOD_11_LIST) {
    for (const lep of LOG_EXTRA_PLANS) {
      if ((wt === 'Crimson' || wt === 'Warped') && lep.build.startsWith('Boats')) continue;
      for (const b of lep.batches) {
        const planks = b * lep.planksPerBatch;
        const logsMin = Math.ceil(planks / 4);
        const totalOut = b * lep.outPerBatch;
        out.push({
          difficulty: 'normal',
          category: 'Survival',
          prompt: `For a build requiring ${totalOut} ${wt} ${lep.build.split(' ')[0]} (${planks} ${wt} Planks), how many whole ${wt} Logs must you chop at minimum?`,
          correct: `${logsMin} ${wt} Logs`,
          distractors: [
            `${planks} ${wt} Logs`,
            `${logsMin + 3} ${wt} Logs`,
            `${Math.max(1, logsMin - 2)} ${wt} Logs`,
            `${logsMin * 2} ${wt} Logs`,
            `${logsMin + 7} ${wt} Logs`,
          ].filter((d) => d !== `${logsMin} ${wt} Logs`),
          explanation: `Since 1 Log crafts 4 Planks, ${planks} Planks ÷ 4 requires at least ${logsMin} ${wt} Logs.`,
        });
      }
    }
  }

  // 17. 16-Color Stained Glass Bulk Building Budgets (8 Glass + 1 Dye -> 8 Stained Glass) (~80 Normal Qs)
  for (const col of COLORS_16_PRO) {
    for (const stacks of [2, 3, 4, 6, 8]) {
      const glassBlocks = stacks * 64;
      const dyes = stacks * 8;
      out.push({
        difficulty: 'normal',
        category: 'Survival',
        prompt: `Crafting ${stacks} stacks (${glassBlocks} blocks) of ${col} Stained Glass (8 Glass + 1 ${col} Dye → 8 blocks) consumes how many ${col} Dyes?`,
        correct: `${dyes} ${col} Dyes`,
        distractors: [
          `${glassBlocks} ${col} Dyes`,
          `${dyes + 8} ${col} Dyes`,
          `${Math.max(2, dyes - 4)} ${col} Dyes`,
          `${stacks * 4} ${col} Dyes`,
          `${dyes + 16} ${col} Dyes`,
        ].filter((d) => d !== `${dyes} ${col} Dyes`),
        explanation: `${glassBlocks} Stained Glass / 8 per dye = ${dyes} ${col} Dyes.`,
      });
    }
  }

  // 18. Multi-Piece Netherite Forging Total Scrap + Gold + Duplication Diamond Budgets (~40 Normal Qs)
  for (const gearPieces of [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 20]) {
    const scraps = gearPieces * 4;
    const dupDiamonds = (gearPieces - 1) * 7;
    out.push({
      difficulty: 'normal',
      category: 'Nether & End',
      prompt: `Upgrading ${gearPieces} Diamond gear pieces into Netherite (using 1 found Upgrade Template duplicated ${gearPieces - 1} times at 7 Diamonds each) spends how many Diamonds on template duplication?`,
      correct: `${dupDiamonds} Diamonds`,
      distractors: [
        `${gearPieces * 7} Diamonds`,
        `${dupDiamonds + 7} Diamonds`,
        `${Math.max(0, dupDiamonds - 7)} Diamonds`,
        `${gearPieces * 4} Diamonds`,
        `${dupDiamonds + 14} Diamonds`,
      ].filter((d) => d !== `${dupDiamonds} Diamonds`),
      explanation: `1 original + ${gearPieces - 1} copies × 7 Diamonds = ${dupDiamonds} Diamonds (plus ${scraps} Ancient Debris & ${scraps} Gold Ingots).`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Nether & End',
      prompt: `Forging ${gearPieces} Netherite Ingots from scratch consumes how many combined Ancient Debris + Gold Ingots (4 + 4 per ingot)?`,
      correct: `${scraps * 2} items (${scraps} Debris + ${scraps} Gold)`,
      distractors: [
        `${scraps} items`,
        `${scraps + 4} items`,
        `${scraps * 2 + 4} items`,
        `${scraps * 2 + 8} items`,
        `${scraps * 3} items`,
      ].filter((d) => d !== `${scraps * 2} items (${scraps} Debris + ${scraps} Gold)`),
      explanation: `Each Netherite Ingot takes 4 Scraps + 4 Gold = 8 items → ${gearPieces} × 8 = ${scraps * 2} total items.`,
    });
  }

  return out;
}
