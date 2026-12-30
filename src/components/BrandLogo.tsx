import { useState } from 'react';
import brandLogoImg from '../assets/images/craftiq_brand_logo_1797412118049.jpg';

interface BrandLogoProps {
  sizeClass?: string;
  className?: string;
}

export function BrandLogo({ sizeClass = 'w-10 h-10', className = '' }: BrandLogoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <svg
        viewBox="0 0 52 52"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="CraftIQ Emblem"
        className={`${sizeClass} shrink-0 rounded-xl border border-emerald-500/40 bg-[#14181D] ${className}`}
      >
        <rect x="2" y="2" width="48" height="48" rx="10" fill="#171B20" stroke="#334155" strokeWidth="2" />
        <polygon points="26,9 40,18 40,34 26,43 12,34 12,18" fill="#064E3B" stroke="#10B981" strokeWidth="2" />
        <polygon points="26,9 40,18 26,25 12,18" fill="#34D399" fillOpacity="0.85" />
        <polygon points="26,25 40,18 40,34 26,43" fill="#059669" fillOpacity="0.9" />
        <circle cx="38" cy="14" r="3.5" fill="#EF4444" stroke="#0F1215" strokeWidth="1.5" />
      </svg>
    );
  }

  return (
    <div
      className={`${sizeClass} shrink-0 rounded-xl overflow-hidden border border-emerald-500/40 bg-[#0F1215] shadow-md shadow-emerald-950/30 ring-1 ring-white/10 ${className}`}
    >
      <img
        src={brandLogoImg}
        alt="CraftIQ Brand Logo"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
