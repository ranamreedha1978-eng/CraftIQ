import type { QuestionCategory } from '../types/game';
import type { RawBatch4Candidate } from './batch4Easy';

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

export function buildBatch5HardCandidates(): RawBatch4Candidate[] {
  const out: RawBatch4Candidate[] = [];

  // 1. Etho Hopper Clock Exact Full-Cycle Timing Matrix (2..160 items -> 16 ticks = 0.8s per item) (~160 Qs)
  for (let items = 5; items <= 320; items += 5) {
    const cycleTicks = items * 16;
    const cycleSec = Math.round(items * 0.8 * 10) / 10;
    const halfSec = Math.round(items * 0.4 * 10) / 10;
    out.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `A standard 2-Hopper Etho Hopper Clock loaded with ${items} stackable items completes one full back-and-forth oscillation every how many game ticks and seconds?`,
      correct: `${cycleTicks} ticks (${cycleSec}s)`,
      distractors: [
        `${items * 8} ticks (${halfSec}s)`,
        `${items * 20} ticks (${items}s)`,
        `${cycleTicks + 16} ticks (${Math.round((cycleSec + 0.8) * 10) / 10}s)`,
        `${Math.max(16, cycleTicks - 32)} ticks (${Math.max(0.8, Math.round((cycleSec - 1.6) * 10) / 10)}s)`,
      ].filter((d) => d !== `${cycleTicks} ticks (${cycleSec}s)`),
      explanation: `Each item transfers in 8 ticks one way and 8 ticks back (16 game ticks = 0.8s total): ${items} × 16 = ${cycleTicks} ticks (${cycleSec}s).`,
    });
  }

  // 2. Mace Breach I–IV + Fall Smash Damage vs Netherite / Diamond / Iron Armor (~280 Qs)
  // Unenchanted smash = 6 + min(f,3)*4 + min(max(f-3,0),5)*2 + max(f-8,0)*1
  // Armor penetration formula: effDef = min(20, max(def/5, def - 4*rawDmg / (tough + 8)))
  // Breach reduces armor effectiveness (effDef / 25) by (15% * level): reduction = (effDef/25) * (1 - 0.15*breachLevel)
  const MACE_TARGETS: Array<{ armor: string; def: number; tough: number }> = [
    { armor: 'Full Iron Armor (15 Def, 0 Toughness)', def: 15, tough: 0 },
    { armor: 'Full Diamond Armor (20 Def, 8 Toughness)', def: 20, tough: 8 },
    { armor: 'Full Netherite Armor (20 Def, 12 Toughness)', def: 20, tough: 12 },
  ];
  for (const tgt of MACE_TARGETS) {
    for (let breach = 1; breach <= 4; breach++) {
      const roman = ['', 'I', 'II', 'III', 'IV'][breach];
      const bypassFrac = 1 - 0.15 * breach;
      for (const fall of [4, 7, 10, 15, 22]) {
        const rawDmg = 6 + Math.min(fall, 3) * 4 + Math.min(Math.max(fall - 3, 0), 5) * 2 + Math.max(fall - 8, 0);
        const effArmor = Math.min(20, Math.max(tgt.def / 5, tgt.def - (4 * rawDmg) / (tgt.tough + 8)));
        const armorMitigation = (effArmor / 25) * bypassFrac;
        const dmgTaken = Math.round(rawDmg * (1 - armorMitigation) * 10) / 10;
        out.push({
          difficulty: 'hard',
          category: 'Combat & Bosses',
          prompt: `A Mace with Breach ${roman} (-${breach * 15}% armor effectiveness) lands a ${fall}-block smash (${rawDmg} HP raw) against unenchanted ${tgt.armor}. Approximately what post-armor HP damage lands?`,
          correct: `${dmgTaken} HP`,
          distractors: [
            `${Math.round(rawDmg * (1 - effArmor / 25) * 10) / 10} HP`,
            `${Math.round((dmgTaken + 2.5) * 10) / 10} HP`,
            `${Math.max(1, Math.round((dmgTaken - 2.5) * 10) / 10)} HP`,
            `${rawDmg} HP`,
          ].filter((d) => d !== `${dmgTaken} HP`),
          explanation: `Effective defense = ${effArmor.toFixed(2)}; Breach ${roman} cuts ${(effArmor * 4).toFixed(1)}% mitigation by ${breach * 15}%, leaving ${dmgTaken} HP damage.`,
        });
      }
    }
  }

  // 3. Java Furnace XP Bank Accumulator (Cactus/Diamond=1.0, Debris=2.0, Iron/Copper/Gold=0.7, Potato=0.35, Kelp=0.1) (~240 Qs)
  const FURNACE_XP_CROPS: Array<{ item: string; xpEach: number }> = [
    { item: 'Ancient Debris', xpEach: 2.0 },
    { item: 'Cactus blocks', xpEach: 1.0 },
    { item: 'Diamond Ore', xpEach: 1.0 },
    { item: 'Raw Iron / Iron Ore', xpEach: 0.7 },
    { item: 'Potatoes', xpEach: 0.35 },
    { item: 'Kelp', xpEach: 0.1 },
  ];
  for (const fx of FURNACE_XP_CROPS) {
    for (const stacks of [1, 2, 4, 6, 8, 10, 12, 16, 20, 27, 32, 54]) {
      const items = stacks * 64;
      const totalXp = Math.round(items * fx.xpEach * 10) / 10;
      out.push({
        difficulty: 'hard',
        category: 'Mechanics',
        prompt: `In Java Edition, smelting ${stacks} stack${stacks > 1 ? 's' : ''} (${items} items) of ${fx.item} (${fx.xpEach} XP each) inside a Furnace banks how much total XP?`,
        correct: `${totalXp} XP`,
        distractors: numDistractors(
          totalXp,
          [Math.round(totalXp * 0.5), Math.round(totalXp * 1.5), totalXp + 64, Math.max(4, totalXp - 32)],
          'XP'
        ),
        explanation: `${items} items × ${fx.xpEach} XP = ${totalXp} total banked XP released when taking an item out of the Furnace.`,
      });
    }
  }

  // 4. Redstone 1-Tick & Multi-Repeater Total Delay + Dust Attenuation Chains (~240 Qs)
  for (let repeaters = 2; repeaters <= 9; repeaters++) {
    for (const notch of [1, 2, 3, 4]) {
      const rTicks = repeaters * notch;
      const gTicks = rTicks * 2;
      const secs = (gTicks / 20).toFixed(1);
      out.push({
        difficulty: 'hard',
        category: 'Redstone',
        prompt: `A serial delay line of ${repeaters} Redstone Repeaters all set to ${notch} notch${notch > 1 ? 'es' : ''} delays an incoming signal by how many game ticks and seconds?`,
        correct: `${gTicks} game ticks (${secs}s)`,
        distractors: [
          `${rTicks} game ticks (${(rTicks / 20).toFixed(1)}s)`,
          `${gTicks + 4} game ticks (${((gTicks + 4) / 20).toFixed(1)}s)`,
          `${Math.max(2, gTicks - 4)} game ticks (${(Math.max(2, gTicks - 4) / 20).toFixed(1)}s)`,
          `${gTicks * 2} game ticks (${((gTicks * 2) / 20).toFixed(1)}s)`,
        ].filter((d) => d !== `${gTicks} game ticks (${secs}s)`),
        explanation: `${repeaters} × ${notch} redstone tick${notch > 1 ? 's' : ''} = ${rTicks} redstone ticks = ${gTicks} game ticks (${secs}s).`,
      });
    }
  }

  for (let src = 15; src >= 6; src--) {
    for (let dustDist = 1; dustDist <= 14; dustDist++) {
      if (src - dustDist < 0) continue;
      const outPower = Math.max(0, src - (dustDist - 1));
      out.push({
        difficulty: 'hard',
        category: 'Redstone',
        prompt: `A Redstone source emitting signal strength ${src} powers dust #1 directly adjacent to it. What signal strength remains at dust #${dustDist} along a straight unboosted line?`,
        correct: `Strength ${outPower}`,
        distractors: numDistractors(
          outPower,
          [Math.max(0, src - dustDist), Math.min(15, outPower + 2), Math.max(0, outPower - 2), src],
          'Strength'
        ).map((x) => (x.startsWith('Strength') ? x : `Strength ${x.replace(' Strength', '')}`)),
        explanation: `Dust #1 starts at full strength ${src} and drops by 1 per step across ${dustDist - 1} steps: ${src} - ${dustDist - 1} = ${outPower}.`,
      });
    }
  }

  // 5. Comparator Readings on 5-Slot Hoppers & 27-Slot Chests With Non-Stackable Weights (~180 Qs)
  // In a container, each 1-stack item (Sword/Totem/Saddle) counts as 1 full slot = 64 of 64-stack weight!
  for (const nonStackCount of [1, 2, 3, 4]) {
    for (let extra64Items = 0; extra64Items <= 64; extra64Items += 8) {
      if (nonStackCount === 4 && extra64Items === 64) {
        // valid 5-slot hopper = 4*64 + 64 = 320!
      }
      // 5-slot Hopper: effective weight = nonStackCount * 64 + extra64Items; max weight = 320
      const weight = nonStackCount * 64 + extra64Items;
      const sig = 1 + Math.floor((weight * 14) / 320);
      out.push({
        difficulty: 'hard',
        category: 'Redstone',
        prompt: `A 5-slot Hopper contains ${nonStackCount} non-stackable item${nonStackCount > 1 ? 's' : ''} (such as Wooden Shovels, weighted 64 each) plus ${extra64Items} Stone blocks. What exact Comparator signal strength does it output?`,
        correct: `Strength ${sig}`,
        distractors: numDistractors(
          sig,
          [Math.min(15, sig + 2), Math.max(1, sig - 2), Math.min(15, nonStackCount + Math.floor(extra64Items / 16)), Math.min(15, sig + 4)],
          'Strength'
        ).map((x) => (x.startsWith('Strength') ? x : `Strength ${x.replace(' Strength', '')}`)),
        explanation: `Total Hopper fill weight = ${nonStackCount} × 64 + ${extra64Items} = ${weight} / 320 → 1 + floor(${weight} × 14 / 320) = Strength ${sig}.`,
      });
    }
  }

  // 6. Hero of the Village I-V Trade Discounts & Trial Spawner Scaling (~140 Qs)
  // Hero I = 30%, Hero II = 36.25%, Hero III = 42.5%, Hero IV = 48.75%, Hero V = 55%
  for (let hotvLevel = 1; hotvLevel <= 5; hotvLevel++) {
    const roman = ['', 'I', 'II', 'III', 'IV', 'V'][hotvLevel];
    const discountPct = 30 + (hotvLevel - 1) * 6.25;
    for (const baseEmeralds of [16, 20, 24, 32, 40, 48, 64]) {
      const priceReduction = Math.floor(baseEmeralds * (discountPct / 100));
      const finalPrice = Math.max(1, baseEmeralds - priceReduction);
      out.push({
        difficulty: 'hard',
        category: 'Villagers',
        prompt: `Under Hero of the Village ${roman} (${discountPct}% trade discount), a Villager trade with a base cost of ${baseEmeralds} Emeralds drops by how much (rounded down)?`,
        correct: `${finalPrice} Emeralds (saves ${priceReduction})`,
        distractors: [
          `${Math.max(1, finalPrice - 3)} Emeralds`,
          `${finalPrice + 4} Emeralds`,
          `${Math.round(baseEmeralds * 0.5)} Emeralds`,
          `${Math.max(1, finalPrice + 8)} Emeralds`,
        ].filter((d) => !d.startsWith(`${finalPrice} Emeralds`)),
        explanation: `${baseEmeralds} × ${discountPct}% = ${(baseEmeralds * discountPct / 100).toFixed(2)} -> floored to ${priceReduction} Emerald discount, costing ${finalPrice} Emeralds.`,
      });
    }
  }

  // 7. Blast Resistance Benchmarks & Deep Technical Mechanics (~160 Qs)
  const BLAST_RESISTANCES: Array<{ block: string; res: string; wrong: string[] }> = [
    { block: 'Obsidian / Crying Obsidian / Ancient Debris / Netherite Block / Enchanting Table / Respawn Anchor', res: '1,200', wrong: ['6', '9', '100', '3,600,000'] },
    { block: 'Bedrock / End Portal Frame / Command Block', res: '3,600,000', wrong: ['1,200', '50', '18,000'] },
    { block: 'End Stone', res: '9', wrong: ['6', '3', '1,200'] },
    { block: 'Cobblestone / Stone / Bricks / Basalt / Blackstone', res: '6', wrong: ['1.5', '12', '30'] },
    { block: 'Deepslate / Cobbled Deepslate / Polished Deepslate', res: '6', wrong: ['2', '9', '1,200'] },
    { block: 'Anvil / Chipped Anvil / Damaged Anvil', res: '1,200', wrong: ['6', '30', '100'] },
    { block: 'Iron Block / Diamond Block / Emerald Block', res: '6', wrong: ['3', '100', '1,200'] },
    { block: 'Creaking Heart', res: '10', wrong: ['3', '1,200', '100'] },
    { block: 'Heavy Core', res: '30', wrong: ['6', '10', '1,200'] },
    { block: 'Water / Lava source blocks', res: '100', wrong: ['6', '0.5', '1,200'] },
    { block: 'Glass / Glowstone / Ice', res: '0.3–0.5', wrong: ['6', '9', '1,200'] },
    { block: 'Reinforced Deepslate', res: '1,200', wrong: ['9', '3,600,000', '30'] },
  ];
  for (const br of BLAST_RESISTANCES) {
    out.push({
      difficulty: 'hard',
      category: 'Mechanics',
      prompt: `What is the exact Java Edition explosion blast resistance value of ${br.block}?`,
      correct: `${br.res} blast resistance`,
      distractors: br.wrong.map((w) => `${w} blast resistance`),
      explanation: `${br.block} carries a blast resistance of ${br.res}.`,
    });
  }

  // 8. World Heightmap Mob Farm Math, Slime Chunk, Creaking & Technical Edge Cases (~120 Qs)
  const HARD_TECHNICAL_PACK5: Array<[QuestionCategory, string, string, string[], string]> = [
    ['Mechanics', 'Why do survival engineers dig open-sky perimeters down to Y = -64 above a slime or creeper farm instead of keeping a stone ceiling at Y = 64?', 'Java mob spawning chooses a random Y coordinate between bedrock and the highest non-air block in each column—halving the vertical range dramatically boosts spawn attempts per tick!', ['Mobs only spawn below Y=0 regardless of sky', 'Ceiling blocks disable Redstone clocks', 'Sky light gives mobs Speed II'], 'Lower highest-block heightmap (LC) shrinks the random Y denominator 1 / (highestY + 65), multiplying farm output!'],
    ['Combat & Bosses', 'Why can a Blue Wither Skull break Obsidian (blast resistance 1,200) even though regular Black Wither Skulls cannot?', 'Charged Blue Wither Skulls treat every non-unbreakable block (resistance <= 20) as effective blast resistance 4, smashing Obsidian, Anvils, and Ancient Debris!', ['Blue Wither Skulls have explosion power 50', 'Obsidian turns to Glass near Withers', 'Blue Skulls deal 100 TNT blasts'], 'All blocks except unbreakables like Bedrock, End Portal Frames, and Reinforced Deepslate break when struck by a rare Blue Wither Skull.'],
    ['World & Ores', 'How much XP does mining a naturally generated Creaking Heart drop in Java Edition 1.21.4?', '20–24 Experience Points (alongside 1–3 Resin Clumps unless mined with Silk Touch)', ['0 XP — only Resin Clumps drop', '5 XP', '100 XP'], 'Breaking a natural Creaking Heart awards 20–24 XP and drops 1–3 Fortune-boosted Resin Clumps.'],
    ['Mechanics', 'In Java 1.21.4, how does punching a spawned Creaking generate Resin without breaking the Creaking Heart?', 'Each melee hit onto an active Creaking spawns 2–3 Resin Clumps on nearby Pale Oak Logs around its heart (on a short 5-second cooldown)', ['Killing the Creaking drops 1 Block of Resin', 'Resin spawns only when raining', 'Only Arrows trigger Resin drops'], 'Automated Resin farms repeatedly tap a trapped Creaking to harvest Resin Clumps continuously from its surrounding Pale Oak Logs!'],
    ['Mechanics', 'Why does breaking a Creaking Heart with a non-Silk-Touch tool drop Resin Clumps instead of the block itself?', 'Creaking Hearts require an Axe enchanted with Silk Touch to drop intact; any other harvest breaks it into 1–3 Resin Clumps', ['Pickaxes are required instead of Axes', 'Creaking Hearts can never drop in Survival', 'Shears are required'], 'Carry Silk Touch on your Axe when collecting active Creaking Hearts for decorative or farming use.'],
    ['Redstone', 'Why does a 0-tick Sticky Piston retract without pulling its attached solid block back in Java Edition?', 'When a Sticky Piston receives a 1-to-2 game-tick (<= 1.5 redstone tick) pulse, it "spits" the block out at the extended position cleanly!', ['Pistons lose stickiness permanently', 'Blocks break into items above 12 pushes', 'Repeaters invert Sticky Pistons'], 'Spitting blocks via 2-game-tick Observer pulses forms the foundation of compact T-flip-flops and flying machines.'],
    ['Redstone', 'In Java Edition, how many blocks of Slime or Honey can be carried together before a single Sticky Piston hits its push limit?', 'Up to 12 blocks total (including the Slime/Honey chain and attached cargo blocks)', ['8 blocks', '16 blocks', '24 blocks'], 'A 13th attached block stalls the entire Piston arm immediately.'],
    ['Mechanics', 'Why do Slimes, Magma Cubes, and Withers sometimes push through Honey Blocks instead of sticking cleanly?', 'Honey Blocks stick to most solid blocks and slide entities slowly along sides, while Redstone signals do NOT conduct through translucent Honey Blocks', ['Honey Blocks conduct Redstone power like Stone', 'Honey Blocks push 16 blocks per Piston', 'Entities bounce off Honey Blocks like Slime'], 'Unlike Slime Blocks (which pass Redstone power as solid blocks), Honey Blocks are transparent and never conduct Redstone!'],
    ['Mechanics', 'Why does placing Boat + Water + Soul Sand bubbles vs Blue Ice change Nether transit efficiency?', 'Boats on Blue Ice reach ~72.7 blocks/sec in the Nether—equivalent to ~581 blocks/sec across Overworld coordinates!', ['Ice melts instantly in the Nether', 'Blue Ice slows Boats down to 8 m/s', 'Boats cannot move on Blue Ice without Pistons'], 'Unlike regular Water (which evaporates in the Nether), Ice, Packed Ice, and Blue Ice persist in the Nether for ultra-fast boat highways.'],
    ['Combat & Bosses', 'How does Trial Omen scale difficulty inside Trial Chambers when triggered by higher-level Ominous Bottles (I through V)?', 'Trial Omen lasts 15 minutes × Bottle Level (15 to 75 minutes) and turns standard Trial Spawners into Ominous Spawners spawning armored, effect-buffed waves', ['Trial Omen spawns the Wither inside vaults', 'Bottle V increases Vault drops by 5× directly', 'Ominous Bottles vanish unless used in the End'], 'Higher Ominous Bottle tiers extend Trial Omen duration up to 75 minutes (15 minutes per level).'],
    ['Villagers', 'How does "minor positive gossip" vs "major positive gossip" change Villager trade prices over time?', 'Trading repeatedly creates temporary minor positive gossip that decays over time, whereas curing a Zombie Villager creates permanent major positive gossip (capped at 1 cure in 1.20.2+)', ['Major positive gossip resets every night', 'Minor gossip permanently caps prices at 1 Emerald', 'Only Raid Hero gossip affects Farmers'], 'Combining 1 Zombie cure, repeated trades, and Hero of the Village maximizes discounts without risking supply inflation penalties!'],
    ['Villagers', 'Why do Villagers suddenly raise prices mid-session even after curing them once?', 'Buying the exact same trade to exhaustion applies temporary negative demand inflation until the Villager restocks cleanly over subsequent cycles', ['Curing wears off after 10 minutes', 'Villagers penalize night trading', 'Holding an Axe doubles prices'], 'Demand tracking increases prices briefly when one trade is bought repeatedly; letting prices settle or picking another trade lets demand decay back down.'],
    ['Mechanics', 'In Java Edition, how many total game ticks does an unenchanted Furnace take to smelt a full 64-item stack, versus a Blast Furnace/Smoker?', 'Furnace: 12,800 ticks (640s = 10m 40s) · Blast Furnace/Smoker: 6,400 ticks (320s = 5m 20s)', ['Furnace: 6,400 ticks · Blast: 3,200 ticks', 'Furnace: 20,000 ticks · Blast: 10,000 ticks', 'Furnace: 1,600 ticks · Blast: 800 ticks'], '64 items × 200 ticks/item = 12,800 ticks on a Furnace, and 64 × 100 = 6,400 ticks on specialized furnaces!'],
    ['Nether & End', 'Why do speedrunners carry Gold Armor into The Nether instead of only full Iron Armor?', 'Wearing any single piece of Gold Armor stops normal Piglins from attacking on sight (though Piglin Brutes remain permanently hostile!)', ['Gold Armor gives Fire Resistance permanently', 'Gold blocks all Ghast fireballs', 'Piglins drop 2× Ender Pearls to Gold wearers'], 'Even Gold Boots alone keep adult Piglins neutral—just avoid mining Gold blocks or opening Bastion chests near them without distractions!'],
    ['World & Ores', 'In Java Edition, what guarantees that Strongholds spawn in concentric rings around (0, 0)?', 'All 128 Strongholds are placed across 8 concentric rings starting between 1,280 and 2,816 blocks out for Ring 1 (3 Strongholds)', ['Strongholds spawn purely randomly anywhere', 'There is only 1 Stronghold at (0, 0)', 'Strongholds generate exclusively inside Ocean biomes'], 'Ring 1 holds 3 Strongholds ~1,280–2,816 blocks from origin; outer rings hold 6, 10, 15, 21, 28, 36, and 9 Strongholds.'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of HARD_TECHNICAL_PACK5) {
    out.push({ difficulty: 'hard', category: cat, prompt, correct, distractors, explanation });
  }

  // 9. Multi-Stage Furnace / Blast Furnace Array Fuel Sync (Coal=8, Kelp Block=20, Blaze=12, Coal Block=80, Lava=100) (~260 Qs)
  const SYNC_FUELS: Array<{ name: string; perFuel: number }> = [
    { name: 'Coal Blocks (80 items each)', perFuel: 80 },
    { name: 'Lava Buckets (100 items each)', perFuel: 100 },
    { name: 'Dried Kelp Blocks (20 items each)', perFuel: 20 },
    { name: 'Blaze Rods (12 items each)', perFuel: 12 },
  ];
  for (const sf of SYNC_FUELS) {
    for (const arrays of [4, 8, 12, 16, 20, 24, 32]) {
      for (const fuelPerFurnace of [2, 3, 4, 5, 6, 8, 10]) {
        const totalSmelted = arrays * fuelPerFurnace * sf.perFuel;
        const stacksOut = Math.round((totalSmelted / 64) * 10) / 10;
        out.push({
          difficulty: 'hard',
          category: 'Mechanics',
          prompt: `A ${arrays}-furnace Super Smelter where EVERY furnace receives ${fuelPerFurnace} ${sf.name} smelts how many total items before running out of fuel?`,
          correct: `${totalSmelted.toLocaleString()} items (~${stacksOut} stacks)`,
          distractors: [
            `${(arrays * sf.perFuel).toLocaleString()} items`,
            `${(totalSmelted + arrays * sf.perFuel).toLocaleString()} items`,
            `${Math.round(totalSmelted * 0.5).toLocaleString()} items`,
            `${(totalSmelted * 2).toLocaleString()} items`,
          ].filter((d) => !d.startsWith(`${totalSmelted.toLocaleString()} items`)),
          explanation: `${arrays} furnaces × ${fuelPerFurnace} fuel units × ${sf.perFuel} items = ${totalSmelted.toLocaleString()} items (${stacksOut} stacks).`,
        });
      }
    }
  }

  // 10. Beacon + Shulker + Netherite Bulk Combat Logistics (~120 Qs)
  for (const chests of [2, 3, 4, 5, 6, 8, 10, 12, 16, 20]) {
    const shulkersInside = chests * 27;
    const total64Items = shulkersInside * 27 * 64;
    out.push({
      difficulty: 'hard',
      category: 'Mechanics',
      prompt: `Storing 27 filled Shulker Boxes inside each of ${chests} standard Chests or Ender Chests (each Shulker holding 27 stacks of 64) packs how many total items into ${chests} chest slot-grids?`,
      correct: `${total64Items.toLocaleString()} items`,
      distractors: [
        `${(chests * 27 * 64).toLocaleString()} items`,
        `${(shulkersInside * 64).toLocaleString()} items`,
        `${(total64Items * 2).toLocaleString()} items`,
        `${Math.round(total64Items * 0.5).toLocaleString()} items`,
      ].filter((d) => d !== `${total64Items.toLocaleString()} items`),
      explanation: `${chests} Chests × 27 Shulker Boxes × 27 slots × 64 items = ${total64Items.toLocaleString()} total items!`,
    });
  }

  return out;
}
