import { useEffect, useRef, useState } from 'react';
import { Minus, Music2, Plus, Sparkles, Volume1, Volume2, VolumeX } from 'lucide-react';
import {
  type AudioSettings,
  playClickSound,
  playUnmuteSound,
  startBackgroundMusic,
} from '../utils/sound';

interface AudioControlPopoverProps {
  settings: AudioSettings;
  onChange: (next: AudioSettings) => void;
  align?: 'right' | 'left';
  buttonClassName?: string;
}

function VolumeSliderRow({
  id,
  label,
  icon,
  value,
  disabled,
  onChange,
  onStepCommit,
}: {
  id: string;
  label: string;
  icon: React.ReactNode;
  value: number;
  disabled?: boolean;
  onChange: (val: number) => void;
  onStepCommit?: () => void;
}) {
  const pct = Math.round(value * 100);
  const step = (delta: number) => {
    const next = Math.max(0, Math.min(1, Math.round((value + delta) * 20) / 20));
    onChange(next);
    if (onStepCommit) onStepCommit();
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <label
          htmlFor={id}
          className={`flex items-center gap-1.5 font-semibold ${
            disabled ? 'text-slate-400 dark:text-slate-500' : 'text-slate-700 dark:text-slate-200'
          }`}
        >
          {icon}
          <span>{label}</span>
        </label>
        <span className="font-mono text-[11px] font-bold text-slate-600 dark:text-slate-300 tabular-nums">
          {pct}%
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          onClick={() => step(-0.05)}
          className="craftiq-btn w-6 h-6 rounded border border-slate-200 dark:border-white/10 bg-slate-100 hover:bg-slate-200 dark:bg-[#1E242B] dark:hover:bg-[#28303A] flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
        >
          <Minus className="w-3 h-3" />
        </button>

        <input
          id={id}
          type="range"
          min={0}
          max={100}
          step={1}
          value={pct}
          onChange={(e) => onChange(Number(e.target.value) / 100)}
          onMouseUp={() => onStepCommit?.()}
          onTouchEnd={() => onStepCommit?.()}
          className="flex-1 h-1.5 accent-emerald-500 cursor-pointer"
        />

        <button
          type="button"
          aria-label={`Increase ${label}`}
          onClick={() => step(0.05)}
          className="craftiq-btn w-6 h-6 rounded border border-slate-200 dark:border-white/10 bg-slate-100 hover:bg-slate-200 dark:bg-[#1E242B] dark:hover:bg-[#28303A] flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}

export function AudioControlPopover({
  settings,
  onChange,
  align = 'right',
  buttonClassName,
}: AudioControlPopoverProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open]);

  const effectiveMuted = settings.muted || settings.masterVolume === 0;
  const Icon = effectiveMuted ? VolumeX : settings.masterVolume < 0.45 ? Volume1 : Volume2;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        data-testid="audio-control-btn"
        aria-label="Audio & Volume Controls"
        aria-expanded={open}
        title="Audio & Volume (M to mute)"
        onClick={(e) => {
          e.currentTarget.blur();
          startBackgroundMusic();
          setOpen((prev) => !prev);
        }}
        className={
          buttonClassName ||
          'craftiq-btn w-8 h-8 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-100 hover:bg-slate-200 dark:bg-[#1B2026] dark:hover:bg-[#232A32] flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer'
        }
      >
        <Icon className="w-4 h-4" />
      </button>

      {open && (
        <div
          data-testid="audio-popover"
          role="dialog"
          aria-label="Audio & Volume Controls"
          className={`animate-craftiq-modal fixed left-3 right-3 top-16 mx-auto sm:mx-0 sm:absolute sm:top-full sm:mt-2 ${
            align === 'right' ? 'sm:left-auto sm:right-0' : 'sm:right-auto sm:left-0'
          } z-[70] w-auto max-w-[320px] sm:w-[312px] rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#171B20] shadow-2xl p-4 space-y-3.5 text-slate-800 dark:text-slate-100`}
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-1.5 text-xs font-bold tracking-tight whitespace-nowrap">
              <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>Audio &amp; Focus</span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                data-testid="toggle-music-btn"
                onClick={() => {
                  const nextEnabled = !settings.musicEnabled;
                  if (nextEnabled) startBackgroundMusic();
                  onChange({ ...settings, musicEnabled: nextEnabled });
                }}
                className={`craftiq-btn px-2 py-1 rounded-md text-[11px] font-semibold border whitespace-nowrap cursor-pointer transition-colors ${
                  settings.musicEnabled
                    ? 'border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#1E242B] text-slate-500 dark:text-slate-400'
                }`}
              >
                {settings.musicEnabled ? 'Music On' : 'Music Off'}
              </button>

              <button
                type="button"
                data-testid="toggle-mute-btn"
                onClick={() => {
                  const nextMuted = !settings.muted;
                  onChange({ ...settings, muted: nextMuted });
                  if (!nextMuted) {
                    startBackgroundMusic();
                    playUnmuteSound();
                  }
                }}
                className={`craftiq-btn px-2 py-1 rounded-md text-[11px] font-semibold border whitespace-nowrap cursor-pointer transition-colors ${
                  settings.muted
                    ? 'border-rose-500/45 bg-rose-50 dark:bg-rose-950/45 text-rose-700 dark:text-rose-300'
                    : 'border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#1E242B] text-slate-700 dark:text-slate-200'
                }`}
              >
                {settings.muted ? 'Muted' : 'Mute'}
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <VolumeSliderRow
              id="craftiq-master-vol"
              label="Master Volume"
              icon={<Volume2 className="w-3.5 h-3.5 text-sky-500" />}
              value={settings.masterVolume}
              disabled={settings.muted}
              onChange={(masterVolume) =>
                onChange({ ...settings, masterVolume, muted: masterVolume === 0 ? true : false })
              }
            />

            <VolumeSliderRow
              id="craftiq-music-vol"
              label="Focus Music"
              icon={<Music2 className="w-3.5 h-3.5 text-emerald-500" />}
              value={settings.musicVolume}
              disabled={settings.muted || !settings.musicEnabled}
              onChange={(musicVolume) => {
                if (musicVolume > 0) startBackgroundMusic();
                onChange({
                  ...settings,
                  musicVolume,
                  musicEnabled: musicVolume > 0 ? true : settings.musicEnabled,
                });
              }}
            />

            <VolumeSliderRow
              id="craftiq-sfx-vol"
              label="Sound Effects"
              icon={<Sparkles className="w-3.5 h-3.5 text-amber-500" />}
              value={settings.sfxVolume}
              disabled={settings.muted}
              onChange={(sfxVolume) => onChange({ ...settings, sfxVolume })}
              onStepCommit={() => playClickSound(settings.muted)}
            />
          </div>

          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug pt-1 border-t border-slate-200 dark:border-white/10">
            Low-volume calm ambient music with subtle 10 Hz focus pulse runs in the background. Adjust sliders or use <strong className="font-mono">- / +</strong> anytime.
          </p>
        </div>
      )}
    </div>
  );
}
