import { useEffect } from 'react';
import { Award, ShieldCheck, Sparkles, Swords, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface WelcomePopupModalProps {
  isOpen: boolean;
  playerName: string;
  onClose: () => void;
}

export function WelcomePopupModal({
  isOpen,
  playerName,
  onClose,
}: WelcomePopupModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      data-testid="welcome-popup"
      className="animate-craftiq-backdrop fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-popup-title"
    >
      <div className="animate-craftiq-modal voxel-panel max-w-lg w-full rounded-xl p-5 sm:p-6 space-y-4 relative border border-emerald-500/40 shadow-2xl">
        {/* Prominent Top-Right Close Cross (X) */}
        <button
          type="button"
          data-testid="welcome-close-btn"
          aria-label="Close welcome popup"
          onClick={onClose}
          className="craftiq-btn absolute top-3.5 right-3.5 w-9 h-9 rounded-lg bg-slate-100 hover:bg-rose-100 dark:bg-[#232A32] dark:hover:bg-rose-950/60 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-700 hover:text-rose-600 dark:text-slate-200 dark:hover:text-rose-400 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-start gap-3.5 pr-10">
          <BrandLogo sizeClass="w-11 h-11" className="mt-0.5" />
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <Sparkles className="w-4 h-4" />
              <span>Welcome to CraftIQ, {playerName || 'Crafter'}</span>
            </div>

            <h2
              id="welcome-popup-title"
              className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug tracking-tight"
            >
              This game will prove how much you truly know about Minecraft.
            </h2>
          </div>
        </div>

        {/* Engaging Narrative Copy */}
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          From beginner crafting basics to brutal Redstone circuits, boss combat math, and ore Y-levels — every question tests your real survival instincts and builds your official <strong className="text-sky-600 dark:text-sky-400">IQ Level</strong> and <strong className="text-emerald-600 dark:text-emerald-400">Points</strong>.
        </p>

        {/* 3 Compact Feature Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111519] p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
              <Swords className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              <span>3 Skill Arenas</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              50,000 verified questions across Easy (Noob), Normal (Pro), and Hardcore.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111519] p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
              <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Live Rankings</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              Earn +1 Point per hit and climb the global IQ Leaderboard.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111519] p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>Fair Play Only</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              Play honestly — your progress saves automatically per Gmail.
            </p>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-200 dark:border-white/10">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Click <strong className="text-slate-700 dark:text-slate-200">&times;</strong> above anytime to dismiss this message.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="craftiq-btn voxel-button-bevel px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer shrink-0"
          >
            Let&apos;s Play
          </button>
        </div>
      </div>
    </div>
  );
}
