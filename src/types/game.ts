export type Difficulty = 'easy' | 'normal' | 'hard';

export type QuestionCategory =
  | 'Basics'
  | 'Crafting'
  | 'Mobs'
  | 'Survival'
  | 'Enchanting'
  | 'Brewing'
  | 'Nether & End'
  | 'Villagers'
  | 'Redstone'
  | 'Combat & Bosses'
  | 'World & Ores'
  | 'Mechanics';

export interface QuizQuestion {
  id: string;
  difficulty: Difficulty;
  category: QuestionCategory;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface PlayerProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  iqLevel: number;
  points: number;
  totalAnswered: number;
  easyCorrect: number;
  normalCorrect: number;
  hardCorrect: number;
  easyProgress: number;
  normalProgress: number;
  hardProgress: number;
  currentStreak: number;
  bestStreak: number;
  answeredIds: string[];
  scheduledDeletionAt?: number;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  photoURL: string;
  iqLevel: number;
  points: number;
  totalAnswered: number;
  hardCorrect: number;
  bestStreak: number;
  rankTitle: string;
}

export type GameScreen = 'title' | 'hub' | 'playing' | 'gameover';
export type ThemeMode = 'dark' | 'light';

export type SpeedTier = 'fast' | 'steady' | 'normal' | 'slow' | 'very_slow' | 'rushed';

export interface AnswerOutcome {
  isCorrect: boolean;
  nextIq: number;
  iqDelta: number;
  nextPoints: number;
  pointsDelta: number;
  nextStreak: number;
  nextBestStreak: number;
  rankTitle: string;
  iqCappedNotice: string | null;
  responseTimeSec: number;
  timeTier: SpeedTier;
  timeTierLabel: string;
  timeFeedback: string;
  iqBreakdown: string;
}

export interface RoundSummary {
  difficulty: Difficulty;
  questionsTotal: number;
  correctCount: number;
  iqBefore: number;
  iqAfter: number;
  pointsEarned: number;
  bestRoundStreak: number;
}
