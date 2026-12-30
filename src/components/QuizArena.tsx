import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  Lock,
  Maximize2,
  ShieldAlert,
  ShieldBan,
  Swords,
  XCircle,
} from 'lucide-react';
import { MODE_METADATA } from '../data/questions';
import { getLiveSpeedZone } from '../game/scoring';
import type { AnswerOutcome, Difficulty, QuizQuestion } from '../types/game';
import { type AudioSettings, playCountdownTickSound } from '../utils/sound';
import { AudioControlPopover } from './AudioControlPopover';

interface QuizArenaProps {
  difficulty: Difficulty;
  questions: QuizQuestion[];
  currentIndex: number;
  currentStreak: number;
  audioSettings: AudioSettings;
  onChangeAudioSettings: (next: AudioSettings) => void;
  onQuestionPresented: (question: QuizQuestion) => void;
  onSubmitAnswer: (
    question: QuizQuestion,
    selectedIndex: number,
    responseTimeMs: number
  ) => AnswerOutcome;
  onNextQuestion: () => void;
  onForceExitAfterTimeout: (reason: string) => void;
}

const OPTION_KEYS = ['A', 'B', 'C', 'D'] as const;
const EXIT_LOCK_SECONDS = 5;

export function QuizArena({
  difficulty,
  questions,
  currentIndex,
  currentStreak,
  audioSettings,
  onChangeAudioSettings,
  onQuestionPresented,
  onSubmitAnswer,
  onNextQuestion,
  onForceExitAfterTimeout,
}: QuizArenaProps) {
  const question = questions[currentIndex];
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<AnswerOutcome | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Fullscreen & 5-Second Anti-Cheat Lock State
  const [isNativeFullscreen, setIsNativeFullscreen] = useState<boolean>(
    () => typeof document !== 'undefined' && Boolean(document.fullscreenElement)
  );
  const hadNativeFullscreenRef = useRef<boolean>(
    typeof document !== 'undefined' && Boolean(document.fullscreenElement)
  );
  const [lockReason, setLockReason] = useState<string | null>(null);
  const [lockSecondsLeft, setLockSecondsLeft] = useState<number>(EXIT_LOCK_SECONDS);
  const lockTriggeredRef = useRef<boolean>(false);
  const exitCompletedRef = useRef<boolean>(false);

  const questionStartRef = useRef<number>(Date.now());
  const lastPresentedIdRef = useRef<string | null>(null);
  const audioSettingsRef = useRef(audioSettings);
  useEffect(() => {
    audioSettingsRef.current = audioSettings;
  }, [audioSettings]);

  const finishForcedExit = useCallback(
    (reason: string) => {
      if (exitCompletedRef.current) return;
      exitCompletedRef.current = true;
      onForceExitAfterTimeout(reason);
    },
    [onForceExitAfterTimeout]
  );

  const triggerExitLock = useCallback((reason: string) => {
    if (lockTriggeredRef.current || exitCompletedRef.current) return;
    lockTriggeredRef.current = true;
    setLockReason(reason);
    setLockSecondsLeft(EXIT_LOCK_SECONDS);
    playCountdownTickSound(audioSettingsRef.current.muted, EXIT_LOCK_SECONDS);
  }, []);

  // Present question & immediately burn cursor (+1) so re-entering swaps question
  useEffect(() => {
    setSelectedOption(null);
    setOutcome(null);
    setElapsedSec(0);
    questionStartRef.current = Date.now();
    if (question && lastPresentedIdRef.current !== question.id) {
      lastPresentedIdRef.current = question.id;
      onQuestionPresented(question);
    }
  }, [question, currentIndex, onQuestionPresented]);

  // Question elapsed timer (pauses once answered or locked)
  useEffect(() => {
    if (outcome !== null || lockReason !== null) return;
    const timer = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - questionStartRef.current) / 1000));
    }, 250);
    return () => window.clearInterval(timer);
  }, [outcome, lockReason, question?.id]);

  // 5-second lock countdown timer -> automatically finishes exit & swaps question
  useEffect(() => {
    if (lockReason === null) return;
    if (lockSecondsLeft <= 0) {
      finishForcedExit(lockReason);
      return;
    }
    const timer = window.setTimeout(() => {
      const next = lockSecondsLeft - 1;
      setLockSecondsLeft(next);
      if (next > 0) {
        playCountdownTickSound(audioSettingsRef.current.muted, next);
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [lockReason, lockSecondsLeft, finishForcedExit]);

  // Monitor fullscreen exits, tab switches, and true window blur events
  useEffect(() => {
    const onFullscreenChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsNativeFullscreen(active);
      if (active) {
        hadNativeFullscreenRef.current = true;
        return;
      }
      // Only trigger if native fullscreen had genuinely been entered first
      if (hadNativeFullscreenRef.current && !lockTriggeredRef.current) {
        triggerExitLock('You exited fullscreen mode during the quiz.');
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        triggerExitLock('You switched tabs or minimized the app during the quiz.');
      }
    };

    let blurGuardTimer: number | null = null;
    const onWindowBlur = () => {
      if (blurGuardTimer !== null) window.clearTimeout(blurGuardTimer);
      blurGuardTimer = window.setTimeout(() => {
        if (!document.hasFocus()) {
          triggerExitLock('You left the quiz window during an active question.');
        }
      }, 150);
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onWindowBlur);

    return () => {
      if (blurGuardTimer !== null) window.clearTimeout(blurGuardTimer);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, [triggerExitLock]);

  const handleRequestFullscreen = useCallback(() => {
    const el = document.documentElement;
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  }, []);

  const handleChoose = useCallback(
    (idx: number) => {
      if (!question || selectedOption !== null || lockReason !== null) return;
      const elapsedMs = Date.now() - questionStartRef.current;
      setSelectedOption(idx);
      const result = onSubmitAnswer(question, idx, elapsedMs);
      setOutcome(result);
    },
    [question, selectedOption, lockReason, onSubmitAnswer]
  );

  // Keyboard answer shortcuts + block copy / inspect hotkeys while in fullscreen arena
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const lower = e.key.toLowerCase();
      if (
        e.key === 'F12' ||
        ((e.ctrlKey || e.metaKey) && ['c', 'a', 'u', 's'].includes(lower)) ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].includes(lower))
      ) {
        e.preventDefault();
        return;
      }

      if (!question || lockReason !== null) return;
      if (outcome === null) {
        const keyMap: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          a: 0,
          b: 1,
          c: 2,
          d: 3,
        };
        const idx = keyMap[lower];
        if (idx !== undefined) {
          e.preventDefault();
          handleChoose(idx);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onNextQuestion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [question, outcome, lockReason, handleChoose, onNextQuestion]);

  if (!question) {
    return null;
  }

  const meta = MODE_METADATA[difficulty];
  const progressRatio = (currentIndex + (outcome ? 1 : 0)) / questions.length;
  const isLast = currentIndex === questions.length - 1;
  const liveSpeed = getLiveSpeedZone(difficulty, elapsedSec);
  const speedBadgeClasses =
    liveSpeed.tone === 'emerald'
      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35'
      : liveSpeed.tone === 'sky'
      ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/35'
      : liveSpeed.tone === 'amber'
      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35'
      : liveSpeed.tone === 'orange'
      ? 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/35'
      : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35';

  // Fullscreen 5-Second Anti-Cheat Lock Shield (hides question completely)
  if (lockReason !== null) {
    const lockProgress = Math.max(0, Math.min(1, lockSecondsLeft / EXIT_LOCK_SECONDS));
    return (
      <div
        data-testid="exit-lock-overlay"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="exit-lock-title"
        className="fixed inset-0 z-[80] bg-[#0B0E12] text-white flex items-center justify-center p-4 sm:p-6 animate-craftiq-backdrop"
      >
        <div className="animate-craftiq-modal max-w-md w-full rounded-2xl border border-rose-500/45 bg-[#14181E] p-6 sm:p-7 text-center space-y-5 shadow-2xl">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center">
            <Lock className="w-7 h-7 text-rose-400" />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-400">
              Anti-Cheat Guard Active
            </p>
            <h2 id="exit-lock-title" className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Question Hidden &amp; Changing
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{lockReason}</p>
          </div>

          <div className="space-y-2.5 py-2">
            <div
              data-testid="exit-lock-countdown"
              className="font-mono text-5xl sm:text-6xl font-extrabold text-amber-400 tabular-nums leading-none"
            >
              {lockSecondsLeft}
            </div>
            <p className="text-xs text-slate-400">
              Returning to start in {lockSecondsLeft} {lockSecondsLeft === 1 ? 'second' : 'seconds'} with a brand-new question.
            </p>
            <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full w-full bg-rose-500 craftiq-progress-fill"
                style={{ transform: `scaleX(${lockProgress})` }}
              />
            </div>
          </div>

          <button
            type="button"
            data-testid="exit-lock-return-btn"
            onClick={() => finishForcedExit(lockReason)}
            className="craftiq-btn w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-sm font-semibold text-white cursor-pointer"
          >
            Return to Start Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <section
      data-testid="quiz-fullscreen-overlay"
      onContextMenu={(e) => e.preventDefault()}
      onCopy={(e) => e.preventDefault()}
      onCut={(e) => e.preventDefault()}
      className="fixed inset-0 z-50 bg-[#F1F5F9] dark:bg-[#0F1215] overflow-y-auto flex flex-col select-none animate-craftiq-panel"
    >
      {/* Focused Fullscreen Top Control Bar */}
      <header className="sticky top-0 z-20 w-full border-b border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#14181D]/95 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            data-testid="quiz-exit-btn"
            onClick={() => triggerExitLock('You exited the active quiz round.')}
            className="craftiq-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-rose-500/35 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/35 dark:hover:bg-rose-950/60 text-xs font-semibold text-rose-700 dark:text-rose-300 whitespace-nowrap cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Exit (5s)</span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums min-w-0">
            <span className="truncate font-semibold text-slate-900 dark:text-slate-200">
              {meta.title}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Streak <strong className="text-emerald-600 dark:text-emerald-400">{currentStreak}</strong>
            </span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="font-mono hidden sm:inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {elapsedSec}s
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!isNativeFullscreen && (
              <button
                type="button"
                aria-label="Enter browser fullscreen"
                title="Lock Browser Fullscreen"
                onClick={handleRequestFullscreen}
                className="craftiq-btn w-8 h-8 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-100 hover:bg-slate-200 dark:bg-[#1B2026] dark:hover:bg-[#232A32] flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            )}

            <AudioControlPopover
              settings={audioSettings}
              onChange={onChangeAudioSettings}
              align="right"
            />
          </div>
        </div>
      </header>

      {/* Main Centered Quiz Content */}
      <div className="flex-1 w-full max-w-3xl mx-auto px-3 sm:px-5 py-4 sm:py-6 flex flex-col justify-center space-y-3.5">
        {/* Mode Identity + Full-Width Anti-Cheat Notice */}
        <div className="space-y-2">
          <div
            className={`rounded-lg border px-3 py-1.5 flex items-center gap-2 text-xs ${
              difficulty === 'easy'
                ? 'border-amber-500/35 bg-amber-50 dark:bg-amber-950/25 text-amber-800 dark:text-amber-200'
                : difficulty === 'normal'
                ? 'border-sky-500/35 bg-sky-50 dark:bg-sky-950/25 text-sky-800 dark:text-sky-200'
                : 'border-rose-500/35 bg-rose-50 dark:bg-rose-950/25 text-rose-800 dark:text-rose-200'
            }`}
          >
            {difficulty === 'easy' ? (
              <ShieldAlert className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0" />
            ) : difficulty === 'normal' ? (
              <Swords className="w-4 h-4 text-sky-500 dark:text-sky-400 shrink-0" />
            ) : (
              <Cpu className="w-4 h-4 text-rose-500 dark:text-rose-400 shrink-0" />
            )}
            <span className="font-medium">
              {difficulty === 'easy'
                ? 'Noob Sanctuary — Strictly for clueless beginners; pros should feel embarrassed.'
                : difficulty === 'normal'
                ? 'Pro Arena — Survival, Enchanting, Brewing & Strategy.'
                : 'Hardcore Arena — Mechanics, Boss Math, Ore Y-Levels & Redstone.'}
            </span>
          </div>

          <div
            data-testid="anti-cheat-banner"
            className="rounded-lg border border-rose-500/40 bg-rose-50 dark:bg-rose-950/35 px-3 py-2 flex items-start gap-2.5 text-xs text-rose-800 dark:text-rose-200 leading-relaxed"
          >
            <ShieldBan className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <span>
              <strong className="font-bold">No ChatGPT / AI — Fullscreen Focus Lock Active.</strong>{' '}
              If you exit fullscreen, switch tabs, or press Exit, the question hides immediately and changes automatically after 5 seconds.
            </span>
          </div>
        </div>

        {/* Main Question Card */}
        <div
          key={question.id}
          className="animate-craftiq-question voxel-panel rounded-xl p-4 sm:p-6 space-y-4 select-none"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <span aria-hidden="true" className="text-slate-400 dark:text-slate-500">·</span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400" data-testid="question-id">
                  {question.id}
                </span>
                <span aria-hidden="true" className="text-slate-400 dark:text-slate-500">·</span>
                <span
                  className={
                    question.category === 'Redstone'
                      ? 'font-semibold text-rose-600 dark:text-rose-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }
                >
                  {question.category}
                </span>
              </div>
              {outcome === null ? (
                <span
                  data-testid="live-speed-zone"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums shrink-0 ${speedBadgeClasses}`}
                >
                  <Clock className="w-3 h-3" />
                  <span>
                    {elapsedSec}s · {liveSpeed.label} (
                    {liveSpeed.previewCorrectDelta > 0
                      ? `+${liveSpeed.previewCorrectDelta}`
                      : liveSpeed.previewCorrectDelta}{' '}
                    / {liveSpeed.previewWrongDelta} IQ)
                  </span>
                </span>
              ) : (
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {outcome.responseTimeSec.toFixed(1)}s
                </span>
              )}
            </div>

            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#0F1215] overflow-hidden">
              <div
                className="h-full w-full bg-emerald-500 craftiq-progress-fill"
                style={{ transform: `scaleX(${progressRatio})` }}
              />
            </div>
          </div>

          <h2
            data-testid="question-prompt"
            className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug"
          >
            {question.prompt}
          </h2>

          {/* 4 Answer Options */}
          <div className="grid grid-cols-1 gap-2.5" role="group" aria-label="Answer options">
            {question.options.map((optionText, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrectOption = idx === question.correctIndex;
              const revealed = outcome !== null;

              let optionClasses =
                'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#1E242B] hover:bg-slate-100 dark:hover:bg-[#252D36] hover:border-slate-300 dark:hover:border-white/25 text-slate-800 dark:text-slate-100';
              let statusLabel: string | null = null;

              if (revealed) {
                if (isCorrectOption) {
                  optionClasses =
                    'border-emerald-500/70 bg-emerald-50 dark:bg-emerald-950/45 text-emerald-900 dark:text-emerald-100';
                  statusLabel = 'Correct';
                } else if (isSelected && !isCorrectOption) {
                  optionClasses =
                    'border-rose-500/70 bg-rose-50 dark:bg-rose-950/45 text-rose-900 dark:text-rose-100';
                  statusLabel = 'Incorrect';
                } else {
                  optionClasses =
                    'border-slate-200/70 dark:border-white/5 bg-slate-100/70 dark:bg-[#161A1F] text-slate-400 dark:text-slate-500';
                }
              }

              return (
                <button
                  key={optionText}
                  type="button"
                  disabled={revealed}
                  onClick={() => handleChoose(idx)}
                  className={`craftiq-btn w-full min-h-[48px] text-left rounded-lg border px-3.5 py-2.5 flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${optionClasses}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded bg-white dark:bg-[#0F1215] border border-slate-200 dark:border-white/10 flex items-center justify-center font-mono text-xs font-bold text-slate-700 dark:text-slate-300 shrink-0">
                      {OPTION_KEYS[idx]}
                    </span>
                    <span className="text-xs sm:text-sm font-medium leading-snug">
                      {optionText}
                    </span>
                  </div>

                  {revealed && statusLabel === 'Correct' && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Correct</span>
                    </span>
                  )}
                  {revealed && statusLabel === 'Incorrect' && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 shrink-0">
                      <XCircle className="w-4 h-4" />
                      <span>Wrong</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Immediate Feedback & Explanation */}
          {outcome && (
            <div className="animate-craftiq-reveal pt-3.5 border-t border-slate-200 dark:border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-sm font-mono tabular-nums">
                  <span
                    className={
                      outcome.iqDelta >= 0
                        ? 'text-sky-600 dark:text-sky-400 font-bold'
                        : 'text-rose-600 dark:text-rose-400 font-bold'
                    }
                  >
                    {outcome.iqDelta >= 0 ? `+${outcome.iqDelta}` : outcome.iqDelta} IQ
                  </span>
                  <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">·</span>
                  <span
                    className={
                      outcome.pointsDelta > 0
                        ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                        : 'text-slate-500 dark:text-slate-400 font-semibold'
                    }
                  >
                    +{outcome.pointsDelta} {outcome.pointsDelta === 1 ? 'Point' : 'Points'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onNextQuestion}
                  className="craftiq-btn voxel-button-bevel inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm whitespace-nowrap cursor-pointer"
                >
                  <span>{isLast ? 'View Round Results' : 'Next Question'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div
                data-testid="iq-time-breakdown"
                className={`rounded-lg border px-3 py-2.5 text-xs space-y-1 ${
                  outcome.iqDelta > 0
                    ? 'border-emerald-500/35 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                    : outcome.iqDelta === 0
                    ? 'border-amber-500/35 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
                    : 'border-rose-500/35 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{outcome.iqBreakdown}</span>
                  </span>
                  <span className="font-mono text-[11px] opacity-85">
                    New IQ: {outcome.nextIq} ({outcome.rankTitle})
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs opacity-90 leading-snug">
                  {outcome.timeFeedback}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {question.explanation}
              </p>

              {outcome.iqCappedNotice && (
                <p className="text-xs text-amber-700 dark:text-amber-300">{outcome.iqCappedNotice}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
