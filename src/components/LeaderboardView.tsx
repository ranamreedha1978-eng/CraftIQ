import { AlertCircle, Crown, Trophy } from 'lucide-react';
import { getIqRankTitle, getPlayerPosition, sortLeaderboard } from '../game/scoring';
import type { LeaderboardEntry, PlayerProfile } from '../types/game';
import { MinecraftAvatar } from './MinecraftAvatar';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  profile: PlayerProfile;
  loading: boolean;
  error: string | null;
}

export function LeaderboardView({
  entries,
  profile,
  loading,
  error,
}: LeaderboardViewProps) {
  const sorted = sortLeaderboard(entries);
  const myPosition = getPlayerPosition(sorted, profile.uid);

  return (
    <section className="max-w-5xl mx-auto px-3 sm:px-5 py-4 sm:py-6 space-y-4 animate-craftiq-panel">
      {/* Header + Pinned Player Position */}
      <div className="voxel-panel rounded-xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
            <Trophy className="w-4 h-4" />
            <span>Global Rankings</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            CraftIQ Leaderboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Ranked by IQ Level first, with total Points (correct answers) as the tie-breaker.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:flex sm:items-center sm:gap-5 rounded-lg bg-slate-50 dark:bg-[#111519] border border-emerald-500/30 px-3.5 sm:px-4 py-3 shrink-0">
          <div className="min-w-0">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">Position</p>
            <p
              className="font-mono font-bold text-xl sm:text-2xl text-amber-600 dark:text-amber-400 tabular-nums"
              data-testid="leaderboard-my-position"
            >
              {myPosition ? `#${myPosition}` : '—'}
            </p>
          </div>
          <div className="hidden sm:block h-8 w-px bg-slate-200 dark:bg-white/10" aria-hidden="true" />
          <div className="min-w-0 border-l border-slate-200 dark:border-white/10 pl-3 sm:border-l-0 sm:pl-0">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">Your IQ</p>
            <p className="font-mono font-bold text-xl sm:text-2xl text-sky-600 dark:text-sky-400 tabular-nums">
              {profile.iqLevel}
            </p>
          </div>
          <div className="hidden sm:block h-8 w-px bg-slate-200 dark:bg-white/10" aria-hidden="true" />
          <div className="min-w-0 border-l border-slate-200 dark:border-white/10 pl-3 sm:border-l-0 sm:pl-0">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">Your Points</p>
            <p className="font-mono font-bold text-xl sm:text-2xl text-emerald-600 dark:text-emerald-400 tabular-nums">
              {profile.points}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-50 dark:bg-rose-950/40 p-3.5 flex items-center gap-2.5 text-xs sm:text-sm text-rose-800 dark:text-rose-200"
        >
          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="voxel-panel rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Loading global rankings...
        </div>
      ) : sorted.length === 0 ? (
        <div className="voxel-panel rounded-xl p-8 text-center space-y-1.5">
          <p className="text-base font-semibold text-slate-900 dark:text-white">No ranked players yet</p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Play your first round in the Arena to appear on the leaderboard.
          </p>
        </div>
      ) : (
        <div className="voxel-panel rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111519] text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-3 sm:px-4 w-12 sm:w-16 whitespace-nowrap">Rank</th>
                  <th className="py-3 px-2 sm:px-4">Player</th>
                  <th className="py-3 px-4 hidden sm:table-cell whitespace-nowrap">Title</th>
                  <th className="py-3 px-2.5 sm:px-4 text-right whitespace-nowrap">IQ</th>
                  <th className="py-3 px-3 sm:px-4 text-right whitespace-nowrap">Points</th>
                  <th className="py-3 px-4 text-right hidden md:table-cell whitespace-nowrap">Hard Correct</th>
                  <th className="py-3 px-4 text-right hidden md:table-cell whitespace-nowrap">Best Streak</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/5 text-xs sm:text-sm">
                {sorted.map((entry, idx) => {
                  const rank = idx + 1;
                  const isMe = entry.uid === profile.uid;

                  return (
                    <tr
                      key={entry.uid}
                      className={
                        isMe
                          ? 'bg-emerald-50 dark:bg-emerald-950/35 text-slate-900 dark:text-white'
                          : 'hover:bg-slate-50 dark:hover:bg-white/[0.02] text-slate-700 dark:text-slate-200'
                      }
                    >
                      <td className="py-3 px-3 sm:px-4 font-mono font-bold tabular-nums whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          {rank === 1 && (
                            <Crown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 dark:text-amber-400 shrink-0" />
                          )}
                          <span
                            className={
                              rank === 1
                                ? 'text-amber-600 dark:text-amber-400'
                                : rank <= 3
                                ? 'text-slate-900 dark:text-slate-100'
                                : 'text-slate-500 dark:text-slate-400'
                            }
                          >
                            #{rank}
                          </span>
                        </span>
                      </td>
                      <td className="py-3 px-2 sm:px-4">
                        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                          <MinecraftAvatar
                            photoURL={entry.photoURL}
                            displayName={entry.displayName}
                            sizeClass="w-6 h-6 sm:w-7 sm:h-7"
                          />
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-semibold truncate max-w-[110px] sm:max-w-[200px]">
                              {entry.displayName}
                            </span>
                            {isMe && (
                              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
                                (You)
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400 hidden sm:table-cell whitespace-nowrap">
                        {entry.rankTitle || getIqRankTitle(entry.iqLevel)}
                      </td>
                      <td className="py-3 px-2.5 sm:px-4 text-right font-mono font-bold text-sky-600 dark:text-sky-400 tabular-nums whitespace-nowrap">
                        {entry.iqLevel}
                      </td>
                      <td className="py-3 px-3 sm:px-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                        {entry.points}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-600 dark:text-slate-300 tabular-nums hidden md:table-cell whitespace-nowrap">
                        {entry.hardCorrect}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-600 dark:text-slate-300 tabular-nums hidden md:table-cell whitespace-nowrap">
                        {entry.bestStreak}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
