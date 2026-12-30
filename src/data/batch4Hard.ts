import type { QuestionCategory } from '../types/game';
import type { RawBatch4Candidate } from './batch4Easy';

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
    const alt = correctNum + bump * 2;
    if (!seen.has(alt)) {
      seen.add(alt);
      out.push(`${alt} ${unit}`.trim());
    }
    bump++;
  }
  return out;
}

export function buildBatch4HardCandidates(): RawBatch4Candidate[] {
  const out: RawBatch4Candidate[] = [];

  // 1. Exact Java 1.9+ Armor Defense & Toughness Formula Calculations (~210 Hard Qs)
  // damageTaken = damage * (1 - min(20, max(def/5, def - (4*damage)/(toughness + 8))) / 25)
  const ARMOR_PROFILES: Array<{ name: string; def: number; tough: number }> = [
    { name: 'Full Iron Armor (15 Def, 0 Toughness)', def: 15, tough: 0 },
    { name: 'Full Diamond Armor (20 Def, 8 Toughness)', def: 20, tough: 8 },
    { name: 'Full Netherite Armor (20 Def, 12 Toughness)', def: 20, tough: 12 },
    { name: 'Diamond w/ Elytra (12 Def, 6 Toughness)', def: 12, tough: 6 },
    { name: 'Netherite w/ Elytra (12 Def, 9 Toughness)', def: 12, tough: 9 },
  ];
  const HITS = [8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 36, 40, 45, 50, 60];
  for (const ap of ARMOR_PROFILES) {
    for (const rawDmg of HITS) {
      const effArmor = Math.min(20, Math.max(ap.def / 5, ap.def - (4 * rawDmg) / (ap.tough + 8)));
      const afterArmor = rawDmg * (1 - effArmor / 25);
      const rounded = Math.round(afterArmor * 10) / 10;
      out.push({
        difficulty: 'hard',
        category: 'Combat & Bosses',
        prompt: `Under Java Edition's armor penetration formula, a player wearing ${ap.name} (no Protection enchants) takes a ${rawDmg} HP hit. How much damage leaks through to health?`,
        correct: `${rounded} HP`,
        distractors: [
          `${Math.round((rounded + 1.8) * 10) / 10} HP`,
          `${Math.round((rounded + 3.6) * 10) / 10} HP`,
          `${Math.max(0.5, Math.round((rounded - 1.8) * 10) / 10)} HP`,
          `${Math.round(rawDmg * (1 - ap.def / 25) * 10) / 10} HP`,
        ].filter((d) => d !== `${rounded} HP`),
        explanation: `Effective defense = min(20, max(${ap.def}/5, ${ap.def} - 4×${rawDmg}/(${ap.tough}+8))) = ${effArmor.toFixed(2)} → ${(effArmor * 4).toFixed(1)}% blocked → ${rounded} HP taken.`,
      });
    }
  }

  // 2. Java Armor + Protection EPF Combined Damage Mitigation (~160 Hard Qs)
  for (const epf of [4, 8, 12, 16, 20]) {
    const epfPct = Math.min(20, epf) * 4;
    for (const rawDmg of [12, 16, 20, 24, 30, 36, 40, 48, 54, 60]) {
      const afterNetherite = rawDmg * (1 - Math.min(20, Math.max(4, 20 - (4 * rawDmg) / 20)) / 25);
      const afterProt = afterNetherite * (1 - epfPct / 100);
      const finalHp = Math.round(afterProt * 100) / 100;
      out.push({
        difficulty: 'hard',
        category: 'Combat & Bosses',
        prompt: `Full Netherite Armor (20 Def, 12 Toughness) with ${epf} total Protection EPF (${epfPct}% post-armor mitigation) absorbs a ${rawDmg} HP strike. Roughly how much HP damage remains?`,
        correct: `${finalHp} HP`,
        distractors: [
          `${Math.round((finalHp + 1.25) * 100) / 100} HP`,
          `${Math.round((finalHp + 2.5) * 100) / 100} HP`,
          `${Math.max(0.2, Math.round((finalHp - 1.1) * 100) / 100)} HP`,
          `${Math.round(afterNetherite * 100) / 100} HP`,
        ].filter((d) => d !== `${finalHp} HP`),
        explanation: `After Netherite armor: ${afterNetherite.toFixed(2)} HP × (1 - ${epfPct}%) = ${finalHp} HP.`,
      });
    }
  }

  // 3. Java 1.21 Crafter Comparator Signal Engineering (~160 Hard Qs)
  // Comparator reading a Crafter outputs (filledSlots + disabledSlots) from 0..9!
  for (let filled = 0; filled <= 9; filled++) {
    for (let disabled = 0; disabled <= 9 - filled; disabled++) {
      if (filled === 0 && disabled === 0) continue;
      const sig = filled + disabled;
      const emptyActive = 9 - sig;
      out.push({
        difficulty: 'hard',
        category: 'Redstone',
        prompt: `In Java 1.21, a Crafter has ${filled} occupied crafting slots, ${disabled} toggled disabled slots, and ${emptyActive} empty active slots. What Redstone signal strength does a Comparator reading the Crafter emit?`,
        correct: `Strength ${sig}`,
        distractors: uniqueNumericDistractors(sig, [filled, disabled, 9 - emptyActive + 2, sig + 1, Math.max(0, sig - 2)], 'Strength').map((x) =>
          x.startsWith('Strength') ? x : `Strength ${x.replace(' Strength', '')}`
        ),
        explanation: `A 1.21 Crafter outputs 1 signal per occupied slot PLUS 1 per disabled slot: ${filled} + ${disabled} = ${sig}.`,
      });
    }
  }

  // 4. Sculk Sensor Vibration Frequencies (1..15) & Warden Technical Mechanics (~90 Hard Qs)
  const SCULK_EVENTS: Array<[number, string]> = [
    [1, 'Walking, Swimming, or Flapping Wings'],
    [2, 'Projectile Land, Falling Ground Impact, or Water Splash'],
    [3, 'Projectile Shooting (Bow, Crossbow, Trident) or Goat Horn'],
    [4, 'Gliding with an Elytra, Ravager Roar, or Wolf Shake'],
    [5, 'Equipping Armor/Items or Dismounting a Mob/Vehicle'],
    [6, 'Mounting a Mob/Vehicle, Shearing, or Entity Interaction'],
    [7, 'Entity or Player Taking Damage'],
    [8, 'Eating Food or Drinking a Potion/Milk'],
    [9, 'Closing a Chest/Door or Deactivating a Redstone Block'],
    [10, 'Opening a Chest/Door, Playing a Note Block, or Activating a Lever/Button'],
    [11, 'Block Change (Tilling Farmland, Waxing Copper, or Flint & Steel Fire)'],
    [12, 'Breaking / Destroying a Block or Picking Up Fluid'],
    [13, 'Placing a Block or Pouring a Fluid'],
    [14, 'Mob Spawning, Teleportation, or Lightning Strike'],
    [15, 'TNT Explosion, Entity Death, or Sculk Shrieker Activation'],
  ];
  for (const [freq, eventDesc] of SCULK_EVENTS) {
    out.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `In Java Edition's Calibrated Sculk Sensor frequency table (1–15), which exact vibration frequency corresponds to "${eventDesc}"?`,
      correct: `Frequency ${freq}`,
      distractors: [
        `Frequency ${(freq % 15) + 1}`,
        `Frequency ${((freq + 2) % 15) + 1}`,
        `Frequency ${((freq + 5) % 15) + 1}`,
        `Frequency ${((freq + 8) % 15) + 1}`,
      ],
      explanation: `${eventDesc} emits vibration frequency ${freq} (which a Comparator reads as strength ${freq}!).`,
    });
    // Also subtract mode from Calibrated Sculk!
    for (const side of [2, 5, 9]) {
      const sub = Math.max(0, freq - side);
      out.push({
        difficulty: 'hard',
        category: 'Redstone',
        prompt: `A Comparator reading a Sculk Sensor detecting "${eventDesc}" (strength ${freq}) feeds straight into the rear of a Subtract-Mode Comparator with side strength ${side}. What output exits?`,
        correct: String(sub),
        distractors: uniqueNumericDistractors(sub, [freq, Math.min(15, freq + side), sub + 2, Math.max(0, sub - 1)], '').map((x) => x.trim()),
        explanation: `Sculk strength ${freq} minus side ${side} = max(${freq} - ${side}, 0) = ${sub}.`,
      });
    }
  }

  // 5. Exact Minecraft Experience (XP) Level Cumulative Point Formulas (~220 Hard Qs)
  // Total XP at level L:
  // L <= 16: L^2 + 6L
  // 17 <= L <= 31: 2.5*L^2 - 40.5*L + 360
  // L >= 32: 4.5*L^2 - 162.5*L + 2220
  const totalXpAtLevel = (L: number): number => {
    if (L <= 16) return L * L + 6 * L;
    if (L <= 31) return Math.round(2.5 * L * L - 40.5 * L + 360);
    return Math.round(4.5 * L * L - 162.5 * L + 2220);
  };
  for (let lvl = 5; lvl <= 55; lvl++) {
    const xp = totalXpAtLevel(lvl);
    out.push({
      difficulty: 'hard',
      category: 'Enchanting',
      prompt: `Using Java Edition's quadratic XP curve, how many cumulative Experience Points are needed to reach Level ${lvl} starting from 0 XP?`,
      correct: `${xp} XP`,
      distractors: uniqueNumericDistractors(xp, [Math.round(xp * 0.75), Math.round(xp * 1.25), xp + lvl * 8, Math.max(10, xp - lvl * 6)], 'XP'),
      explanation: `Exact Java XP formula gives ${xp} total XP at Level ${lvl}.`,
    });
    if (lvl >= 10) {
      const xpDrop3 = xp - totalXpAtLevel(lvl - 3);
      out.push({
        difficulty: 'hard',
        category: 'Enchanting',
        prompt: `Spending 3 Enchantment Levels while at Level ${lvl} (dropping from Level ${lvl} down to Level ${lvl - 3}) actually consumes how many Experience Points?`,
        correct: `${xpDrop3} XP`,
        distractors: uniqueNumericDistractors(xpDrop3, [totalXpAtLevel(3), xpDrop3 + 27, Math.max(9, xpDrop3 - 21), xpDrop3 * 2], 'XP'),
        explanation: `Level ${lvl} (${xp} XP) minus Level ${lvl - 3} (${totalXpAtLevel(lvl - 3)} XP) = ${xpDrop3} XP spent (compared to only 27 XP from Level 3 → 0!).`,
      });
    }
  }

  // 6. Ore Peak Y-Levels, Trial Chambers & Warden Technical Q&A (~80 Hard Qs)
  const HARD_WORLD_TECH: Array<[QuestionCategory, string, string, string[], string]> = [
    ['World & Ores', 'In Java 1.18–1.21, at which exact Y-coordinate does Diamond Ore reach its peak underground spawn concentration (before bedrock)?', 'Y = -59 (triangular spike peaking just above bedrock at Y = -64)', ['Y = 12', 'Y = -16', 'Y = 0'], 'Since 1.18 Caves & Cliffs Part II, Diamond spawns down to Y = -64 with maximum density around Y = -59!'],
    ['World & Ores', 'Where in the Overworld does Iron Ore spawn in its highest giant-vein / mountain peak distribution?', 'Y = 232 (Stony Peaks / high mountains), with a secondary underground peak at Y = 16', ['Y = -59', 'Y = 64', 'Y = 48'], 'High mountains around Y = 232 expose massive surface Iron deposits, alongside Y = 16 underground!'],
    ['World & Ores', 'At what Y-level does Emerald Ore reach its absolute peak concentration in Mountain biomes?', 'Y = 236 (in Jagged/Frozen/Stony Peaks, Windswept Hills & Groves)', ['Y = 12', 'Y = -58', 'Y = 64'], 'Emerald Ore generates strictly in mountain-family biomes from Y = -16 up to Y = 320, peaking around Y = 236!'],
    ['World & Ores', 'What Y-level maximizes Copper Ore generation (especially inside Dripstone Caves)?', 'Y = 48 (triangular distribution between Y = -16 and Y = 112)', ['Y = -59', 'Y = 232', 'Y = 0'], 'Copper Ore peaks squarely at Y = 48, and Dripstone Caves spawn larger blobs!'],
    ['World & Ores', 'Where does Ancient Debris generate in The Nether with peak probability while never spawning exposed to air?', 'Y = 15 (triangular distribution peaking at Y = 15, plus uniform spread Y = 8..119)', ['Y = 64', 'Y = 115', 'Y = 5'], 'Mining or bed-mining at Y = 15 hits the exact peak Ancient Debris layer!'],
    ['World & Ores', 'Why do Gold Ore mines inside Badlands (Mesa) biomes out-yield regular underground mining?', 'Badlands generates massive extra uniform Gold Ore from Y = 32 all the way up to Y = 256!', ['Badlands doubles Redstone too', 'Gold spawns on top of Cacti', 'Diamonds replace Gold there'], 'Normal biomes restrict Gold primarily below Y = 32 (peaking at Y = -16), whereas Badlands floods high elevations with Gold!'],
    ['Combat & Bosses', 'How much health (HP) does a Warden have in Java Edition, and why cannot Shields block its Sonic Boom?', '500 HP (250 Hearts); Sonic Boom deals magic damage that bypasses Shields, Armor, and Protection (only Resistance reduces it!)', ['200 HP; Shields block Sonic Boom cleanly', '300 HP; Thorns reflects it', '1000 HP; Fire Resistance blocks it'], 'The Warden has 500 HP—more than both the Ender Dragon (200) and Java Wither (300)!'],
    ['Combat & Bosses', 'How does the 1.21 Breach IV Mace enchantment alter combat against full Diamond or Netherite players?', 'Each level of Breach reduces armor effectiveness by 15%, so Breach IV cuts armor mitigation by 60%!', ['Breach IV breaks Shields in 1 hit', 'Breach IV multiplies fall damage', 'Breach IV ignores Resistance potions'], 'Breach IV shreds high-armor opponents by stripping 60% of their armor effectiveness!'],
    ['Mechanics', 'What is the maximum number of blocks a single regular or Sticky Piston can push or pull at once?', '12 blocks maximum (a 13th block stalls the Piston)', ['8 blocks', '16 blocks', '64 blocks'], 'Every Piston (and Slime/Honey machine) caps at 12 pushed blocks per extension!'],
    ['Mechanics', 'Why do Java players use Hopper Minecarts under farms instead of regular Hoppers when items drop in huge bursts?', 'Hopper Minecarts pull items at 20 items/second (8× faster than a regular Hopper’s 2.5 items/second) and can even pull through full solid blocks!', ['Hopper Minecarts transfer 1 item/sec', 'Regular Hoppers pull through full blocks', 'Hopper Minecarts hold 54 slots'], 'Hopper Minecarts suck up 1 stack every ~3.2 seconds and reach straight through full blocks above them!'],
    ['Mechanics', 'What causes a Redstone Torch burnout in Java Edition?', 'Toggling a Redstone Torch ON/OFF 8 or more times within 60 game ticks (3 seconds) makes it hiss and burn out briefly', ['Water touching the Torch', 'Signal strength > 12', 'Placing 2 Torches in a chunk'], 'Torch burnout clocks self-reset after a cooldown—unless you keep them under the 8 toggles per 60gt limit!'],
    ['World & Ores', 'How far away from ALL players (Euclidean sphere) do hostile mobs instantly despawn in Survival?', 'Beyond 128 blocks (whereas between 32 and 128 blocks they have a random 1-in-800 chance per tick after 30s)', ['64 blocks', '256 blocks', '16 chunks always'], 'Knowing the 128-block despawn sphere is the #1 rule for building high-rate Overworld & Nether mob farms!'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of HARD_WORLD_TECH) {
    out.push({ difficulty: 'hard', category: cat, prompt, correct, distractors, explanation });
  }

  // 7. Hopper Minecart (20 items/s) vs Hopper (2.5 items/s) Throughput & Multi-Container Timing (~160 Hard Qs)
  for (let stacks = 1; stacks <= 20; stacks++) {
    const items = stacks * 64;
    const minecartSec = Math.round((items / 20) * 10) / 10;
    const hopperSec = Math.round((items / 2.5) * 10) / 10;
    const savedSec = Math.round((hopperSec - minecartSec) * 10) / 10;
    out.push({
      difficulty: 'hard',
      category: 'Mechanics',
      prompt: `Unloading ${stacks} full stacks (${items} items) with a Hopper Minecart (20 items/sec) instead of a single standard Hopper (2.5 items/sec) finishes how many seconds faster?`,
      correct: `${savedSec}s faster`,
      distractors: [
        `${minecartSec}s faster`,
        `${hopperSec}s faster`,
        `${Math.round((savedSec + 12) * 10) / 10}s faster`,
        `${Math.max(1, Math.round((savedSec / 2) * 10) / 10)}s faster`,
      ].filter((d) => d !== `${savedSec}s faster`),
      explanation: `Hopper: ${hopperSec}s vs Hopper Minecart: ${minecartSec}s → saves ${savedSec}s.`,
    });
  }

  // 8. Feather Falling IV + Protection IV Fall Damage Survival Math (~240 Hard Qs)
  // Raw fall damage = max(0, height - 3) HP.
  // Feather Falling IV gives EPF 12; each Protection IV piece gives EPF 4 -> capped at EPF 20 = 80% fall reduction!
  // Let's cover heights 12..60 with various FF + Prot EPF tiers:
  const FALL_KITS: Array<{ label: string; epf: number }> = [
    { label: 'Feather Falling IV only (EPF 12 = 48% cut)', epf: 12 },
    { label: 'Feather Falling IV + Protection IV on 1 piece (EPF 16 = 64% cut)', epf: 16 },
    { label: 'Feather Falling IV + 2+ pieces Protection IV (capped EPF 20 = 80% cut)', epf: 20 },
  ];
  for (const fk of FALL_KITS) {
    const mult = 1 - (fk.epf * 4) / 100;
    for (let height = 13; height <= 92; height += 2) {
      const rawFall = height - 3;
      const dmgTaken = Math.round(rawFall * mult * 10) / 10;
      const survived = dmgTaken < 20 ? 'Survives' : 'Fatal (20+ HP)';
      out.push({
        difficulty: 'hard',
        category: 'Mechanics',
        prompt: `Falling ${height} blocks onto solid Stone while wearing ${fk.label} deals approximately how much post-mitigation fall damage?`,
        correct: `${dmgTaken} HP (${survived})`,
        distractors: [
          `${Math.round((dmgTaken + 3.2) * 10) / 10} HP`,
          `${Math.round((dmgTaken + 6.4) * 10) / 10} HP`,
          `${Math.max(0.5, Math.round((dmgTaken - 2.8) * 10) / 10)} HP`,
          `${rawFall} HP`,
        ].filter((d) => !d.startsWith(`${dmgTaken} HP`)),
        explanation: `Raw fall (${height} - 3) = ${rawFall} HP × ${mult.toFixed(2)} = ${dmgTaken} HP (${survived} from full 20 HP).`,
      });
    }
  }

  // 9. Sustained Java Sword/Axe/Mace DPS & Hits-to-Kill Boss Calculations (~240 Hard Qs)
  const BOSS_TARGETS: Array<{ name: string; hp: number; undead: boolean }> = [
    { name: 'Piglin Brute', hp: 50, undead: false },
    { name: 'Elder Guardian', hp: 80, undead: false },
    { name: 'Ravager', hp: 100, undead: false },
    { name: 'Iron Golem', hp: 100, undead: false },
    { name: 'Ender Dragon', hp: 200, undead: false },
    { name: 'Java Wither Boss', hp: 300, undead: true },
    { name: 'Warden', hp: 500, undead: false },
  ];
  const WEAPON_DAMAGES: Array<{ weapon: string; dmgPerHit: number; undeadBonus: number }> = [
    { weapon: 'Sharpness V Netherite Sword (11 HP/hit)', dmgPerHit: 11, undeadBonus: 0 },
    { weapon: 'Crit Sharpness V Netherite Sword (15 HP/hit)', dmgPerHit: 15, undeadBonus: 0 },
    { weapon: 'Sharpness V Netherite Axe (13 HP/hit)', dmgPerHit: 13, undeadBonus: 0 },
    { weapon: 'Crit Sharpness V Netherite Axe (18 HP/hit)', dmgPerHit: 18, undeadBonus: 0 },
    { weapon: 'Smite V Netherite Axe (+12.5 vs Undead)', dmgPerHit: 10, undeadBonus: 12.5 },
    { weapon: 'Smite V Netherite Sword (+12.5 vs Undead)', dmgPerHit: 8, undeadBonus: 12.5 },
  ];
  for (const boss of BOSS_TARGETS) {
    for (const wp of WEAPON_DAMAGES) {
      const effectiveHit = wp.dmgPerHit + (boss.undead ? wp.undeadBonus : 0);
      const hitsNeeded = Math.ceil(boss.hp / effectiveHit);
      out.push({
        difficulty: 'hard',
        category: 'Combat & Bosses',
        prompt: `How many full-cooldown hits with a ${wp.weapon} are needed to slay a ${boss.name} (${boss.hp} HP${boss.undead ? ', Undead' : ''})?`,
        correct: `${hitsNeeded} hits`,
        distractors: uniqueNumericDistractors(hitsNeeded, [hitsNeeded + 2, hitsNeeded + 5, Math.max(1, hitsNeeded - 2), hitsNeeded * 2], 'hits'),
        explanation: `${boss.hp} HP / ${effectiveHit} HP per hit = ceil(${(boss.hp / effectiveHit).toFixed(2)}) = ${hitsNeeded} hits.`,
      });
    }
  }

  // 10. Dual-Stage Redstone Dust + Repeater Attenuation Chains (~240 Hard Qs)
  // Rear strength R (15..10), passes D dust (1..5), enters Compare Comparator w/ Side S (4, 6, 8)
  for (let rear = 15; rear >= 10; rear--) {
    for (let dust = 1; dust <= 5; dust++) {
      for (const side of [3, 5, 7, 9]) {
        const arrived = Math.max(0, rear - dust);
        const cmpOut = arrived >= side ? arrived : 0;
        const subOut = Math.max(0, arrived - side);
        out.push({
          difficulty: 'hard',
          category: 'Redstone',
          prompt: `A source of strength ${rear} travels through ${dust} Redstone Dust block${dust > 1 ? 's' : ''} before entering the rear of a Compare-Mode Comparator with side strength ${side}. What strength exits?`,
          correct: String(cmpOut),
          distractors: uniqueNumericDistractors(cmpOut, [subOut, arrived, side, cmpOut === 0 ? arrived : 0, cmpOut + 2], '').map((s) => s.trim()),
          explanation: `Dust attenuation: ${rear} - ${dust} = ${arrived}. Compare (${arrived} >= ${side}): ${cmpOut}.`,
        });
        if (subOut !== cmpOut || side === 5) {
          out.push({
            difficulty: 'hard',
            category: 'Redstone',
            prompt: `A source of strength ${rear} loses power across ${dust} Redstone Dust block${dust > 1 ? 's' : ''} into a Subtract-Mode Comparator with side strength ${side}. What output exits?`,
            correct: String(subOut),
            distractors: uniqueNumericDistractors(subOut, [arrived, side, subOut + 2, subOut + 4, Math.min(15, arrived + side)], '').map((s) => s.trim()),
            explanation: `Arriving strength: ${arrived}. Subtract max(${arrived} - ${side}, 0) = ${subOut}.`,
          });
        }
      }
    }
  }

  // 11. Overworld vs Nether/End Chunk Volume & Beacon Multi-Beam Ingot Math (~120 Hard Qs)
  for (let chunks = 1; chunks <= 24; chunks++) {
    const owBlocks = chunks * 98304;
    const netherBlocks = chunks * 65536;
    out.push({
      difficulty: 'hard',
      category: 'World & Ores',
      prompt: `An Overworld chunk spans 16×16 horizontally from Y=-64 to Y=319 (384 height = 98,304 blocks). How many total block positions exist inside ${chunks} Overworld chunk${chunks > 1 ? 's' : ''}?`,
      correct: `${owBlocks.toLocaleString()} blocks`,
      distractors: [
        `${netherBlocks.toLocaleString()} blocks`,
        `${(chunks * 32768).toLocaleString()} blocks`,
        `${(owBlocks + 16384).toLocaleString()} blocks`,
        `${(owBlocks * 2).toLocaleString()} blocks`,
      ].filter((d) => d !== `${owBlocks.toLocaleString()} blocks`),
      explanation: `${chunks} × 16 × 16 × 384 = ${owBlocks.toLocaleString()} block positions.`,
    });
  }
  for (let beams = 2; beams <= 25; beams++) {
    // Shared 4-tier pyramid footprint: 344 + (beams-1)*... actually 10-by-10 base + 1 extra column per extra beacon!
    // Each additional side-by-side Tier-4 beacon adds 1*(3+5+7+9) = 24 blocks? Wait: 9+7+5+3 = 24?
    // Wait: Tier 4 pyramid is layers 9x9, 7x7, 5x5, 3x3. Extending one row adds 9+7+5+3 = 24 mineral blocks!
    const sharedBlocks = 164 + (beams - 1) * 24;
    const separateBlocks = beams * 164;
    const savedBlocks = separateBlocks - sharedBlocks;
    out.push({
      difficulty: 'hard',
      category: 'Mechanics',
      prompt: `How many mineral blocks are saved by sharing one combined row of ${beams} side-by-side Tier-4 Beacons (164 base + 24 per extra beacon) instead of building ${beams} separate 164-block pyramids?`,
      correct: `${savedBlocks} Mineral Blocks saved`,
      distractors: uniqueNumericDistractors(savedBlocks, [sharedBlocks, separateBlocks, savedBlocks + 24, (beams - 1) * 24], 'Mineral Blocks saved'),
      explanation: `Separate: ${separateBlocks} blocks vs Shared: ${sharedBlocks} blocks → saves ${savedBlocks} Mineral Blocks (${savedBlocks * 9} ingots!).`,
    });
  }

  // 12. Tri-Stage Redstone Attenuation + Subtract -> Compare Matrix (~360 Hard Qs)
  for (let rear = 15; rear >= 10; rear--) {
    for (const s1 of [1, 2, 4, 6]) {
      for (const dust of [1, 2, 3]) {
        for (const s2 of [2, 5, 8]) {
          const sub1 = Math.max(0, rear - s1);
          const afterDust = Math.max(0, sub1 - dust);
          const cmp2 = afterDust >= s2 ? afterDust : 0;
          out.push({
            difficulty: 'hard',
            category: 'Redstone',
            prompt: `A Subtract Comparator (rear=${rear}, side=${s1}) drives ${dust} Redstone Dust block${dust > 1 ? 's' : ''} into a Compare Comparator (side=${s2}). What strength exits Stage 2?`,
            correct: String(cmp2),
            distractors: uniqueNumericDistractors(cmp2, [sub1, afterDust, Math.max(0, afterDust - s2), cmp2 === 0 ? afterDust : 0, cmp2 + 2], '').map((s) => s.trim()),
            explanation: `Stage 1: ${rear} - ${s1} = ${sub1}. Dust loss (-${dust}): ${afterDust}. Stage 2 Compare (>= ${s2}): ${cmp2}.`,
          });
        }
      }
    }
  }

  // 13. Impaling V, Bane of Arthropods V & Quick Charge Crossbow Technical Matrix (~150 Hard Qs)
  for (let level = 1; level <= 5; level++) {
    const roman = ['', 'I', 'II', 'III', 'IV', 'V'][level];
    const bonus = level * 2.5;
    for (const base of [8, 9, 10, 11, 13.5, 16.5]) {
      const total = base + bonus;
      out.push({
        difficulty: 'hard',
        category: 'Combat & Bosses',
        prompt: `In Java Edition, a Trident with Impaling ${roman} (+${bonus} HP vs Aquatic mobs) deals a hit whose unenchanted base damage is ${base} HP against an Elder Guardian. What total damage is dealt?`,
        correct: `${total} HP`,
        distractors: [
          `${base + level} HP`,
          `${total + 2.5} HP`,
          `${Math.max(5, total - 2.5)} HP`,
          `${total + 5} HP`,
        ].filter((d) => d !== `${total} HP`),
        explanation: `Base ${base} HP + Impaling ${roman} (+${bonus} HP) = ${total} HP.`,
      });
      out.push({
        difficulty: 'hard',
        category: 'Combat & Bosses',
        prompt: `A Sword with Bane of Arthropods ${roman} (+${bonus} HP vs Spiders/Silverfish/Endermites) strikes a Cave Spider with base swing/crit damage ${base} HP. What total damage lands?`,
        correct: `${total} HP`,
        distractors: [
          `${base + level * 1.5} HP`,
          `${total + 2.5} HP`,
          `${Math.max(4, total - 2.5)} HP`,
          `${total + 5} HP`,
        ].filter((d) => d !== `${total} HP`),
        explanation: `Base ${base} HP + Bane of Arthropods ${roman} (+${bonus} HP) = ${total} HP (plus Slowness IV applied!).`,
      });
    }
  }
  for (let shots = 2; shots <= 25; shots++) {
    for (const qc of [1, 2, 3]) {
      const roman = ['', 'I', 'II', 'III'][qc];
      const secPerShot = 1.25 - 0.25 * qc;
      const totalSec = Math.round(shots * secPerShot * 100) / 100;
      out.push({
        difficulty: 'hard',
        category: 'Combat & Bosses',
        prompt: `Reloading and firing ${shots} consecutive shots with a Crossbow enchanted with Quick Charge ${roman} (${secPerShot.toFixed(2)}s reload each) spends how many seconds strictly reloading?`,
        correct: `${totalSec}s`,
        distractors: [
          `${Math.round(shots * 1.25 * 100) / 100}s`,
          `${Math.round((totalSec + 2.5) * 100) / 100}s`,
          `${Math.max(0.5, Math.round((totalSec - 2.0) * 100) / 100)}s`,
          `${Math.round((totalSec + 5.0) * 100) / 100}s`,
        ].filter((d) => d !== `${totalSec}s`),
        explanation: `Quick Charge ${roman} takes ${secPerShot.toFixed(2)}s per reload → ${shots} × ${secPerShot.toFixed(2)}s = ${totalSec}s.`,
      });
    }
  }

  // 14. Java Mace Density I-V Bonus Smash Damage + Potion Combat Modifiers (~240 Hard Qs)
  // Density adds +0.5 * level HP per fallen block on top of base Mace smash!
  for (let dens = 1; dens <= 5; dens++) {
    const roman = ['', 'I', 'II', 'III', 'IV', 'V'][dens];
    const perBlockBonus = 0.5 * dens;
    for (let height = 4; height <= 38; height += 2) {
      const baseSmash =
        height <= 3
          ? 6 + 4 * height
          : height <= 8
          ? 18 + 2 * (height - 3)
          : 28 + (height - 8);
      const densityBonus = Math.round(perBlockBonus * height * 10) / 10;
      const totalSmash = Math.round((baseSmash + densityBonus) * 10) / 10;
      out.push({
        difficulty: 'hard',
        category: 'Combat & Bosses',
        prompt: `Falling ${height} blocks onto a target with a Density ${roman} Mace (unenchanted smash ${baseSmash} HP + ${perBlockBonus} HP/block from Density ${roman}) lands what total smash damage?`,
        correct: `${totalSmash} HP`,
        distractors: [
          `${baseSmash} HP`,
          `${Math.round((totalSmash + 6) * 10) / 10} HP`,
          `${Math.max(8, Math.round((totalSmash - 5) * 10) / 10)} HP`,
          `${Math.round((totalSmash + 12) * 10) / 10} HP`,
        ].filter((d) => d !== `${totalSmash} HP`),
        explanation: `Base Mace smash (${baseSmash} HP) + Density ${roman} (${height} × ${perBlockBonus} = ${densityBonus} HP) = ${totalSmash} HP.`,
      });
    }
  }

  // 15. Haste I / II + Efficiency I-V Java Mining Speed Calculations (~150 Hard Qs)
  // Speed = (baseToolSpeed + (eff > 0 ? eff^2 + 1 : 0)) * (1 + 0.2 * hasteLevel)
  const PICKAXES: Array<{ name: string; base: number }> = [
    { name: 'Iron Pickaxe (base 6)', base: 6 },
    { name: 'Diamond Pickaxe (base 8)', base: 8 },
    { name: 'Netherite Pickaxe (base 9)', base: 9 },
    { name: 'Golden Pickaxe (base 12)', base: 12 },
  ];
  for (const pk of PICKAXES) {
    for (let eff = 1; eff <= 5; eff++) {
      const effBonus = eff * eff + 1;
      for (const haste of [0, 1, 2]) {
        const speed = Math.round((pk.base + effBonus) * (1 + 0.2 * haste) * 10) / 10;
        const hasteTxt = haste === 0 ? 'no Haste' : haste === 1 ? 'Haste I (+20%)' : 'Haste II (+40%)';
        out.push({
          difficulty: 'hard',
          category: 'Mechanics',
          prompt: `Under Java mining speed rules, a ${pk.name} with Efficiency ${['', 'I', 'II', 'III', 'IV', 'V'][eff]} (+${effBonus}) and ${hasteTxt} reaches what effective mining speed factor?`,
          correct: `${speed}× speed`,
          distractors: [
            `${pk.base + eff * 2}× speed`,
            `${Math.round((speed + 4.5) * 10) / 10}× speed`,
            `${Math.max(4, Math.round((speed - 4.0) * 10) / 10)}× speed`,
            `${Math.round((speed + 9.0) * 10) / 10}× speed`,
          ].filter((d) => d !== `${speed}× speed`),
          explanation: `(${pk.base} + ${eff}² + 1) × ${(1 + 0.2 * haste).toFixed(1)} = ${speed}× speed.`,
        });
      }
    }
  }

  // 16. Strength I/II + Critical Hit + Sharpness I-V Java Melee Combo Matrix (~90 Hard Qs)
  const BASE_WEAPONS: Array<{ name: string; base: number }> = [
    { name: 'Diamond Sword (base 7 HP)', base: 7 },
    { name: 'Netherite Sword (base 8 HP)', base: 8 },
    { name: 'Netherite Axe (base 10 HP)', base: 10 },
  ];
  for (const bw of BASE_WEAPONS) {
    for (let sharp = 1; sharp <= 5; sharp++) {
      const sharpBonus = 0.5 * sharp + 0.5;
      for (const strLevel of [1, 2]) {
        const strBonus = strLevel * 3;
        for (const isCrit of [false, true]) {
          // Java 1.9+: Crit multiplies (base + strengthBonus) * 1.5, THEN adds Sharpness!
          const preSharp = isCrit ? (bw.base + strBonus) * 1.5 : bw.base + strBonus;
          const total = Math.round((preSharp + sharpBonus) * 10) / 10;
          out.push({
            difficulty: 'hard',
            category: 'Combat & Bosses',
            prompt: `In Java Edition, a ${isCrit ? 'Critical (1.5×) ' : 'normal '}hit using a ${bw.name} with Sharpness ${['', 'I', 'II', 'III', 'IV', 'V'][sharp]} (+${sharpBonus} HP) while under Strength ${strLevel === 1 ? 'I (+3)' : 'II (+6)'} deals what total damage?`,
            correct: `${total} HP`,
            distractors: [
              `${Math.round((total + 3.0) * 10) / 10} HP`,
              `${Math.round((total + 6.0) * 10) / 10} HP`,
              `${Math.max(4, Math.round((total - 3.0) * 10) / 10)} HP`,
              `${Math.round((bw.base + strBonus + sharpBonus) * 10) / 10} HP`,
            ].filter((d) => d !== `${total} HP`),
            explanation: `${isCrit ? `(${bw.base} + ${strBonus}) × 1.5` : `${bw.base} + ${strBonus}`} + ${sharpBonus} Sharpness = ${total} HP.`,
          });
        }
      }
    }
  }

  // 17. 16-Stack (Ender Pearl) Container Comparator Thresholds (Dropper 9-slot & Hopper 5-slot) (~160 Hard Qs)
  // Comparator signal = s === 0 ? 0 : 1 + floor((totalItems / (slots * 16)) * 14)
  for (const container of [
    { name: '5-slot Hopper', slots: 5 },
    { name: '9-slot Dispenser', slots: 9 },
    { name: '27-slot Barrel', slots: 27 },
  ]) {
    const maxItems16 = container.slots * 16;
    for (let s = 1; s <= 15; s++) {
      // Minimum 16-stack items (e.g. Ender Pearls) to reach signal s
      const minItems = s === 1 ? 1 : Math.ceil(((s - 1) * maxItems16) / 14);
      // Wait: verify formula s = 1 + floor(n * 14 / maxItems16) when n >= 1!
      // Verify: at n = minItems, actualS = 1 + Math.floor((minItems * 14) / maxItems16)
      // Since floor(n*14/M) >= s-1 <=> n >= ceil((s-1)*M / 14)
      out.push({
        difficulty: 'hard',
        category: 'Redstone',
        prompt: `How many minimum 16-stack items (like Ender Pearls or Snowballs) inside a ${container.name} force a Comparator to emit at least Redstone signal strength ${s}?`,
        correct: `${minItems} items`,
        distractors: uniqueNumericDistractors(minItems, [s * 4, Math.ceil(minItems * 1.5), minItems + 16, Math.max(1, minItems - 8)], 'items'),
        explanation: `With max capacity ${maxItems16} (16-stack × ${container.slots} slots), strength ${s} starts at ceil((${s} - 1) × ${maxItems16} / 14) = ${minItems} items.`,
      });
    }
  }

  // 18. Looting III Expected Farm Yields & Nether-Overworld Elytra Transit Math (~160 Hard Qs)
  for (let kills = 20; kills <= 200; kills += 20) {
    for (const looting of [0, 1, 2, 3]) {
      const skullChance = 0.025 + looting * 0.01;
      const expectedSkulls = Math.round(kills * skullChance * 10) / 10;
      out.push({
        difficulty: 'hard',
        category: 'Nether & End',
        prompt: `In Java Edition, farming ${kills} Wither Skeletons using Looting ${['0', 'I', 'II', 'III'][looting]} (${(skullChance * 100).toFixed(1)}% drop chance per kill) yields what expected number of Wither Skeleton Skulls?`,
        correct: `${expectedSkulls} skulls`,
        distractors: [
          `${Math.round((expectedSkulls + 2.5) * 10) / 10} skulls`,
          `${Math.round((expectedSkulls + 5.0) * 10) / 10} skulls`,
          `${Math.max(0.2, Math.round((expectedSkulls - 1.5) * 10) / 10)} skulls`,
          `${Math.round(kills * 0.1 * 10) / 10} skulls`,
        ].filter((d) => d !== `${expectedSkulls} skulls`),
        explanation: `${kills} × ${(skullChance * 100).toFixed(1)}% = ${expectedSkulls} Wither Skeleton Skulls on average.`,
      });
      const rodAvg = 0.5 + looting * 0.5;
      const expectedRods = Math.round(kills * rodAvg);
      out.push({
        difficulty: 'hard',
        category: 'Nether & End',
        prompt: `Slaying ${kills} Blazes with a Looting ${['0', 'I', 'II', 'III'][looting]} sword (average ${rodAvg.toFixed(1)} Blaze Rods per kill) produces approximately how many Blaze Rods?`,
        correct: `${expectedRods} Blaze Rods`,
        distractors: uniqueNumericDistractors(expectedRods, [kills * 2, expectedRods + 15, Math.max(5, expectedRods - 15), expectedRods * 2], 'Blaze Rods'),
        explanation: `${kills} Blazes × ${rodAvg.toFixed(1)} Rods/kill = ${expectedRods} Blaze Rods.`,
      });
    }
  }
  for (let owDist = 800; owDist <= 16000; owDist += 400) {
    const netherDist = owDist / 8;
    const savedBlocks = owDist - netherDist;
    out.push({
      difficulty: 'hard',
      category: 'Nether & End',
      prompt: `Linking two Overworld bases ${owDist.toLocaleString()} blocks apart via a direct Nether Roof Ice-Boat highway (8:1 scale) cuts travel distance by how many blocks compared to flying over the Overworld?`,
      correct: `${savedBlocks.toLocaleString()} blocks shorter`,
      distractors: [
        `${netherDist.toLocaleString()} blocks shorter`,
        `${(owDist / 2).toLocaleString()} blocks shorter`,
        `${(savedBlocks + 400).toLocaleString()} blocks shorter`,
        `${(owDist * 8).toLocaleString()} blocks shorter`,
      ].filter((d) => d !== `${savedBlocks.toLocaleString()} blocks shorter`),
      explanation: `Nether distance = ${owDist} / 8 = ${netherDist} blocks → saves ${savedBlocks.toLocaleString()} blocks of travel!`,
    });
  }

  return out;
}
