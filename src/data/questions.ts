import type { Difficulty, QuizQuestion } from '../types/game';

export interface ModeMeta {
  id: Difficulty;
  title: string;
  badgeLabel: string;
  summary: string;
  warningHeadline: string;
  warningBody: string;
  proceedLabel: string;
  accentColor: 'amber' | 'sky' | 'rose';
}

export const MODE_QUESTION_COUNTS: Record<Difficulty, number> = {
  easy: 16667,
  normal: 16667,
  hard: 16666,
};

export const MODE_METADATA: Record<Difficulty, ModeMeta> = {
  easy: {
    id: 'easy',
    title: 'Easy Mode',
    badgeLabel: 'Noob Sanctuary',
    summary:
      'Strictly for total beginners who know nothing yet. Real Minecraft pros should feel embarrassed clicking this.',
    warningHeadline: 'Noob Sanctuary — Are You Really Choosing This?',
    warningBody:
      'This mode is made strictly for clueless noobs who do not know anything about Minecraft. If you consider yourself a pro and still pick Easy, you should feel embarrassed—switch to Normal for pros or Hard for true masters.',
    proceedLabel: 'I Admit I Am a Noob — Enter Easy',
    accentColor: 'amber',
  },
  normal: {
    id: 'normal',
    title: 'Normal Mode',
    badgeLabel: 'Pro Arena',
    summary:
      'Made for true Minecraft pros—enchanting, Netherite smithing, potions, villagers, and solid survival tactics.',
    warningHeadline: 'Pro Arena — For Skilled Minecraft Players',
    warningBody:
      'This mode is built for pros who know their enchanting tables, potion brewing, Netherite upgrades, and survival strategy. Respectable difficulty with real rewards.',
    proceedLabel: 'Enter Normal Mode',
    accentColor: 'sky',
  },
  hard: {
    id: 'hard',
    title: 'Hard Mode',
    badgeLabel: 'Hardcore & Redstone',
    summary:
      'Brutal Minecraft mastery across bosses, ore Y-levels, anvil math, game-tick mechanics, and Redstone engineering.',
    warningHeadline: 'Hardcore Arena — Legends & Engineers Only',
    warningBody:
      'Engineered for hardcore veterans. Expect unforgiving questions covering boss HP, ore generation Y-levels, combat math, game-tick timings, and deep Redstone comparator logic.',
    proceedLabel: 'Enter Hard Mode',
    accentColor: 'rose',
  },
};

let cachedQuestionBank: QuizQuestion[] | null = null;
let pendingQuestionBankPromise: Promise<QuizQuestion[]> | null = null;

export async function loadQuestionBank(): Promise<QuizQuestion[]> {
  if (cachedQuestionBank) return cachedQuestionBank;
  if (!pendingQuestionBankPromise) {
    pendingQuestionBankPromise = import('./questionBankBuilder')
      .then((mod) => {
        cachedQuestionBank = mod.buildFullQuestionBank();
        return cachedQuestionBank;
      })
      .catch((err) => {
        pendingQuestionBankPromise = null;
        throw err;
      });
  }
  return pendingQuestionBankPromise;
}
