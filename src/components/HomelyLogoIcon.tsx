import React, { useId } from 'react';

interface HomelyLogoIconProps {
  className?: string;
}

export const HomelyLogoIcon: React.FC<HomelyLogoIconProps> = ({ className = 'w-9 h-9' }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `homelyBg-${uid}`;
  const hearthId = `homelyHearth-${uid}`;
  const gemId = `homelyGem-${uid}`;
  const sheenId = `homelySheen-${uid}`;

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="4" y1="2" x2="44" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="55%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id={hearthId} x1="24" y1="25" x2="24" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id={gemId} x1="31" y1="10" x2="36" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id={sheenId} x1="6" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Squircle Base */}
      <rect x="2" y="2" width="44" height="44" rx="13" fill={`url(#${bgId})`} />
      <rect x="2" y="2" width="44" height="44" rx="13" fill={`url(#${sheenId})`} />
      <rect
        x="2.6"
        y="2.6"
        width="42.8"
        height="42.8"
        rx="12.4"
        stroke="#FFFFFF"
        strokeOpacity="0.22"
        strokeWidth="1.2"
      />

      {/* Warm Beacon Accent */}
      <circle cx="33.5" cy="13.2" r="2.7" fill={`url(#${gemId})`} />

      {/* Interlocking Cantilevered Roof */}
      <path
        d="M10.5 23.2L24 11.8L37.5 23.2"
        stroke="#FFFFFF"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Architectural "H" House Walls & Lintel Bridge */}
      <path
        d="M14.8 21.5V34.8M33.2 21.5V34.8M14.8 24.8H33.2"
        stroke="#FFFFFF"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Warm Golden Hearth Archway */}
      <path
        d="M20.6 35.8V30.4C20.6 28.52 22.12 27 24 27C25.88 27 27.4 28.52 27.4 30.4V35.8H20.6Z"
        fill={`url(#${hearthId})`}
      />
    </svg>
  );
};
