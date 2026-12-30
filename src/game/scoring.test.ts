import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFullQuestionBank } from '../data/questionBankBuilder';
const QUESTION_BANK = buildFullQuestionBank();
import {
  ACCOUNT_DELETION_GRACE_MS,
  BASE_IQ,
  MAX_ANSWERED_HISTORY,
  MAX_IQ,
  MIN_IQ,
  calculateAnswerOutcome,
  computeDeletionDeadlineMs,
  evaluateAccountDeletionState,
  formatDeletionRemaining,
  getIqRankTitle,
  getLiveSpeedZone,
  getModeProgress,
  getPlayerPosition,
  sanitizeLeaderboardEntry,
  sanitizePlayerProfileForWrite,
  selectRoundQuestionsFromCursor,
  sortLeaderboard,
  withIncrementedModeProgress,
} from './scoring';
import type { PlayerProfile } from '../types/game';

test('points increment strictly by +1 on correct answers and +0 on wrong answers', () => {
  const correct = calculateAnswerOutcome({
    currentIq: BASE_IQ,
    currentPoints: 12,
    currentStreak: 0,
    bestStreak: 3,
    difficulty: 'hard',
    isCorrect: true,
    responseTimeMs: 4000,
  });
  assert.equal(correct.pointsDelta, 1);
  assert.equal(correct.nextPoints, 13);

  const wrong = calculateAnswerOutcome({
    currentIq: BASE_IQ,
    currentPoints: 13,
    currentStreak: 2,
    bestStreak: 3,
    difficulty: 'hard',
    isCorrect: false,
    responseTimeMs: 4000,
  });
  assert.equal(wrong.pointsDelta, 0);
  assert.equal(wrong.nextPoints, 13);
  assert.equal(wrong.nextStreak, 0);
});

test('IQ climbs past 206 and 250 with no low cap and responds to thinking time (up and down)', () => {
  // Fast correct on Hard above old 206/250 cap climbs smoothly
  const fastHard = calculateAnswerOutcome({
    currentIq: 250,
    currentPoints: 50,
    currentStreak: 2,
    bestStreak: 5,
    difficulty: 'hard',
    isCorrect: true,
    responseTimeMs: 4200,
  });
  assert.equal(fastHard.iqDelta, 12);
  assert.equal(fastHard.nextIq, 262);
  assert.equal(fastHard.timeTier, 'fast');
  assert.ok(fastHard.iqBreakdown.includes('4.2s'));
  assert.ok(fastHard.timeFeedback.length > 10);
  assert.equal(fastHard.iqCappedNotice, null);
  assert.equal(getIqRankTitle(fastHard.nextIq), 'Mythic Redstone Sage');
  assert.equal(getIqRankTitle(1050), 'Minecraft Deity');

  // Very slow correct answer reduces IQ with clear feedback
  const slowEasyCorrect = calculateAnswerOutcome({
    currentIq: 140,
    currentPoints: 10,
    currentStreak: 1,
    bestStreak: 3,
    difficulty: 'easy',
    isCorrect: true,
    responseTimeMs: 32000,
  });
  assert.equal(slowEasyCorrect.iqDelta, -1);
  assert.equal(slowEasyCorrect.nextIq, 139);
  assert.equal(slowEasyCorrect.timeTier, 'very_slow');
  assert.ok(slowEasyCorrect.timeFeedback.toLowerCase().includes('slow'));

  // Rushed wrong answer carries extra penalty
  const rushedWrong = calculateAnswerOutcome({
    currentIq: 140,
    currentPoints: 10,
    currentStreak: 2,
    bestStreak: 3,
    difficulty: 'normal',
    isCorrect: false,
    responseTimeMs: 900,
  });
  assert.equal(rushedWrong.iqDelta, -4);
  assert.equal(rushedWrong.timeTier, 'rushed');

  // Very slow wrong answer carries largest penalty
  const verySlowWrong = calculateAnswerOutcome({
    currentIq: 140,
    currentPoints: 10,
    currentStreak: 0,
    bestStreak: 3,
    difficulty: 'hard',
    isCorrect: false,
    responseTimeMs: 50000,
  });
  assert.equal(verySlowWrong.iqDelta, -6);
  assert.equal(verySlowWrong.timeTier, 'very_slow');

  // Live speed zone preview shifts cleanly with elapsed seconds
  assert.equal(getLiveSpeedZone('easy', 3).tier, 'fast');
  assert.equal(getLiveSpeedZone('easy', 12).tier, 'normal');
  assert.equal(getLiveSpeedZone('easy', 35).previewCorrectDelta, -1);
});

test('IQ floors safely at MIN_IQ', () => {
  const floored = calculateAnswerOutcome({
    currentIq: MIN_IQ + 1,
    currentPoints: 0,
    currentStreak: 0,
    bestStreak: 0,
    difficulty: 'easy',
    isCorrect: false,
    responseTimeMs: 9000,
  });
  assert.equal(floored.nextIq, MIN_IQ);
});

test('question bank contains 50,000 verified unique questions (16,667 Easy, 16,667 Normal, 16,666 Hard), preserves Batch 1-7 IDs, and enforces formal American English', () => {
  const easy = QUESTION_BANK.filter((q) => q.difficulty === 'easy');
  const normal = QUESTION_BANK.filter((q) => q.difficulty === 'normal');
  const hard = QUESTION_BANK.filter((q) => q.difficulty === 'hard');

  assert.equal(easy.length, 16667);
  assert.equal(normal.length, 16667);
  assert.equal(hard.length, 16666);
  assert.equal(QUESTION_BANK.length, 50000);

  // Verify Batch 1..7 boundary IDs exist intact
  assert.equal(easy[0].id, 'easy-0001');
  assert.equal(easy[1499].id, 'easy-1500');
  assert.equal(easy[2999].id, 'easy-3000');
  assert.equal(easy[4499].id, 'easy-4500');
  assert.equal(easy[5999].id, 'easy-6000');
  assert.equal(easy[7666].id, 'easy-7667');
  assert.equal(easy[12666].id, 'easy-12667');
  assert.equal(easy[16666].id, 'easy-16667');
  assert.equal(normal[1499].id, 'normal-1500');
  assert.equal(normal[5999].id, 'normal-6000');
  assert.equal(normal[7666].id, 'normal-7667');
  assert.equal(normal[12666].id, 'normal-12667');
  assert.equal(normal[16666].id, 'normal-16667');
  assert.equal(hard[1499].id, 'hard-1500');
  assert.equal(hard[5999].id, 'hard-6000');
  assert.equal(hard[7665].id, 'hard-7666');
  assert.equal(hard[12665].id, 'hard-12666');
  assert.equal(hard[16665].id, 'hard-16666');

  const hardCategories = new Set(hard.map((q) => q.category));
  assert.ok(hardCategories.has('Redstone'));
  assert.ok(hardCategories.has('Combat & Bosses'));
  assert.ok(hardCategories.has('World & Ores'));
  assert.ok(hardCategories.has('Mechanics'));
  assert.ok(hardCategories.has('Enchanting'));
  const nonRedstoneHard = hard.filter((q) => q.category !== 'Redstone');
  assert.ok(nonRedstoneHard.length >= 2500);

  const britishOrConversational =
    /\b(colour|colours|grey|armour|behaviour|defence|centre|centres|oxidised|realise|optimise|customise|favourite|neighbour|flavour|metre|metres|Wait—|Wait-|Actually—|Actually Note)\b/i;
  const aBeforeVowel =
    /\ba\s+(Iron|Elder|Emerald|Armor|Axolotl|Allay|Anvil|Awkward|End|Ancient|Elytra|Ender|Evoker|Amethyst|Arrow|Enchanted|Apple|Oak|Obsidian|Ocelot|Ice|Ink|Item|Ore|Ocean|Illager)\b/gi;

  const idSet = new Set<string>();
  const promptSet = new Set<string>();
  for (const q of QUESTION_BANK) {
    assert.equal(idSet.has(q.id), false, `Duplicate ID: ${q.id}`);
    idSet.add(q.id);
    const promptKey = `${q.difficulty}:${q.prompt.toLowerCase()}`;
    assert.equal(promptSet.has(promptKey), false, `Duplicate prompt in ${q.difficulty}: ${q.prompt}`);
    promptSet.add(promptKey);
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4, `Duplicate options in ${q.id}`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);
    assert.equal(q.explanation.includes('Extended Master Archive'), false, `Fallback used on ${q.id}`);
    assert.equal(q.prompt.startsWith('How many Wooden Planks do you craft in total from '), false, `Easy fallback used on ${q.id}`);
    assert.equal(q.prompt.startsWith('How many Cobblestone blocks are inside '), false, `Normal fallback used on ${q.id}`);
    assert.equal(q.prompt.startsWith('In a 20-TPS Minecraft server, how many real-world seconds equal '), false, `Hard fallback used on ${q.id}`);
    assert.equal(q.prompt.includes('??'), false, `Malformed ?? in ${q.id}`);

    const blob = `${q.prompt} ${q.options.join(' ')} ${q.explanation}`;
    assert.equal(britishOrConversational.test(blob), false, `Non-formal wording in ${q.id}: ${q.prompt}`);
    assert.equal(aBeforeVowel.test(`${q.prompt} ${q.explanation}`), false, `Article error in ${q.id}: ${q.prompt}`);
  }
});

test('per-mode cursor resumes from saved progress and changes question if exited mid-round', () => {
  const baseProfile: PlayerProfile = {
    uid: 'u1',
    email: 'a@b.com',
    displayName: 'Steve',
    photoURL: '',
    iqLevel: 100,
    points: 0,
    totalAnswered: 0,
    easyCorrect: 0,
    normalCorrect: 0,
    hardCorrect: 0,
    easyProgress: 0,
    normalProgress: 12,
    hardProgress: 16664,
    currentStreak: 0,
    bestStreak: 0,
    answeredIds: [],
  };

  assert.equal(getModeProgress(baseProfile, 'normal'), 12);
  const round1 = selectRoundQuestionsFromCursor(QUESTION_BANK, 'normal', getModeProgress(baseProfile, 'normal'), 5);
  assert.equal(round1.length, 5);
  assert.equal(round1[0].id, 'normal-0013');

  // Player saw question normal-0013 and exited mid-game -> cursor burned by +1
  const afterExit = withIncrementedModeProgress(baseProfile, 'normal', 1);
  assert.equal(getModeProgress(afterExit, 'normal'), 13);
  const round2 = selectRoundQuestionsFromCursor(QUESTION_BANK, 'normal', getModeProgress(afterExit, 'normal'), 5);
  assert.notEqual(round2[0].id, round1[0].id);
  assert.equal(round2[0].id, 'normal-0014');

  // Wraps cleanly around 16,666 in Hard mode
  const wrapped = selectRoundQuestionsFromCursor(QUESTION_BANK, 'hard', getModeProgress(baseProfile, 'hard'), 5);
  assert.equal(wrapped.length, 5);
  assert.equal(wrapped[0].id, 'hard-16665');
  assert.equal(wrapped[1].id, 'hard-16666');
  assert.equal(wrapped[2].id, 'hard-0001');
});

test('leaderboard sorts by IQ Level then Points and reports exact player position', () => {
  const entries = [
    {
      uid: 'u1',
      displayName: 'Alex',
      photoURL: '',
      iqLevel: 120,
      points: 18,
      totalAnswered: 20,
      hardCorrect: 2,
      bestStreak: 4,
      rankTitle: getIqRankTitle(120),
    },
    {
      uid: 'u2',
      displayName: 'RedstoneWiz',
      photoURL: '',
      iqLevel: 148,
      points: 14,
      totalAnswered: 15,
      hardCorrect: 9,
      bestStreak: 7,
      rankTitle: getIqRankTitle(148),
    },
    {
      uid: 'u3',
      displayName: 'Steve',
      photoURL: '',
      iqLevel: 120,
      points: 25,
      totalAnswered: 30,
      hardCorrect: 4,
      bestStreak: 6,
      rankTitle: getIqRankTitle(120),
    },
  ];

  const sorted = sortLeaderboard(entries);
  assert.equal(sorted[0].uid, 'u2');
  assert.equal(sorted[1].uid, 'u3');
  assert.equal(sorted[2].uid, 'u1');
  assert.equal(getPlayerPosition(entries, 'u3'), 2);
  assert.equal(getPlayerPosition(entries, 'missing'), null);
});

test('sanitization enforces blueprint volumetric limits and strips PII from leaderboard', () => {
  const oversizedIds = Array.from({ length: 250 }, (_, i) => `q-${i}`);
  const clean = sanitizePlayerProfileForWrite({
    uid: 'user-1',
    email: 'steve@example.com',
    displayName: 'A'.repeat(120),
    photoURL: '',
    iqLevel: 999999,
    points: -5,
    totalAnswered: 10,
    easyCorrect: 2,
    normalCorrect: 3,
    hardCorrect: 5,
    easyProgress: 4,
    normalProgress: 9,
    hardProgress: 2,
    currentStreak: 1,
    bestStreak: 4,
    answeredIds: oversizedIds,
  });
  assert.equal(clean.displayName.length, 80);
  assert.equal(clean.iqLevel, MAX_IQ);
  assert.equal(clean.points, 0);
  assert.equal(clean.answeredIds.length, MAX_ANSWERED_HISTORY);

  const lb = sanitizeLeaderboardEntry(clean);
  assert.equal('email' in lb, false);
});

test('7-day soft deletion schedules future purge, restores before 7 days, and expires permanently at >= 7 days', () => {
  const t0 = 1_700_000_000_000;
  const deadline = computeDeletionDeadlineMs(t0);
  assert.equal(deadline - t0, ACCOUNT_DELETION_GRACE_MS);

  assert.equal(evaluateAccountDeletionState(0, t0).state, 'active');
  assert.equal(evaluateAccountDeletionState(undefined, t0).state, 'active');

  const sixDaysLater = t0 + 6 * 24 * 60 * 60 * 1000;
  const pending = evaluateAccountDeletionState(deadline, sixDaysLater);
  assert.equal(pending.state, 'pending_restore');
  assert.equal(pending.remainingMs, 24 * 60 * 60 * 1000);
  assert.equal(formatDeletionRemaining(pending.remainingMs), '1d 0h');

  const sevenDaysLater = t0 + ACCOUNT_DELETION_GRACE_MS;
  assert.equal(evaluateAccountDeletionState(deadline, sevenDaysLater).state, 'expired');
  assert.equal(evaluateAccountDeletionState(deadline, sevenDaysLater + 1000).state, 'expired');
});
