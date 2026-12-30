import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import { BottomNav } from './components/BottomNav';
import { GameHud } from './components/GameHud';
import { ModeSelectHub } from './components/ModeSelectHub';
import { TitleScreen } from './components/TitleScreen';
import { loadQuestionBank } from './data/questions';
import { auth, formatAuthError, googleProvider, isEmbeddedIframe } from './firebase/config';
import {
  getDemoSeedData,
  loadOrCreatePlayerProfile,
  savePlayerProgress,
  scheduleAccountDeletion,
  subscribeToLeaderboard,
} from './firebase/playerStore';

const LeaderboardView = lazy(() =>
  import('./components/LeaderboardView').then((m) => ({ default: m.LeaderboardView }))
);
const ProfileEditModal = lazy(() =>
  import('./components/ProfileEditModal').then((m) => ({ default: m.ProfileEditModal }))
);
const QuizArena = lazy(() =>
  import('./components/QuizArena').then((m) => ({ default: m.QuizArena }))
);
const RoundSummaryModal = lazy(() =>
  import('./components/RoundSummaryModal').then((m) => ({ default: m.RoundSummaryModal }))
);
const WelcomePopupModal = lazy(() =>
  import('./components/WelcomePopupModal').then((m) => ({ default: m.WelcomePopupModal }))
);
import {
  calculateAnswerOutcome,
  computeDeletionDeadlineMs,
  getIqRankTitle,
  getModeProgress,
  getPlayerPosition,
  sanitizeLeaderboardEntry,
  selectRoundQuestionsFromCursor,
  withIncrementedModeProgress,
} from './game/scoring';
import type {
  AnswerOutcome,
  Difficulty,
  GameScreen,
  LeaderboardEntry,
  PlayerProfile,
  QuizQuestion,
  RoundSummary,
  ThemeMode,
} from './types/game';
import {
  type AudioSettings,
  loadAudioSettings,
  playClickSound,
  playCorrectSound,
  playModalCloseSound,
  playModalOpenSound,
  playModeStartSound,
  playRoundCompleteSound,
  playSaveIdentitySound,
  playStreakMilestoneSound,
  playTabSwitchSound,
  playUnmuteSound,
  playWelcomeFanfareSound,
  playWrongSound,
  saveAudioSettings,
  startBackgroundMusic,
  syncAudioSettings,
} from './utils/sound';

const QUESTIONS_PER_ROUND = 5;

export default function App() {
  const isAutostartDemo = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);
  const forceWelcomePreview = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('welcome') === '1';
  }, []);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'dark';
    try {
      return localStorage.getItem('craftiq_theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [authReady, setAuthReady] = useState(isAutostartDemo);
  const [isDemoMode, setIsDemoMode] = useState(isAutostartDemo);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [googlePhotoURL, setGooglePhotoURL] = useState<string>('');

  const [profile, setProfile] = useState<PlayerProfile | null>(() =>
    isAutostartDemo ? getDemoSeedData().profile : null
  );
  const profileRef = useRef<PlayerProfile | null>(profile);
  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() =>
    isAutostartDemo ? getDemoSeedData().leaderboard : []
  );
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);

  const [screen, setScreen] = useState<GameScreen>(isAutostartDemo ? 'hub' : 'title');
  const [activeTab, setActiveTab] = useState<'arena' | 'leaderboard'>('arena');
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() => loadAudioSettings());
  const muted = audioSettings.muted || audioSettings.masterVolume === 0;
  const mutedRef = useRef(muted);
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const handleChangeAudioSettings = useCallback((next: AudioSettings) => {
    setAudioSettings(next);
    saveAudioSettings(next);
    syncAudioSettings(next);
  }, []);

  const [roundExitNotice, setRoundExitNotice] = useState<string | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [welcomePopupOpen, setWelcomePopupOpen] = useState(forceWelcomePreview);
  const [deletionNotice, setDeletionNotice] = useState<{
    deadlineMs: number;
    label?: string;
  } | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem('craftiq_pending_deletion');
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { deadlineMs?: number; label?: string };
      if (typeof parsed?.deadlineMs === 'number' && parsed.deadlineMs > Date.now()) {
        return { deadlineMs: parsed.deadlineMs, label: parsed.label };
      }
      localStorage.removeItem('craftiq_pending_deletion');
      return null;
    } catch {
      return null;
    }
  });
  const [accountNotice, setAccountNotice] = useState<{
    tone: 'restored' | 'expired';
    message: string;
  } | null>(null);
  const demoDeletedSnapshotRef = useRef<{
    profile: PlayerProfile;
    leaderboard: LeaderboardEntry[];
    deadlineMs: number;
  } | null>(null);

  // Active Quiz Round State
  const [activeDifficulty, setActiveDifficulty] = useState<Difficulty>('normal');
  const [roundQuestions, setRoundQuestions] = useState<QuizQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [roundSummary, setRoundSummary] = useState<RoundSummary | null>(null);

  const roundStatsRef = useRef({
    iqBefore: 100,
    correctCount: 0,
    pointsEarned: 0,
    bestRoundStreak: 0,
    currentRoundStreak: 0,
  });

  // Sync light/dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('craftiq_theme', theme);
    } catch {
      // ignore storage failure
    }
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    playTabSwitchSound(muted);
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, [muted]);

  // Sync game state machine to document.body.dataset.state
  useEffect(() => {
    document.body.dataset.state = screen;
  }, [screen]);

  // Sync audio settings on mount & unlock focus background music on first user gesture
  useEffect(() => {
    syncAudioSettings(audioSettings);
  }, [audioSettings]);

  useEffect(() => {
    const unlockAudio = () => {
      startBackgroundMusic();
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  // Global [M] mute shortcut
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'm') {
        const tag = document.activeElement?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          setAudioSettings((prev) => {
            const nextMuted = !prev.muted;
            const next = { ...prev, muted: nextMuted };
            saveAudioSettings(next);
            syncAudioSettings(next);
            if (!nextMuted) {
              startBackgroundMusic();
              playUnmuteSound();
            }
            return next;
          });
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // Prewarm the 50,000-question bank lazily in idle time once the user reaches the Hub
  useEffect(() => {
    if (screen !== 'hub') return;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(
        () => {
          loadQuestionBank().catch(() => {});
        },
        { timeout: 1500 }
      );
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => {
      loadQuestionBank().catch(() => {});
    }, 600);
    return () => window.clearTimeout(timer);
  }, [screen]);

  // Firebase Auth listener, redirect completion, & real-time leaderboard subscription
  useEffect(() => {
    if (isAutostartDemo) return;

    let unsubscribeLeaderboard: (() => void) | null = null;
    let settled = false;

    const readyGuard = window.setTimeout(() => {
      if (!settled) {
        setAuthReady(true);
      }
    }, 2500);

    getRedirectResult(auth).catch((err) => {
      const msg = formatAuthError(err);
      setAuthError(msg);
      setIsSigningIn(false);
    });

    const unsubscribeAuth = onAuthStateChanged(
      auth,
      async (user) => {
        settled = true;
        window.clearTimeout(readyGuard);
        if (unsubscribeLeaderboard) {
          unsubscribeLeaderboard();
          unsubscribeLeaderboard = null;
        }

      if (!user) {
        setProfile(null);
        setGooglePhotoURL('');
        setLeaderboard([]);
        setScreen('title');
        setActiveTab('arena');
        setAuthReady(true);
        return;
      }

      setGooglePhotoURL(user.photoURL || '');
      setAuthError(null);
      setSyncError(null);
      setLeaderboardLoading(true);

      try {
        const { profile: loadedProfile, isFirstLogin, wasRestored, wasExpiredReset } =
          await loadOrCreatePlayerProfile(user);
        profileRef.current = loadedProfile;
        setProfile(loadedProfile);
        setScreen('hub');

        setDeletionNotice(null);
        try {
          localStorage.removeItem('craftiq_pending_deletion');
        } catch {
          // ignore storage failure
        }

        if (wasRestored) {
          setAccountNotice({
            tone: 'restored',
            message:
              'Account restored! Your 7-day deletion timer was cancelled and your IQ, Points, progress, and Leaderboard rank are back.',
          });
          playWelcomeFanfareSound(mutedRef.current);
        } else if (wasExpiredReset) {
          setAccountNotice({
            tone: 'expired',
            message:
              'Your previous 7-day deletion window expired and old data was permanently deleted. A fresh CraftIQ account has started.',
          });
        } else {
          setAccountNotice(null);
        }

        if (isFirstLogin && !wasExpiredReset) {
          let alreadySeen = false;
          try {
            alreadySeen = localStorage.getItem(`craftiq_welcome_seen_${user.uid}`) === '1';
          } catch {
            alreadySeen = false;
          }
          if (!alreadySeen) {
            setWelcomePopupOpen(true);
            playWelcomeFanfareSound(mutedRef.current);
          }
        }

        unsubscribeLeaderboard = subscribeToLeaderboard(
          (entries) => {
            setLeaderboard(entries);
            setLeaderboardLoading(false);
            setLeaderboardError(null);
          },
          (err) => {
            setLeaderboardLoading(false);
            setLeaderboardError(err.message);
          }
        );
      } catch (err) {
        let friendly = 'Could not load your saved progress. Please try signing in again.';
        if (err instanceof Error) {
          const text = err.message.toLowerCase();
          if (text.includes('permission') || text.includes('missing or insufficient')) {
            friendly =
              'Your Google account signed in, but Firestore denied access. Please make sure your Google email is verified and rules are deployed.';
          } else if (text.includes('offline') || text.includes('unavailable') || text.includes('network')) {
            friendly = 'Database is currently unreachable. Please check your internet connection and try again.';
          }
        }
        setAuthError(friendly);
        setScreen('title');
      } finally {
        setAuthReady(true);
      }
      },
      (err) => {
        settled = true;
        window.clearTimeout(readyGuard);
        setAuthError(formatAuthError(err));
        setAuthReady(true);
      }
    );

    return () => {
      window.clearTimeout(readyGuard);
      unsubscribeAuth();
      if (unsubscribeLeaderboard) unsubscribeLeaderboard();
    };
  }, [isAutostartDemo]);

  const persistProfileUpdate = useCallback(
    (updatedProfile: PlayerProfile): void => {
      profileRef.current = updatedProfile;
      setProfile(updatedProfile);

      if (isDemoMode) {
        const updatedLbRow = sanitizeLeaderboardEntry(updatedProfile);
        setLeaderboard((prev) => {
          const exists = prev.some((r) => r.uid === updatedLbRow.uid);
          if (!exists) return [...prev, updatedLbRow];
          return prev.map((r) => (r.uid === updatedLbRow.uid ? updatedLbRow : r));
        });
      } else {
        setSyncError(null);
        savePlayerProgress(updatedProfile).catch(() => {
          setSyncError('Progress sync paused — check your connection.');
        });
      }
    },
    [isDemoMode]
  );

  const handleGoogleSignIn = useCallback(async () => {
    if (isSigningIn) return;
    setAuthError(null);
    setIsSigningIn(true);
    playClickSound(muted);

    if (demoDeletedSnapshotRef.current) {
      const snapshot = demoDeletedSnapshotRef.current;
      demoDeletedSnapshotRef.current = null;
      const restoredProfile: PlayerProfile = {
        ...snapshot.profile,
        scheduledDeletionAt: 0,
      };
      const restoredLbRow = sanitizeLeaderboardEntry(restoredProfile);
      const nextLb = snapshot.leaderboard.some((r) => r.uid === restoredLbRow.uid)
        ? snapshot.leaderboard.map((r) => (r.uid === restoredLbRow.uid ? restoredLbRow : r))
        : [...snapshot.leaderboard, restoredLbRow];

      setIsDemoMode(true);
      profileRef.current = restoredProfile;
      setProfile(restoredProfile);
      setLeaderboard(nextLb);
      setDeletionNotice(null);
      try {
        localStorage.removeItem('craftiq_pending_deletion');
      } catch {
        // ignore storage errors
      }
      setAccountNotice({
        tone: 'restored',
        message:
          'Account restored! Your 7-day deletion timer was cancelled and your IQ, Points, progress, and Leaderboard rank are back.',
      });
      setScreen('hub');
      setActiveTab('arena');
      playWelcomeFanfareSound(muted);
      setIsSigningIn(false);
      return;
    }

    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (
        (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') &&
        !isEmbeddedIframe()
      ) {
        setAuthError('Popup was blocked by your browser. Redirecting to Google Sign-In...');
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr) {
          setAuthError(formatAuthError(redirectErr));
        }
      } else {
        setAuthError(formatAuthError(err));
      }
    } finally {
      setIsSigningIn(false);
    }
  }, [isSigningIn, muted]);

  const handleSignOut = useCallback(async () => {
    playClickSound(muted);
    if (isDemoMode) {
      setIsDemoMode(false);
      setProfile(null);
      profileRef.current = null;
      setLeaderboard([]);
      setScreen('title');
      return;
    }
    await signOut(auth);
  }, [isDemoMode, muted]);

  const handleDeleteAccount = useCallback(async () => {
    const current = profileRef.current;
    if (!current) return;
    playModalCloseSound(muted);

    if (isDemoMode) {
      const deadlineMs = computeDeletionDeadlineMs(Date.now());
      const withoutPlayer = leaderboard.filter((r) => r.uid !== current.uid);
      demoDeletedSnapshotRef.current = {
        profile: { ...current, scheduledDeletionAt: deadlineMs },
        leaderboard: withoutPlayer,
        deadlineMs,
      };
      const notice = { deadlineMs, label: current.displayName };
      setDeletionNotice(notice);
      try {
        localStorage.setItem('craftiq_pending_deletion', JSON.stringify(notice));
      } catch {
        // ignore storage errors
      }
      setAccountNotice(null);
      setProfileModalOpen(false);
      setProfile(null);
      profileRef.current = null;
      setLeaderboard(withoutPlayer);
      setScreen('title');
      return;
    }

    const deadlineMs = await scheduleAccountDeletion(current.uid);
    const notice = { deadlineMs, label: current.displayName };
    setDeletionNotice(notice);
    try {
      localStorage.setItem('craftiq_pending_deletion', JSON.stringify(notice));
    } catch {
      // ignore storage errors
    }
    setAccountNotice(null);
    setProfileModalOpen(false);
    await signOut(auth);
  }, [isDemoMode, leaderboard, muted]);

  const handleSaveIdentity = useCallback(
    async (newName: string, newPhotoURL: string) => {
      const current = profileRef.current;
      if (!current) return;
      const updatedProfile: PlayerProfile = {
        ...current,
        displayName: newName,
        photoURL: newPhotoURL,
      };
      profileRef.current = updatedProfile;
      setProfile(updatedProfile);

      if (isDemoMode) {
        const updatedLbRow = sanitizeLeaderboardEntry(updatedProfile);
        setLeaderboard((prev) =>
          prev.map((r) => (r.uid === updatedLbRow.uid ? updatedLbRow : r))
        );
      } else {
        await savePlayerProgress(updatedProfile);
      }
      playSaveIdentitySound(muted);
    },
    [isDemoMode, muted]
  );

  const handleCloseWelcomePopup = useCallback(() => {
    playModalCloseSound(muted);
    setWelcomePopupOpen(false);
    const current = profileRef.current;
    if (current) {
      try {
        localStorage.setItem(`craftiq_welcome_seen_${current.uid}`, '1');
      } catch {
        // ignore storage errors
      }
    }
  }, [muted]);

  const exitNativeFullscreen = useCallback(() => {
    if (typeof document !== 'undefined' && document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  const startRound = useCallback(
    async (difficulty: Difficulty) => {
      const current = profileRef.current;
      if (!current) return;
      startBackgroundMusic();
      playModeStartSound(muted, difficulty);
      setRoundExitNotice(null);

      // Lock into native browser fullscreen on user gesture (fallback overlay still enforces focus lock)
      if (typeof document !== 'undefined' && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }

      try {
        const bank = await loadQuestionBank();
        const cursor = getModeProgress(current, difficulty);
        const picked = selectRoundQuestionsFromCursor(
          bank,
          difficulty,
          cursor,
          QUESTIONS_PER_ROUND
        );
        roundStatsRef.current = {
          iqBefore: current.iqLevel,
          correctCount: 0,
          pointsEarned: 0,
          bestRoundStreak: 0,
          currentRoundStreak: 0,
        };
        setActiveDifficulty(difficulty);
        setRoundQuestions(picked);
        setQuestionIndex(0);
        setRoundSummary(null);
        setActiveTab('arena');
        setScreen('playing');
      } catch {
        exitNativeFullscreen();
        setRoundExitNotice('Could not load questions right now. Please check your connection and try again.');
        setScreen('hub');
      }
    },
    [muted, exitNativeFullscreen]
  );

  const handleForceExitAfterTimeout = useCallback(
    (reason: string) => {
      exitNativeFullscreen();
      setRoundExitNotice(
        `${reason} Your previous question has been changed automatically — press Play to start again.`
      );
      setActiveTab('arena');
      setScreen('hub');
    },
    [exitNativeFullscreen]
  );

  // Immediately advance and persist the mode cursor as soon as a question is shown.
  // If a player exits mid-question (via Back, BottomNav, or refresh), that question is burned
  // and re-entering the mode serves a brand-new question.
  const handleQuestionPresented = useCallback(
    (question: QuizQuestion) => {
      const current = profileRef.current;
      if (!current) return;
      const updatedProfile = withIncrementedModeProgress(current, question.difficulty, 1);
      persistProfileUpdate(updatedProfile);
    },
    [persistProfileUpdate]
  );

  const handleSubmitAnswer = useCallback(
    (question: QuizQuestion, selectedIndex: number, responseTimeMs: number): AnswerOutcome => {
      const current = profileRef.current!;
      const isCorrect = selectedIndex === question.correctIndex;

      const outcome = calculateAnswerOutcome({
        currentIq: current.iqLevel,
        currentPoints: current.points,
        currentStreak: current.currentStreak,
        bestStreak: current.bestStreak,
        difficulty: question.difficulty,
        isCorrect,
        responseTimeMs,
      });

      if (isCorrect) {
        playCorrectSound(muted, outcome.nextStreak);
        if (outcome.nextStreak > 0 && outcome.nextStreak % 3 === 0) {
          playStreakMilestoneSound(muted);
        }
      } else {
        playWrongSound(muted);
      }

      if (isCorrect) {
        roundStatsRef.current.correctCount += 1;
        roundStatsRef.current.pointsEarned += outcome.pointsDelta;
        roundStatsRef.current.currentRoundStreak += 1;
        roundStatsRef.current.bestRoundStreak = Math.max(
          roundStatsRef.current.bestRoundStreak,
          roundStatsRef.current.currentRoundStreak
        );
      } else {
        roundStatsRef.current.currentRoundStreak = 0;
      }

      const nextAnsweredIds = current.answeredIds.includes(question.id)
        ? current.answeredIds
        : [...current.answeredIds, question.id];

      const updatedProfile: PlayerProfile = {
        ...current,
        iqLevel: outcome.nextIq,
        points: outcome.nextPoints,
        totalAnswered: current.totalAnswered + 1,
        easyCorrect:
          current.easyCorrect + (isCorrect && question.difficulty === 'easy' ? 1 : 0),
        normalCorrect:
          current.normalCorrect + (isCorrect && question.difficulty === 'normal' ? 1 : 0),
        hardCorrect:
          current.hardCorrect + (isCorrect && question.difficulty === 'hard' ? 1 : 0),
        currentStreak: outcome.nextStreak,
        bestStreak: outcome.nextBestStreak,
        answeredIds: nextAnsweredIds.slice(-200),
      };

      persistProfileUpdate(updatedProfile);
      return outcome;
    },
    [muted, persistProfileUpdate]
  );

  const handleNextQuestion = useCallback(() => {
    playClickSound(muted);
    if (questionIndex + 1 < roundQuestions.length) {
      setQuestionIndex((idx) => idx + 1);
      return;
    }

    const stats = roundStatsRef.current;
    playRoundCompleteSound(muted, stats.correctCount >= 3);
    const latest = profileRef.current;
    exitNativeFullscreen();
    setRoundSummary({
      difficulty: activeDifficulty,
      questionsTotal: roundQuestions.length,
      correctCount: stats.correctCount,
      iqBefore: stats.iqBefore,
      iqAfter: latest ? latest.iqLevel : stats.iqBefore,
      pointsEarned: stats.pointsEarned,
      bestRoundStreak: stats.bestRoundStreak,
    });
    setScreen('gameover');
  }, [questionIndex, roundQuestions.length, activeDifficulty, muted, exitNativeFullscreen]);

  const playerRank = useMemo(() => {
    if (!profile || leaderboard.length === 0) return null;
    return getPlayerPosition(leaderboard, profile.uid);
  }, [leaderboard, profile]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F1F5F9] dark:bg-[#0F1215] text-slate-600 dark:text-slate-300 flex items-center justify-center p-6">
        <div className="text-sm font-medium">Loading CraftIQ...</div>
      </div>
    );
  }

  if (!profile || screen === 'title') {
    return (
      <TitleScreen
        onGoogleSignIn={handleGoogleSignIn}
        isSigningIn={isSigningIn}
        authError={authError}
        deletionNotice={deletionNotice}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        audioSettings={audioSettings}
        onChangeAudioSettings={handleChangeAudioSettings}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-[#0F1215] text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <GameHud
        profile={{
          ...profile,
          displayName: profile.displayName || 'Crafter',
        }}
        playerRank={playerRank}
        totalPlayers={leaderboard.length}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenProfileEdit={() => {
          playModalOpenSound(muted);
          setProfileModalOpen(true);
        }}
        audioSettings={audioSettings}
        onChangeAudioSettings={handleChangeAudioSettings}
        onSignOut={() => void handleSignOut()}
        isDemoMode={isDemoMode}
      />

      {syncError && (
        <div className="bg-amber-100 dark:bg-amber-950/50 border-b border-amber-400/50 dark:border-amber-500/30 px-4 py-1.5 text-center text-xs text-amber-900 dark:text-amber-200">
          {syncError}
        </div>
      )}

      {accountNotice && (
        <div
          data-testid="account-status-banner"
          className={`border-b px-4 py-2 text-center text-xs flex items-center justify-center gap-3 ${
            accountNotice.tone === 'restored'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400/50 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
              : 'bg-amber-50 dark:bg-amber-950/50 border-amber-400/50 dark:border-amber-500/30 text-amber-900 dark:text-amber-200'
          }`}
        >
          <span>{accountNotice.message}</span>
          <button
            type="button"
            onClick={() => setAccountNotice(null)}
            className="underline font-semibold cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {roundExitNotice && (
        <div
          data-testid="round-exit-notice"
          role="status"
          className="border-b border-rose-400/50 dark:border-rose-500/35 bg-rose-50 dark:bg-rose-950/45 px-4 py-2 text-center text-xs text-rose-900 dark:text-rose-200 flex items-center justify-center gap-3"
        >
          <span>{roundExitNotice}</span>
          <button
            type="button"
            onClick={() => setRoundExitNotice(null)}
            className="underline font-semibold cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      <main className="flex-1 pb-20">
        <Suspense
          fallback={
            <div className="max-w-5xl mx-auto px-4 py-12 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
              Loading...
            </div>
          }
        >
          {activeTab === 'leaderboard' ? (
            <LeaderboardView
              entries={
                leaderboard.length > 0
                  ? leaderboard
                  : [
                      {
                        uid: profile.uid,
                        displayName: profile.displayName,
                        photoURL: profile.photoURL,
                        iqLevel: profile.iqLevel,
                        points: profile.points,
                        totalAnswered: profile.totalAnswered,
                        hardCorrect: profile.hardCorrect,
                        bestStreak: profile.bestStreak,
                        rankTitle: getIqRankTitle(profile.iqLevel),
                      },
                    ]
              }
              profile={profile}
              loading={leaderboardLoading}
              error={leaderboardError}
            />
          ) : screen === 'playing' ? (
            <QuizArena
              difficulty={activeDifficulty}
              questions={roundQuestions}
              currentIndex={questionIndex}
              currentStreak={profile.currentStreak}
              audioSettings={audioSettings}
              onChangeAudioSettings={handleChangeAudioSettings}
              onQuestionPresented={handleQuestionPresented}
              onSubmitAnswer={handleSubmitAnswer}
              onNextQuestion={handleNextQuestion}
              onForceExitAfterTimeout={handleForceExitAfterTimeout}
            />
          ) : screen === 'gameover' && roundSummary ? (
            <RoundSummaryModal
              summary={roundSummary}
              playerRank={playerRank}
              totalPoints={profile.points}
              onPlayAgain={() => void startRound(activeDifficulty)}
              onChooseMode={() => {
                playClickSound(muted);
                setScreen('hub');
              }}
              onOpenLeaderboard={() => {
                playClickSound(muted);
                setActiveTab('leaderboard');
              }}
            />
          ) : (
            <ModeSelectHub
              profile={profile}
              muted={muted}
              onStartMode={(d) => void startRound(d)}
            />
          )}
        </Suspense>
      </main>

      <BottomNav
        activeTab={activeTab}
        onTabChange={(tab) => {
          playTabSwitchSound(muted);
          setActiveTab(tab);
          if (screen === 'playing' || screen === 'gameover') {
            setScreen('hub');
          }
        }}
      />

      <Suspense fallback={null}>
        {profileModalOpen && (
          <ProfileEditModal
            isOpen={profileModalOpen}
            muted={muted}
            currentName={profile.displayName}
            currentPhotoURL={profile.photoURL}
            googlePhotoURL={googlePhotoURL}
            onClose={() => setProfileModalOpen(false)}
            onSave={handleSaveIdentity}
            onDeleteAccount={handleDeleteAccount}
          />
        )}

        {welcomePopupOpen && (
          <WelcomePopupModal
            isOpen={welcomePopupOpen}
            playerName={profile.displayName}
            onClose={handleCloseWelcomePopup}
          />
        )}
      </Suspense>
    </div>
  );
}
