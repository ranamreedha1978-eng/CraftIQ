import { useEffect, useState } from 'react';
import { AlertCircle, Clock, Moon, Sun } from 'lucide-react';
import { formatDeletionRemaining } from '../game/scoring';
import type { ThemeMode } from '../types/game';
import { BrandLogo } from './BrandLogo';
import { AudioControlPopover } from './AudioControlPopover';
import type { AudioSettings } from '../utils/sound';
import titleBackdropImg from '../assets/images/mc_title_backdrop_1796376408517.jpg';

interface TitleScreenProps {
  onGoogleSignIn: () => Promise<void>;
  isSigningIn: boolean;
  authError: string | null;
  deletionNotice?: { deadlineMs: number; label?: string } | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
  audioSettings: AudioSettings;
  onChangeAudioSettings: (next: AudioSettings) => void;
}

export function TitleScreen({
  onGoogleSignIn,
  isSigningIn,
  authError,
  deletionNotice = null,
  theme,
  onToggleTheme,
  audioSettings,
  onChangeAudioSettings,
}: TitleScreenProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!deletionNotice) return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, [deletionNotice]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'Enter' || e.key === ' ') && !isSigningIn) {
        const activeTag = document.activeElement?.tagName;
        if (activeTag !== 'BUTTON' && activeTag !== 'A') {
          e.preventDefault();
          void onGoogleSignIn();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSigningIn, onGoogleSignIn]);

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#F1F5F9] dark:bg-[#0F1215] flex items-center transition-colors">
      {!imgFailed && (
        <img
          src={titleBackdropImg}
          alt="Voxel cavern with glowing emerald ore and redstone pathways"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-20 dark:opacity-100"
        />
      )}

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#F1F5F9] via-[#F1F5F9]/95 to-[#F1F5F9]/75 dark:from-[#0F1215] dark:via-[#0F1215]/92 dark:to-[#0F1215]/35"
      />

      <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
        <AudioControlPopover
          settings={audioSettings}
          onChange={onChangeAudioSettings}
          align="right"
          buttonClassName="craftiq-btn w-9 h-9 rounded-lg border border-slate-300 dark:border-white/15 bg-white/95 dark:bg-[#171B20]/95 shadow-sm flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
        />
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="craftiq-btn w-9 h-9 rounded-lg border border-slate-300 dark:border-white/15 bg-white/95 dark:bg-[#171B20]/95 shadow-sm flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      <div className="relative z-10 w-full max-w-5xl mx-auto px-5 sm:px-8 py-12">
        <div className="max-w-xl space-y-6 animate-craftiq-panel">
          <div className="flex items-center gap-4">
            <BrandLogo sizeClass="w-14 h-14 sm:w-16 sm:h-16" />
            <div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
                CraftIQ
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-emerald-600 dark:text-emerald-400 mt-1.5 tracking-wide">
                Minecraft Knowledge &amp; Redstone Arena
              </p>
            </div>
          </div>

          <h2 className="text-xl sm:text-3xl font-bold text-slate-800 dark:text-slate-100 leading-snug text-balance">
            50,000 verified Minecraft questions across Easy, Normal, and Hard modes.
          </h2>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg">
            Sign in with Google to save your IQ Level, Points, and exact progress per mode across every session. Customize your player name and logo, and climb the global leaderboard.
          </p>

          {deletionNotice && deletionNotice.deadlineMs > nowMs && (
            <div
              data-testid="deletion-countdown-banner"
              role="status"
              className="animate-craftiq-reveal flex items-start gap-2.5 rounded-lg border border-amber-500/45 bg-amber-50 dark:bg-amber-950/45 px-4 py-3 text-xs sm:text-sm text-amber-900 dark:text-amber-200"
            >
              <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold">
                  Account scheduled for permanent deletion ({formatDeletionRemaining(deletionNotice.deadlineMs - nowMs)} left)
                </p>
                <p className="text-xs text-amber-800 dark:text-amber-300">
                  {deletionNotice.label ? `${deletionNotice.label} was removed` : 'Removed'} from the global Leaderboard. Sign back in before the 7-day timer ends to cancel deletion and recover all your data.
                </p>
              </div>
            </div>
          )}

          {authError && (
            <div
              role="alert"
              className="animate-craftiq-reveal flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-50 dark:bg-rose-950/50 px-4 py-3 text-xs sm:text-sm text-rose-800 dark:text-rose-200"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-3">
            <button
              type="button"
              data-start="true"
              onClick={() => void onGoogleSignIn()}
              disabled={isSigningIn}
              className="craftiq-btn voxel-button-bevel inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-semibold text-sm sm:text-base disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 shadow-lg shadow-emerald-950/15"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
              </svg>
              <span>
                {isSigningIn
                  ? 'Signing in...'
                  : deletionNotice && deletionNotice.deadlineMs > nowMs
                  ? 'Sign In with Google to Restore Account'
                  : 'Continue with Google'}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-600 dark:text-slate-400 tabular-nums">
            <span>16,667 Easy · 16,667 Normal · 16,666 Hard</span>
            <span aria-hidden="true">·</span>
            <span>Auto-Saved Per Gmail</span>
            <span aria-hidden="true">·</span>
            <span>Press Enter to Start</span>
          </div>
        </div>
      </div>
    </main>
  );
}
