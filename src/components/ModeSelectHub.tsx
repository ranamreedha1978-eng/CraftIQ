import { useEffect, useState } from 'react';
import { ArrowRight, Clock, Cpu, Flame, ShieldAlert, ShieldCheck, Swords, X } from 'lucide-react';
import { MODE_METADATA, QUESTION_BANK } from '../data/questions';
import { MODE_TIME_PROFILES, getModeProgress } from '../game/scoring';
import type { Difficulty, PlayerProfile } from '../types/game';
import { playClickSound, playModalCloseSound, playModalOpenSound } from '../utils/sound';
import { MODE_IMAGES } from './modeImages';

interface ModeSelectHubProps {
  profile: PlayerProfile;
  muted?: boolean;
  onStartMode: (difficulty: Difficulty) => void;
}

export function ModeSelectHub({ profile, muted = false, onStartMode }: ModeSelectHubProps) {
  const [selectedBriefing, setSelectedBriefing] = useState<Difficulty | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedBriefing) {
        playModalCloseSound(muted);
        setSelectedBriefing(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [selectedBriefing, muted]);

  const modes: Difficulty[] = ['easy', 'normal', 'hard'];
  const briefingMeta = selectedBriefing ? MODE_METADATA[selectedBriefing] : null;

  return (
    <section className="max-w-5xl mx-auto px-3 sm:px-5 py-4 sm:py-6 space-y-4 animate-craftiq-panel">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 dark:border-white/10 pb-3">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Select Your Minecraft Mode
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            <strong className="text-emerald-600 dark:text-emerald-400 font-semibold">+1 Point</strong> per right answer ·{' '}
            <strong className="text-sky-600 dark:text-sky-400 font-semibold">IQ Level</strong> scales with difficulty &amp; speed · Progress auto-resumes per mode.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
          <span>
            Answered: <strong className="text-slate-800 dark:text-slate-200">{profile.totalAnswered}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Best Streak: <strong className="text-slate-800 dark:text-slate-200">{profile.bestStreak}</strong>
          </span>
        </div>
      </div>

      {/* Three Compact Difficulty Mode Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 items-stretch">
        {modes.map((modeId) => {
          const meta = MODE_METADATA[modeId];
          const totalCount = QUESTION_BANK.filter((q) => q.difficulty === modeId).length;
          const cursor = getModeProgress(profile, modeId);
          const resumedAt = (cursor % totalCount) + 1;
          const completedInCycle = cursor % totalCount;
          const progressRatio = Math.max(completedInCycle > 0 ? 0.03 : 0, completedInCycle / totalCount);
          const imgBroken = failedImages[modeId];

          const accentStyles =
            modeId === 'easy'
              ? {
                  border: 'border-amber-500/35 hover:border-amber-500/75',
                  kicker: 'text-amber-600 dark:text-amber-400',
                  bar: 'bg-amber-500',
                  button:
                    'bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-200 border border-amber-500/45',
                  iqText: 'Up to +3 / -4 IQ (Time-based)',
                }
              : modeId === 'normal'
              ? {
                  border: 'border-sky-500/35 hover:border-sky-500/75',
                  kicker: 'text-sky-600 dark:text-sky-400',
                  bar: 'bg-sky-500',
                  button: 'voxel-button-bevel bg-sky-600 hover:bg-sky-500 text-white',
                  iqText: 'Up to +6 / -5 IQ (No Cap)',
                }
              : {
                  border: 'border-rose-500/40 hover:border-rose-500/80',
                  kicker: 'text-rose-600 dark:text-rose-400',
                  bar: 'bg-rose-500',
                  button: 'voxel-button-bevel bg-rose-600 hover:bg-rose-500 text-white',
                  iqText: 'Up to +12 / -6 IQ (No Cap)',
                };

          return (
            <article
              key={modeId}
              data-testid={`mode-card-${modeId}`}
              className={`group craftiq-card-interactive voxel-panel rounded-xl overflow-hidden flex flex-col ${accentStyles.border}`}
            >
              <div className="relative h-24 sm:h-28 w-full bg-slate-900 overflow-hidden">
                {!imgBroken ? (
                  <img
                    src={MODE_IMAGES[modeId]}
                    alt={`${meta.title} illustration`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [modeId]: true }))
                    }
                    className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center bg-slate-800">
                    {modeId === 'easy' ? (
                      <ShieldAlert className="w-8 h-8 text-amber-400" />
                    ) : modeId === 'normal' ? (
                      <Swords className="w-8 h-8 text-sky-400" />
                    ) : (
                      <Cpu className="w-8 h-8 text-rose-400" />
                    )}
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
                />
                <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-white drop-shadow-sm">{meta.badgeLabel}</span>
                  <span className="text-slate-200 font-mono tabular-nums">
                    #{resumedAt} / {totalCount}
                  </span>
                </div>
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                      {meta.title}
                    </h2>
                    <span className={`text-[11px] font-semibold ${accentStyles.kicker}`}>
                      {accentStyles.iqText}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug">
                    {meta.summary}
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-white/10">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>{completedInCycle > 0 ? 'Resume Progress' : 'Fresh Start'}</span>
                      <span className="font-mono">
                        {completedInCycle}/{totalCount}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#0F1215] overflow-hidden">
                      <div
                        className={`h-full w-full ${accentStyles.bar} craftiq-progress-fill`}
                        style={{ transform: `scaleX(${progressRatio})` }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playModalOpenSound(muted);
                      setSelectedBriefing(modeId);
                    }}
                    className={`craftiq-btn w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg font-semibold text-xs sm:text-sm whitespace-nowrap cursor-pointer ${accentStyles.button}`}
                  >
                    <span>{completedInCycle > 0 ? `Resume ${meta.title}` : `Play ${meta.title}`}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Compact Time-Based IQ Rules Info Panel */}
      <div
        data-testid="iq-rules-info"
        className="rounded-xl border border-sky-500/30 bg-sky-50/70 dark:bg-sky-950/20 px-3.5 py-3 space-y-2 text-xs text-slate-700 dark:text-slate-200"
      >
        <div className="flex items-center gap-2 font-bold text-sky-800 dark:text-sky-300">
          <Clock className="w-4 h-4 shrink-0" />
          <span>How IQ Level Works (No Cap — Based on Thinking Time &amp; Accuracy)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] leading-snug tabular-nums">
          <div className="rounded-lg bg-white/80 dark:bg-[#14181D] border border-slate-200 dark:border-white/10 px-2.5 py-2">
            <strong className="text-amber-600 dark:text-amber-400">Easy Mode:</strong>{' '}
            Fast ≤{MODE_TIME_PROFILES.easy.fastSec}s (+3) · Steady ≤{MODE_TIME_PROFILES.easy.steadySec}s (+2) · Normal ≤{MODE_TIME_PROFILES.easy.normalSec}s (+1) · Very slow &gt;{MODE_TIME_PROFILES.easy.slowSec}s (-1). Wrong: -2 to -4.
          </div>
          <div className="rounded-lg bg-white/80 dark:bg-[#14181D] border border-slate-200 dark:border-white/10 px-2.5 py-2">
            <strong className="text-sky-600 dark:text-sky-400">Normal Mode:</strong>{' '}
            Fast ≤{MODE_TIME_PROFILES.normal.fastSec}s (+5) · Steady ≤{MODE_TIME_PROFILES.normal.steadySec}s (+3) · Normal ≤{MODE_TIME_PROFILES.normal.normalSec}s (+2) · Very slow &gt;{MODE_TIME_PROFILES.normal.slowSec}s (-1). Wrong: -3 to -5.
          </div>
          <div className="rounded-lg bg-white/80 dark:bg-[#14181D] border border-slate-200 dark:border-white/10 px-2.5 py-2">
            <strong className="text-rose-600 dark:text-rose-400">Hard Mode:</strong>{' '}
            Fast ≤{MODE_TIME_PROFILES.hard.fastSec}s (+10) · Steady ≤{MODE_TIME_PROFILES.hard.steadySec}s (+7) · Normal ≤{MODE_TIME_PROFILES.hard.normalSec}s (+4) · Very slow &gt;{MODE_TIME_PROFILES.hard.slowSec}s (-1). Wrong: -3 to -6.
          </div>
        </div>
        <p className="text-[11px] text-slate-600 dark:text-slate-400">
          Rushing wrong in under 2 seconds adds a rush penalty, while streaks add extra IQ on fast/steady right answers. Every answer displays your exact time &amp; IQ breakdown.
        </p>
      </div>

      {/* Compact Fair-Play Notice */}
      <div className="rounded-lg border border-rose-500/30 bg-rose-50 dark:bg-rose-950/20 px-3.5 py-2.5 flex items-start sm:items-center gap-2.5 text-xs text-rose-800 dark:text-rose-200 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5 sm:mt-0" />
        <span>
          <strong className="font-bold">Fair Play Rule:</strong> Questions launch in{' '}
          <strong className="font-semibold">fullscreen focus lock</strong> (no ChatGPT / AI). Exiting fullscreen, switching tabs, or pressing Exit hides the question, swaps it automatically after 5 seconds, and returns you to start.
        </span>
      </div>

      {/* Mode Briefing / Warning Modal */}
      {briefingMeta && selectedBriefing && (
        <div
          className="animate-craftiq-backdrop fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mode-briefing-title"
        >
          <div className="animate-craftiq-modal voxel-panel max-w-md w-full rounded-xl p-5 sm:p-6 space-y-4 relative">
            <button
              type="button"
              aria-label="Close mode briefing"
              onClick={() => {
                playModalCloseSound(muted);
                setSelectedBriefing(null);
              }}
              className="craftiq-btn absolute top-3.5 right-3.5 w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#232A32] dark:hover:bg-[#2C3540] flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1.5 pr-8">
              <div className="flex items-center gap-2 text-xs font-semibold">
                {selectedBriefing === 'easy' ? (
                  <>
                    <ShieldAlert className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                    <span className="text-amber-600 dark:text-amber-400">Noob Warning</span>
                  </>
                ) : selectedBriefing === 'normal' ? (
                  <>
                    <Swords className="w-4 h-4 text-sky-500 dark:text-sky-400" />
                    <span className="text-sky-600 dark:text-sky-400">Pro Arena Briefing</span>
                  </>
                ) : (
                  <>
                    <Flame className="w-4 h-4 text-rose-500 dark:text-rose-400" />
                    <span className="text-rose-600 dark:text-rose-400">Hardcore &amp; Redstone Briefing</span>
                  </>
                )}
              </div>

              <h3 id="mode-briefing-title" className="text-xl font-bold text-slate-900 dark:text-white leading-snug">
                {briefingMeta.warningHeadline}
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
              {briefingMeta.warningBody}
            </p>

            {selectedBriefing === 'easy' ? (
              <div className="space-y-2.5 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound(muted);
                      setSelectedBriefing(null);
                      onStartMode('normal');
                    }}
                    className="craftiq-btn voxel-button-bevel px-3.5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs sm:text-sm whitespace-nowrap cursor-pointer"
                  >
                    Switch to Normal (Pro)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound(muted);
                      setSelectedBriefing(null);
                      onStartMode('hard');
                    }}
                    className="craftiq-btn voxel-button-bevel px-3.5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs sm:text-sm whitespace-nowrap cursor-pointer"
                  >
                    Switch to Hard (Master)
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playClickSound(muted);
                    setSelectedBriefing(null);
                    onStartMode('easy');
                  }}
                  className="craftiq-btn w-full px-3.5 py-2 rounded-lg border border-amber-500/40 bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-100 dark:hover:bg-amber-950/50 text-amber-800 dark:text-amber-200 font-medium text-xs whitespace-nowrap cursor-pointer"
                >
                  {briefingMeta.proceedLabel}
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const chosen = selectedBriefing;
                    playClickSound(muted);
                    setSelectedBriefing(null);
                    onStartMode(chosen);
                  }}
                  className={`craftiq-btn voxel-button-bevel w-full sm:flex-1 px-4 py-2.5 rounded-lg font-semibold text-xs sm:text-sm text-white whitespace-nowrap cursor-pointer ${
                    selectedBriefing === 'hard'
                      ? 'bg-rose-600 hover:bg-rose-500'
                      : 'bg-sky-600 hover:bg-sky-500'
                  }`}
                >
                  {briefingMeta.proceedLabel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playModalCloseSound(muted);
                    setSelectedBriefing(null);
                  }}
                  className="craftiq-btn w-full sm:w-auto px-4 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-100 dark:bg-[#1E242B] hover:bg-slate-200 dark:hover:bg-[#272F38] text-slate-700 dark:text-slate-200 font-medium text-xs sm:text-sm whitespace-nowrap cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
