import { useEffect, useState } from 'react';

export interface AvatarPreset {
  id: string;
  label: string;
  value: string;
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  { id: 'emerald', label: 'Emerald Gem', value: 'preset:emerald' },
  { id: 'redstone', label: 'Redstone Core', value: 'preset:redstone' },
  { id: 'diamond', label: 'Diamond Crystal', value: 'preset:diamond' },
  { id: 'creeper', label: 'Creeper Emblem', value: 'preset:creeper' },
  { id: 'netherite', label: 'Netherite Ingot', value: 'preset:netherite' },
  { id: 'ender', label: 'Eye of Ender', value: 'preset:ender' },
  { id: 'gold', label: 'Golden Block', value: 'preset:gold' },
  { id: 'command', label: 'Command Cube', value: 'preset:command' },
];

function PresetSvg({ presetId, sizeClass }: { presetId: string; sizeClass: string }) {
  switch (presetId) {
    case 'redstone':
      return (
        <svg viewBox="0 0 36 36" className={sizeClass} aria-hidden="true">
          <rect width="36" height="36" rx="7" fill="#2A0F14" />
          <polygon points="18,6 28,13 28,23 18,30 8,23 8,13" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1.5" />
          <polygon points="18,6 28,13 18,18 8,13" fill="#F87171" />
        </svg>
      );
    case 'diamond':
      return (
        <svg viewBox="0 0 36 36" className={sizeClass} aria-hidden="true">
          <rect width="36" height="36" rx="7" fill="#0C2634" />
          <polygon points="18,6 29,14 25,28 11,28 7,14" fill="#0EA5E9" stroke="#BAE6FD" strokeWidth="1.5" />
          <polygon points="18,6 29,14 18,19 7,14" fill="#67E8F9" />
        </svg>
      );
    case 'creeper':
      return (
        <svg viewBox="0 0 36 36" className={sizeClass} aria-hidden="true">
          <rect width="36" height="36" rx="7" fill="#15803D" />
          <rect x="8" y="9" width="6" height="6" fill="#052E16" />
          <rect x="22" y="9" width="6" height="6" fill="#052E16" />
          <rect x="14" y="15" width="8" height="6" fill="#052E16" />
          <rect x="11" y="19" width="4" height="9" fill="#052E16" />
          <rect x="21" y="19" width="4" height="9" fill="#052E16" />
        </svg>
      );
    case 'netherite':
      return (
        <svg viewBox="0 0 36 36" className={sizeClass} aria-hidden="true">
          <rect width="36" height="36" rx="7" fill="#1C1917" />
          <polygon points="8,14 14,9 28,13 28,23 22,27 8,23" fill="#44403C" stroke="#A8A29E" strokeWidth="1.5" />
          <polygon points="8,14 14,9 28,13 22,18" fill="#78716C" />
        </svg>
      );
    case 'ender':
      return (
        <svg viewBox="0 0 36 36" className={sizeClass} aria-hidden="true">
          <rect width="36" height="36" rx="7" fill="#042F2E" />
          <circle cx="18" cy="18" r="10" fill="#0D9488" stroke="#5EEAD4" strokeWidth="1.5" />
          <ellipse cx="18" cy="18" rx="3" ry="7" fill="#022C22" />
          <circle cx="16.5" cy="15.5" r="1.5" fill="#CCFBF1" />
        </svg>
      );
    case 'gold':
      return (
        <svg viewBox="0 0 36 36" className={sizeClass} aria-hidden="true">
          <rect width="36" height="36" rx="7" fill="#422006" />
          <rect x="6" y="6" width="24" height="24" rx="4" fill="#F59E0B" stroke="#FDE68A" strokeWidth="1.5" />
          <polygon points="6,6 30,6 24,13 12,13" fill="#FCD34D" />
        </svg>
      );
    case 'command':
      return (
        <svg viewBox="0 0 36 36" className={sizeClass} aria-hidden="true">
          <rect width="36" height="36" rx="7" fill="#431407" />
          <rect x="6" y="6" width="24" height="24" rx="3" fill="#C2410C" stroke="#FDBA74" strokeWidth="1.5" />
          <rect x="13" y="13" width="10" height="10" rx="1.5" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.5" />
        </svg>
      );
    case 'emerald':
    default:
      return (
        <svg viewBox="0 0 36 36" className={sizeClass} aria-hidden="true">
          <rect width="36" height="36" rx="7" fill="#064E3B" />
          <polygon points="18,6 28,13 28,23 18,30 8,23 8,13" fill="#10B981" stroke="#A7F3D0" strokeWidth="1.5" />
          <polygon points="18,6 28,13 18,18 8,13" fill="#6EE7B7" />
        </svg>
      );
  }
}

interface MinecraftAvatarProps {
  photoURL: string;
  displayName: string;
  sizeClass?: string;
}

export function MinecraftAvatar({
  photoURL,
  displayName,
  sizeClass = 'w-8 h-8',
}: MinecraftAvatarProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [photoURL]);

  if (photoURL.startsWith('preset:')) {
    const presetId = photoURL.slice('preset:'.length);
    return <PresetSvg presetId={presetId} sizeClass={`${sizeClass} rounded-md shrink-0`} />;
  }

  if (photoURL && !imgError) {
    return (
      <img
        src={photoURL}
        alt={displayName}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${sizeClass} rounded-md object-cover border border-slate-300 dark:border-white/15 shrink-0`}
      />
    );
  }

  const initials = displayName
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={`${sizeClass} rounded-md bg-emerald-100 dark:bg-emerald-950 border border-emerald-500/40 flex items-center justify-center text-xs font-bold text-emerald-700 dark:text-emerald-300 shrink-0`}
    >
      {initials || 'MC'}
    </div>
  );
}
