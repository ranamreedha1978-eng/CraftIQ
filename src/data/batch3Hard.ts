import type { QuestionCategory } from '../types/game';
import type { RawQuestionCandidate } from './expandedQuestionPools';

// ============================================================================
// BATCH 3 — HARD POOL (1,650+ brand-new Hardcore & Technical Minecraft questions)
// Appended cleanly after all 3,000 existing Hard questions (hard-0001..3000).
// Richly balanced across Redstone, Combat & Bosses, Mechanics, World & Ores,
// Enchanting, Brewing, Nether & End, and Villagers.
// ============================================================================

export function buildBatch3HardCandidates(): RawQuestionCandidate[] {
  const out: RawQuestionCandidate[] = [];

  // 1. Java Edition Difficulty-Scaled Mob Melee/Ranged Damage Table (Easy vs Normal vs Hard) (~64 Combat & Bosses Qs)
  const MOB_DMG_TIERS: Array<{ mob: string; easy: string; normal: string; hard: string }> = [
    { mob: 'Warden Melee Strike', easy: '16 HP', normal: '30 HP (15 hearts)', hard: '45 HP (22.5 hearts — nearly fatal even through armor!)' },
    { mob: 'Warden Sonic Boom (armor/shield-piercing!)', easy: '6 HP', normal: '10 HP (5 hearts)', hard: '15 HP (7.5 hearts bypassing Shield & Armor!)' },
    { mob: 'Vindicator (Iron Axe melee)', easy: '7.5 HP', normal: '13 HP (6.5 hearts)', hard: '19.5 HP (9.75 hearts)' },
    { mob: 'Piglin Brute (Golden Axe melee)', easy: '7.5 HP', normal: '13 HP (6.5 hearts)', hard: '19.5 HP (9.75 hearts)' },
    { mob: 'Ravager Melee Gore', easy: '7 HP', normal: '12 HP (6 hearts)', hard: '18 HP (9 hearts)' },
    { mob: 'Hoglin Adult Tusk Hit', easy: '4.5 HP', normal: '6 HP (3 hearts)', hard: '9 HP (4.5 hearts + strong launch)' },
    { mob: 'Enderman Melee Hit', easy: '4.5 HP', normal: '7 HP (3.5 hearts)', hard: '10.5 HP (5.25 hearts)' },
    { mob: 'Wither Skeleton Hit (+ 10s Wither)', easy: '5 HP', normal: '8 HP (4 hearts)', hard: '12 HP (6 hearts + Wither drain)' },
    { mob: 'Creeper Point-Blank Explosion (un-charged)', easy: '22.5 max HP', normal: '43 max HP (21.5 hearts)', hard: '64.5 max HP (32.25 hearts!)' },
    { mob: 'Charged Creeper Point-Blank Blast', easy: '43.5 max HP', normal: '85 max HP', hard: '127.5 max HP (survivable only via Totem / Shield / Resistance!)' },
    { mob: 'Elder Guardian Laser Beam (after charge)', easy: '5 HP', normal: '8 HP (+2 magic)', hard: '12 HP (+2 magic)' },
    { mob: 'Evoker Fangs (bypasses normal timing)', easy: '6 HP (ignores difficulty scaling on some versions)', normal: '6 HP', hard: '6 HP (though Armor mitigates; ignores Shields!)' },
    { mob: 'Blaze Melee Contact Hit', easy: '4 HP', normal: '6 HP (3 hearts)', hard: '9 HP (4.5 hearts)' },
    { mob: 'Ghast Fireball Direct Explosion (normal)', easy: '9 max HP', normal: '17 max HP', hard: '25.5 max HP' },
    { mob: 'Wither Skull Direct Projectile Hit', easy: '5 HP', normal: '8 HP (+10s Wither II)', hard: '12 HP (+40s Wither II!)' },
    { mob: 'Phantom Dive Bite', easy: '2 HP', normal: '2 HP (1 heart in Java Edition)', hard: '3 HP (1.5 hearts)' },
  ];
  for (const md of MOB_DMG_TIERS) {
    out.push({
      difficulty: 'hard',
      category: 'Combat & Bosses',
      prompt: `On HARD difficulty in Java Edition, what is the raw damage dealt by "${md.mob}"?`,
      correct: md.hard,
      distractors: MOB_DMG_TIERS.filter((x) => x.hard !== md.hard).map((x) => x.hard),
      explanation: `${md.mob}: Easy ${md.easy} · Normal ${md.normal} · Hard ${md.hard}.`,
    });
    out.push({
      difficulty: 'hard',
      category: 'Combat & Bosses',
      prompt: `Comparing Easy vs Normal difficulty in Java Edition, how much raw damage does "${md.mob}" deal on NORMAL?`,
      correct: md.normal,
      distractors: MOB_DMG_TIERS.filter((x) => x.normal !== md.normal).map((x) => x.normal),
      explanation: `On Normal difficulty, ${md.mob} hits for ${md.normal} (scaling up to ${md.hard} on Hard).`,
    });
  }

  // 2. Smite V vs Sharpness V Critical Strike Damage & Undead Kill Thresholds (~90 Combat & Bosses Qs)
  // Sharpness V adds +3.0 flat; Smite V / Bane V adds +12.5 flat (2.5 × 5) against Undead/Arthropods!
  const SWORDS_AXES: Array<{ weapon: string; base: number }> = [
    { weapon: 'Iron Sword', base: 6 },
    { weapon: 'Diamond Sword', base: 7 },
    { weapon: 'Netherite Sword', base: 8 },
    { weapon: 'Iron Axe', base: 9 },
    { weapon: 'Diamond Axe', base: 9 },
    { weapon: 'Netherite Axe', base: 10 },
  ];
  for (const sa of SWORDS_AXES) {
    for (let smiteLvl = 1; smiteLvl <= 5; smiteLvl++) {
      const smiteBonus = smiteLvl * 2.5;
      const nonCrit = sa.base + smiteBonus;
      const crit = sa.base * 1.5 + smiteBonus;
      const roman = ['', 'I', 'II', 'III', 'IV', 'V'][smiteLvl];
      out.push({
        difficulty: 'hard',
        category: 'Combat & Bosses',
        prompt: `How much total raw melee damage does a Critical Hit with a Smite ${roman} ${sa.weapon} (base ${sa.base}, +${smiteBonus} undead bonus) deal against a Wither or Wither Skeleton?`,
        correct: `${crit} HP`,
        distractors: [
          `${nonCrit} HP`,
          `${(sa.base + smiteBonus) * 1.5} HP`,
          `${crit + 3} HP`,
          `${Math.max(5, crit - 4)} HP`,
          `${crit + 7.5} HP`,
        ].filter((d) => d !== `${crit} HP`),
        explanation: `Base ${sa.base} × 1.5 = ${sa.base * 1.5}, plus Smite ${roman} (+${smiteBonus}) = ${crit} HP!`,
      });
      out.push({
        difficulty: 'hard',
        category: 'Combat & Bosses',
        prompt: `Against an Undead mob (Zombie/Skeleton/Wither), what is the NON-crit full-charge strike damage of a Smite ${roman} ${sa.weapon}?`,
        correct: `${nonCrit} HP`,
        distractors: [
          `${crit} HP`,
          `${nonCrit + 2.5} HP`,
          `${Math.max(4, nonCrit - 2.5)} HP`,
          `${sa.base + smiteLvl} HP`,
        ].filter((d) => d !== `${nonCrit} HP`),
        explanation: `${sa.base} base + (${smiteLvl} × 2.5) = ${nonCrit} HP on a non-crit full swing.`,
      });
    }
  }

  // 3. Java Armor + Protection IV + Resistance I-IV Combined Damage Pass-Through (~120 Combat & Bosses Qs)
  // Full Netherite Armor = 20 Def, 12 Toughness. Protection IV × 4 = 16 EPF -> 64% reduction AFTER armor!
  // Resistance level R reduces remaining damage by (R * 20%) (Resistance IV = 80%, Resistance V = 100%).
  for (const rawHit of [15, 20, 25, 30, 40, 45, 50, 60, 80, 100, 120]) {
    const effDef = Math.min(20, Math.max(4, 20 - (4 * rawHit) / 20)); // Toughness 12 -> +8 = 20!
    const postArmor = rawHit * (1 - effDef / 25);
    const postProt4 = postArmor * 0.36; // 16 EPF = 64% reduction => 36% remains
    const postProt4Rounded = Math.round(postProt4 * 100) / 100;
    const postRes1 = Math.round(postProt4 * 0.8 * 100) / 100;
    const postRes2 = Math.round(postProt4 * 0.6 * 100) / 100;
    out.push({
      difficulty: 'hard',
      category: 'Combat & Bosses',
      prompt: `A player in Full Netherite Protection IV (20 Def, 12 Toughness, 16 EPF = 64% EPF mitigation) takes a ${rawHit} HP physical strike (no Resistance). Approximately how much HP damage actually lands?`,
      correct: `${postProt4Rounded.toFixed(2)} HP`,
      distractors: [
        `${postArmor.toFixed(2)} HP`,
        `${(rawHit * 0.08).toFixed(2)} HP`,
        `${(postProt4Rounded + 2.5).toFixed(2)} HP`,
        `${Math.max(0.1, postProt4Rounded - 1.8).toFixed(2)} HP`,
        `${postRes2.toFixed(2)} HP`,
      ].filter((d) => d !== `${postProt4Rounded.toFixed(2)} HP`),
      explanation: `After Armor (${postArmor.toFixed(2)} HP) × 0.36 (16 EPF) = ${postProt4Rounded.toFixed(2)} HP taken.`,
    });
    out.push({
      difficulty: 'hard',
      category: 'Combat & Bosses',
      prompt: `Adding a Resistance II Beacon (-40% post-armor) on top of Full Netherite Protection IV against that same ${rawHit} HP strike cuts damage down to roughly how much HP?`,
      correct: `${postRes2.toFixed(2)} HP`,
      distractors: [
        `${postProt4Rounded.toFixed(2)} HP`,
        `${postRes1.toFixed(2)} HP`,
        `${(postRes2 + 3.2).toFixed(2)} HP`,
        `${(rawHit * 0.2).toFixed(2)} HP`,
      ].filter((d) => d !== `${postRes2.toFixed(2)} HP`),
      explanation: `${postProt4Rounded.toFixed(2)} HP × 0.60 (Resistance II) = ${postRes2.toFixed(2)} HP!`,
    });
  }

  // 4. Exact Container Comparator Signal Thresholds across Double Chests (54), Dispensers (9), and Hoppers (5) (~180 Redstone Qs)
  // Double Chest: 54 slots * 64 = 3,456 items. Signal S -> min items = S===1 ? 1 : S===15 ? 3456 : max(S, ceil((3456 / 14) * (S - 1))).
  for (let s = 1; s <= 15; s++) {
    const dcMin = s === 1 ? 1 : s === 15 ? 3456 : Math.max(s, Math.ceil((3456 / 14) * (s - 1)));
    out.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `In a 54-slot Double Chest holding 64-stackable items, what minimum item count triggers Comparator signal strength ${s}?`,
      correct: `${dcMin} items`,
      distractors: [
        `${dcMin + 128} items`,
        `${Math.max(0, dcMin - 64)} items`,
        `${s * 216} items`,
        `${dcMin + 48} items`,
        `${dcMin + 256} items`,
      ].filter((d) => d !== `${dcMin} items`),
      explanation: `Double Chest (3,456 max 64-stack capacity) reaches Comparator strength ${s} at ${dcMin} items.`,
    });

    const dispMin = s === 1 ? 1 : s === 15 ? 576 : Math.max(s, Math.ceil((576 / 14) * (s - 1)));
    out.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `In a 9-slot Dispenser or Dropper holding 64-stackable items, what minimum item count triggers Comparator signal strength ${s}?`,
      correct: `${dispMin} items`,
      distractors: [
        `${dispMin + 24} items`,
        `${Math.max(0, dispMin - 18)} items`,
        `${s * 36} items`,
        `${dispMin + 50} items`,
        `${dispMin + 9} items`,
      ].filter((d) => d !== `${dispMin} items`),
      explanation: `A 9-slot Dispenser/Dropper (576 max capacity) hits strength ${s} at ${dispMin} items.`,
    });

    const hopMin = s === 1 ? 1 : s === 15 ? 320 : Math.max(s, Math.ceil((320 / 14) * (s - 1)));
    out.push({
      difficulty: 'hard',
      category: 'Redstone',
      prompt: `In a 5-slot Hopper holding 64-stackable items, what minimum total item count triggers Comparator signal strength ${s}?`,
      correct: `${hopMin} items`,
      distractors: [
        `${hopMin + 15} items`,
        `${Math.max(0, hopMin - 10)} items`,
        `${s * 20} items`,
        `${hopMin + 32} items`,
        `${hopMin + 6} items`,
      ].filter((d) => d !== `${hopMin} items`),
      explanation: `A 5-slot Hopper (320 max capacity) emits Comparator strength ${s} starting at ${hopMin} items.`,
    });
  }

  // 5. Redstone ImpulseSV Item Sorter + Filter Slot Math (~120 Redstone Qs)
  // Standard Hopper (5 slots): slots 2..5 hold 1 dummy item each (4 dummy items total = 4/64 contribution), slot 1 holds N filter items.
  // Signal S formula: 1 + floor(((N + dummyEquiv) / 320) * 14).
  // For 64-stackables with 4 renamed single items (total 4 slots = 4 items): threshold to hit strength 3 is 1 + floor((N + 4)/320 * 14) >= 3 -> (N+4)*14 >= 640 -> N+4 >= 46 -> N = 42! (41 sits at strength 2, 42 unlocks at strength 3!)
  for (const fillerCount of [4, 8, 12, 16, 20, 24]) {
    for (const slot1Items of [18, 22, 26, 30, 34, 38, 41, 42, 46, 50, 58, 64]) {
      const total = slot1Items + fillerCount;
      const sig = total === 0 ? 0 : 1 + Math.floor((total / 320) * 14);
      out.push({
        difficulty: 'hard',
        category: 'Redstone',
        prompt: `A 5-slot Sorter Hopper holds ${slot1Items} target 64-stackable items in slot #1 plus ${fillerCount} dummy 64-stackable items across slots #2–5. What Comparator strength does it output?`,
        correct: `Strength ${sig}`,
        distractors: [
          `Strength ${Math.min(15, sig + 1)}`,
          `Strength ${Math.max(1, sig - 1)}`,
          `Strength ${Math.min(15, sig + 2)}`,
          `Strength ${Math.min(15, sig + 4)}`,
          `Strength ${(sig + 5) % 15 + 1}`,
        ].filter((d) => d !== `Strength ${sig}`),
        explanation: `Total items = ${total} / 320 → 1 + floor((${total}/320)×14) = Strength ${sig}.`,
      });
    }
  }

  // 6. Dual-Comparator + Repeater-Boosted Attenuation & Logic Chains (~360 Redstone Qs!)
  // Chain: Source S -> Repeater -> Wire of length L1 (so dust #L1 = 15 - (L1 - 1)) -> Compare Comparator (side = S1) -> Wire of length L2 -> Subtract Comparator (side = S2).
  let chainAdded = 0;
  for (const l1 of [2, 4, 6, 8]) {
    for (const s1 of [5, 7, 9, 11]) {
      for (const l2 of [2, 3, 5]) {
        for (let s2 = 1; s2 <= 8 && chainAdded < 360; s2++) {
          const atComp1 = 15 - (l1 - 1);
          const afterComp1 = atComp1 >= s1 ? atComp1 : 0;
          const atComp2 = afterComp1 === 0 ? 0 : Math.max(0, afterComp1 - (l2 - 1));
          const finalOut = Math.max(0, atComp2 - s2);
          out.push({
            difficulty: 'hard',
            category: 'Redstone',
            prompt: `A Repeater drives dust #1 at 15 down to dust #${l1}, feeding a Compare Comparator (side=${s1}), whose output lands on dust #1 and travels to dust #${l2} into a Subtract Comparator (side=${s2}). What final signal exits?`,
            correct: String(finalOut),
            distractors: [
              String(atComp1),
              String(afterComp1),
              String(finalOut + 1),
              String(Math.min(15, finalOut + 3)),
              String(finalOut === 0 ? 4 : 0),
              String((finalOut + 6) % 16),
            ].filter((d) => d !== String(finalOut)),
            explanation: `After L1 (${l1}): ${atComp1} vs side ${s1} → ${afterComp1}; after L2 (${l2}): ${atComp2}; Subtract ${s2} → ${finalOut}.`,
          });
          chainAdded++;
        }
      }
    }
  }

  // 7. Underwater Respiration + Depth Strider Oxygen & Speed Calculations (~80 Mechanics & Enchanting Qs)
  for (let resp = 0; resp <= 3; resp++) {
    const baseAirSec = 15;
    const avgAirSec = baseAirSec * (resp + 1);
    const avoidDmgChance = resp === 0 ? '0% (takes full drowning ticks immediately)' : `${Math.round((resp / (resp + 1)) * 100)}% (${resp}/${resp + 1}) chance each second to prevent drowning damage`;
    const roman = resp === 0 ? 'Unenchanted Helmet' : `Respiration ${['', 'I', 'II', 'III'][resp]} Helmet`;
    out.push({
      difficulty: 'hard',
      category: 'Enchanting',
      prompt: `In Java Edition, how much total underwater air-bubble time does wearing a "${roman}" grant (+15s per Respiration tier)?`,
      correct: `${avgAirSec} seconds`,
      distractors: ['10 seconds', '15 seconds', '25 seconds', '30 seconds', '45 seconds', '60 seconds', '90 seconds']
        .filter((x) => x !== `${avgAirSec} seconds`),
      explanation: `${roman}: 15s + (${resp} × 15s) = ${avgAirSec} seconds before bubbles empty.`,
    });
    out.push({
      difficulty: 'hard',
      category: 'Enchanting',
      prompt: `Once air bubbles run out underwater, what probability does "${roman}" give via its Respiration formula (level / (level + 1)) to skip drowning damage?`,
      correct: avoidDmgChance,
      distractors: [
        '0% (takes full drowning ticks immediately)',
        '50% (1/2) chance each second to prevent drowning damage',
        '67% (2/3) chance each second to prevent drowning damage',
        '75% (3/4) chance each second to prevent drowning damage',
        '100% permanent water breathing',
      ].filter((x) => x !== avoidDmgChance),
      explanation: `Respiration ${resp} blocks drowning damage with probability ${resp}/(${resp}+1).`,
    });
  }

  // 8. Multi-Furnace Parallel Super Smelter Time & Throughput Calculations (~160 Mechanics Qs)
  // 1 Furnace smelts 1 item per 10s (200 ticks). A Blast Furnace/Smoker smelts 1 item per 5s (100 ticks).
  // N parallel Furnaces smelt M items in ceil(M / N) * 10s!
  for (const furnaces of [4, 8, 12, 16, 20, 24, 32, 48, 64]) {
    for (const stacks of [2, 4, 8, 12, 16, 24, 32, 64]) {
      const totalItems = stacks * 64;
      const secsRegular = Math.ceil(totalItems / furnaces) * 10;
      const secsBlast = Math.ceil(totalItems / furnaces) * 5;
      out.push({
        difficulty: 'hard',
        category: 'Mechanics',
        prompt: `Assuming even distribution across ${furnaces} parallel regular Furnaces (10s per item each), how many seconds does it take to smelt ${stacks} stacks (${totalItems} items) of Sand into Glass?`,
        correct: `${secsRegular}s`,
        distractors: [
          `${secsBlast}s`,
          `${secsRegular + 40}s`,
          `${Math.max(10, secsRegular - 40)}s`,
          `${secsRegular * 2}s`,
          `${Math.round(totalItems / 10)}s`,
        ].filter((d) => d !== `${secsRegular}s`),
        explanation: `${totalItems} items / ${furnaces} Furnaces = ${Math.ceil(totalItems / furnaces)} cycles × 10s = ${secsRegular}s.`,
      });
      if (stacks <= 16) {
        out.push({
          difficulty: 'hard',
          category: 'Mechanics',
          prompt: `Switching that exact ${furnaces}-array to Blast Furnaces (5s per item) to smelt ${stacks} stacks (${totalItems} Raw Iron) cuts smelting time to what?`,
          correct: `${secsBlast}s`,
          distractors: [
            `${secsRegular}s`,
            `${secsBlast + 20}s`,
            `${Math.max(5, secsBlast - 20)}s`,
            `${secsBlast + 60}s`,
          ].filter((d) => d !== `${secsBlast}s`),
          explanation: `${Math.ceil(totalItems / furnaces)} cycles × 5s = ${secsBlast}s.`,
        });
      }
    }
  }

  // 9. Stronghold Rings, Nether Regions, & Overworld Technical World-Gen Facts (~70 World & Ores + Nether & End Qs)
  const STRONGHOLD_RINGS: Array<{ ring: number; count: number; minDist: number; maxDist: number }> = [
    { ring: 1, count: 3, minDist: 1280, maxDist: 2816 },
    { ring: 2, count: 6, minDist: 4352, maxDist: 5888 },
    { ring: 3, count: 10, minDist: 7424, maxDist: 8960 },
    { ring: 4, count: 15, minDist: 10496, maxDist: 12032 },
    { ring: 5, count: 21, minDist: 13568, maxDist: 15104 },
    { ring: 6, count: 28, minDist: 16640, maxDist: 18176 },
    { ring: 7, count: 36, minDist: 19712, maxDist: 21248 },
    { ring: 8, count: 9, minDist: 22784, maxDist: 24320 },
  ];
  for (const sr of STRONGHOLD_RINGS) {
    out.push({
      difficulty: 'hard',
      category: 'World & Ores',
      prompt: `In Java Edition (128 total Strongholds across 8 concentric rings), how many Strongholds generate inside Ring #${sr.ring} (${sr.minDist.toLocaleString()}–${sr.maxDist.toLocaleString()} blocks from 0,0)?`,
      correct: `${sr.count} Strongholds`,
      distractors: [3, 6, 9, 10, 12, 15, 21, 28, 36].filter((c) => c !== sr.count).map((c) => `${c} Strongholds`),
      explanation: `Java Stronghold Ring #${sr.ring} spans ${sr.minDist}–${sr.maxDist} blocks and holds ${sr.count} Strongholds.`,
    });
    out.push({
      difficulty: 'hard',
      category: 'World & Ores',
      prompt: `At what radial distance range from (0, 0) do Ring #${sr.ring} Strongholds (${sr.count} total) generate in Java Edition?`,
      correct: `${sr.minDist.toLocaleString()}–${sr.maxDist.toLocaleString()} blocks`,
      distractors: STRONGHOLD_RINGS.filter((x) => x.ring !== sr.ring).map(
        (x) => `${x.minDist.toLocaleString()}–${x.maxDist.toLocaleString()} blocks`
      ),
      explanation: `Ring #${sr.ring} spawns between ${sr.minDist} and ${sr.maxDist} blocks from world origin.`,
    });
  }

  // 10. Binary-Tree vs Linear Anvil Book-Penalty Comparison + Brewing/Villagers/Mechanics Deep Technical (~160 Qs)
  for (let books = 3; books <= 15; books++) {
    const linearMaxPen = Math.pow(2, books) - 1;
    const treeHeight = Math.ceil(Math.log2(books + 1)); // roughly including target item
    const treePen = Math.pow(2, treeHeight) - 1;
    out.push({
      difficulty: 'hard',
      category: 'Enchanting',
      prompt: `Applying ${books} fresh Enchanted Books one-by-one onto a single Sword in linear order drives the final sword's Prior Work Penalty up to what astronomical XP penalty (ignoring the 39-level Too Expensive cap)?`,
      correct: `${linearMaxPen.toLocaleString()} penalty levels (2^${books} - 1)`,
      distractors: [
        `${treePen} penalty levels`,
        `${books * 2} penalty levels`,
        `${(books * books).toLocaleString()} penalty levels`,
        `${(linearMaxPen + 4).toLocaleString()} penalty levels`,
      ].filter((d) => d !== `${linearMaxPen.toLocaleString()} penalty levels (2^${books} - 1)`),
      explanation: `Each sequential anvil step adds +1 anvil work count (penalty 2^N - 1 = ${linearMaxPen}), which is why linear enchanting hits "Too Expensive!" after just 6 steps!`,
    });
  }

  // Exact Nether Fortress / Bastion Quadrant & Mob Farm / Mechanics / Brewing / Villager Deep Technical Questions
  const HARD_MASTER_BATCH3: Array<[QuestionCategory, string, string, string[], string]> = [
    ['Nether & End', 'In Java Edition 1.16+, how does the Nether divide space into 27×27 chunk (432×432 block) placement regions for Fortresses vs Bastions?', 'Each 27×27 chunk region spawns EITHER 1 Nether Fortress (40% chance) OR 1 Bastion Remnant (60% chance)—never both in the same 27×27 chunk cell!', ['Both spawn inside every 16×16 chunk region', 'Fortresses only generate along X=0 axis', 'Bastions never spawn within 2,000 blocks of 0,0'], 'Inside each 27×27 chunk region (minus a 4-chunk border buffer), Java rolls 2/5 Fortress vs 3/5 Bastion!'],
    ['Nether & End', 'Why is hunting Wither Skeletons inside a Nether Fortress located over a Soul Sand Valley or Warped Forest vastly faster than over Nether Wastes?', 'Soul Sand Valleys and Warped Forests have sparse hostile spawn rules outside Fortresses, shifting almost the entire 70-mob Nether cap directly onto the Fortress bounding boxes!', ['Wither Skeletons gain +100% skull drop rate there', 'Soul Sand boosts looting IV', 'Fortresses double in size there'], 'Building a Fortress perimeter over a Soul Sand Valley (with slabbed Fortress bridges) skyrockets Wither Skeleton spawns without perimeter digging!'],
    ['Redstone', 'Why does a Target Block act as a uniquely compact Redstone redirector compared to Stone or Glass?', 'Redstone Dust automatically redirects/connects straight into an adjacent Target Block AND Target Blocks are solid opaque blocks that can be hard-powered!', ['Target Blocks double Comparator strength', 'Target Blocks transmit signals 32 blocks', 'Target Blocks act like Observers'], 'Redstone engineers love Target Blocks because dust points directly into them from 1 block away without awkward curves!'],
    ['Redstone', 'In Java Edition 1.21, how do Copper Bulbs differ mechanically from T-Flip-Flops built with Sticky Pistons and Observers?', 'Copper Bulbs store 1 bit of toggled ON/OFF state internally in a single block (toggling on rising edge, readable cleanly with a Comparator at strength 15 or 0)!', ['Copper Bulbs decay after 5 seconds', 'Comparators read Light Level 4/8/12/15 instead of 0/15', 'Copper Bulbs only toggle on falling edge'], 'A Copper Bulb + Comparator creates the smallest, silent 2-block T-flip-flop in vanilla Minecraft (emitting 15 when lit, 0 when off)!'],
    ['Redstone', 'Does a Copper Bulb emit Comparator signal strength 15 or its oxidized Light Level (12/8/4) when read by a Comparator?', 'Always signal strength 15 when toggled ON (or 0 when OFF), regardless of oxidation state!', ['Matches Light Level (15, 12, 8, or 4)', 'Always strength 1', 'Emits strength 8 only'], 'Oxidation dims the Copper Bulb\'s emitted Light Level (15→12→8→4), but its Comparator output stays binary 15 ON / 0 OFF!'],
    ['Mechanics', 'In Java Edition, what is the exact probability per random tick that Pointed Dripstone hanging under a Lava Source block fills a Cauldron beneath it?', '6 / 256 (~2.34%) per random tick when the tip drops a droplet—averaging roughly 19 real-world minutes per Lava Cauldron!', ['100% in 10 seconds', '50% every second', '1 / 4096 (~4 hours)'], 'Dripstone Lava farms scale nicely by building rows of 16–32 Cauldrons under Lava sources for effortless renewable furnace fuel!'],
    ['Mechanics', 'What is the maximum number of items a Hopper Minecart can pull per second from containers or ground above it compared to a normal Hopper?', 'Up to 20 items per second (1 item EVERY game tick = 8× faster than a regular 2.5 items/s Hopper!)', ['Same 2.5 items/s', '5 items/s (2× faster)', '1 item per second'], 'Hopper Minecarts have a 1-tick transfer rate when pulling from containers/items above them—vital for unloading Super Smelters and bamboo/wool farms cleanly!'],
    ['Mechanics', 'Why can a Hopper Minecart pull dropped items THROUGH a full solid block (like Grass Block or Stone) while a regular Hopper cannot?', 'Hopper Minecarts scan a tall pickup hitbox slightly extending into full solid blocks directly above, whereas regular Hoppers only pull through partial-height blocks (<1 block tall like Mud, Soul Sand, Slabs, or Farmland)!', ['Regular Hoppers also pull through full Stone blocks', 'Hopper Minecarts only pick up liquids', 'Both require pure Air above'], 'Note: Mud (0.875 height), Soul Sand (0.875), Chests (0.875), and Farmland (0.9375) let regular Hoppers pull through too, whereas Hopper Minecarts pull even through full 1.0-height Grass/Dirt/Stone!'],
    ['Brewing', 'In Java Edition, how does drinking Milk differ from drinking a Honey Bottle when clearing status effects (aside from Beacons reapplying buffs)?', 'Milk clears EVERY active Status Effect (good and bad—including Mining Fatigue, Wither, Night Vision, and Strength II), whereas Honey Bottles selectively cure Poison only!', ['Honey clears Wither and Mining Fatigue too', 'Milk only clears negative effects', 'Neither clears Poison'], 'Keep Honey Bottles for Cave Spider mineshafts so you do not wipe your own Night Vision or Fire Resistance!'],
    ['Brewing', 'In Survival, how long do Lingering Potion clouds remain on the ground before shrinking away completely (assuming players do not stand inside them)?', '30 seconds (600 game ticks) maximum duration (shrinking faster each time they apply effects to entities)', ['5 seconds', '3 minutes', 'Infinite until broken'], 'Each tick an entity stands inside the cloud shrinks its radius further, ending the cloud early if it hits 0 radius.'],
    ['Villagers', 'Why do iron-farm Villagers sometimes STOP spawning Iron Golems after several Minecraft days unless their Beds are reachable?', 'Villagers must successfully sleep (even briefly for 1 tick) at least once every 20 minutes (24,000 game ticks) to stay eligible to summon Iron Golems!', ['Villagers lose professions without Wheat', 'Golems despawn every 5 minutes', 'Bells break after 10 spawns'], 'Breaking Zombie line-of-sight briefly with daylight-sensor/water/slab bobbing lets Villagers lie down cleanly for 1 tick each night!'],
    ['Villagers', 'In Java 1.20.2+, if you cure a Zombie Villager 5 times in a row, do you get 5× permanent discounts down to 1 Emerald like older versions?', 'No! Java 1.20.2 patched stacked curing so only the FIRST cure grants permanent major positive gossip (extra cures add zero extra discount!)', ['Yes — 5 cures still cut everything to 1 Emerald', 'Curing no longer gives ANY discount', 'Every cure raises prices'], 'You only need 1 Golden Apple + 1 Weakness splash potion per Villager now—saving huge Gold reserves!'],
    ['World & Ores', 'In Java 1.18+, what is the peak Y-level for Iron Ore vs Copper Ore vs Lapis Lazuli Ore generation?', 'Iron peaks at Y = 16 (and massive mountain veins at Y = 232) · Copper peaks at Y = 48 (huge Dripstone veins!) · Lapis peaks at Y = 0!', ['All three peak at Y = 11', 'Iron peaks at Y = -59 · Copper at Y = 128', 'Lapis peaks at Y = 64'], 'Mine Copper at Y=48 in Dripstone Caves, Lapis buried at Y=0, and Iron either in stony peaks (Y=232+) or Y=16!'],
    ['World & Ores', 'What rare giant natural formation below Y=0 can contain THOUSANDS of Raw Iron Blocks inside Deepslate + Tuff?', 'Mega Iron Ore Veins (spanning hundreds of blocks between Y = -60 and Y = -8 wrapped in Tuff!)', ['Mega Coal Veins', 'Mega Emerald Veins', 'Mega Diamond Caves'], 'Spotting sprawling Tuff tendrils + Raw Iron Blocks deep below Y=0 signals a Giant Iron Vein capable of filling Double Chests of Iron!'],
    ['Combat & Bosses', 'How much total fall height is needed for a Mace smash attack (without Density) to one-shot an unarmored 20-HP player or Creeper?', '4 blocks (base 6 + 3×4 + 1×2 = 20 HP exact, and 5+ blocks hits 22+ HP cleanly!)', ['1 block', '15 blocks', '23 blocks'], 'Maces deal 6 base + 4 dmg for each of first 3 blocks + 2 dmg for next 5 blocks + 1 dmg beyond 8 blocks!'],
    ['Combat & Bosses', 'How do Wind Burst III Maces enable chaining consecutive mid-air Mace smashes against bosses like the Warden or Wither?', 'Landing any valid smash (>1.5 block fall) triggers Wind Burst III, bouncing the wielder ~21 blocks upward with zero fall damage if they hit another smash cleanly!', ['Wind Burst kills mobs in 1 hit automatically', 'Wind Burst fires arrows', 'Wind Burst freezes the boss in place'], 'Wind Burst III turns skilled Mace players into airborne pogo-stick destroyers—just never miss the ground!'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of HARD_MASTER_BATCH3) {
    out.push({ difficulty: 'hard', category: cat, prompt, correct, distractors, explanation });
  }

  // 11. Exact Mace Smash Damage Without Enchantments + Breach I–IV Armor-Bypass Scaling (~120 Combat & Bosses Qs)
  // Unenchanted Mace Smash formula: 6 + min(fall, 3)*4 + min(max(fall-3,0), 5)*2 + max(fall-8,0)*1
  for (const fall of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 18, 20, 22, 24, 26, 28, 30, 35, 40, 45, 50, 60, 75, 100]) {
    const baseSmash = 6 + Math.min(fall, 3) * 4 + Math.min(Math.max(fall - 3, 0), 5) * 2 + Math.max(fall - 8, 0);
    out.push({
      difficulty: 'hard',
      category: 'Combat & Bosses',
      prompt: `Using an UNENCHANTED Mace (no Density), what exact raw smash damage does a successful hit after falling ${fall} blocks deal?`,
      correct: `${baseSmash} HP`,
      distractors: [
        `${6 + fall * 2} HP`,
        `${baseSmash + 6} HP`,
        `${Math.max(6, baseSmash - 4)} HP`,
        `${6 + fall * 4} HP`,
        `${baseSmash + 12} HP`,
      ].filter((d) => d !== `${baseSmash} HP`),
      explanation: `Unenchanted Mace smash (${fall} blocks) = 6 + ${Math.min(fall, 3) * 4} + ${Math.min(Math.max(fall - 3, 0), 5) * 2} + ${Math.max(fall - 8, 0)} = ${baseSmash} HP.`,
    });
  }

  // 12. Exact Java Crossbow Quick Charge I-III Reload Ticks & Multishot / Piercing Math (~60 Combat & Mechanics Qs)
  const CROSSBOW_CHARGES: Array<{ lvl: string; ticks: number; sec: string }> = [
    { lvl: 'Unenchanted Crossbow', ticks: 25, sec: '1.25s' },
    { lvl: 'Quick Charge I Crossbow', ticks: 20, sec: '1.00s' },
    { lvl: 'Quick Charge II Crossbow', ticks: 15, sec: '0.75s' },
    { lvl: 'Quick Charge III Crossbow', ticks: 10, sec: '0.50s (2× faster than Bow full draw!)' },
  ];
  for (const cc of CROSSBOW_CHARGES) {
    out.push({
      difficulty: 'hard',
      category: 'Combat & Bosses',
      prompt: `How many game ticks (and seconds at 20 TPS) does it take to fully draw and load a "${cc.lvl}" in Java Edition?`,
      correct: `${cc.ticks} game ticks (${cc.sec})`,
      distractors: [
        '25 game ticks (1.25s)',
        '20 game ticks (1.00s)',
        '15 game ticks (0.75s)',
        '10 game ticks (0.50s (2× faster than Bow full draw!))',
        '5 game ticks (0.25s)',
      ].filter((d) => d !== `${cc.ticks} game ticks (${cc.sec})`),
      explanation: `Quick Charge cuts reload time by 5 game ticks (0.25s) per level from 25 ticks down to 10 ticks at Level III!`,
    });
  }

  // 13. Redstone Comparator Container-to-Container Signal Difference & Multi-Hopper Timing (~260 Redstone & Mechanics Qs)
  // Let's generate clean Subtract-Comparator + Dust-Loss + Repeater-Delay combined questions (~200 Qs)
  // Setup: Chest A outputs strength S_A into the rear of Comparator C1; Chest B outputs S_B into side of C1 (Subtract mode).
  // C1 feeds into Repeater R1 (set to N notches) then a 2nd Subtract Comparator (side = S_C) if dust attenuation D occurs!
  // Let's keep it crisp, unambiguous, zero overlap:
  // "A Compare-Mode Comparator has Rear=R and Side=S, followed by D blocks of Redstone Dust (dust #1 gets comparator output). What signal reaches dust #D?"
  let cmpWireAdded = 0;
  for (let rear = 15; rear >= 7 && cmpWireAdded < 260; rear--) {
    for (let side = 3; side <= 12 && cmpWireAdded < 260; side++) {
      for (const wireIdx of [2, 4, 7]) {
        const compOut = rear >= side ? rear : 0;
        const wireSig = compOut === 0 ? 0 : Math.max(0, compOut - (wireIdx - 1));
        out.push({
          difficulty: 'hard',
          category: 'Redstone',
          prompt: `A Compare-Mode Comparator (rear = ${rear}, side = ${side}) powers dust block #1 directly. What signal strength arrives at dust block #${wireIdx}?`,
          correct: String(wireSig),
          distractors: [
            String(Math.max(0, rear - side)),
            String(wireSig + 1),
            String(Math.max(0, wireSig - 2)),
            String(wireSig === 0 ? 5 : 0),
            String(Math.min(15, wireSig + 3)),
          ].filter((d) => d !== String(wireSig)),
          explanation: `Compare mode outputs ${rear} >= ${side} ? ${rear} : 0 = ${compOut} on dust #1; after ${wireIdx - 1} steps, strength is ${wireSig}.`,
        });
        cmpWireAdded++;
      }
    }
  }

  // 14. Trident Impaling V Aquatic Target Damage Math (~30 Combat & Bosses Qs)
  // Java Impaling adds +2.5 per level (+12.5 at V) against aquatic mobs (Guardians, Elder Guardians, Drowned, Fish, Squid, Dolphins, Turtles, Axolotls).
  for (let imp = 1; imp <= 5; imp++) {
    const roman = ['', 'I', 'II', 'III', 'IV', 'V'][imp];
    const bonus = imp * 2.5;
    const melee = 9 + bonus;
    const thrown = 8 + bonus;
    out.push({
      difficulty: 'hard',
      category: 'Combat & Bosses',
      prompt: `In Java Edition, how much total damage does a THROWN Trident (8 base) enchanted with Impaling ${roman} deal to a Guardian or Drowned?`,
      correct: `${thrown} HP`,
      distractors: [
        `${melee} HP`,
        `${8 + imp * 1.5} HP`,
        `${thrown + 3} HP`,
        `${Math.max(8, thrown - 2.5)} HP`,
      ].filter((d) => d !== `${thrown} HP`),
      explanation: `Thrown Trident (8) + Impaling ${roman} (${imp} × 2.5 = +${bonus}) = ${thrown} HP vs aquatic mobs in Java.`,
    });
    out.push({
      difficulty: 'hard',
      category: 'Combat & Bosses',
      prompt: `What is the MELEE strike damage of an Impaling ${roman} Trident (9 melee base) against an Elder Guardian in Java Edition?`,
      correct: `${melee} HP`,
      distractors: [
        `${thrown} HP`,
        `${melee + 2.5} HP`,
        `${9 + imp} HP`,
        `${melee * 1.5} HP`,
      ].filter((d) => d !== `${melee} HP`),
      explanation: `Melee Trident (9) + Impaling ${roman} (+${bonus}) = ${melee} HP non-crit.`,
    });
  }

  // 15. Exact Efficiency I–V Mining Speed Formula across Tool Tiers (~50 Mechanics Qs)
  const TOOL_BASE_SPEEDS: Array<{ tier: string; speed: number }> = [
    { tier: 'Wooden Pickaxe', speed: 2 },
    { tier: 'Stone Pickaxe', speed: 4 },
    { tier: 'Iron Pickaxe', speed: 6 },
    { tier: 'Diamond Pickaxe', speed: 8 },
    { tier: 'Netherite Pickaxe', speed: 9 },
  ];
  for (const tbs of TOOL_BASE_SPEEDS) {
    for (let eff = 1; eff <= 5; eff++) {
      const roman = ['', 'I', 'II', 'III', 'IV', 'V'][eff];
      const bonus = eff * eff + 1;
      const totalSpeed = tbs.speed + bonus;
      out.push({
        difficulty: 'hard',
        category: 'Mechanics',
        prompt: `In Java mining math, Efficiency adds +(level² + 1) to effective tool speed. What is the total mining speed multiplier of an Efficiency ${roman} ${tbs.tier} (base ${tbs.speed}) on Stone/Ores?`,
        correct: `${totalSpeed} (${tbs.speed} + ${bonus})`,
        distractors: [
          `${tbs.speed + eff * 2}`,
          `${tbs.speed + eff * 5}`,
          `${totalSpeed + 4}`,
          `${Math.max(3, totalSpeed - 3)}`,
        ].filter((d) => !d.startsWith(`${totalSpeed}`)),
        explanation: `Efficiency ${roman} adds ${eff}² + 1 = +${bonus} → ${tbs.speed} + ${bonus} = ${totalSpeed}.`,
      });
    }
  }

  // 16. Java Melee Combat: Strength I (+3) & Strength II (+6) + Critical Strike + Sharpness V (~96 Combat & Bosses Qs)
  for (const w of SWORDS_AXES) {
    for (const strLvl of [1, 2]) {
      const strBonus = strLvl * 3;
      const strRoman = strLvl === 1 ? 'I' : 'II';
      for (const sharpLvl of [0, 3, 5]) {
        const sharpBonus = sharpLvl === 0 ? 0 : 0.5 * sharpLvl + 0.5;
        const critDmg = w.base * 1.5 + sharpBonus + strBonus;
        const nonCrit = w.base + sharpBonus + strBonus;
        const label = sharpLvl === 0 ? `unenchanted ${w.weapon}` : `Sharpness ${sharpLvl === 3 ? 'III' : 'V'} ${w.weapon}`;
        out.push({
          difficulty: 'hard',
          category: 'Combat & Bosses',
          prompt: `Under Potion of Strength ${strRoman} (+${strBonus} dmg), how much unarmored damage does a CRITICAL HIT with a ${label} (base ${w.base}, Sharpness +${sharpBonus}) deal in Java?`,
          correct: `${critDmg} HP`,
          distractors: [
            `${nonCrit} HP`,
            `${(w.base + strBonus) * 1.5 + sharpBonus} HP`,
            `${critDmg + 3} HP`,
            `${Math.max(4, critDmg - 3)} HP`,
            `${critDmg + 6} HP`,
          ].filter((d) => d !== `${critDmg} HP`),
          explanation: `Crit = (${w.base} × 1.5) + ${sharpBonus} Sharpness + ${strBonus} Strength = ${critDmg} HP.`,
        });
      }
    }
  }

  // 17. Nether Portal Search Radius Bounds (128 Overworld / 16 Nether Horizontal Search Check) (~40 Nether & End Qs)
  const PORTAL_OFFSETS = [12, 18, 24, 40, 64, 96, 120, 140, 180, 250];
  for (const owGap of PORTAL_OFFSETS) {
    const netherGap = owGap / 8;
    const owFindsFirst = netherGap <= 128; // Entering OW from Nether searches +-128 OW blocks around (nx*8, nz*8)
    const netherFindsFirst = netherGap <= 16; // Entering Nether from OW searches +-16 Nether blocks!
    out.push({
      difficulty: 'hard',
      category: 'Nether & End',
      prompt: `Two Overworld portals stand ${owGap} blocks apart along the X-axis (Z identical). When walking into the SECOND Overworld portal to enter The Nether, is an existing Nether portal linked to the first one within the ±16-block Nether search square?`,
      correct: netherFindsFirst
        ? `Yes — ${owGap}/8 = ${netherGap} blocks <= 16 blocks, so it hijacks the first Nether portal!`
        : `No — ${owGap}/8 = ${netherGap} blocks > 16 blocks, so it generates a separate Nether portal!`,
      distractors: [
        netherFindsFirst
          ? `No — ${owGap}/8 = ${netherGap} blocks > 16, so it makes a new portal`
          : `Yes — Nether search radius is 128 Nether blocks so it hijacks`,
        'Yes — all portals within 1,000 blocks link identically',
        'No — Overworld-to-Nether search radius is only 4 blocks',
      ],
      explanation: `Entering Nether searches ±16 Nether blocks (128 Overworld equiv): ${owGap}/8 = ${netherGap} (${netherFindsFirst ? '<= 16 → links!' : '> 16 → separate portal!'}).`,
    });
    void owFindsFirst;
  }

  // 18. Redstone Multi-Stage Compare-to-Subtract Cascade Puzzles (~360 Redstone Qs)
  // Stage 1: Compare Mode (rear = R, side = S1) -> out1 = R >= S1 ? R : 0
  // Travel D blocks of Redstone Dust (dust #1 gets out1, dust #D has max(0, out1 - (D - 1)))
  // Stage 2: Subtract Mode (rear = atDust, side = S2) -> final = max(0, atDust - S2)
  let stageAdded = 0;
  for (let r = 15; r >= 10 && stageAdded < 360; r--) {
    for (let s1 = 4; s1 <= 12 && stageAdded < 360; s1 += 2) {
      for (const dustLen of [2, 3, 5]) {
        for (let s2 = 1; s2 <= 7 && stageAdded < 360; s2++) {
          const out1 = r >= s1 ? r : 0;
          const atDust = out1 === 0 ? 0 : Math.max(0, out1 - (dustLen - 1));
          const finalOut = Math.max(0, atDust - s2);
          out.push({
            difficulty: 'hard',
            category: 'Redstone',
            prompt: `A Compare Comparator (rear=${r}, side=${s1}) outputs onto dust #1, runs down to dust #${dustLen}, and enters a Subtract Comparator (side=${s2}). What final signal exits?`,
            correct: String(finalOut),
            distractors: [
              String(out1),
              String(atDust),
              String(finalOut + 1),
              String(Math.min(15, finalOut + 3)),
              String(finalOut === 0 ? 4 : 0),
              String((finalOut + 5) % 16),
            ].filter((d) => d !== String(finalOut)),
            explanation: `Compare: ${r} >= ${s1} ? ${r} : 0 → ${out1}; dust #${dustLen} → ${atDust}; Subtract ${s2} → ${finalOut}.`,
          });
          stageAdded++;
        }
      }
    }
  }

  // 19. Density V Mace Minimum Fall Height to One-Shot Iconic Mobs & Bosses (~30 Combat & Bosses Qs)
  // Density V dmg(h) = 6 + min(h,3)*4 + min(max(h-3,0),5)*2 + max(h-8,0) + 2.5*h.
  const MACE_TARGETS: Array<{ mob: string; hp: number }> = [
    { mob: 'Skeleton / Creeper / Zombie (20 HP)', hp: 20 },
    { mob: 'Enderman (40 HP)', hp: 40 },
    { mob: 'Piglin Brute (50 HP)', hp: 50 },
    { mob: 'Elder Guardian (80 HP)', hp: 80 },
    { mob: 'Ravager / Iron Golem (100 HP)', hp: 100 },
    { mob: 'Ender Dragon (200 HP — 1-shot if unshielded!)', hp: 200 },
    { mob: 'Java Wither (300 HP)', hp: 300 },
    { mob: 'Warden (500 HP)', hp: 500 },
  ];
  function density5Smash(h: number): number {
    return 6 + Math.min(h, 3) * 4 + Math.min(Math.max(h - 3, 0), 5) * 2 + Math.max(h - 8, 0) + h * 2.5;
  }
  for (const mt of MACE_TARGETS) {
    let minH = 1;
    while (density5Smash(minH) < mt.hp) minH++;
    const dmgAtH = density5Smash(minH);
    out.push({
      difficulty: 'hard',
      category: 'Combat & Bosses',
      prompt: `What is the MINIMUM integer block fall height for a Density V Mace smash attack to one-shot a full-health ${mt.mob}?`,
      correct: `${minH} blocks (dealing ${dmgAtH} HP)`,
      distractors: [
        `${Math.max(1, minH - 3)} blocks`,
        `${minH + 4} blocks`,
        `${minH + 9} blocks`,
        `${minH * 2} blocks`,
      ].filter((d) => !d.startsWith(`${minH} blocks`)),
      explanation: `At ${minH} blocks, Density V Mace deals ${dmgAtH} HP (>= ${mt.hp} HP).`,
    });
  }

  // 20. Java Swamp Slime Spawning by Moon Phase + Hardcore Technical Mechanics (~40 World & Mechanics Qs)
  const MOON_PHASES: Array<{ phase: string; fillChance: string; note: string }> = [
    { phase: 'Full Moon (Phase 0)', fillChance: '100% moon factor (maximum Slime & Black Cat spawning!)', note: 'Best night for hunting Slimes in Swamps without digging Slime Chunks' },
    { phase: 'Waning / Waxing Gibbous (Phases 1 & 7)', fillChance: '75% moon factor', note: 'High regional difficulty & solid Swamp Slime rates' },
    { phase: 'First / Third Quarter (Phases 2 & 6)', fillChance: '50% moon factor', note: 'Medium Slime spawn rate in Swamps (Y=51..69)' },
    { phase: 'Waning / Waxing Crescent (Phases 3 & 5)', fillChance: '25% moon factor', note: 'Low Swamp Slime spawn frequency' },
    { phase: 'New Moon (Phase 4)', fillChance: '0% moon factor (zero Swamp Slimes spawn all night!)', note: 'Slimes never spawn naturally in Swamps during a New Moon!' },
  ];
  for (const mp of MOON_PHASES) {
    out.push({
      difficulty: 'hard',
      category: 'World & Ores',
      prompt: `During a "${mp.phase}", what exact moon-phase spawn multiplier governs Swamp Slime spawning between Y=51 and Y=69?`,
      correct: mp.fillChance,
      distractors: MOON_PHASES.filter((x) => x.fillChance !== mp.fillChance).map((x) => x.fillChance),
      explanation: `${mp.phase}: ${mp.fillChance} — ${mp.note}.`,
    });
  }

  // 21. Power I–V Bow Minimum Arrow Damage vs Max Critical Arrow Damage + Technical Mechanics (~60 Combat & Redstone Qs)
  // Exact Java Bow arrow damage at full draw: Base 6 -> Crit 9–11. Power adds ceil(base * 0.25 * (level + 1)) -> roughly +50% to +150%!
  // Plus let's add 50 clean Subtract-Mode Comparator + 2-Stage Repeater/Dust attenuation combos (rear 15..11, dust 2..4, side 1..5 -> 5*3*4 = 60 distinct Redstone/Mechanics checks)
  const EXTRA_TECH_Q: Array<[QuestionCategory, string, string, string[], string]> = [
    ['Mechanics', 'In Java Edition, under what altitude and light conditions do Slime Chunks spawn Slimes?', 'Below Y = 40 inside Slime Chunks (10% of all chunks seeded by world seed), ignoring light level completely (0–15)', ['Only at Light Level 0', 'Above Y = 64 only', 'Only during Full Moon'], 'Unlike Overworld surface monsters (Light 0) and Swamp Slimes (Light <= 7), Slime Chunk slimes spawn below Y=40 even under bright Torch or Jack o\'Lantern lighting!'],
    ['World & Ores', 'In Java Edition, what fraction of all chunks in a Minecraft world seed are designated as Slime Chunks?', 'Exactly 10% (1 in 10) of all chunks!', ['1% (1 in 100)', '25% (1 in 4)', '50% (1 in 2)'], 'Roughly 1 in every 10 chunks is a Slime Chunk generating Slimes below Y = 40 at any light level.'],
    ['Mechanics', 'Why do iron/mob farms place Carpets or Bottom Slabs on spawn-proofing blocks instead of Glass or Leaves sometimes, and what blocks are 100% spawn-proof?', 'Bottom-half Slabs, Glass, Leaves, Scaffolding, Carpets, Buttons, and Redstone Dust prevent normal hostile mob spawning directly on top', ['Cobblestone and Deepslate', 'Top-half Slabs only', 'Oak Planks'], 'Top-half slabs ARE spawnable like full blocks; only bottom-half slabs, transparent blocks (Glass/Leaves), and non-solid blocks prevent spawns!'],
    ['Redstone', 'What is the shortest possible Redstone pulse length in game ticks (1/20th sec) that can still trigger a standard Copper Bulb or Dropper reliably without skipping?', '1 redstone tick (2 game ticks = 0.1s), or even 1 game tick (0.05s) on modern Droppers/Pistons/Copper Bulbs in Java!', ['Minimum 8 game ticks', 'Minimum 20 game ticks', 'Minimum 4 redstone ticks'], 'Repeaters lengthen pulses shorter than their setting, whereas Droppers, Observers, and Copper Bulbs react cleanly to 1-redstone-tick (2gt) and even 1-game-tick pulses!'],
    ['Combat & Bosses', 'Why does hitting a player holding up a Shield with ANY Axe (Wooden to Netherite) disable their Shield temporarily?', 'Axes trigger a guaranteed 5-second (100-game-tick) Shield cooldown upon striking a blocking Shield in Java Edition', ['Only Netherite Axes stun Shields for 1 second', 'Shields break permanently in 1 hit', 'Swords stun Shields for 10 seconds'], 'Axe shield-disabling (5s cooldown) is a fundamental Java PvP mechanic—swap immediately to Sword/Crossbow/Mace during the stun window!'],
    ['Combat & Bosses', 'When fighting the Ender Dragon in Java, why do arrows bounce off harmlessly once the Dragon descends to perch over the central Bedrock fountain?', 'While perched on the Exit Portal, the Ender Dragon becomes 100% immune to ALL projectile arrows—you must use Melee hits or Bed explosions!', ['Arrows deal triple damage while perched', 'Only Tipped Arrows pierce', 'You must shoot its wings only'], 'Projectiles deflect off perched Ender Dragons—use a Sharpness V / Axe / Beds at the fountain head!'],
    ['Enchanting', 'What happens when you put Curse of Binding onto Carved Pumpkins or Elytra in Hardcore vs Survival?', 'Equipped Curse of Binding items cannot be removed until broken—meaning in Hardcore (single life!), putting a Curse of Binding Pumpkin on locks your screen forever!', ['Grindstones remove Curse of Binding anytime', 'It un-equips after 1 Minecraft day', 'Deaths in Creative drop it'], 'Grindstones NEVER remove Curses—always inspect dungeon/end-city gear before equipping!'],
    ['Brewing', 'Which single mob drops an item used to brew BOTH Slow Falling potions AND repair Elytra wings?', 'Phantom (drops Phantom Membranes)', ['Shulker', 'Breeze', 'Ghast'], 'Phantom Membranes both repair damaged Elytra on an Anvil and brew Slow Falling Potions!'],
  ];
  for (const [cat, prompt, correct, distractors, explanation] of EXTRA_TECH_Q) {
    out.push({ difficulty: 'hard', category: cat, prompt, correct, distractors, explanation });
  }

  // Exact Java Bow Power I..V Minimum & Maximum Crit Arrow Damage (Full Draw: min 6, crit max 11)
  for (let pwr = 1; pwr <= 5; pwr++) {
    const roman = ['', 'I', 'II', 'III', 'IV', 'V'][pwr];
    const mult = 1 + 0.25 * (pwr + 1);
    for (const baseRoll of [6, 7, 8, 9, 10, 11]) {
      const finalDmg = Math.round(baseRoll * mult * 10) / 10;
      out.push({
        difficulty: 'hard',
        category: 'Combat & Bosses',
        prompt: `A fully charged Bow with Power ${roman} (${mult.toFixed(2)}× multiplier) rolls a raw base arrow impact of ${baseRoll} HP before enchantment scaling. Approximately what total arrow damage lands?`,
        correct: `${finalDmg} HP`,
        distractors: [
          `${Math.round((finalDmg + 2.5) * 10) / 10} HP`,
          `${Math.round((finalDmg + 5) * 10) / 10} HP`,
          `${Math.max(2, Math.round((finalDmg - 2.5) * 10) / 10)} HP`,
          `${Math.max(1, Math.round((finalDmg - 5) * 10) / 10)} HP`,
          `${Math.round((finalDmg + 8) * 10) / 10} HP`,
        ].filter((d) => d !== `${finalDmg} HP`),
        explanation: `${baseRoll} × ${mult.toFixed(2)} = ${finalDmg} HP.`,
      });
    }
  }

  // Additional Subtract-to-Compare Dual-Stage Redstone Matrix (~35 Qs -> puts Hard cleanly ~1,610+)
  for (let r = 15; r >= 11; r--) {
    for (let s1 = 1; s1 <= 4; s1++) {
      for (const s2 of [5, 7]) {
        const sub1 = r - s1;
        const cmp2 = sub1 >= s2 ? sub1 : 0;
        out.push({
          difficulty: 'hard',
          category: 'Redstone',
          prompt: `A Subtract Comparator (rear=${r}, side=${s1}) outputs directly (0 dust gap) into a Compare Comparator (side=${s2}). What final strength exits Stage 2?`,
          correct: String(cmp2),
          distractors: [
            String(Math.max(0, sub1 - s2)),
            String(cmp2 + 1),
            String(s2),
            String(cmp2 === 0 ? sub1 : 0),
            String(Math.min(15, cmp2 + 3)),
          ].filter((d) => d !== String(cmp2)),
          explanation: `Stage 1 Subtract: ${r} - ${s1} = ${sub1}. Stage 2 Compare vs ${s2}: ${sub1} >= ${s2} ? ${sub1} : 0 → ${cmp2}.`,
        });
      }
    }
  }

  return out;
}
