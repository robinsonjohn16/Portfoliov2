'use client';

// Stylized "browser + star + clouds" illustration, pure SVG. No external assets.
export default function HeroIllustration({ className = "" }) {
  return (
    <svg
      viewBox="0 0 320 220"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <linearGradient id="cloudPink" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fecaca" />
          <stop offset="100%" stopColor="#fbcfe8" />
        </linearGradient>
        <linearGradient id="cloudBlue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#c7d2fe" />
          <stop offset="100%" stopColor="#ddd6fe" />
        </linearGradient>
        <linearGradient id="browserBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#eef2ff" />
        </linearGradient>
        <linearGradient id="starGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#facc15" />
        </linearGradient>
        <filter id="softShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#312e81" floodOpacity="0.18" />
        </filter>
      </defs>

      {/* Clouds */}
      <ellipse cx="80" cy="120" rx="70" ry="50" fill="url(#cloudPink)" opacity="0.85" />
      <ellipse cx="250" cy="100" rx="80" ry="55" fill="url(#cloudBlue)" opacity="0.85" />
      <ellipse cx="280" cy="170" rx="50" ry="30" fill="url(#cloudBlue)" opacity="0.7" />
      <ellipse cx="40" cy="180" rx="40" ry="25" fill="url(#cloudPink)" opacity="0.6" />

      {/* Sparkles */}
      <g fill="#a78bfa">
        <path d="M30 60 l3 0 l-1 -8 l-1 8 l-8 -1 l8 1 l-1 8 l1 -8 z" opacity="0.8" />
        <path d="M300 50 l2 0 l-1 -6 l-1 6 l-6 -1 l6 1 l-1 6 l1 -6 z" opacity="0.7" />
        <path d="M20 200 l2 0 l-1 -5 l-1 5 l-5 -1 l5 1 l-1 5 l1 -5 z" opacity="0.6" />
      </g>
      <circle cx="305" cy="130" r="2" fill="#a78bfa" opacity="0.5" />
      <circle cx="15" cy="110" r="1.8" fill="#a78bfa" opacity="0.5" />

      {/* Browser window */}
      <g filter="url(#softShadow)">
        <rect x="78" y="50" width="180" height="130" rx="12" fill="url(#browserBg)" />
        {/* Title bar */}
        <rect x="78" y="50" width="180" height="22" rx="12" fill="#312e81" />
        <rect x="78" y="62" width="180" height="10" fill="#312e81" />
        <circle cx="91" cy="61" r="3" fill="#ef4444" />
        <circle cx="101" cy="61" r="3" fill="#fbbf24" />
        <circle cx="111" cy="61" r="3" fill="#22c55e" />

        {/* Content rows */}
        <rect x="92" y="90" width="56" height="60" rx="6" fill="#e0e7ff" />
        <circle cx="120" cy="115" r="11" fill="#c7d2fe" />
        <rect x="106" y="135" width="28" height="6" rx="2" fill="#c7d2fe" />

        <rect x="158" y="90" width="40" height="6" rx="2" fill="#1e1b4b" opacity="0.85" />
        <rect x="158" y="102" width="56" height="5" rx="2" fill="#1e1b4b" opacity="0.4" />
        <rect x="158" y="113" width="50" height="5" rx="2" fill="#1e1b4b" opacity="0.4" />

        <rect x="158" y="128" width="42" height="22" rx="6" fill="#fed7aa" />
        <rect x="206" y="128" width="42" height="22" rx="6" fill="#bbf7d0" />

        <rect x="92" y="158" width="156" height="6" rx="2" fill="#e0e7ff" />
      </g>

      {/* Star with smile (parked to bottom-right of browser) */}
      <g transform="translate(212 130)" filter="url(#softShadow)">
        <path
          d="M30 0 L37 22 L60 22 L41 35 L48 56 L30 43 L12 56 L19 35 L0 22 L23 22 Z"
          fill="url(#starGrad)"
          stroke="#eab308"
          strokeWidth="1"
        />
        {/* Eyes */}
        <circle cx="24" cy="28" r="2.2" fill="#1e1b4b" />
        <circle cx="36" cy="28" r="2.2" fill="#1e1b4b" />
        {/* Smile */}
        <path d="M25 36 Q30 41 35 36" stroke="#1e1b4b" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}
