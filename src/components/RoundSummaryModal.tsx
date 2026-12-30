import { Award, RotateCcw, Swords, Trophy } from 'lucide-react';
import { MODE_METADATA } from '../data/questions';
import type { RoundSummary } from '../types/game';

interface RoundSummaryModalProps {
  summary: RoundSummary;
  playerRank: number | null;
  totalPoints: number;
  onPlayAgain: () => void;
  onChooseMode: () => void;
  onOpenLeaderboard: () => void;
}

export function RoundSummaryModal({
  summary,
  playerRank,
  totalPoints,
  onPlayAgain,
  onChooseMode,
  onOpenLeaderboard,
}: RoundSummaryModalProps) {
  const meta = MODE_METADATA[summary.difficulty];
  const iqChange = summary.iqAfter - summary.iqBefore;
  const accuracyPct = Math.round((summary.correctCount / summary.questionsTotal) * 100);

  return (
    <section className="max-w-2xl mx-auto px-3 sm:px-5 py-6">
      <div className="animate-craftiq-modal voxel-panel rounded-xl p-5 sm:p-6 space-y-5">
        <div className="space-y-1.5 border-b border-slate-200 dark:border-white/10 pb-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <Award className="w-4 h-4" />
            <span>{meta.title} Complete</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {summary.correctCount >= 4
              ? 'Strong Run, Crafter'
              : summary.correctCount >= 2
              ? 'Solid Effort'
              : 'Back to the Crafting Table'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            You answered {summary.correctCount} out of {summary.questionsTotal} questions correctly ({accuracyPct}% accuracy). Your progress is saved.
          </p>
        </div>

        {/* Stat Readouts */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-lg bg-slate-50 dark:bg-[#111519] border border-slate-200 dark:border-white/10 p-3.5">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">IQ Level</p>
            <p className="font-mono font-bold text-xl sm:text-2xl text-sky-600 dark:text-sky-400 tabular-nums">
              {summary.iqAfter}
            </p>
            <p
              className={`font-mono text-xs mt-1 tabular-nums whitespace-nowrap ${
                iqChange >= 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {iqChange >= 0 ? `+${iqChange} IQ` : `${iqChange} IQ`} round
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 dark:bg-[#111519] border border-slate-200 dark:border-white/10 p-3.5">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Points Earned</p>
            <p className="font-mono font-bold text-xl sm:text-2xl text-emerald-600 dark:text-emerald-400 tabular-nums">
              +{summary.pointsEarned}
            </p>
            <p className="font-mono text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              Total: {totalPoints}
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 dark:bg-[#111519] border border-slate-200 dark:border-white/10 p-3.5">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Round Streak</p>
            <p className="font-mono font-bold text-xl sm:text-2xl text-slate-900 dark:text-white tabular-nums">
              {summary.bestRoundStreak}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Consecutive</p>
          </div>

          <div className="rounded-lg bg-slate-50 dark:bg-[#111519] border border-slate-200 dark:border-white/10 p-3.5">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Global Position</p>
            <p className="font-mono font-bold text-xl sm:text-2xl text-amber-600 dark:text-amber-400 tabular-nums">
              {playerRank ? `#${playerRank}` : '—'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Leaderboard</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="craftiq-btn voxel-button-bevel w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Another Round</span>
          </button>

          <button
            type="button"
            onClick={onChooseMode}
            className="craftiq-btn w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-100 dark:bg-[#1E242B] hover:bg-slate-200 dark:hover:bg-[#272F38] text-slate-800 dark:text-slate-100 font-semibold text-sm whitespace-nowrap cursor-pointer"
          >
            <Swords className="w-4 h-4" />
            <span>Change Mode</span>
          </button>

          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="craftiq-btn w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-100 dark:bg-[#1E242B] hover:bg-slate-200 dark:hover:bg-[#272F38] text-slate-800 dark:text-slate-100 font-semibold text-sm whitespace-nowrap cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-amber-500 dark:text-amber-400" />
            <span>Leaderboard</span>
          </button>
        </div>
      </div>
    </section>
  );
}
