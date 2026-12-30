import type {
  AnswerOutcome,
  Difficulty,
  LeaderboardEntry,
  PlayerProfile,
  QuizQuestion,
  SpeedTier,
} from '../types/game';

export const MIN_IQ = 70;
export const MAX_IQ = 100000;
export const BASE_IQ = 100;
export const MAX_ANSWERED_HISTORY = 200;
export const ACCOUNT_DELETION_GRACE_MS = 7 * 24 * 60 * 60 * 1000;

export type AccountDeletionState = 'active' | 'pending_restore' | 'expired';

export interface TimeThresholdProfile {
  rushedSec: number;
  fastSec: number;
  steadySec: number;
  normalSec: number;
  slowSec: number;
}

export const MODE_TIME_PROFILES: Record<Difficulty, TimeThresholdProfile> = {
  easy: { rushedSec: 1.5, fastSec: 5, steadySec: 10, normalSec: 18, slowSec: 28 },
  normal: { rushedSec: 1.8, fastSec: 6, steadySec: 14, normalSec: 24, slowSec: 35 },
  hard: { rushedSec: 2, fastSec: 8, steadySec: 18, normalSec: 30, slowSec: 45 },
};

export interface LiveSpeedZone {
  tier: Exclude<SpeedTier, 'rushed'>;
  label: string;
  previewCorrectDelta: number;
  previewWrongDelta: number;
  tone: 'emerald' | 'sky' | 'amber' | 'orange' | 'rose';
}

export function getLiveSpeedZone(difficulty: Difficulty, elapsedSec: number): LiveSpeedZone {
  const t = MODE_TIME_PROFILES[difficulty];
  if (elapsedSec <= t.fastSec) {
    return {
      tier: 'fast',
      label: 'Fast',
      previewCorrectDelta: difficulty === 'easy' ? 3 : difficulty === 'normal' ? 5 : 10,
      previewWrongDelta: difficulty === 'easy' ? -2 : difficulty === 'normal' ? -3 : -3,
      tone: 'emerald',
    };
  }
  if (elapsedSec <= t.steadySec) {
    return {
      tier: 'steady',
      label: 'Steady',
      previewCorrectDelta: difficulty === 'easy' ? 2 : difficulty === 'normal' ? 3 : 7,
      previewWrongDelta: difficulty === 'easy' ? -2 : difficulty === 'normal' ? -3 : -3,
      tone: 'sky',
    };
  }
  if (elapsedSec <= t.normalSec) {
    return {
      tier: 'normal',
      label: 'Normal Pace',
      previewCorrectDelta: difficulty === 'easy' ? 1 : difficulty === 'normal' ? 2 : 4,
      previewWrongDelta: difficulty === 'easy' ? -2 : difficulty === 'normal' ? -3 : -4,
      tone: 'amber',
    };
  }
  if (elapsedSec <= t.slowSec) {
    return {
      tier: 'slow',
      label: 'Slow',
      previewCorrectDelta: difficulty === 'easy' ? 0 : difficulty === 'normal' ? 0 : 1,
      previewWrongDelta: difficulty === 'easy' ? -3 : difficulty === 'normal' ? -4 : -5,
      tone: 'orange',
    };
  }
  return {
    tier: 'very_slow',
    label: 'Very Slow',
    previewCorrectDelta: -1,
    previewWrongDelta: difficulty === 'easy' ? -4 : difficulty === 'normal' ? -5 : -6,
    tone: 'rose',
  };
}

export function computeDeletionDeadlineMs(nowMs = Date.now()): number {
  return Math.round(nowMs) + ACCOUNT_DELETION_GRACE_MS;
}

export function evaluateAccountDeletionState(
  scheduledDeletionAt: number | undefined | null,
  nowMs = Date.now()
): { state: AccountDeletionState; remainingMs: number } {
  if (!scheduledDeletionAt || scheduledDeletionAt <= 0) {
    return { state: 'active', remainingMs: 0 };
  }
  const remainingMs = scheduledDeletionAt - nowMs;
  if (remainingMs <= 0) {
    return { state: 'expired', remainingMs: 0 };
  }
  return { state: 'pending_restore', remainingMs };
}

export function formatDeletionRemaining(remainingMs: number): string {
  const clamped = Math.max(0, remainingMs);
  const totalMinutes = Math.ceil(clamped / 60000);
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${Math.max(1, minutes)}m`;
}

export function getIqRankTitle(iq: number): string {
  if (iq >= 1000) return 'Minecraft Deity';
  if (iq >= 600) return 'Command Block Legend';
  if (iq >= 400) return 'End Dragon Sovereign';
  if (iq >= 300) return 'Bedrock Architect';
  if (iq >= 220) return 'Mythic Redstone Sage';
  if (iq >= 180) return 'Redstone Grandmaster';
  if (iq >= 150) return 'Netherite Scholar';
  if (iq >= 125) return 'Diamond Strategist';
  if (iq >= 105) return 'Iron Architect';
  if (iq >= 90) return 'Stone Crafter';
  return 'Dirt Block Thinker';
}

export interface CalculateAnswerInput {
  currentIq: number;
  currentPoints: number;
  currentStreak: number;
  bestStreak: number;
  difficulty: Difficulty;
  isCorrect: boolean;
  responseTimeMs: number;
}

function formatSignedIq(val: number): string {
  return val > 0 ? `+${val} IQ` : `${val} IQ`;
}

export function calculateAnswerOutcome(input: CalculateAnswerInput): AnswerOutcome {
  const {
    currentIq,
    currentPoints,
    currentStreak,
    bestStreak,
    difficulty,
    isCorrect,
    responseTimeMs,
  } = input;

  const safeMs = Math.max(0, Number.isFinite(responseTimeMs) ? responseTimeMs : 0);
  const responseTimeSec = Math.round(safeMs / 100) / 10;
  const thresholds = MODE_TIME_PROFILES[difficulty];
  const modeLabel = difficulty === 'easy' ? 'Easy' : difficulty === 'normal' ? 'Normal' : 'Hard';

  let iqDelta = 0;
  let timeTier: SpeedTier = 'normal';
  let timeTierLabel = 'Normal Pace';
  let timeFeedback = '';
  let streakBonus = 0;

  if (isCorrect) {
    if (responseTimeSec <= thresholds.fastSec) {
      timeTier = 'fast';
      timeTierLabel = 'Fast Think';
      if (difficulty === 'easy') {
        iqDelta = 3;
      } else if (difficulty === 'normal') {
        streakBonus = currentStreak >= 2 ? 1 : 0;
        iqDelta = 5 + streakBonus;
      } else {
        streakBonus = currentStreak >= 1 ? 2 : 0;
        iqDelta = 10 + streakBonus;
      }
      timeFeedback = `Fast correct answer in ${responseTimeSec.toFixed(1)}s (≤ ${thresholds.fastSec}s target) earned full speed bonus${streakBonus > 0 ? ` +${streakBonus} streak` : ''}.`;
    } else if (responseTimeSec <= thresholds.steadySec) {
      timeTier = 'steady';
      timeTierLabel = 'Steady Pace';
      if (difficulty === 'easy') {
        iqDelta = 2;
      } else if (difficulty === 'normal') {
        streakBonus = currentStreak >= 2 ? 1 : 0;
        iqDelta = 3 + streakBonus;
      } else {
        streakBonus = currentStreak >= 1 ? 2 : 0;
        iqDelta = 7 + streakBonus;
      }
      timeFeedback = `Solid thinking time (${responseTimeSec.toFixed(1)}s on ${modeLabel}). Answer within ${thresholds.fastSec}s for maximum IQ gain${streakBonus > 0 ? ` (+${streakBonus} streak bonus included)` : ''}.`;
    } else if (responseTimeSec <= thresholds.normalSec) {
      timeTier = 'normal';
      timeTierLabel = 'Normal Pace';
      if (difficulty === 'easy') {
        iqDelta = 1;
      } else if (difficulty === 'normal') {
        iqDelta = 2;
      } else {
        streakBonus = currentStreak >= 2 ? 1 : 0;
        iqDelta = 4 + streakBonus;
      }
      timeFeedback = `Correct in ${responseTimeSec.toFixed(1)}s. You gained ${formatSignedIq(iqDelta)} — thinking faster boosts your IQ more.`;
    } else if (responseTimeSec <= thresholds.slowSec) {
      timeTier = 'slow';
      timeTierLabel = 'Slow Think';
      iqDelta = difficulty === 'hard' ? 1 : 0;
      timeFeedback =
        iqDelta > 0
          ? `Slow correct answer (${responseTimeSec.toFixed(1)}s). Because this was ${modeLabel}, you still earned +1 IQ.`
          : `Too slow (${responseTimeSec.toFixed(1)}s > ${thresholds.normalSec}s on ${modeLabel}). Correct answer gave 0 IQ — answer faster to climb.`;
    } else {
      timeTier = 'very_slow';
      timeTierLabel = 'Very Slow';
      iqDelta = -1;
      timeFeedback = `Very slow answer (${responseTimeSec.toFixed(1)}s > ${thresholds.slowSec}s on ${modeLabel}). Even though you were correct, taking too long reduced your IQ by 1.`;
    }
  } else {
    if (responseTimeSec < thresholds.rushedSec) {
      timeTier = 'rushed';
      timeTierLabel = 'Rushed Guess';
      iqDelta = difficulty === 'easy' ? -3 : difficulty === 'normal' ? -4 : -5;
      timeFeedback = `Rushed wrong answer in ${responseTimeSec.toFixed(1)}s (< ${thresholds.rushedSec}s). Slow down and think carefully to avoid the rush penalty.`;
    } else if (responseTimeSec <= thresholds.normalSec) {
      timeTier = 'normal';
      timeTierLabel = 'Normal Pace';
      iqDelta = difficulty === 'easy' ? -2 : -3;
      timeFeedback = `Wrong answer in ${responseTimeSec.toFixed(1)}s on ${modeLabel}. Your IQ dropped by ${Math.abs(iqDelta)}.`;
    } else if (responseTimeSec <= thresholds.slowSec) {
      timeTier = 'slow';
      timeTierLabel = 'Slow Wrong';
      iqDelta = difficulty === 'easy' ? -3 : difficulty === 'normal' ? -4 : -5;
      timeFeedback = `Wrong after ${responseTimeSec.toFixed(1)}s of thinking. Slow wrong answers carry a bigger hesitation penalty (${formatSignedIq(iqDelta)}).`;
    } else {
      timeTier = 'very_slow';
      timeTierLabel = 'Very Slow Wrong';
      iqDelta = difficulty === 'easy' ? -4 : difficulty === 'normal' ? -5 : -6;
      timeFeedback = `Wrong after taking ${responseTimeSec.toFixed(1)}s (> ${thresholds.slowSec}s). Long hesitation plus a miss dropped your IQ by ${Math.abs(iqDelta)}.`;
    }
  }

  const unclampedNext = Math.round(currentIq + iqDelta);
  const nextIq = Math.max(MIN_IQ, Math.min(MAX_IQ, unclampedNext));
  const actualIqDelta = nextIq - currentIq;

  let iqCappedNotice: string | null = null;
  if (unclampedNext < MIN_IQ) {
    iqCappedNotice = `IQ Level cannot drop below ${MIN_IQ}.`;
  } else if (unclampedNext > MAX_IQ) {
    iqCappedNotice = `You reached the maximum tracked IQ Level (${MAX_IQ.toLocaleString()}).`;
  }

  const iqBreakdown = `${isCorrect ? 'Correct' : 'Wrong'} · ${responseTimeSec.toFixed(1)}s (${timeTierLabel}) → ${formatSignedIq(actualIqDelta)}`;

  const pointsDelta = isCorrect ? 1 : 0;
  const nextPoints = currentPoints + pointsDelta;
  const nextStreak = isCorrect ? currentStreak + 1 : 0;
  const nextBestStreak = Math.max(bestStreak, nextStreak);

  return {
    isCorrect,
    nextIq,
    iqDelta: actualIqDelta,
    nextPoints,
    pointsDelta,
    nextStreak,
    nextBestStreak,
    rankTitle: getIqRankTitle(nextIq),
    iqCappedNotice,
    responseTimeSec,
    timeTier,
    timeTierLabel,
    timeFeedback,
    iqBreakdown,
  };
}

export function getModeProgress(profile: PlayerProfile, difficulty: Difficulty): number {
  if (difficulty === 'easy') return profile.easyProgress;
  if (difficulty === 'normal') return profile.normalProgress;
  return profile.hardProgress;
}

export function withIncrementedModeProgress(
  profile: PlayerProfile,
  difficulty: Difficulty,
  step = 1
): PlayerProfile {
  if (difficulty === 'easy') {
    return { ...profile, easyProgress: Math.min(100000, profile.easyProgress + step) };
  }
  if (difficulty === 'normal') {
    return { ...profile, normalProgress: Math.min(100000, profile.normalProgress + step) };
  }
  return { ...profile, hardProgress: Math.min(100000, profile.hardProgress + step) };
}

/**
 * Selects a round of `count` questions starting cleanly from the player's saved
 * per-mode progress cursor. Because the cursor advances as each question is
 * revealed (and stays advanced if exited mid-game), players resume right after
 * their last reached position and never see an abandoned question again.
 */
export function selectRoundQuestionsFromCursor(
  bank: QuizQuestion[],
  difficulty: Difficulty,
  cursor: number,
  count = 5
): QuizQuestion[] {
  const pool = bank.filter((q) => q.difficulty === difficulty);
  if (pool.length === 0) return [];

  const start = Math.max(0, Math.floor(cursor)) % pool.length;
  const picked: QuizQuestion[] = [];
  for (let i = 0; i < Math.min(count, pool.length); i++) {
    picked.push(pool[(start + i) % pool.length]);
  }
  return picked;
}

export function sortLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.iqLevel !== a.iqLevel) return b.iqLevel - a.iqLevel;
    if (b.points !== a.points) return b.points - a.points;
    if (b.hardCorrect !== a.hardCorrect) return b.hardCorrect - a.hardCorrect;
    return a.displayName.localeCompare(b.displayName);
  });
}

export function getPlayerPosition(entries: LeaderboardEntry[], uid: string): number | null {
  const sorted = sortLeaderboard(entries);
  const index = sorted.findIndex((entry) => entry.uid === uid);
  return index === -1 ? null : index + 1;
}

export function clampString(value: string, maxLen: number, fallback: string): string {
  const trimmed = (value || '').trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

export function sanitizePlayerProfileForWrite(profile: PlayerProfile): PlayerProfile {
  return {
    uid: clampString(profile.uid, 128, 'unknown'),
    email: clampString(profile.email, 254, 'player@craftiq.local'),
    displayName: clampString(profile.displayName, 80, 'Crafter'),
    photoURL: (profile.photoURL || '').slice(0, 500),
    iqLevel: Math.max(MIN_IQ, Math.min(MAX_IQ, Math.round(profile.iqLevel))),
    points: Math.max(0, Math.min(100000, Math.round(profile.points))),
    totalAnswered: Math.max(0, Math.min(100000, Math.round(profile.totalAnswered))),
    easyCorrect: Math.max(0, Math.min(100000, Math.round(profile.easyCorrect))),
    normalCorrect: Math.max(0, Math.min(100000, Math.round(profile.normalCorrect))),
    hardCorrect: Math.max(0, Math.min(100000, Math.round(profile.hardCorrect))),
    easyProgress: Math.max(0, Math.min(100000, Math.round(profile.easyProgress || 0))),
    normalProgress: Math.max(0, Math.min(100000, Math.round(profile.normalProgress || 0))),
    hardProgress: Math.max(0, Math.min(100000, Math.round(profile.hardProgress || 0))),
    currentStreak: Math.max(0, Math.min(10000, Math.round(profile.currentStreak))),
    bestStreak: Math.max(0, Math.min(10000, Math.round(profile.bestStreak))),
    answeredIds: profile.answeredIds
      .filter((id) => typeof id === 'string' && id.length > 0 && id.length <= 64)
      .slice(-MAX_ANSWERED_HISTORY),
    scheduledDeletionAt: Math.max(
      0,
      Math.min(9999999999999, Math.round(profile.scheduledDeletionAt || 0))
    ),
  };
}

export function sanitizeLeaderboardEntry(profile: PlayerProfile): LeaderboardEntry {
  const clean = sanitizePlayerProfileForWrite(profile);
  return {
    uid: clean.uid,
    displayName: clean.displayName,
    photoURL: clean.photoURL,
    iqLevel: clean.iqLevel,
    points: clean.points,
    totalAnswered: clean.totalAnswered,
    hardCorrect: clean.hardCorrect,
    bestStreak: clean.bestStreak,
    rankTitle: clampString(getIqRankTitle(clean.iqLevel), 60, 'Stone Crafter'),
  };
}
