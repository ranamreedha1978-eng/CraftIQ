import { useState } from 'react';
import brandLogoImg from '../assets/images/craft_iq_cartoon_voxel_logo_1798626718001.jpg';

interface BrandLogoProps {
  sizeClass?: string;
  className?: string;
}

export function BrandLogo({ sizeClass = 'w-10 h-10', className = '' }: BrandLogoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        aria-label="CraftIQ"
        className={`${sizeClass} shrink-0 rounded-xl border border-sky-400/35 bg-[#0B101A] flex flex-col items-center justify-center leading-none select-none shadow-lg shadow-black/40 ${className}`}
      >
        <span className="text-[0.3em] font-extrabold tracking-[0.12em] text-stone-200 uppercase">
          Craft
        </span>
        <span className="text-[0.52em] font-black tracking-tight bg-gradient-to-b from-sky-400 to-amber-400 bg-clip-text text-transparent">
          IQ
        </span>
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} shrink-0 rounded-xl overflow-hidden border border-sky-400/35 bg-[#0B101A] shadow-lg shadow-black/45 ring-1 ring-white/10 ${className}`}
    >
      <img
        src={brandLogoImg}
        alt="CraftIQ Brand Logo"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover scale-[1.06]"
      />
    </div>
  );
}
