import { Home, Trophy } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'arena' | 'leaderboard';
  onTabChange: (tab: 'arena' | 'leaderboard') => void;
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 inset-x-0 z-40 h-14 border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#14181D] shadow-[0_-4px_16px_rgba(0,0,0,0.08)] dark:shadow-[0_-6px_20px_rgba(0,0,0,0.35)]"
    >
      <div className="max-w-md mx-auto h-full px-4 grid grid-cols-2 gap-2 items-center">
        <button
          type="button"
          onClick={() => onTabChange('arena')}
          aria-current={activeTab === 'arena' ? 'page' : undefined}
          className={`craftiq-btn h-10 rounded-lg inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer ${
            activeTab === 'arena'
              ? 'voxel-button-bevel bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Home className="w-4 h-4" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('leaderboard')}
          aria-current={activeTab === 'leaderboard' ? 'page' : undefined}
          className={`craftiq-btn h-10 rounded-lg inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer ${
            activeTab === 'leaderboard'
              ? 'voxel-button-bevel bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>Leaderboard</span>
        </button>
      </div>
    </nav>
  );
}
