import { useId } from 'react';
import { ArtworkFrame } from '../ArtworkFrame';
import { PALETTE } from '../palette';

const HOLE_OFFSETS = Array.from({ length: 5 }, (_, holeIndex) => 66 + holeIndex * 17);

export function MedalArtwork() {
  const gradientId = useId();
  return (
    <ArtworkFrame>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F1F1F2" />
          <stop offset=".55" stopColor="#C9CBCF" />
          <stop offset="1" stopColor="#E6E7E9" />
        </linearGradient>
      </defs>
      <rect x="38" y="38" width="124" height="124" rx="3" fill={PALETTE.red} />
      <rect
        x="45"
        y="45"
        width="110"
        height="110"
        fill="none"
        stroke="#E9C9A6"
        strokeWidth="9"
        strokeDasharray="2 5"
      />
      <rect x="56" y="56" width="88" height="88" fill={`url(#${gradientId})`} />
      <g fill="#8a7b72" opacity=".5">
        {HOLE_OFFSETS.map((offsetX) => (
          <g key={offsetX}>
            <circle cx={offsetX} cy="64" r="2.2" />
            <circle cx={offsetX} cy="136" r="2.2" />
          </g>
        ))}
      </g>
      <g fill="none" stroke="#8E9298" strokeWidth="2" strokeLinecap="round">
        <ellipse cx="100" cy="106" rx="19" ry="23" />
        <line x1="100" y1="84" x2="100" y2="129" />
        <circle cx="100" cy="78" r="7" />
        <path d="M96 72 q-4 -8 -10 -8 M104 72 q4 -8 10 -8" />
        <path d="M81 96 l-10 -5 M81 108 l-12 0 M83 120 l-10 6 M119 96 l10 -5 M119 108 l12 0 M117 120 l10 6" />
      </g>
      <g fill="#B0463C">
        <circle cx="91" cy="98" r="3" />
        <circle cx="109" cy="98" r="3" />
        <circle cx="90" cy="114" r="3" />
        <circle cx="110" cy="114" r="3" />
      </g>
    </ArtworkFrame>
  );
}
