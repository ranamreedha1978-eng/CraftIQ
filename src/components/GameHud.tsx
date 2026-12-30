import { LogOut, Moon, Pencil, Sun } from 'lucide-react';
import { getIqRankTitle } from '../game/scoring';
import type { PlayerProfile, ThemeMode } from '../types/game';
import type { AudioSettings } from '../utils/sound';
import { AudioControlPopover } from './AudioControlPopover';
import { BrandLogo } from './BrandLogo';
import { MinecraftAvatar } from './MinecraftAvatar';

interface GameHudProps {
  profile: PlayerProfile;
  playerRank: number | null;
  totalPlayers: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenProfileEdit: () => void;
  audioSettings: AudioSettings;
  onChangeAudioSettings: (next: AudioSettings) => void;
  onSignOut: () => void;
  isDemoMode: boolean;
}

export function GameHud({
  profile,
  playerRank,
  totalPlayers,
  theme,
  onToggleTheme,
  onOpenProfileEdit,
  audioSettings,
  onChangeAudioSettings,
  onSignOut,
  isDemoMode,
}: GameHudProps) {
  const rankTitle = getIqRankTitle(profile.iqLevel);

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200 dark:border-white/10 bg-white dark:bg-[#14181D] shadow-xs transition-colors">
      <div className="max-w-5xl mx-auto px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left: CraftIQ Custom Crest + Editable Player Identity */}
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandLogo sizeClass="w-8 h-8 sm:w-9 sm:h-9" />

          <button
            type="button"
            onClick={onOpenProfileEdit}
            title="Edit player name & logo"
            className="craftiq-btn group flex items-center gap-2 min-w-0 rounded-lg px-2 py-1 -mx-1 hover:bg-slate-100 dark:hover:bg-white/5 text-left cursor-pointer"
          >
            <MinecraftAvatar
              photoURL={profile.photoURL}
              displayName={profile.displayName}
              sizeClass="w-8 h-8"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-display font-bold text-sm text-slate-900 dark:text-white truncate max-w-[130px] sm:max-w-[170px]">
                  {profile.displayName}
                </span>
                <Pencil className="w-3 h-3 text-slate-400 group-hover:text-emerald-500 shrink-0 transition-colors" />
                {isDemoMode && (
                  <span className="hidden sm:inline text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    · Practice
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[180px]">
                {rankTitle}
              </p>
            </div>
          </button>
        </div>

        {/* Center: Dual Live Score Readouts (IQ Level & Points + Position) */}
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="flex flex-col" data-testid="hud-iq">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 leading-none mb-1">
              IQ Level
            </span>
            <span className="font-mono font-bold text-lg sm:text-xl text-sky-600 dark:text-sky-400 tabular-nums leading-none">
              {profile.iqLevel}
            </span>
          </div>

          <div className="h-6 w-px bg-slate-200 dark:bg-white/10" aria-hidden="true" />

          <div className="flex flex-col" data-testid="hud-points">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 leading-none mb-1">
              Points
            </span>
            <span className="font-mono font-bold text-lg sm:text-xl text-emerald-600 dark:text-emerald-400 tabular-nums leading-none">
              {profile.points}
            </span>
          </div>

          <div className="h-6 w-px bg-slate-200 dark:bg-white/10" aria-hidden="true" />

          <div className="flex flex-col" data-testid="hud-rank">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 leading-none mb-1">
              Position
            </span>
            <span className="font-mono font-bold text-lg sm:text-xl text-amber-600 dark:text-amber-400 tabular-nums leading-none">
              {playerRank ? `#${playerRank}` : '—'}
              {playerRank && totalPlayers > 0 && (
                <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400 ml-0.5">
                  /{totalPlayers}
                </span>
              )}
            </span>
          </div>
        </div>

        {/* Right: Theme Toggle, Mute, Sign Out */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="theme-toggle"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleTheme();
            }}
            className="craftiq-btn w-8 h-8 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-100 hover:bg-slate-200 dark:bg-[#1B2026] dark:hover:bg-[#232A32] flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          <AudioControlPopover
            settings={audioSettings}
            onChange={onChangeAudioSettings}
            align="right"
          />

          <button
            type="button"
            onClick={onSignOut}
            className="craftiq-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-100 hover:bg-slate-200 dark:bg-[#1B2026] dark:hover:bg-[#232A32] text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
