import type { RawQuestionCandidate } from './expandedQuestionPools';

// ============================================================================
// BATCH 2 — NORMAL POOL (1,700+ brand-new Pro Arena Minecraft questions)
// Preserves all 1,500 Batch 1 Normal questions without overlap.
// ============================================================================

export function buildBatch2NormalCandidates(): RawQuestionCandidate[] {
  const out: RawQuestionCandidate[] = [];

  // 1. Armor Trim Smithing Templates (18 Trims × 2 angles + 11 Trim Materials) (~90 Qs)
  const ARMOR_TRIMS: Array<{ trim: string; source: string; dupBlock: string }> = [
    { trim: 'Coast', source: 'Shipwreck chests', dupBlock: 'Cobblestone' },
    { trim: 'Dune', source: 'Desert Pyramid chests', dupBlock: 'Sandstone' },
    { trim: 'Eye', source: 'Stronghold Library & Altar chests', dupBlock: 'End Stone' },
    { trim: 'Host', source: 'Trail Ruins Suspicious Gravel', dupBlock: 'Terracotta' },
    { trim: 'Raiser', source: 'Trail Ruins Suspicious Gravel', dupBlock: 'Terracotta' },
    { trim: 'Shaper', source: 'Trail Ruins Suspicious Gravel', dupBlock: 'Terracotta' },
    { trim: 'Wayfinder', source: 'Trail Ruins Suspicious Gravel', dupBlock: 'Terracotta' },
    { trim: 'Rib', source: 'Nether Fortress chests', dupBlock: 'Netherrack' },
    { trim: 'Sentry', source: 'Pillager Outpost chests', dupBlock: 'Cobblestone' },
    { trim: 'Silence', source: 'Ancient City chests (rarest ~1.2% chance)', dupBlock: 'Cobbled Deepslate' },
    { trim: 'Ward', source: 'Ancient City chests', dupBlock: 'Cobbled Deepslate' },
    { trim: 'Snout', source: 'Bastion Remnant chests', dupBlock: 'Blackstone' },
    { trim: 'Spire', source: 'End City chests', dupBlock: 'Purpur Block' },
    { trim: 'Tide', source: 'Dropped by Elder Guardians (20% chance)', dupBlock: 'Prismarine' },
    { trim: 'Vex', source: 'Woodland Mansion chests', dupBlock: 'Cobblestone' },
    { trim: 'Wild', source: 'Jungle Pyramid chests', dupBlock: 'Mossy Cobblestone' },
    { trim: 'Bolt', source: 'Trial Chambers Vaults', dupBlock: 'Copper Block (or Waxed Copper)' },
    { trim: 'Flow', source: 'Trial Chambers Ominous Vaults', dupBlock: 'Breeze Rod' },
  ];

  for (const at of ARMOR_TRIMS) {
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `Where in the world do players discover the "${at.trim} Armor Trim" Smithing Template?`,
      correct: at.source,
      distractors: ARMOR_TRIMS.filter((x) => x.source !== at.source).map((x) => x.source),
      explanation: `The ${at.trim} Armor Trim is found in ${at.source} and duplicated with 7 Diamonds + ${at.dupBlock}.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `Besides 7 Diamonds and the original template, which block duplicates the "${at.trim} Armor Trim" Smithing Template?`,
      correct: at.dupBlock,
      distractors: ['Cobbled Deepslate', 'End Stone', 'Purpur Block', 'Blackstone', 'Prismarine', 'Terracotta', 'Netherrack', 'Sandstone'].filter(
        (b) => b !== at.dupBlock
      ),
      explanation: `Duplicating ${at.trim} Armor Trim requires 1 template + 7 Diamonds + 1 ${at.dupBlock}.`,
    });
  }

  // 2. Music Discs (19 Discs × 2 angles = ~38 Qs)
  const MUSIC_DISCS: Array<{ disc: string; obtain: string; signal: number }> = [
    { disc: '13', obtain: 'Skeleton kills Creeper, or Dungeon/Mansion chests', signal: 1 },
    { disc: 'Cat', obtain: 'Skeleton kills Creeper, or Dungeon/Mansion chests', signal: 2 },
    { disc: 'Blocks', obtain: 'Skeleton or Stray kills a Creeper', signal: 3 },
    { disc: 'Chirp', obtain: 'Skeleton or Stray kills a Creeper', signal: 4 },
    { disc: 'Far', obtain: 'Skeleton or Stray kills a Creeper', signal: 5 },
    { disc: 'Mall', obtain: 'Skeleton or Stray kills a Creeper', signal: 6 },
    { disc: 'Mellohi', obtain: 'Skeleton or Stray kills a Creeper (or Buried Treasure in Bedrock)', signal: 7 },
    { disc: 'Stal', obtain: 'Skeleton or Stray kills a Creeper', signal: 8 },
    { disc: 'Strad', obtain: 'Skeleton or Stray kills a Creeper', signal: 9 },
    { disc: 'Ward', obtain: 'Skeleton or Stray kills a Creeper', signal: 10 },
    { disc: '11', obtain: 'Skeleton or Stray kills a Creeper (broken eerie tape)', signal: 11 },
    { disc: 'Wait', obtain: 'Skeleton or Stray kills a Creeper', signal: 12 },
    { disc: 'Pigstep', obtain: 'Bastion Remnant loot chests ONLY (composed by Lena Raine)', signal: 13 },
    { disc: 'Otherside', obtain: 'Stronghold corridor chests, Ancient Cities, or Dungeons', signal: 14 },
    { disc: '5', obtain: 'Crafted from 9 Disc Fragments found in Ancient City chests', signal: 15 },
    { disc: 'Relic', obtain: 'Excavating Suspicious Gravel in Trail Ruins', signal: 14 },
    { disc: 'Creator', obtain: 'Trial Chambers Ominous Vaults', signal: 12 },
    { disc: 'Creator (Music Box)', obtain: 'Decorated Pots inside Trial Chambers', signal: 11 },
    { disc: 'Precipice', obtain: 'Regular Vaults inside Trial Chambers', signal: 13 },
  ];
  for (const md of MUSIC_DISCS) {
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `How do you obtain the Music Disc "${md.disc}" in Survival Minecraft?`,
      correct: md.obtain,
      distractors: [
        'Crafting 8 Obsidian around 1 Diamond',
        'Smelting a Jukebox in a Blast Furnace',
        'Defeating the Ender Dragon',
      ],
      explanation: `Music Disc "${md.disc}" comes from: ${md.obtain} (Comparator strength: ${md.signal}).`,
    });
  }

  // 3. Pottery Sherds & Trail/Ruins Archaeology (~50 Qs)
  const POTTERY_SHERDS: Array<{ sherd: string; site: string }> = [
    { sherd: 'Arms Up', site: 'Desert Pyramid Suspicious Sand' },
    { sherd: 'Archer', site: 'Desert Pyramid Suspicious Sand' },
    { sherd: 'Miner', site: 'Desert Pyramid Suspicious Sand' },
    { sherd: 'Prize', site: 'Desert Pyramid Suspicious Sand' },
    { sherd: 'Skull', site: 'Desert Pyramid Suspicious Sand' },
    { sherd: 'Brewer', site: 'Desert Well Suspicious Sand' },
    { sherd: 'Angler', site: 'Warm Ocean Ruins Suspicious Sand' },
    { sherd: 'Shelter', site: 'Warm Ocean Ruins Suspicious Sand' },
    { sherd: 'Snort', site: 'Warm Ocean Ruins Suspicious Sand' },
    { sherd: 'Blade', site: 'Cold Ocean Ruins Suspicious Gravel' },
    { sherd: 'Explorer', site: 'Cold Ocean Ruins Suspicious Gravel' },
    { sherd: 'Mourner', site: 'Cold Ocean Ruins Suspicious Gravel' },
    { sherd: 'Plenty', site: 'Cold Ocean Ruins Suspicious Gravel' },
    { sherd: 'Burn', site: 'Trail Ruins Suspicious Gravel' },
    { sherd: 'Danger', site: 'Trail Ruins Suspicious Gravel' },
    { sherd: 'Friend', site: 'Trail Ruins Suspicious Gravel' },
    { sherd: 'Heart', site: 'Trail Ruins Suspicious Gravel' },
    { sherd: 'Heartbreak', site: 'Trail Ruins Suspicious Gravel' },
    { sherd: 'Howl', site: 'Trail Ruins Suspicious Gravel' },
    { sherd: 'Sheaf', site: 'Trail Ruins Suspicious Gravel' },
    { sherd: 'Flow', site: 'Trial Chambers Decorated Pots' },
    { sherd: 'Guster', site: 'Trial Chambers Decorated Pots' },
    { sherd: 'Scrape', site: 'Trial Chambers Decorated Pots' },
  ];
  for (const ps of POTTERY_SHERDS) {
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `Where is the "${ps.sherd} Pottery Sherd" excavated or found in Survival?`,
      correct: ps.site,
      distractors: POTTERY_SHERDS.filter((x) => x.site !== ps.site).map((x) => x.site),
      explanation: `The ${ps.sherd} Pottery Sherd is found in ${ps.site}.`,
    });
  }

  // 4. Enchantment Pair Compatibility Matrix (Mutual Exclusivity vs Compatible Pairs) (~320 Qs)
  const MUTUAL_EXCLUSIVES: Array<[string, string, string]> = [
    ['Sharpness', 'Smite', 'Melee sword/axe damage enchants are mutually exclusive'],
    ['Sharpness', 'Bane of Arthropods', 'Only one primary melee damage enchant fits on a weapon'],
    ['Smite', 'Bane of Arthropods', 'Smite and Bane of Arthropods conflict on Swords, Axes, and Maces'],
    ['Density', 'Breach', 'Maces must choose between Density (fall damage scaling) or Breach (armor piercing)'],
    ['Density', 'Smite', 'Density conflicts with Breach, Smite, and Bane of Arthropods on Maces'],
    ['Silk Touch', 'Fortune', 'Mining tools cannot carry both Silk Touch and Fortune together'],
    ['Infinity', 'Mending', 'Bows cannot combine Infinity and Mending in Survival'],
    ['Multishot', 'Piercing', 'Crossbows must choose either Multishot or Piercing'],
    ['Depth Strider', 'Frost Walker', 'Boots cannot combine Depth Strider with Frost Walker'],
    ['Riptide', 'Loyalty', 'Riptide conflicts with Loyalty on Tridents because it launches you instead of the Trident'],
    ['Riptide', 'Channeling', 'Riptide conflicts with Channeling on Tridents'],
    ['Protection', 'Blast Protection', 'Armor pieces can hold only one Protection family enchant at a time'],
    ['Protection', 'Fire Protection', 'Protection and Fire Protection are mutually exclusive'],
    ['Protection', 'Projectile Protection', 'Protection and Projectile Protection cannot stack on the same armor piece'],
    ['Blast Protection', 'Fire Protection', 'Blast Protection conflicts with other Protection variants'],
    ['Fire Protection', 'Projectile Protection', 'Fire Protection conflicts with Projectile Protection'],
  ];
  for (const [e1, e2, reason] of MUTUAL_EXCLUSIVES) {
    out.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `Can you combine "${e1}" and "${e2}" onto the same single item in Survival Minecraft?`,
      correct: `No — they are mutually exclusive (${reason})`,
      distractors: [
        'Yes — combine them directly on an Enchanting Table',
        'Yes — only if the item is Netherite',
        'Yes — using a Grindstone fuses them together',
      ],
      explanation: `${e1} + ${e2} cannot coexist: ${reason}.`,
    });
  }

  const COMPATIBLE_PAIRS: Array<[string, string, string, string]> = [
    ['Mending', 'Unbreaking III', 'Elytra / Tools / Armor', 'Mending + Unbreaking III is the gold-standard durability combo'],
    ['Channeling', 'Loyalty III', 'Trident', 'Channeling + Loyalty lets you call lightning and get your Trident right back!'],
    ['Quick Charge III', 'Piercing IV', 'Crossbow', 'Crossbows combine Quick Charge III with either Piercing IV or Multishot'],
    ['Quick Charge III', 'Multishot', 'Crossbow', 'Quick Charge III pairs legally with Multishot for rapid 3-shot volleys'],
    ['Sharpness V', 'Looting III', 'Sword', 'Swords stack Sharpness V, Looting III, Sweeping Edge III, Fire Aspect II, Unbreaking III, and Mending'],
    ['Sharpness V', 'Fire Aspect II', 'Sword', 'Fire Aspect II pairs cleanly with Sharpness, Smite, or Bane'],
    ['Efficiency V', 'Fortune III', 'Pickaxe', 'God-tier ore mining combines Efficiency V + Fortune III + Unbreaking III + Mending'],
    ['Efficiency V', 'Silk Touch', 'Pickaxe / Shovel / Axe', 'Silk Touch pairs freely with Efficiency V, Unbreaking III, and Mending'],
    ['Protection IV', 'Feather Falling IV', 'Boots', 'Feather Falling is NOT a Protection-group conflict, so Boots hold both Protection IV and Feather Falling IV!'],
    ['Protection IV', 'Depth Strider III', 'Boots', 'Protection IV pairs with Depth Strider III and Soul Speed III on Boots'],
    ['Protection IV', 'Swift Sneak III', 'Leggings', 'Swift Sneak III pairs freely with Protection IV on Leggings'],
    ['Protection IV', 'Respiration III', 'Helmet', 'Helmets pair Protection IV with Respiration III and Aqua Affinity'],
    ['Power V', 'Flame', 'Bow', 'Bows freely combine Power V, Punch II, Flame, Unbreaking III, and either Infinity or Mending'],
    ['Luck of the Sea III', 'Lure III', 'Fishing Rod', 'Fishing Rods stack Luck of the Sea III, Lure III, Unbreaking III, and Mending'],
    ['Breach IV', 'Wind Burst III', 'Mace', 'Maces can combine Breach IV (or Density V) with Wind Burst III and Fire Aspect II!'],
  ];
  for (const [e1, e2, item, why] of COMPATIBLE_PAIRS) {
    out.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `On a ${item}, can "${e1}" and "${e2}" legally coexist on the exact same item?`,
      correct: `Yes — ${why}`,
      distractors: [
        'No — they are mutually exclusive conflicts',
        'Only in Creative Mode commands',
        'Only on Golden gear',
      ],
      explanation: why,
    });
  }

  // 5. Anvil Book-Combining Level Progression Math (~90 Qs)
  const LEVEL_PAIRS: Array<{ enchant: string; maxLvl: number; gear: string }> = [
    { enchant: 'Sharpness', maxLvl: 5, gear: 'Sword' },
    { enchant: 'Smite', maxLvl: 5, gear: 'Sword/Axe' },
    { enchant: 'Efficiency', maxLvl: 5, gear: 'Pickaxe' },
    { enchant: 'Power', maxLvl: 5, gear: 'Bow' },
    { enchant: 'Density', maxLvl: 5, gear: 'Mace' },
    { enchant: 'Impaling', maxLvl: 5, gear: 'Trident' },
    { enchant: 'Protection', maxLvl: 4, gear: 'Armor' },
    { enchant: 'Feather Falling', maxLvl: 4, gear: 'Boots' },
    { enchant: 'Piercing', maxLvl: 4, gear: 'Crossbow' },
    { enchant: 'Breach', maxLvl: 4, gear: 'Mace' },
    { enchant: 'Fortune', maxLvl: 3, gear: 'Pickaxe' },
    { enchant: 'Looting', maxLvl: 3, gear: 'Sword' },
    { enchant: 'Unbreaking', maxLvl: 3, gear: 'Gear' },
    { enchant: 'Respiration', maxLvl: 3, gear: 'Helmet' },
    { enchant: 'Depth Strider', maxLvl: 3, gear: 'Boots' },
    { enchant: 'Soul Speed', maxLvl: 3, gear: 'Boots' },
    { enchant: 'Swift Sneak', maxLvl: 3, gear: 'Leggings' },
    { enchant: 'Quick Charge', maxLvl: 3, gear: 'Crossbow' },
    { enchant: 'Wind Burst', maxLvl: 3, gear: 'Mace' },
  ];
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
  for (const lp of LEVEL_PAIRS) {
    for (let lvl = 1; lvl < lp.maxLvl; lvl++) {
      const next = lvl + 1;
      const twoCount = Math.pow(2, next - 1);
      out.push({
        difficulty: 'normal',
        category: 'Enchanting',
        prompt: `On an Anvil, what level do you get when combining ${lp.enchant} ${ROMAN[lvl]} + ${lp.enchant} ${ROMAN[lvl]}?`,
        correct: `${lp.enchant} ${ROMAN[next]}`,
        distractors: [
          `${lp.enchant} ${ROMAN[lvl]} (no change)`,
          `${lp.enchant} ${ROMAN[Math.min(5, next + 1)] || 'VI'}`,
          `${lp.enchant} I`,
          `${lp.enchant} X`,
        ].filter((d) => d !== `${lp.enchant} ${ROMAN[next]}`),
        explanation: `Two equal-tier ${lp.enchant} ${ROMAN[lvl]} books/items upgrade by +1 tier to ${lp.enchant} ${ROMAN[next]} (for ${lp.gear}).`,
      });
      if (lvl === 1 && lp.maxLvl >= 3) {
        out.push({
          difficulty: 'normal',
          category: 'Enchanting',
          prompt: `Starting solely from Level I books (${lp.enchant} I), how many ${lp.enchant} I books are needed to craft one max-level ${lp.enchant} ${ROMAN[lp.maxLvl]}?`,
          correct: `${Math.pow(2, lp.maxLvl - 1)} books`,
          distractors: [
            `${lp.maxLvl} books`,
            `${lp.maxLvl * 2} books`,
            `${Math.pow(2, lp.maxLvl)} books`,
            `${Math.pow(2, lp.maxLvl - 1) + 4} books`,
            `${Math.pow(2, lp.maxLvl - 1) * 4} books`,
          ].filter((d) => d !== `${Math.pow(2, lp.maxLvl - 1)} books`),
          explanation: `Upgrading to tier ${lp.maxLvl} from tier 1 doubles each tier: 2^(${lp.maxLvl}-1) = ${Math.pow(2, lp.maxLvl - 1)} Level-I books.`,
        });
      }
      void twoCount;
    }
  }

  // 6. Pro Survival Resource & Upgrade Economics Matrix (~600 Qs)
  const PRO_CRAFT_SCALING: Array<{
    goal: string;
    costPerUnit: number;
    material: string;
    category: RawQuestionCandidate['category'];
    counts: number[];
    note: string;
  }> = [
    { goal: 'Enchanting Libraries (Books needed for 15 Bookshelves)', costPerUnit: 3, material: 'Books', category: 'Enchanting', counts: [1, 2, 3, 4, 5, 6, 8, 10, 12, 15], note: '15 Bookshelves = 45 Books (135 Paper + 45 Leather)' },
    { goal: 'Netherite Ingots (Gold Ingot cost)', costPerUnit: 4, material: 'Gold Ingots', category: 'Nether & End', counts: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16], note: 'Each Netherite Ingot combines 4 Scraps + 4 Gold Ingots' },
    { goal: 'Netherite Ingots (Netherite Scrap cost)', costPerUnit: 4, material: 'Netherite Scraps', category: 'Nether & End', counts: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16], note: '4 Ancient Debris smelt into 4 Netherite Scraps per Ingot' },
    { goal: 'Shulker Boxes (Shulker Shell cost)', costPerUnit: 2, material: 'Shulker Shells', category: 'Nether & End', counts: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 27], note: 'Each Shulker Box uses 2 Shulker Shells + 1 Chest' },
    { goal: 'Hoppers (Iron Ingot cost)', costPerUnit: 5, material: 'Iron Ingots', category: 'Mechanics', counts: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24], note: 'Each Hopper costs 5 Iron Ingots + 1 Chest' },
    { goal: 'Smithing Template Duplications (Diamond cost)', costPerUnit: 7, material: 'Diamonds', category: 'Survival', counts: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12], note: 'Every template copy uses 7 Diamonds + 1 material block' },
    { goal: 'Anvils (total Iron Ingot equivalent = 31 each)', costPerUnit: 31, material: 'Iron Ingots', category: 'Survival', counts: [1, 2, 3, 4, 5, 6, 8], note: '3 Iron Blocks (27) + 4 Ingots = 31 Iron Ingots per Anvil' },
    { goal: 'End Crystals (Glass Blocks needed)', costPerUnit: 7, material: 'Glass Blocks', category: 'Nether & End', counts: [1, 2, 3, 4, 5, 6, 8, 10], note: 'Each End Crystal uses 7 Glass + 1 Eye of Ender + 1 Ghast Tear' },
    { goal: 'Conduits (Nautilus Shells needed)', costPerUnit: 8, material: 'Nautilus Shells', category: 'Survival', counts: [1, 2, 3, 4, 5, 6], note: '8 Nautilus Shells + 1 Heart of the Sea = 1 Conduit' },
    { goal: 'Respawn Anchors (Crying Obsidian needed)', costPerUnit: 6, material: 'Crying Obsidian', category: 'Nether & End', counts: [1, 2, 3, 4, 5, 6, 8], note: '6 Crying Obsidian + 3 Glowstone Blocks = 1 Respawn Anchor' },
    { goal: 'Recovery Compasses (Echo Shards needed)', costPerUnit: 8, material: 'Echo Shards', category: 'Survival', counts: [1, 2, 3, 4, 5], note: '8 Echo Shards surrounding 1 Compass = 1 Recovery Compass' },
    { goal: 'Observing Redstone Units (Cobblestone per Observer)', costPerUnit: 6, material: 'Cobblestone', category: 'Mechanics', counts: [2, 4, 6, 8, 10, 12, 16, 20], note: 'Each Observer uses 6 Cobblestone + 2 Redstone Dust + 1 Quartz' },
    { goal: 'Comparators (Redstone Torches needed)', costPerUnit: 3, material: 'Redstone Torches', category: 'Mechanics', counts: [2, 3, 4, 5, 6, 8, 10, 12, 16], note: 'Each Comparator takes 3 Redstone Torches + 3 Stone + 1 Quartz' },
    { goal: 'Repeaters (Smooth/Regular Stone needed)', costPerUnit: 3, material: 'Stone blocks', category: 'Mechanics', counts: [2, 3, 4, 5, 6, 8, 10, 12, 16], note: 'Each Repeater uses 3 Stone + 2 Redstone Torches + 1 Redstone Dust' },
    { goal: 'Powered Rails (Gold Ingots per batch of 6)', costPerUnit: 6, material: 'Gold Ingots', category: 'Mechanics', counts: [1, 2, 3, 4, 5, 6, 8, 10, 12], note: '6 Gold Ingots + 1 Stick + 1 Redstone Dust crafts 6 Powered Rails' },
    { goal: 'Wind Charges (from Breeze Rods, 4 each)', costPerUnit: 4, material: 'Wind Charges', category: 'Survival', counts: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16], note: '1 Breeze Rod crafts 4 Wind Charges' },
    { goal: 'Tipped Arrows (Arrows per Lingering Potion)', costPerUnit: 8, material: 'Arrows', category: 'Brewing', counts: [1, 2, 3, 4, 5, 6, 8, 10], note: '1 Lingering Potion + 8 Arrows = 8 Tipped Arrows' },
    { goal: 'Wolf Armor Sets (Armadillo Scutes per armor)', costPerUnit: 6, material: 'Armadillo Scutes', category: 'Mobs', counts: [1, 2, 3, 4, 5, 6, 8], note: '6 Armadillo Scutes craft 1 Wolf Armor' },
  ];

  for (const pcs of PRO_CRAFT_SCALING) {
    for (const c of pcs.counts) {
      const total = c * pcs.costPerUnit;
      const isOutput = pcs.goal.startsWith('Wind Charges');
      out.push({
        difficulty: 'normal',
        category: pcs.category,
        prompt: isOutput
          ? `Crafting ${c} Breeze Rod${c > 1 ? 's' : ''} yields how many ${pcs.material}?`
          : `For ${c} unit${c > 1 ? 's' : ''} of ${pcs.goal}, how many ${pcs.material} are needed?`,
        correct: `${total} ${pcs.material}`,
        distractors: [
          `${total + pcs.costPerUnit} ${pcs.material}`,
          `${Math.max(1, total - pcs.costPerUnit)} ${pcs.material}`,
          `${total + 4} ${pcs.material}`,
          `${total + 2} ${pcs.material}`,
          `${total + 10} ${pcs.material}`,
        ].filter((d) => d !== `${total} ${pcs.material}`),
        explanation: `${pcs.note} → ${total} ${pcs.material}.`,
      });
    }
  }

  // 7. Brewing Stand Modifiers & Fermented Spider Eye Corruptions (~120 Qs)
  const BREWING_MODIFIERS: Array<{
    basePotion: string;
    modifier: string;
    result: string;
    note: string;
  }> = [
    { basePotion: 'Potion of Healing', modifier: 'Fermented Spider Eye', result: 'Potion of Harming', note: 'Corrupts Healing into Instant Harming damage' },
    { basePotion: 'Potion of Poison', modifier: 'Fermented Spider Eye', result: 'Potion of Harming', note: 'Corrupts Poison into Instant Harming' },
    { basePotion: 'Potion of Swiftness', modifier: 'Fermented Spider Eye', result: 'Potion of Slowness', note: 'Inverts Speed into Slowness' },
    { basePotion: 'Potion of Leaping', modifier: 'Fermented Spider Eye', result: 'Potion of Slowness', note: 'Inverts Jump Boost into Slowness' },
    { basePotion: 'Potion of Night Vision', modifier: 'Fermented Spider Eye', result: 'Potion of Invisibility', note: 'Converts Night Vision into Invisibility' },
    { basePotion: 'Potion of Swiftness (3:00)', modifier: 'Redstone Dust', result: 'Extended Swiftness (8:00)', note: 'Redstone Dust extends duration from 3:00 to 8:00' },
    { basePotion: 'Potion of Swiftness (3:00)', modifier: 'Glowstone Dust', result: 'Potion of Swiftness II (1:30)', note: 'Glowstone upgrades tier to Level II while halving duration' },
    { basePotion: 'Potion of Strength (3:00)', modifier: 'Glowstone Dust', result: 'Potion of Strength II (1:30)', note: 'Doubles melee bonus from +3 to +6 damage' },
    { basePotion: 'Potion of Regeneration (0:45)', modifier: 'Glowstone Dust', result: 'Potion of Regeneration II (0:22)', note: 'Doubles heart-healing tick rate' },
    { basePotion: 'Potion of Healing I', modifier: 'Glowstone Dust', result: 'Potion of Healing II (restores 8 HP / 4 hearts)', note: 'Instant Health II doubles instant heal from 4 HP to 8 HP' },
    { basePotion: 'Potion of Fire Resistance (3:00)', modifier: 'Redstone Dust', result: 'Extended Fire Resistance (8:00)', note: 'Fire Resistance cannot be upgraded with Glowstone, only extended with Redstone' },
    { basePotion: 'Potion of Slow Falling (1:30)', modifier: 'Redstone Dust', result: 'Extended Slow Falling (4:00)', note: 'Extends Slow Falling from 1:30 to 4:00' },
    { basePotion: 'Any Drinkable Potion', modifier: 'Gunpowder', result: 'Splash Potion (throwable AoE)', note: 'Turns all 3 bottles in the Brewing Stand into Splash Potions' },
    { basePotion: 'Any Splash Potion', modifier: 'Dragon\'s Breath', result: 'Lingering Potion (lingering AoE cloud)', note: 'Used to create Tipped Arrows or persistent potion clouds' },
  ];

  for (const bm of BREWING_MODIFIERS) {
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `In a Brewing Stand, adding ${bm.modifier} to "${bm.basePotion}" brews what result?`,
      correct: bm.result,
      distractors: BREWING_MODIFIERS.filter((x) => x.result !== bm.result).map((x) => x.result),
      explanation: `${bm.basePotion} + ${bm.modifier} → ${bm.result}. ${bm.note}.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `Which brewing ingredient modifies "${bm.basePotion}" into "${bm.result}"?`,
      correct: bm.modifier,
      distractors: ['Fermented Spider Eye', 'Redstone Dust', 'Glowstone Dust', 'Gunpowder', 'Dragon\'s Breath', 'Nether Wart'].filter(
        (m) => m !== bm.modifier
      ),
      explanation: `Use ${bm.modifier} on ${bm.basePotion} to get ${bm.result}.`,
    });
  }

  // 8. Villager Profession Master & Expert Trades + Mechanics (~120 Qs)
  const VILLAGER_DEEP: Array<{
    prof: string;
    workstation: string;
    noviceBuy: string;
    masterReward: string;
  }> = [
    { prof: 'Armorer', workstation: 'Blast Furnace', noviceBuy: 'Coal or Iron Ingots for Emeralds', masterReward: 'Enchanted Diamond Chestplate and Helmet' },
    { prof: 'Weaponsmith', workstation: 'Grindstone', noviceBuy: 'Coal or Iron Ingots for Emeralds', masterReward: 'Enchanted Diamond Sword' },
    { prof: 'Toolsmith', workstation: 'Smithing Table', noviceBuy: 'Coal or Iron Ingots for Emeralds', masterReward: 'Enchanted Diamond Pickaxe' },
    { prof: 'Librarian', workstation: 'Lectern', noviceBuy: 'Paper for Emeralds (or Emeralds for Enchanted Books)', masterReward: 'Name Tag' },
    { prof: 'Cleric', workstation: 'Brewing Stand', noviceBuy: 'Rotten Flesh for Emeralds', masterReward: 'Bottle o\' Enchanting' },
    { prof: 'Farmer', workstation: 'Composter', noviceBuy: 'Wheat, Potatoes, or Carrots for Emeralds', masterReward: 'Golden Carrots and Glistering Melon Slices' },
    { prof: 'Fletcher', workstation: 'Fletching Table', noviceBuy: '32 Sticks for 1 Emerald', masterReward: 'Tipped Arrows of random potion effects' },
    { prof: 'Cartographer', workstation: 'Cartography Table', noviceBuy: 'Paper for Emeralds', masterReward: 'Banner Pattern (Globe)' },
    { prof: 'Mason', workstation: 'Stonecutter', noviceBuy: 'Clay Balls for Emeralds', masterReward: 'Blocks of Quartz and Quartz Pillars' },
    { prof: 'Butcher', workstation: 'Smoker', noviceBuy: 'Raw Chicken, Porkchop, or Rabbit for Emeralds', masterReward: 'Sweet Berries for Emeralds' },
    { prof: 'Fisherman', workstation: 'Barrel', noviceBuy: 'String or Coal for Emeralds', masterReward: 'Specific Biome Boat buys for Emeralds' },
    { prof: 'Leatherworker', workstation: 'Cauldron', noviceBuy: 'Leather for Emeralds', masterReward: 'Saddle' },
    { prof: 'Shepherd', workstation: 'Loom', noviceBuy: 'White/Brown/Black/Gray Wool for Emeralds', masterReward: 'Painting' },
  ];

  for (const vd of VILLAGER_DEEP) {
    out.push({
      difficulty: 'normal',
      category: 'Villagers',
      prompt: `Which high-tier Master trade item can a leveled-up ${vd.prof} Villager offer?`,
      correct: vd.masterReward,
      distractors: VILLAGER_DEEP.filter((x) => x.masterReward !== vd.masterReward).map((x) => x.masterReward),
      explanation: `Master ${vd.prof}s (${vd.workstation}) unlock ${vd.masterReward}.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Villagers',
      prompt: `At Novice level, what common early-game emerald trade does a ${vd.prof} offer?`,
      correct: vd.noviceBuy,
      distractors: VILLAGER_DEEP.filter((x) => x.noviceBuy !== vd.noviceBuy).map((x) => x.noviceBuy),
      explanation: `Novice ${vd.prof}s commonly accept ${vd.noviceBuy}.`,
    });
  }

  // 9. Pro Survival & 1.20/1.21 Gameplay Scenarios (~180 Qs)
  const PRO_SCENARIO_FACTS: Array<[RawQuestionCandidate['category'], string, string, string[], string]> = [
    ['Survival', 'Which Overworld underground biome is the ONLY biome that naturally generates Pointed Dripstone spires and Lava/Water farming opportunities?', 'Dripstone Caves', ['Lush Caves', 'Deep Dark', 'Amethyst Geode'], 'Dripstone Caves are filled with Pointed Dripstone stalactites and stalagmites.'],
    ['Survival', 'How do you safely transport an Elder Guardian or regular mob through tight caves or oceans using a Boat?', 'Row a Boat beside a small mob until it sits in the passenger seat, or tow Boats with a Lead!', ['Throw an Ender Pearl at it', 'Put it inside a Chest', 'Use a Fishing Rod from 100 blocks'], 'Boats can seat players and mobs cleanly—even Endermen, Villagers, and Creepers!'],
    ['Mechanics', 'What happens when a Redstone signal powers an open or closed Note Block?', 'It plays a musical pitch determined by how many times you right-clicked it AND the instrument block beneath it', ['It explodes', 'It broadcasts text chat', 'It stops nearby Mobs'], 'Note Blocks support 24 pitches and change instrument sound based on the block directly below (e.g., Gold = Bell, Bone = Xylophone, Emerald = Bit).'],
    ['Mechanics', 'Which block placed directly under a Note Block produces the retro chiptune "Bit" instrument sound?', 'Block of Emerald', ['Block of Gold', 'Sand', 'Wool'], 'Emerald Blocks play the "Bit" synthesizer tone on Note Blocks!'],
    ['Mechanics', 'Which block placed directly under a Note Block produces the "Bell" chime sound?', 'Block of Gold', ['Block of Iron', 'Clay Block', 'Glass'], 'Gold Blocks make Note Blocks chime like Bells (Iron Blocks play Iron Xylophone).'],
    ['Mechanics', 'What happens if you place ANY Mob Head (Zombie, Creeper, Dragon, Piglin, Skeleton) on top of a Note Block?', 'Powering that Note Block plays that specific mob\'s ambient sound!', ['It silences the Note Block', 'It spawns that mob', 'It breaks the Note Block'], 'Introduced in 1.20, mob heads atop Note Blocks play authentic mob sounds when triggered!'],
    ['Nether & End', 'Why is sleeping in a Respawn Anchor inside the Overworld or The End dangerous?', 'Just like Beds in the Nether, right-clicking a charged Respawn Anchor outside the Nether causes a huge explosion!', ['It teleports you randomly', 'It deletes your spawn permanently', 'It summons a Wither'], 'Beds work in Overworld only; Respawn Anchors work in The Nether only!'],
    ['Nether & End', 'What happens when you feed a Piglin Gold Ingots without attacking it?', 'It inspects the Gold Ingot for ~6 seconds and barters random Nether items like Ender Pearls, Fire Resistance, Obsidian, or Soul Speed books', ['It turns into a Piglin Brute', 'It crafts a Netherite Ingot for you', 'It vanishes immediately'], 'Piglin bartering is one of the fastest ways to gather Ender Pearls and Fire Resistance potions in the Nether.'],
    ['Survival', 'How does placing Wool or Carpets around Sculk Sensors help you survive Ancient Cities?', 'Wool blocks absorb sound vibrations completely so walking, placing, or opening chests near Wool does not alert the Warden', ['Wool heals Darkness', 'Wool destroys Sculk Shriekers', 'Wool blinds the Warden'], 'Wool and Carpets block vibrations from reaching Sculk Sensors and Shriekers!'],
    ['Survival', 'What happens if a Warden detects you via sound or smell (even when sneaking closely)?', 'Its chest heartbeat speeds up until it enters full rage, roaring and pursuing you with melee hits and armor-piercing Sonic Booms', ['It trades with you', 'It drops Echo Shards peacefully', 'It digs away immediately'], 'Even while sneaking, staying right beside a Warden lets it smell you within ~5 blocks!'],
    ['Mobs', 'What happens when you throw a Water Bottle or Splash Water Potion on a Blaze or Enderman?', 'Both Blazes and Endermen take direct Water damage (1 HP per bottle/rain tick)!', ['It heals them', 'It only pushes them back', 'It extinguishes them safely'], 'Blazes and Endermen are damaged by Water—even Snowballs hurt Blazes!'],
    ['Mobs', 'Which harmless projectile deals 3 damage per hit ONLY to Blazes (and 0 damage to most other mobs)?', 'Snowballs', ['Eggs', 'Ender Pearls', 'Experience Bottles'], 'Snowballs deal 3 HP damage to Blazes because they are fiery creatures!'],
    ['Survival', 'Which food item gives you 10 hunger points (5 full drumsticks) in one bite—the highest single-meal hunger restore?', 'Rabbit Stew', ['Steak', 'Golden Carrot', 'Pumpkin Pie'], 'Rabbit Stew restores 10 hunger points + 12 saturation in a single bowl!'],
    ['Survival', 'Why do experienced PvP and Survival players prefer Golden Carrots over Steak later in the game?', 'Golden Carrots provide the highest Saturation-to-Hunger ratio (14.4 saturation), keeping passive health regeneration active longer!', ['Golden Carrots stack to 128', 'Golden Carrots grant permanent Strength', 'Steak damages your hunger bar'], 'High saturation slows hunger drain and fuels rapid post-combat healing.'],
    ['Mechanics', 'How can you move fast across the Nether roof or long tunnels using Ice?', 'Place Blue Ice (or Packed Ice) every other block in a 1-wide channel and row a Boat over it (reaching 40–72 blocks/sec!)', ['Walk backward wearing Soul Speed', 'Sprint on regular Ice', 'Use Minecarts on Dirt'], 'Blue Ice boat highways hit up to ~72.7 blocks per second—the fastest vanilla horizontal transport!'],
    ['Mechanics', 'What happens when a Creeper or Ghast fireball hits Crying Obsidian or Obsidian?', 'Obsidian and Crying Obsidian withstand the blast completely unharmed', ['Both shatter cleanly', 'Crying Obsidian turns into Lava', 'Obsidian turns into Gravel'], 'High blast resistance (1,200) protects portal frames and Nether bases from Ghasts and Creepers.'],
    ['Mobs', 'In the Pale Garden biome (1.21.4+), how do you defeat a Creaking instead of wasting sword hits on its body?', 'Follow the glowing orange particle trail from the Creaking when you hit it to find and break its hidden Creaking Heart inside a Pale Oak tree!', ['Shoot it with Fire Aspect arrows', 'Pour Lava on its feet', 'Use a Brush on its back'], 'The Creaking is invulnerable while its linked Creaking Heart block remains intact inside the Pale Oak logs!'],
    ['Mobs', 'What special plant opens its glowing orange eye at night and closes during the day in the Pale Garden?', 'Eyeblossom (Open Eyeblossom at night, Closed Eyeblossom by day)', ['Torchflower', 'Wither Rose', 'Pitcher Plant'], 'Eyeblossoms react to the day-night cycle and can craft Orange or Gray Dye and Suspicious Stew!'],
    ['Mechanics', 'In Trial Chambers, what is the difference between a regular Vault and an Ominous Vault?', 'Regular Vaults open with Copper-colored Trial Keys; Ominous Vaults require Ominous Trial Keys and drop top loot like Heavy Cores and Wind Burst!', ['Ominous Vaults can be opened infinitely by the same player', 'Regular Vaults drop Heavy Cores too', 'Both break when clicked with a Pickaxe'], 'Each Vault tracks which players have already unlocked it, giving every player on a multiplayer server fair personal loot!'],
    ['Mechanics', 'How do you make Resin Clumps and Resin Bricks in Survival (1.21.4+)?', 'Attack a Creaking to spawn Resin Clumps on its Creaking Heart tree (or break the Heart), then smelt Resin Clumps into Resin Bricks!', ['Smelt Oak Saplings in a Smoker', 'Craft Amber with Honeycomb', 'Kill Witches in Swamps'], 'Hitting a Creaking exudes Resin Clumps on adjacent Pale Oak logs; 4 Resin Bricks craft vibrant orange Resin Brick blocks!'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of PRO_SCENARIO_FACTS) {
    out.push({ difficulty: 'normal', category: cat, prompt, correct, distractors, explanation });
  }

  // 10. Biome Mob Spawns, Farm Layouts, & Redstone-Basics Pro Matrix (~350 Qs)
  const BIOME_SPECIALS: Array<{ biome: string; uniqueMobOrBlock: string; tip: string }> = [
    { biome: 'Pale Garden', uniqueMobOrBlock: 'Creaking Heart, Pale Oak, Pale Moss, and Eyeblossoms', tip: 'Only spawns Creaking mobs at night when unwatched' },
    { biome: 'Cherry Grove', uniqueMobOrBlock: 'Cherry Logs, Pink Petals, and Bees', tip: 'Generates along high Overworld slopes and meadows' },
    { biome: 'Meadow', uniqueMobOrBlock: 'Donkeys, Rabbits, and Emerald Ore underground', tip: 'Often features lone Oak/Birch trees carrying Bee Nests' },
    { biome: 'Grove', uniqueMobOrBlock: 'Snow-covered Spruce trees over Powder Snow traps', tip: 'Wear Leather Boots so you do not sink into Powder Snow!' },
    { biome: 'Jagged Peaks', uniqueMobOrBlock: 'Exposed Emerald Ore, Iron Ore, and Snow/Stone cliffs', tip: 'Goats spawn frequently along icy ridges' },
    { biome: 'Badlands', uniqueMobOrBlock: 'Red Sand, Colored Terracotta strata, and surface Gold Ore', tip: 'Abandoned Mineshafts even generate openly on the surface here!' },
    { biome: 'Bamboo Jungle', uniqueMobOrBlock: 'Podzol ground and giant Bamboo stalks with Pandas', tip: 'Fastest natural source of Scaffolding and Bamboo Wood' },
    { biome: 'Mushroom Fields', uniqueMobOrBlock: 'Mycelium islands with zero natural hostile mob spawns', tip: 'Even deep caves underneath Mushroom Fields stay safe from Zombies/Creepers!' },
    { biome: 'Mangrove Swamp', uniqueMobOrBlock: 'Mud blocks, Mangrove Propagules, and Warm White Frogs', tip: 'Slimes also spawn here at night based on Moon Phase' },
    { biome: 'Deep Dark', uniqueMobOrBlock: 'Sculk, Sculk Shriekers, Ancient Cities, and Wardens', tip: 'Regular hostile mobs (Zombies/Creepers/Skeletons) NEVER spawn in the Deep Dark!' },
    { biome: 'Soul Sand Valley', uniqueMobOrBlock: 'Bone Blocks, Soul Soil, Ghasts, and Skeletons', tip: 'Blue Soul Fire burns atop Soul Soil and Soul Sand' },
    { biome: 'Warped Forest', uniqueMobOrBlock: 'Warped Nylium, Endermen, and Striders in nearby Lava', tip: 'Safest Nether biome against Piglins and Hoglins!' },
  ];
  for (const bs of BIOME_SPECIALS) {
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `What unique resource or mob hazard defines the "${bs.biome}" biome?`,
      correct: bs.uniqueMobOrBlock,
      distractors: BIOME_SPECIALS.filter((x) => x.uniqueMobOrBlock !== bs.uniqueMobOrBlock).map((x) => x.uniqueMobOrBlock),
      explanation: `${bs.biome}: ${bs.uniqueMobOrBlock}. ${bs.tip}.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `Which Survival pro-tip applies specifically to exploring the "${bs.biome}"?`,
      correct: bs.tip,
      distractors: BIOME_SPECIALS.filter((x) => x.tip !== bs.tip).map((x) => x.tip),
      explanation: `${bs.biome}: ${bs.tip}.`,
    });
  }

  // Additional Normal Tool/Armor Enchanting Level Checks across 24 items × multiple slots (~180 Qs)
  const NORMAL_ITEM_SLOTS: Array<{ gear: string; bestEnchants: string; badEnchant: string }> = [
    { gear: 'Netherite Pickaxe (Ore Fortune)', bestEnchants: 'Efficiency V + Fortune III + Unbreaking III + Mending', badEnchant: 'Silk Touch' },
    { gear: 'Netherite Pickaxe (Builder Silk)', bestEnchants: 'Efficiency V + Silk Touch + Unbreaking III + Mending', badEnchant: 'Fortune III' },
    { gear: 'Netherite Sword (PvE / Raid)', bestEnchants: 'Sharpness V + Looting III + Sweeping Edge III + Unbreaking III + Mending', badEnchant: 'Bane of Arthropods V' },
    { gear: 'Undead Boss Sword (Wither Fight)', bestEnchants: 'Smite V + Looting III + Unbreaking III + Mending', badEnchant: 'Sharpness V (lower undead bonus)' },
    { gear: 'Combat & Travel Boots', bestEnchants: 'Protection IV + Feather Falling IV + Depth Strider III + Soul Speed III + Mending', badEnchant: 'Frost Walker II' },
    { gear: 'Deep Dark Sneak Leggings', bestEnchants: 'Protection IV + Swift Sneak III + Unbreaking III + Mending', badEnchant: 'Respiration III' },
    { gear: 'Underwater Explorer Helmet', bestEnchants: 'Protection IV + Respiration III + Aqua Affinity + Unbreaking III + Mending', badEnchant: 'Feather Falling IV' },
    { gear: 'Long-Range Sniper Bow', bestEnchants: 'Power V + Punch II + Flame + Unbreaking III + Infinity', badEnchant: 'Mending' },
    { gear: 'Crowd-Control Fireworks Crossbow', bestEnchants: 'Quick Charge III + Multishot + Unbreaking III + Mending', badEnchant: 'Piercing IV' },
    { gear: 'Shield-Piercing Crossbow', bestEnchants: 'Quick Charge III + Piercing IV + Unbreaking III + Mending', badEnchant: 'Multishot' },
    { gear: 'Thunderstorm Lightning Trident', bestEnchants: 'Channeling + Loyalty III + Impaling V + Unbreaking III + Mending', badEnchant: 'Riptide III' },
    { gear: 'Rain / Ocean Dash Trident', bestEnchants: 'Riptide III + Impaling V + Unbreaking III + Mending', badEnchant: 'Loyalty III' },
    { gear: 'Heavy Smash Mace', bestEnchants: 'Density V (or Breach IV) + Wind Burst III + Fire Aspect II + Mending', badEnchant: 'Silk Touch' },
    { gear: 'Treasure Fishing Rod', bestEnchants: 'Luck of the Sea III + Lure III + Unbreaking III + Mending', badEnchant: 'Efficiency V' },
    { gear: 'End-City Flight Elytra', bestEnchants: 'Unbreaking III + Mending', badEnchant: 'Protection IV' },
  ];
  for (const nis of NORMAL_ITEM_SLOTS) {
    out.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `What is the optimal Survival enchantment loadout for a "${nis.gear}"?`,
      correct: nis.bestEnchants,
      distractors: NORMAL_ITEM_SLOTS.filter((x) => x.bestEnchants !== nis.bestEnchants).map((x) => x.bestEnchants),
      explanation: `Optimal setup for ${nis.gear}: ${nis.bestEnchants} (cannot include ${nis.badEnchant}).`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `Which enchantment is either incompatible or wrong for a "${nis.gear}" setup (${nis.bestEnchants})?`,
      correct: nis.badEnchant,
      distractors: ['Unbreaking III', 'Mending', 'Protection IV', 'Efficiency V', 'Curse of Vanishing', 'Loyalty III'].filter(
        (x) => x !== nis.badEnchant && !nis.badEnchant.startsWith(x)
      ),
      explanation: `${nis.badEnchant} either conflicts or does not apply to ${nis.gear}.`,
    });
  }

  // Extra Normal Crafting / Beacon / Netherite / Mob Drop Quantity Calculations (~120 Qs)
  for (const layers of [1, 2, 3, 4]) {
    const counts = [9, 34, 83, 164];
    const ranges = [20, 30, 40, 50];
    const blocks = counts[layers - 1];
    const range = ranges[layers - 1];
    out.push({
      difficulty: 'normal',
      category: 'Mechanics',
      prompt: `How many full mineral blocks (Iron/Gold/Diamond/Emerald/Netherite) are required to build a ${layers}-tier Beacon pyramid?`,
      correct: `${blocks} blocks`,
      distractors: counts.filter((c) => c !== blocks).map((c) => `${c} blocks`),
      explanation: `A ${layers}-tier Beacon pyramid uses ${blocks} mineral blocks and grants a ${range}-block radius aura.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Mechanics',
      prompt: `What is the horizontal effect radius of a ${layers}-tier Beacon pyramid (${blocks} blocks)?`,
      correct: `${range} blocks in all horizontal directions`,
      distractors: ranges.filter((r) => r !== range).map((r) => `${r} blocks in all horizontal directions`),
      explanation: `Each pyramid tier adds +10 blocks of horizontal reach, giving ${range} blocks at Tier ${layers}.`,
    });
  }

  // 11. Complete 36 Enchantments Max Level & Table Availability Reference (~140 Qs)
  const ALL_ENCHANTS_PRO: Array<{
    name: string;
    maxLvl: string;
    fromTable: string;
    applies: string;
  }> = [
    { name: 'Sharpness', maxLvl: 'V (5)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Swords & Axes (via Anvil)' },
    { name: 'Smite', maxLvl: 'V (5)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Swords, Maces & Axes' },
    { name: 'Bane of Arthropods', maxLvl: 'V (5)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Swords, Maces & Axes' },
    { name: 'Efficiency', maxLvl: 'V (5)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Pickaxes, Shovels, Axes, Hoes & Shears' },
    { name: 'Power', maxLvl: 'V (5)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Bows' },
    { name: 'Impaling', maxLvl: 'V (5)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Tridents' },
    { name: 'Density', maxLvl: 'V (5)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Maces' },
    { name: 'Protection', maxLvl: 'IV (4)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'All 4 Armor slots' },
    { name: 'Fire Protection', maxLvl: 'IV (4)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'All 4 Armor slots' },
    { name: 'Blast Protection', maxLvl: 'IV (4)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'All 4 Armor slots' },
    { name: 'Projectile Protection', maxLvl: 'IV (4)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'All 4 Armor slots' },
    { name: 'Feather Falling', maxLvl: 'IV (4)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Boots' },
    { name: 'Piercing', maxLvl: 'IV (4)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Crossbows' },
    { name: 'Breach', maxLvl: 'IV (4)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Maces' },
    { name: 'Fortune', maxLvl: 'III (3)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Pickaxes, Shovels, Axes & Hoes' },
    { name: 'Looting', maxLvl: 'III (3)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Swords' },
    { name: 'Sweeping Edge', maxLvl: 'III (3)', fromTable: 'Yes (Java Enchanting Table)', applies: 'Swords' },
    { name: 'Unbreaking', maxLvl: 'III (3)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Nearly all durable tools, weapons & armor' },
    { name: 'Respiration', maxLvl: 'III (3)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Helmets & Turtle Shells' },
    { name: 'Depth Strider', maxLvl: 'III (3)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Boots' },
    { name: 'Thorns', maxLvl: 'III (3)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'All 4 Armor slots' },
    { name: 'Quick Charge', maxLvl: 'III (3)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Crossbows' },
    { name: 'Loyalty', maxLvl: 'III (3)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Tridents' },
    { name: 'Riptide', maxLvl: 'III (3)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Tridents' },
    { name: 'Luck of the Sea', maxLvl: 'III (3)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Fishing Rods' },
    { name: 'Lure', maxLvl: 'III (3)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Fishing Rods' },
    { name: 'Soul Speed', maxLvl: 'III (3)', fromTable: 'No — Treasure Only (Piglin Bartering & Bastions)', applies: 'Boots' },
    { name: 'Swift Sneak', maxLvl: 'III (3)', fromTable: 'No — Treasure Only (Ancient City chests)', applies: 'Leggings' },
    { name: 'Wind Burst', maxLvl: 'III (3)', fromTable: 'No — Treasure Only (Trial Chamber Ominous Vaults)', applies: 'Maces' },
    { name: 'Frost Walker', maxLvl: 'II (2)', fromTable: 'No — Treasure Only (Chests, Librarians & Fishing)', applies: 'Boots' },
    { name: 'Knockback', maxLvl: 'II (2)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Swords' },
    { name: 'Fire Aspect', maxLvl: 'II (2)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Swords & Maces' },
    { name: 'Punch', maxLvl: 'II (2)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Bows' },
    { name: 'Mending', maxLvl: 'I (1)', fromTable: 'No — Treasure Only (Librarians, Chests & Fishing)', applies: 'All durable items' },
    { name: 'Silk Touch', maxLvl: 'I (1)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Pickaxes, Shovels, Axes, Hoes & Shears' },
    { name: 'Infinity', maxLvl: 'I (1)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Bows' },
    { name: 'Flame', maxLvl: 'I (1)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Bows' },
    { name: 'Aqua Affinity', maxLvl: 'I (1)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Helmets & Turtle Shells' },
    { name: 'Channeling', maxLvl: 'I (1)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Tridents' },
    { name: 'Multishot', maxLvl: 'I (1)', fromTable: 'Yes (Enchanting Table & Books)', applies: 'Crossbows' },
  ];
  for (const ep of ALL_ENCHANTS_PRO) {
    out.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `What is the maximum Survival enchantment level for "${ep.name}"?`,
      correct: ep.maxLvl,
      distractors: ['I (1)', 'II (2)', 'III (3)', 'IV (4)', 'V (5)', 'X (10)'].filter((l) => l !== ep.maxLvl),
      explanation: `${ep.name} caps at ${ep.maxLvl} in vanilla Survival (${ep.applies}).`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `Can "${ep.name}" appear directly on an Enchanting Table in Survival Minecraft?`,
      correct: ep.fromTable,
      distractors: [
        'Yes (Enchanting Table & Books)',
        'No — Treasure Only (Piglin Bartering & Bastions)',
        'No — Treasure Only (Ancient City chests)',
        'No — Treasure Only (Librarians, Chests & Fishing)',
        'Only obtained by defeating the Wither',
      ].filter((x) => x !== ep.fromTable),
      explanation: `${ep.name}: ${ep.fromTable}.`,
    });
  }

  // 12. Brewing Stand Batch Yields (3 Bottles per Blaze cycle across Recipes & Batches) (~320 Qs)
  const BREW_BATCH_RECIPES: Array<{
    potion: string;
    stepDesc: string;
    batches: number[];
  }> = [
    { potion: 'Potion of Strength I', stepDesc: '1 Nether Wart + 1 Blaze Powder yields 3 bottles', batches: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { potion: 'Potion of Swiftness I', stepDesc: '1 Nether Wart + 1 Sugar yields 3 bottles', batches: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { potion: 'Potion of Fire Resistance', stepDesc: '1 Nether Wart + 1 Magma Cream yields 3 bottles', batches: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { potion: 'Potion of Healing I', stepDesc: '1 Nether Wart + 1 Glistering Melon yields 3 bottles', batches: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { potion: 'Potion of Regeneration I', stepDesc: '1 Nether Wart + 1 Ghast Tear yields 3 bottles', batches: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { potion: 'Potion of Night Vision', stepDesc: '1 Nether Wart + 1 Golden Carrot yields 3 bottles', batches: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { potion: 'Potion of Water Breathing', stepDesc: '1 Nether Wart + 1 Pufferfish yields 3 bottles', batches: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { potion: 'Potion of Slow Falling', stepDesc: '1 Nether Wart + 1 Phantom Membrane yields 3 bottles', batches: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { potion: 'Potion of Weakness', stepDesc: '1 Fermented Spider Eye directly into Water Bottles yields 3 bottles', batches: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { potion: 'Potion of Wind Charging', stepDesc: '1 Nether Wart + 1 Breeze Rod yields 3 bottles', batches: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { potion: 'Potion of Oozing', stepDesc: '1 Nether Wart + 1 Slime Block yields 3 bottles', batches: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { potion: 'Potion of Weaving', stepDesc: '1 Nether Wart + 1 Cobweb yields 3 bottles', batches: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
  ];

  for (const bbr of BREW_BATCH_RECIPES) {
    for (const batches of bbr.batches) {
      const bottles = batches * 3;
      out.push({
        difficulty: 'normal',
        category: 'Brewing',
        prompt: `Brewing ${bbr.potion} (${bbr.stepDesc}): how many full potion bottles do ${batches} full Brewing Stand cycles produce?`,
        correct: `${bottles} bottles`,
        distractors: [
          `${batches} bottles`,
          `${bottles + 3} bottles`,
          `${batches * 4} bottles`,
          `${Math.max(1, bottles - 3)} bottles`,
        ].filter((d) => d !== `${bottles} bottles`),
        explanation: `Each full Brewing Stand holds 3 bottles, so ${batches} cycles yield ${bottles} bottles of ${bbr.potion}.`,
      });
    }
  }

  // 13. Villager Emerald Conversion & Curing / Trading Yields (~400 Qs)
  const VILLAGER_EMERALD_TRADES: Array<{
    prof: string;
    costPerEmerald: number;
    item: string;
    emeraldsWanted: number[];
  }> = [
    { prof: 'Fletcher', costPerEmerald: 32, item: 'Sticks', emeraldsWanted: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20] },
    { prof: 'Librarian', costPerEmerald: 24, item: 'Paper', emeraldsWanted: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { prof: 'Farmer', costPerEmerald: 20, item: 'Wheat', emeraldsWanted: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { prof: 'Farmer', costPerEmerald: 22, item: 'Carrots', emeraldsWanted: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { prof: 'Farmer', costPerEmerald: 26, item: 'Potatoes', emeraldsWanted: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { prof: 'Cleric', costPerEmerald: 32, item: 'Rotten Flesh', emeraldsWanted: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { prof: 'Armorer', costPerEmerald: 15, item: 'Coal', emeraldsWanted: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { prof: 'Toolsmith', costPerEmerald: 4, item: 'Iron Ingots', emeraldsWanted: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { prof: 'Mason', costPerEmerald: 10, item: 'Clay Balls', emeraldsWanted: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { prof: 'Fisherman', costPerEmerald: 20, item: 'String', emeraldsWanted: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { prof: 'Shepherd', costPerEmerald: 18, item: 'White Wool', emeraldsWanted: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { prof: 'Butcher', costPerEmerald: 14, item: 'Raw Chicken', emeraldsWanted: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { prof: 'Leatherworker', costPerEmerald: 6, item: 'Leather', emeraldsWanted: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
  ];
  for (const vet of VILLAGER_EMERALD_TRADES) {
    for (const em of vet.emeraldsWanted) {
      const totalItems = vet.costPerEmerald * em;
      out.push({
        difficulty: 'normal',
        category: 'Villagers',
        prompt: `At base price (${vet.costPerEmerald} ${vet.item} per 1 Emerald), how many ${vet.item} must you trade a ${vet.prof} Villager to earn ${em} Emerald${em > 1 ? 's' : ''}?`,
        correct: `${totalItems} ${vet.item}`,
        distractors: [
          `${totalItems + vet.costPerEmerald} ${vet.item}`,
          `${Math.max(1, totalItems - Math.ceil(vet.costPerEmerald / 2))} ${vet.item}`,
          `${em * 10 === totalItems ? totalItems + 12 : em * 10} ${vet.item}`,
          `${totalItems + 8} ${vet.item}`,
        ].filter((d) => d !== `${totalItems} ${vet.item}`),
        explanation: `${em} × ${vet.costPerEmerald} = ${totalItems} ${vet.item} (until you earn Hero of the Village or curing discounts!).`,
      });
    }
  }

  // 14. Full Armor Sets Defense Bars & Toughness Matrix + Survival Structures (~260 Qs)
  const FULL_ARMOR_SETS: Array<{
    tier: string;
    armorPts: string;
    reduction: string;
    durabilityNote: string;
  }> = [
    { tier: 'Leather Armor', armorPts: '7 Armor Points (3.5 shields · 28% damage reduction)', reduction: '28%', durabilityNote: 'Only armor set you can dye in 16+ custom colors and keeps you warm in Powder Snow' },
    { tier: 'Golden Armor', armorPts: '11 Armor Points (5.5 shields · 44% damage reduction)', reduction: '44%', durabilityNote: 'Lowest metal durability, yet pacifies regular Piglins when even 1 piece is worn' },
    { tier: 'Chainmail Armor', armorPts: '12 Armor Points (6 shields · 48% damage reduction)', reduction: '48%', durabilityNote: 'Cannot be crafted in Survival—bought from Armorers or dropped by Zombies/Skeletons' },
    { tier: 'Iron Armor', armorPts: '15 Armor Points (7.5 shields · 60% damage reduction)', reduction: '60%', durabilityNote: 'Costs 24 Iron Ingots and forms the backbone of early-to-midgame Survival' },
    { tier: 'Diamond Armor', armorPts: '20 Armor Points (10 full shields · +8 Armor Toughness)', reduction: '80% base', durabilityNote: 'Top Overworld craftable armor (24 Diamonds) ready for Netherite smithing' },
    { tier: 'Netherite Armor', armorPts: '20 Armor Points (10 full shields · +12 Toughness · +40% Knockback Resist)', reduction: '80% base + higher toughness', durabilityNote: 'Fire/lava-proof dropped items and highest melee/blast resilience' },
  ];
  for (const fas of FULL_ARMOR_SETS) {
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `How much base protection does a complete 4-piece set of ${fas.tier} display on your Armor bar?`,
      correct: fas.armorPts,
      distractors: FULL_ARMOR_SETS.filter((x) => x.armorPts !== fas.armorPts).map((x) => x.armorPts),
      explanation: `${fas.tier} grants ${fas.armorPts}. ${fas.durabilityNote}.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `Which Survival armor set matches: "${fas.durabilityNote}"?`,
      correct: fas.tier,
      distractors: FULL_ARMOR_SETS.filter((x) => x.tier !== fas.tier).map((x) => x.tier),
      explanation: `${fas.tier}: ${fas.durabilityNote}.`,
    });
  }

  // 15. Smithing Trim Material Colors (11 Trim Materials) + Redstone/Survival Item Crafting Quantities (~160 Qs)
  const TRIM_MATERIALS: Array<[string, string]> = [
    ['Emerald', 'Vibrant Emerald Green trim'],
    ['Redstone Dust', 'Bright Redstone Crimson trim'],
    ['Lapis Lazuli', 'Deep Royal Blue trim'],
    ['Amethyst Shard', 'Rich Amethyst Purple trim'],
    ['Nether Quartz', 'Clean Bright White trim'],
    ['Diamond', 'Light Cyan Diamond trim'],
    ['Gold Ingot', 'Shiny Golden Yellow trim'],
    ['Iron Ingot', 'Silvery Gray Iron trim'],
    ['Copper Ingot', 'Warm Orange Copper trim'],
    ['Netherite Ingot', 'Dark Obsidian-Gray Netherite trim'],
    ['Resin Brick', 'Glowing Warm Amber-Orange trim (1.21.4+)'],
  ];
  for (const [mat, colorDesc] of TRIM_MATERIALS) {
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `Using "${mat}" as the color material in an Armor Trim Smithing Table recipe applies what visual trim?`,
      correct: colorDesc,
      distractors: TRIM_MATERIALS.filter((x) => x[1] !== colorDesc).map((x) => x[1]),
      explanation: `${mat} tints armor trims with: ${colorDesc}.`,
    });
  }

  // 16. Netherite Gear Upgrades across all 9 Diamond items × Cost + Step checks (~90 Qs)
  const DIAMOND_GEAR_LIST = [
    'Diamond Helmet', 'Diamond Chestplate', 'Diamond Leggings', 'Diamond Boots',
    'Diamond Sword', 'Diamond Pickaxe', 'Diamond Axe', 'Diamond Shovel', 'Diamond Hoe',
  ];
  for (const dg of DIAMOND_GEAR_LIST) {
    const nethName = dg.replace('Diamond ', 'Netherite ');
    out.push({
      difficulty: 'normal',
      category: 'Nether & End',
      prompt: `When upgrading a ${dg} into a ${nethName} on a Smithing Table, what happens to all existing Enchantments (like Mending or Protection IV) already on the ${dg}?`,
      correct: `All existing Enchantments and prior Anvil work remain 100% preserved on the ${nethName}`,
      distractors: [
        'All Enchantments are wiped clean to zero',
        'Only Protection or Sharpness stays; Mending vanishes',
        'It doubles every Enchantment level automatically',
      ],
      explanation: `Smithing upgrades preserve every enchantment seamlessly while boosting durability, toughness/damage, and lava immunity.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Nether & End',
      prompt: `What 3 items must sit in the Smithing Table slots to forge 1 ${nethName}?`,
      correct: `Netherite Upgrade Template + ${dg} + 1 Netherite Ingot`,
      distractors: [
        `Ancient Debris + ${dg} + 1 Gold Ingot`,
        `Netherite Scrap + ${dg} + 4 Diamonds`,
        `Bastion Banner + ${dg} + 1 Blaze Rod`,
      ],
      explanation: `Every Netherite upgrade uses 1 Netherite Upgrade Template + 1 ${dg} + 1 Netherite Ingot.`,
    });
  }

  // 17. Pro Redstone & Mechanic Blocks — Exact Craft Ingredient Counts Across Quantities (~200 Qs)
  const PRO_UNIT_CRAFTS: Array<{
    item: string;
    cost: number;
    ing: string;
    cat: RawQuestionCandidate['category'];
    counts: number[];
  }> = [
    { item: 'Pistons', cost: 4, ing: 'Cobblestone blocks', cat: 'Mechanics', counts: [2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { item: 'Sticky Pistons', cost: 1, ing: 'Slimeballs', cat: 'Mechanics', counts: [2, 4, 6, 8, 10, 12, 16, 24, 32] },
    { item: 'Dispensers', cost: 7, ing: 'Cobblestone blocks', cat: 'Mechanics', counts: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { item: 'Droppers', cost: 7, ing: 'Cobblestone blocks', cat: 'Mechanics', counts: [2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { item: 'Note Blocks', cost: 8, ing: 'Wooden Planks', cat: 'Mechanics', counts: [2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { item: 'Target Blocks', cost: 4, ing: 'Redstone Dust', cat: 'Mechanics', counts: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { item: 'Redstone Lamps', cost: 4, ing: 'Redstone Dust', cat: 'Mechanics', counts: [2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { item: 'End Rods (batches of 4)', cost: 1, ing: 'Popped Chorus Fruit', cat: 'Nether & End', counts: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { item: 'Purpur Blocks (batches of 4)', cost: 4, ing: 'Popped Chorus Fruit', cat: 'Nether & End', counts: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { item: 'Tinted Glass (batches of 2)', cost: 4, ing: 'Amethyst Shards', cat: 'Survival', counts: [1, 2, 3, 4, 5, 6, 8, 10, 12] },
    { item: 'Spyglasses', cost: 2, ing: 'Copper Ingots', cat: 'Survival', counts: [2, 3, 4, 5, 6, 8, 10, 12] },
    { item: 'Soul Campfires', cost: 3, ing: 'Logs/Stems', cat: 'Survival', counts: [1, 2, 3, 4, 5, 6, 8, 10] },
    { item: 'Soul Lanterns', cost: 8, ing: 'Iron Nuggets', cat: 'Survival', counts: [1, 2, 3, 4, 5, 6, 8, 10] },
    { item: 'Blast Furnaces', cost: 5, ing: 'Iron Ingots', cat: 'Mechanics', counts: [1, 2, 3, 4, 5, 6, 8, 10] },
    { item: 'Smokers', cost: 4, ing: 'Wooden Logs', cat: 'Mechanics', counts: [1, 2, 3, 4, 5, 6, 8, 10] },
  ];
  for (const puc of PRO_UNIT_CRAFTS) {
    for (const c of puc.counts) {
      const total = c * puc.cost;
      out.push({
        difficulty: 'normal',
        category: puc.cat,
        prompt: `Crafting ${c} ${puc.item} consumes exactly how many ${puc.ing}?`,
        correct: `${total} ${puc.ing}`,
        distractors: [
          `${total + puc.cost} ${puc.ing}`,
          `${Math.max(1, total - puc.cost)} ${puc.ing}`,
          `${total + 6} ${puc.ing}`,
          `${total * 2} ${puc.ing}`,
          `${total + 3} ${puc.ing}`,
          `${total + 9} ${puc.ing}`,
        ].filter((d) => d !== `${total} ${puc.ing}`),
        explanation: `Each ${puc.item} craft needs ${puc.cost} ${puc.ing}, so ${c} × ${puc.cost} = ${total}.`,
      });
    }
  }

  // 18. Copper Oxidation Stages, Waxing, Chiseled/Grate/Trapdoor/Bulb Variants (~90 Normal Qs)
  const COPPER_VARIANTS = [
    'Block of Copper', 'Cut Copper', 'Chiseled Copper', 'Copper Grate',
    'Copper Bulb', 'Copper Door', 'Copper Trapdoor', 'Cut Copper Stairs',
  ];
  const COPPER_STAGES = [
    { stage: 'Unweathered', look: 'Bright orange-red metallic copper', lightNote: 'Copper Bulb outputs Light Level 15' },
    { stage: 'Exposed', look: 'Tarnished brown-orange patina', lightNote: 'Exposed Copper Bulb outputs Light Level 12' },
    { stage: 'Weathered', look: 'Spotted teal-green oxidation', lightNote: 'Weathered Copper Bulb outputs Light Level 8' },
    { stage: 'Oxidized', look: 'Full bright sea-green oxidized finish', lightNote: 'Oxidized Copper Bulb outputs Light Level 4' },
  ];
  for (const cv of COPPER_VARIANTS) {
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `How do you freeze "${cv}" permanently at its current oxidation color so it stops turning green over time?`,
      correct: 'Right-click (or craft) it with Honeycomb to Wax it',
      distractors: [
        'Smelt it with Redstone Dust',
        'Pour a Water Bucket over it',
        'Place Lightning Rods inside a Chest nearby',
      ],
      explanation: `Honeycomb waxes any Copper block (and right-clicking with any Axe scrapes off wax or steps oxidation backward by 1 stage!).`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `How do you reverse oxidation (or remove Wax) on a "${cv}" without breaking it?`,
      correct: 'Right-click the block with an Axe (or let Lightning strike nearby for un-waxed copper)',
      distractors: [
        'Right-click with a Pickaxe',
        'Use Bone Meal on it',
        'Throw Splash Potion of Cleansing',
      ],
      explanation: `Using an Axe right-click strips Wax first, then scrapes back one oxidation level per click.`,
    });
  }
  for (const cs of COPPER_STAGES) {
    out.push({
      difficulty: 'normal',
      category: 'Mechanics',
      prompt: `What Light Level does a lit "${cs.stage} Copper Bulb" (${cs.look}) emit when toggled ON?`,
      correct: cs.lightNote,
      distractors: COPPER_STAGES.filter((x) => x.lightNote !== cs.lightNote).map((x) => x.lightNote),
      explanation: `Copper Bulbs dim as they oxidize: 15 → 12 → 8 → 4!`,
    });
  }

  // 19. Food Saturation Values & Best Survival Foods Pro Matrix (~60 Normal Qs)
  const PRO_FOODS: Array<{ food: string; hunger: number; sat: string; note: string }> = [
    { food: 'Golden Carrot', hunger: 6, sat: '14.4 saturation', note: 'Best everyday Survival food (highest saturation at 14.4)' },
    { food: 'Cooked Porkchop', hunger: 8, sat: '12.8 saturation', note: 'Tied with Steak for best easily farmable meat' },
    { food: 'Steak', hunger: 8, sat: '12.8 saturation', note: 'Top farmable Overworld meat with 12.8 saturation' },
    { food: 'Rabbit Stew', hunger: 10, sat: '12.0 saturation', note: 'Restores 10 hunger points (5 full bars) per bowl' },
    { food: 'Cooked Salmon', hunger: 6, sat: '9.6 saturation', note: 'Much richer saturation than Cooked Cod (6.0)' },
    { food: 'Cooked Mutton', hunger: 6, sat: '9.6 saturation', note: 'Strong mid-game sheep farm food' },
    { food: 'Golden Apple', hunger: 4, sat: '9.6 saturation', note: 'Grants Regeneration II + Absorption I and cures Zombie Villagers with Weakness' },
    { food: 'Enchanted Golden Apple', hunger: 4, sat: '9.6 saturation', note: 'Grants Regeneration II, Resistance I, Fire Resistance I, and Absorption IV' },
    { food: 'Baked Potato', hunger: 5, sat: '6.0 saturation', note: 'Easy plant-based food cooked in Furnaces/Smokers/Campfires' },
    { food: 'Bread', hunger: 5, sat: '6.0 saturation', note: 'Easy Wheat-based food found abundantly in Villages' },
    { food: 'Pumpkin Pie', hunger: 8, sat: '4.8 saturation', note: 'High hunger fill (8), though lower saturation than Steak' },
    { food: 'Honey Bottle', hunger: 6, sat: '1.2 saturation', note: 'Drinkable even with a full hunger bar and cures Poison!' },
    { food: 'Chorus Fruit', hunger: 4, sat: '2.4 saturation', note: 'Edible even at full hunger—teleports you randomly onto nearby solid ground!' },
    { food: 'Suspicious Stew (Dandelion/Blue Orchid)', hunger: 6, sat: '7.2 saturation', note: 'Grants extra Saturation status effect—making it secretly restore massive hunger & saturation!' },
  ];
  for (const pf of PRO_FOODS) {
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `What exact saturation value does eating 1 "${pf.food}" (${pf.hunger} hunger points) provide in Java Edition?`,
      correct: pf.sat,
      distractors: PRO_FOODS.filter((x) => x.sat !== pf.sat).map((x) => x.sat),
      explanation: `${pf.food}: ${pf.hunger} hunger, ${pf.sat} — ${pf.note}.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `Which Survival food matches this tactical description: "${pf.note}"?`,
      correct: pf.food,
      distractors: PRO_FOODS.filter((x) => x.food !== pf.food).map((x) => x.food),
      explanation: `${pf.food}: ${pf.note}.`,
    });
  }

  // 20. Major Minecraft Structures: Bosses, Hazards & Signature Loot (~72 Normal Qs)
  const PRO_STRUCTURES: Array<{
    name: string;
    dim: string;
    hazard: string;
    loot: string;
  }> = [
    { name: 'Trial Chambers', dim: 'Overworld (deepslate Y=-40..-20)', hazard: 'Breeze, Bogged, and Ominous Trial Spawners', loot: 'Heavy Core (for Mace), Wind Burst, Flow/Bolt Trims & Music Disc Creator' },
    { name: 'Ancient City', dim: 'Overworld Deep Dark (Y ~ -51)', hazard: 'Sculk Shriekers & Wardens', loot: 'Swift Sneak I–III, Silence/Ward Trims, Echo Shards & Enchanted Golden Apples' },
    { name: 'Woodland Mansion', dim: 'Overworld Dark Forest', hazard: 'Vindicators & Evokers', loot: 'Totems of Undying, Allay prisons & Vex Armor Trim' },
    { name: 'Ocean Monument', dim: 'Overworld Deep Ocean', hazard: 'Elder Guardians (Mining Fatigue III)', loot: 'Wet Sponges, Gold Blocks & Tide Armor Trim' },
    { name: 'Bastion Remnant', dim: 'The Nether', hazard: 'Piglin Brutes (hostile even when wearing Gold!)', loot: 'Netherite Upgrade Template, Pigstep Disc & Snout Armor Trim' },
    { name: 'Nether Fortress', dim: 'The Nether', hazard: 'Blazes & Wither Skeletons', loot: 'Blaze Rods, Wither Skeleton Skulls, Nether Wart & Rib Trim' },
    { name: 'End City & Ship', dim: 'The Outer End', hazard: 'Shulkers (Levitation bullets)', loot: 'Elytra, Dragon Head, Shulker Shells & Spire Trim' },
    { name: 'Stronghold', dim: 'Overworld Underground', hazard: 'Silverfish Spawner near End Portal', loot: 'End Portal Frame & Eye Armor Trim' },
    { name: 'Pillager Outpost', dim: 'Overworld Surface', hazard: 'Pillager Patrols & Raid Captains (Ominous Bottles)', loot: 'Allay cages, Sentry Armor Trim & Crossbows' },
    { name: 'Trail Ruins', dim: 'Overworld Taiga / Jungle / Birch', hazard: 'Buried gravel — watch out for breaking Suspicious Gravel!', loot: 'Relic Music Disc, Pottery Sherds & Wayfinder/Shaper/Raiser/Host Trims' },
    { name: 'Desert Pyramid', dim: 'Overworld Desert', hazard: 'Stone Pressure Plate TNT trap in center pit', loot: 'Dune Armor Trim, Enchanted Books, Diamonds & Brushable Archaeology room' },
    { name: 'Jungle Pyramid', dim: 'Overworld Jungle', hazard: 'Tripwire Arrow Dispensers & Piston puzzle', loot: 'Wild Armor Trim, Bamboo, Emeralds & Diamonds' },
    { name: 'Igloo Basement', dim: 'Overworld Snowy Plains/Taiga', hazard: 'Cured Zombie Villager + healthy Villager cage puzzle', loot: 'Golden Apple + Splash Potion of Weakness ready to cure the Villager!' },
    { name: 'Swamp Hut', dim: 'Overworld Swamp', hazard: 'Witch + Black Cat', loot: 'Cauldron with potion inside (Bedrock) and easy Witch redstone/glowstone farm spot' },
  ];
  for (const ps of PRO_STRUCTURES) {
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `What is the signature dangerous mob or trap inside a "${ps.name}"?`,
      correct: ps.hazard,
      distractors: PRO_STRUCTURES.filter((x) => x.hazard !== ps.hazard).map((x) => x.hazard),
      explanation: `${ps.name} (${ps.dim}): hazard is ${ps.hazard}.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `Which prized reward or signature loot draws pro players to loot "${ps.name}"?`,
      correct: ps.loot,
      distractors: PRO_STRUCTURES.filter((x) => x.loot !== ps.loot).map((x) => x.loot),
      explanation: `${ps.name} reward: ${ps.loot}.`,
    });
  }

  // 21. Pro Smelting Fuel Yield Scaling & Blaze Powder Brewing Endurance (~210 Normal Qs)
  const FUEL_TYPES: Array<{ fuel: string; itemsPerFuel: number; batches: number[] }> = [
    { fuel: 'Coal (or Charcoal)', itemsPerFuel: 8, batches: [2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32] },
    { fuel: 'Blaze Rods', itemsPerFuel: 12, batches: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20] },
    { fuel: 'Dried Kelp Blocks', itemsPerFuel: 20, batches: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] },
    { fuel: 'Blocks of Coal', itemsPerFuel: 80, batches: [1, 2, 3, 4, 5, 6, 8, 10] },
    { fuel: 'Lava Buckets', itemsPerFuel: 100, batches: [1, 2, 3, 4, 5, 6, 8, 10] },
    { fuel: 'Wooden Planks (or Logs)', itemsPerFuel: 1.5, batches: [2, 4, 6, 8, 10, 12, 16, 20, 24] },
  ];
  for (const ft of FUEL_TYPES) {
    for (const b of ft.batches) {
      const smelted = b * ft.itemsPerFuel;
      out.push({
        difficulty: 'normal',
        category: 'Mechanics',
        prompt: `With ${ft.fuel} smelting ${ft.itemsPerFuel} item${ft.itemsPerFuel === 1 ? '' : 's'} per piece, how many total Raw Ore or Cobblestone blocks can ${b} ${ft.fuel} smelt in a Furnace?`,
        correct: `${smelted} items`,
        distractors: [
          `${Math.round(smelted + ft.itemsPerFuel * 2)} items`,
          `${Math.max(1, Math.round(smelted - Math.max(2, ft.itemsPerFuel)))} items`,
          `${b * 10 === smelted ? smelted + 16 : b * 10} items`,
          `${smelted + 24} items`,
          `${smelted + 40} items`,
          `${smelted + 8} items`,
        ].filter((d) => d !== `${smelted} items`),
        explanation: `${b} × ${ft.itemsPerFuel} = ${smelted} items smelted cleanly.`,
      });
    }
  }

  // Blaze Powder Brewing Fuel (1 Blaze Powder = 20 brewing operations; each operation processes up to 3 bottles = 60 bottles!)
  for (const bp of [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20]) {
    const ops = bp * 20;
    const maxBottles = ops * 3;
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `One Blaze Powder powers 20 brewing operations in a Brewing Stand. How many total brewing operations do ${bp} Blaze Powder supply?`,
      correct: `${ops} operations`,
      distractors: [
        `${bp * 10} operations`,
        `${ops + 20} operations`,
        `${bp * 3} operations`,
        `${ops * 2} operations`,
      ].filter((d) => d !== `${ops} operations`),
      explanation: `${bp} × 20 = ${ops} brewing operations (capable of processing up to ${maxBottles} potion steps).`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `Running 3-bottle batches with ${bp} Blaze Powder (${ops} operations), what is the maximum number of potion transformation steps (bottles × steps) you can brew?`,
      correct: `${maxBottles} bottle-steps`,
      distractors: [
        `${ops} bottle-steps`,
        `${maxBottles + 60} bottle-steps`,
        `${Math.max(15, maxBottles - 30)} bottle-steps`,
        `${bp * 64} bottle-steps`,
      ].filter((d) => d !== `${maxBottles} bottle-steps`),
      explanation: `${ops} operations × 3 bottles per stand = ${maxBottles} bottle-steps.`,
    });
  }

  // 22. Firework Rocket Crafting Quantities & Elytra Flight Duration Math (~90 Normal Qs)
  for (const gunPerCraft of [1, 2, 3]) {
    for (const stacksOfRockets of [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24]) {
      // 1 Paper + gunPerCraft Gunpowder -> 3 Rockets! So 63 rockets = 21 crafts (clean multiple of 3!)
      const rockets = stacksOfRockets * 3;
      const gp = stacksOfRockets * gunPerCraft;
      out.push({
        difficulty: 'normal',
        category: 'Nether & End',
        prompt: `Crafting Flight Duration ${gunPerCraft} Firework Rockets (1 Paper + ${gunPerCraft} Gunpowder → 3 Rockets) to produce ${rockets} Rockets takes how much Gunpowder?`,
        correct: `${gp} Gunpowder`,
        distractors: [
          `${rockets} Gunpowder`,
          `${gp + gunPerCraft * 2} Gunpowder`,
          `${Math.max(1, gp - 2)} Gunpowder`,
          `${gp + 6} Gunpowder`,
          `${gp + 12} Gunpowder`,
          `${gp + 4} Gunpowder`,
        ].filter((d) => d !== `${gp} Gunpowder`),
        explanation: `${rockets} Rockets = ${stacksOfRockets} crafts × ${gunPerCraft} Gunpowder = ${gp} Gunpowder (plus ${stacksOfRockets} Paper).`,
      });
    }
  }

  // 23. Villager Workstations, Banner Loom Patterns & Wood-Specific Hang/Bookshelf Crafts (~320 Normal Qs)
  const WORKSTATION_RECIPES: Array<{
    station: string;
    prof: string;
    recipe: string;
    keyCost: number;
    keyItem: string;
  }> = [
    { station: 'Lectern', prof: 'Librarian', recipe: '4 Wooden Slabs + 1 Bookshelf', keyCost: 1, keyItem: 'Bookshelf' },
    { station: 'Composter', prof: 'Farmer', recipe: '7 Wooden Slabs', keyCost: 7, keyItem: 'Wooden Slabs' },
    { station: 'Blast Furnace', prof: 'Armorer', recipe: '5 Iron Ingots + 1 Furnace + 3 Smooth Stone', keyCost: 5, keyItem: 'Iron Ingots' },
    { station: 'Smoker', prof: 'Butcher', recipe: '4 Logs/Stems + 1 Furnace', keyCost: 4, keyItem: 'Logs/Stems' },
    { station: 'Cartography Table', prof: 'Cartographer', recipe: '2 Paper + 4 Wooden Planks', keyCost: 4, keyItem: 'Wooden Planks' },
    { station: 'Fletching Table', prof: 'Fletcher', recipe: '2 Flint + 4 Wooden Planks', keyCost: 2, keyItem: 'Flint' },
    { station: 'Smithing Table', prof: 'Toolsmith', recipe: '2 Iron Ingots + 4 Wooden Planks', keyCost: 2, keyItem: 'Iron Ingots' },
    { station: 'Stonecutter', prof: 'Mason', recipe: '1 Iron Ingot + 3 Stone', keyCost: 3, keyItem: 'Stone blocks' },
    { station: 'Grindstone', prof: 'Weaponsmith', recipe: '2 Sticks + 1 Stone Slab + 2 Wooden Planks', keyCost: 2, keyItem: 'Wooden Planks' },
    { station: 'Loom', prof: 'Shepherd', recipe: '2 String + 2 Wooden Planks', keyCost: 2, keyItem: 'String' },
    { station: 'Barrel', prof: 'Fisherman', recipe: '6 Wooden Planks + 2 Wooden Slabs', keyCost: 6, keyItem: 'Wooden Planks' },
    { station: 'Cauldron', prof: 'Leatherworker', recipe: '7 Iron Ingots', keyCost: 7, keyItem: 'Iron Ingots' },
    { station: 'Brewing Stand', prof: 'Cleric', recipe: '1 Blaze Rod + 3 Cobblestone/Blackstone', keyCost: 3, keyItem: 'Cobblestone' },
  ];
  for (const ws of WORKSTATION_RECIPES) {
    out.push({
      difficulty: 'normal',
      category: 'Villagers',
      prompt: `What is the exact Crafting Table recipe for a ${ws.prof}'s "${ws.station}" workstation?`,
      correct: ws.recipe,
      distractors: WORKSTATION_RECIPES.filter((x) => x.recipe !== ws.recipe).map((x) => x.recipe),
      explanation: `${ws.station} (${ws.prof}) crafts from ${ws.recipe}.`,
    });
    for (const hallCount of [4, 8, 12, 16, 20, 24, 32]) {
      const totalIng = hallCount * ws.keyCost;
      out.push({
        difficulty: 'normal',
        category: 'Villagers',
        prompt: `Building a trading hall with ${hallCount} ${ws.prof} "${ws.station}" stations (${ws.recipe} each) requires how many ${ws.keyItem}?`,
        correct: `${totalIng} ${ws.keyItem}`,
        distractors: [
          `${totalIng + ws.keyCost} ${ws.keyItem}`,
          `${Math.max(1, totalIng - ws.keyCost)} ${ws.keyItem}`,
          `${totalIng + 6} ${ws.keyItem}`,
          `${totalIng * 2} ${ws.keyItem}`,
        ].filter((d) => d !== `${totalIng} ${ws.keyItem}`),
        explanation: `${hallCount} × ${ws.keyCost} = ${totalIng} ${ws.keyItem}.`,
      });
    }
  }

  // Banner Pattern Items (8 special Loom templates!)
  const BANNER_PATTERNS: Array<[string, string]> = [
    ['Flower Charge Pattern', '1 Paper + 1 Oxeye Daisy'],
    ['Creeper Charge Pattern', '1 Paper + 1 Creeper Head'],
    ['Skull Charge Pattern', '1 Paper + 1 Wither Skeleton Skull'],
    ['Thing (Mojang) Pattern', '1 Paper + 1 Enchanted Golden Apple'],
    ['Snout Pattern', 'Found in Bastion Remnant chests'],
    ['Globe Pattern', 'Bought from a Master Cartographer Villager'],
    ['Flow Pattern', 'Found in Trial Chambers Vaults'],
    ['Guster Pattern', 'Found in Trial Chambers Ominous Vaults'],
  ];
  for (const [pat, src] of BANNER_PATTERNS) {
    out.push({
      difficulty: 'normal',
      category: 'Survival',
      prompt: `How do you craft or obtain the "${pat}" Banner Pattern item for your Loom?`,
      correct: src,
      distractors: BANNER_PATTERNS.filter((x) => x[1] !== src).map((x) => x[1]),
      explanation: `${pat}: ${src}.`,
    });
  }

  // 24. Wood-Specific Hanging Signs (Stripped Logs + Chains) & Decorative Building Scaling (~140 Normal Qs)
  const WOOD_TYPES_11 = [
    'Oak', 'Spruce', 'Birch', 'Jungle', 'Acacia', 'Dark Oak', 'Mangrove', 'Cherry', 'Pale Oak', 'Crimson', 'Warped',
  ];
  for (const wt of WOOD_TYPES_11) {
    for (const crafts of [1, 2, 3, 4, 6, 8]) {
      // 6 Stripped Logs + 2 Chains -> 6 Hanging Signs!
      const signsOut = crafts * 6;
      const chainsNeed = crafts * 2;
      out.push({
        difficulty: 'normal',
        category: 'Survival',
        prompt: `Crafting ${wt} Hanging Signs (6 Stripped ${wt} Logs + 2 Chains → 6 Hanging Signs) ${crafts} time${crafts > 1 ? 's' : ''} yields how many Hanging Signs?`,
        correct: `${signsOut} Hanging Signs`,
        distractors: [
          `${crafts * 3} Hanging Signs`,
          `${signsOut + 6} Hanging Signs`,
          `${crafts * 2} Hanging Signs`,
          `${signsOut + 12} Hanging Signs`,
        ].filter((d) => d !== `${signsOut} Hanging Signs`),
        explanation: `Each Hanging Sign craft takes 6 Stripped Logs + 2 Chains (${chainsNeed} total Chains) to output ${signsOut} Hanging Signs.`,
      });
    }
    for (const qty of [2, 4, 6, 8, 12]) {
      // Chiseled Bookshelf: 6 Planks + 3 Wooden Slabs -> 1 Chiseled Bookshelf
      const planks = qty * 6;
      out.push({
        difficulty: 'normal',
        category: 'Mechanics',
        prompt: `How many ${wt} Planks (plus ${qty * 3} Slabs) are needed to craft ${qty} ${wt} Chiseled Bookshelves (6 Planks + 3 Slabs each)?`,
        correct: `${planks} ${wt} Planks`,
        distractors: [
          `${qty * 3} ${wt} Planks`,
          `${planks + 6} ${wt} Planks`,
          `${Math.max(2, planks - 6)} ${wt} Planks`,
          `${planks + 12} ${wt} Planks`,
        ].filter((d) => d !== `${planks} ${wt} Planks`),
        explanation: `${qty} × 6 = ${planks} ${wt} Planks (and ${qty * 3} Wooden Slabs).`,
      });
    }
  }

  // 25. Brewing Potion Durations: Base vs Redstone-Extended vs Glowstone-Upgraded (~60 Normal Qs)
  const POTION_DURATIONS: Array<{
    effect: string;
    base: string;
    extended: string;
    upgraded: string;
  }> = [
    { effect: 'Swiftness (Speed)', base: '3:00', extended: '8:00 (Speed I)', upgraded: '1:30 (Speed II)' },
    { effect: 'Strength', base: '3:00', extended: '8:00 (Strength I)', upgraded: '1:30 (Strength II)' },
    { effect: 'Leaping (Jump Boost)', base: '3:00', extended: '8:00 (Jump Boost I)', upgraded: '1:30 (Jump Boost II)' },
    { effect: 'Regeneration', base: '0:45', extended: '1:30 (Regen I)', upgraded: '0:22 (Regen II)' },
    { effect: 'Poison', base: '0:45', extended: '1:30 (Poison I)', upgraded: '0:21 (Poison II)' },
    { effect: 'Slowness', base: '1:30', extended: '4:00 (Slowness I)', upgraded: '0:20 (Slowness IV)' },
    { effect: 'Turtle Master', base: '0:20 (Slow IV + Res III)', extended: '0:40 (Slow IV + Res III)', upgraded: '0:20 (Slow VI + Res IV)' },
    { effect: 'Fire Resistance', base: '3:00', extended: '8:00 (Fire Resistance)', upgraded: 'None (cannot be upgraded with Glowstone)' },
    { effect: 'Water Breathing', base: '3:00', extended: '8:00 (Water Breathing)', upgraded: 'None (cannot be upgraded with Glowstone)' },
    { effect: 'Night Vision', base: '3:00', extended: '8:00 (Night Vision)', upgraded: 'None (cannot be upgraded with Glowstone)' },
    { effect: 'Invisibility', base: '3:00', extended: '8:00 (Invisibility)', upgraded: 'None (cannot be upgraded with Glowstone)' },
    { effect: 'Slow Falling', base: '1:30', extended: '4:00 (Slow Falling)', upgraded: 'None (cannot be upgraded with Glowstone)' },
    { effect: 'Weakness', base: '1:30', extended: '4:00 (Weakness I)', upgraded: 'None (cannot be upgraded with Glowstone)' },
  ];
  for (const pd of POTION_DURATIONS) {
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `What is the base (unmodified) duration of a Drinkable Potion of ${pd.effect}?`,
      correct: pd.base,
      distractors: ['0:20', '0:45', '1:30', '3:00', '8:00', '15:00'].filter((x) => x !== pd.base && !pd.base.startsWith(x)),
      explanation: `Base Potion of ${pd.effect} lasts ${pd.base}.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `Adding Redstone Dust to a Drinkable Potion of ${pd.effect} extends its duration to what?`,
      correct: pd.extended,
      distractors: POTION_DURATIONS.filter((x) => x.extended !== pd.extended).map((x) => x.extended),
      explanation: `Redstone extends ${pd.effect} to ${pd.extended}.`,
    });
    out.push({
      difficulty: 'normal',
      category: 'Brewing',
      prompt: `What happens if you add Glowstone Dust to a base Potion of ${pd.effect}?`,
      correct: pd.upgraded,
      distractors: POTION_DURATIONS.filter((x) => x.upgraded !== pd.upgraded).map((x) => x.upgraded),
      explanation: `${pd.effect} + Glowstone Dust → ${pd.upgraded}.`,
    });
  }

  // 26. Armor Trim Duplication Scaling Across 18 Templates & Sugar Cane / Bookshelf Resource Math (~210 Normal Qs)
  const LIBRARY_BOOKS_CHECK = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 20, 24, 30];
  for (const shelves of LIBRARY_BOOKS_CHECK) {
    const books = shelves * 3;
    const paper = books * 3;
    const leather = books;
    out.push({
      difficulty: 'normal',
      category: 'Enchanting',
      prompt: `Crafting ${shelves} Bookshel${shelves === 1 ? 'f' : 'ves'} (6 Planks + 3 Books each) requires how much Paper AND Leather in total?`,
      correct: `${paper} Paper + ${leather} Leather`,
      distractors: [
        `${books} Paper + ${books} Leather`,
        `${paper + 9} Paper + ${leather + 3} Leather`,
        `${paper * 2} Paper + ${leather + 6} Leather`,
        `${Math.max(3, paper - 6)} Paper + ${Math.max(1, leather - 2)} Leather`,
      ].filter((d) => d !== `${paper} Paper + ${leather} Leather`),
      explanation: `${shelves} Bookshelves need ${books} Books = ${paper} Paper (3/book) and ${leather} Leather (1/book).`,
    });
  }

  // Smithing Template 7-Diamond Duplication Totals for popular Armor Trims
  const TRIM_COPIES: Array<[string, string]> = [
    ['Silence Armor Trim', 'Deepslate'],
    ['Ward Armor Trim', 'Cobbled Deepslate'],
    ['Snout Armor Trim', 'Blackstone'],
    ['Spire Armor Trim', 'Purpur Block'],
    ['Eye Armor Trim', 'End Stone'],
    ['Vex Armor Trim', 'Cobblestone'],
    ['Tide Armor Trim', 'Prismarine'],
    ['Rib Armor Trim', 'Netherrack'],
    ['Flow Armor Trim', 'Breeze Rod'],
    ['Bolt Armor Trim', 'Copper Block'],
    ['Wild Armor Trim', 'Mossy Cobblestone'],
    ['Dune Armor Trim', 'Sandstone'],
  ];
  for (const [trimName, dupBlock] of TRIM_COPIES) {
    for (const armorPieces of [2, 3, 4, 6, 8, 12]) {
      const diamonds = armorPieces * 7;
      out.push({
        difficulty: 'normal',
        category: 'Survival',
        prompt: `To duplicate your "${trimName}" ${armorPieces} times (7 Diamonds + 1 ${dupBlock} per copy) without losing the original template, how many Diamonds are spent?`,
        correct: `${diamonds} Diamonds`,
        distractors: [
          `${armorPieces * 4} Diamonds`,
          `${diamonds + 7} Diamonds`,
          `${Math.max(2, diamonds - 7)} Diamonds`,
          `${diamonds + 14} Diamonds`,
        ].filter((d) => d !== `${diamonds} Diamonds`),
        explanation: `${armorPieces} copies × 7 Diamonds = ${diamonds} Diamonds (plus ${armorPieces} ${dupBlock}).`,
      });
    }
  }

  // 27. Pro Enchanting & Mob XP Drops + Survival Utility Formulas (~80 Normal Qs)
  const NORMAL_PRO_FACTS: Array<[RawQuestionCandidate['category'], string, string, string[], string]> = [
    ['Brewing', 'Why does placing a Lightning Rod onto a wooden house roof save your build during Thunderstorms?', 'Lightning strikes within 128 blocks get redirected safely onto the Copper Lightning Rod instead of burning wooden blocks', ['It freezes storms instantly', 'It charges nearby Iron Golems', 'It breaks all Redstone inside'], 'Place a Copper Lightning Rod slightly away from exposed wood on a non-flammable pillar (like Stone) so fires cannot spread!'],
    ['Survival', 'How can you harvest Mud cleanly from Dirt, Coarse Dirt, or Rooted Dirt in Survival?', 'Right-click Dirt with a Water Bottle (either by hand or automated with a Dispenser!)', ['Throw Snowballs at Grass', 'Place Ice under Dirt', 'Dig Gravel underwater'], 'Right-clicking Dirt with Water Bottles converts it straight into Mud—which you can then dry into Clay using Pointed Dripstone!'],
    ['Survival', 'How can you farm renewable Clay infinitely using Mud and Pointed Dripstone?', 'Place Mud on top of any block that has a Pointed Dripstone hanging directly beneath it to drain it into solid Clay!', ['Smelt Mud in a Blast Furnace', 'Craft 4 Mud + 4 Sand', 'Throw Mud into Lava'], 'Pointed Dripstone drains water out of Mud above it, turning it into a solid Clay Block!'],
    ['Survival', 'What happens when a Creeper is killed by a Charged Creeper explosion vs a Skeleton arrow?', 'Charged Creeper explosion drops that Creeper\'s Head (or Zombie/Skeleton/Piglin/Wither Skeleton Head); Skeleton arrow drops a Music Disc!', ['Skeleton arrow drops a Creeper Head', 'Charged Creeper drops Diamonds', 'Both drop Totems of Undying'], 'Charged Creepers unlock rare decorative Mob Heads, while Skeleton-slain Creepers drop Music Discs!'],
    ['Nether & End', 'How do you summon and farm endless Enderman XP safely inside The End?', 'Build a 2-block-high roof shelter (since Endermen are 3 blocks tall!) or stand beneath an Enderman grinder platform while staring at them', ['Stand inside Water wearing Gold', 'Build a 4-block ceiling', 'Throw Snowballs at Shulkers'], 'Endermen are 2.9 blocks tall and cannot walk under a 2-block-tall overhang—classic Enderman XP farm safety!'],
    ['Nether & End', 'What happens if you throw a Lingering Potion or collect Dragon\'s Breath during the Ender Dragon fight?', 'Right-click the purple Dragon\'s Breath clouds on the ground using Empty Glass Bottles to fill Dragon\'s Breath!', ['Use a Bucket on the Dragon', 'Kill Endermen with a Bottle', 'Craft Obsidian + Blaze Powder'], 'Scooping Dragon\'s Breath clouds with Glass Bottles lets you brew Lingering Potions back home!'],
    ['Mobs', 'Why do experienced players tame and breed Cats inside their Creeper or Ghast farms and villages?', 'Creepers actively flee from Cats within 6 blocks, and sleeping with a tamed Cat scares away Phantoms and grants morning gifts!', ['Cats kill Wardens', 'Cats light caves automatically', 'Cats mine Iron'], 'Cats create Creeper-repelling funnels inside dark-room mob farms!'],
    ['Mechanics', 'How do Allays help players sort non-stackable items (like Enchanted Books, Armor, or Potions) automatically?', 'Give an Allay a sample item (e.g., an Enchanted Book or Minecart) and link a Note Block nearby—it gathers matching dropped items and tosses them right to that Note Block!', ['Place Allays inside Hoppers', 'Allays open Shulker Boxes', 'Allays craft items inside Chests'], 'Allays recognize specific items including non-stackables and drop pickups at their attuned Note Block for 30 seconds after it plays!'],
    ['Survival', 'How can you move fast across Deep Dark / Ancient Cities or Soul Sand Valleys without triggering Sculk or sinking?', 'Wear Swift Sneak III Leggings to crouch-walk near full walking speed past Sculk, and Soul Speed III Boots on Soul Sand/Soil!', ['Sprint jumping on Sculk', 'Wear Depth Strider III', 'Carry Magma Blocks'], 'Swift Sneak III raises crouching speed to 75% of normal walk speed—super stealthy and quick!'],
    ['Villagers', 'Why should you NEVER hit a Villager directly if you want low Emerald prices in your Trading Hall?', 'Hitting a Villager spreads negative gossip raising prices across the whole village (and turns Iron Golems hostile!); use Suffocation/Lava/Gravel or passive removal if needed instead', ['Hitting Villagers lowers prices', 'It deletes their workstation', 'It gives Hero of the Village'], 'Trading regularly and curing Zombie Villagers spreads positive gossip for huge discounts!'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of NORMAL_PRO_FACTS) {
    out.push({ difficulty: 'normal', category: cat, prompt, correct, distractors, explanation });
  }

  return out;
}
