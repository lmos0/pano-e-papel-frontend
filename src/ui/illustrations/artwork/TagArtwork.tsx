import { ArtworkFrame } from '../ArtworkFrame';
import { SANS_FONT } from '../palette';

export function TagArtwork() {
  return (
    <ArtworkFrame>
      <path
        d="M100 30 C 84 10, 60 22, 72 40 S 112 46, 104 66"
        fill="none"
        stroke="#EFE7D8"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <g transform="rotate(-12 100 110)">
        <path d="M62 66 L100 46 L138 66 L138 170 L62 170 Z" fill="#EBCB72" />
        <circle cx="100" cy="66" r="6" fill="#F7F1E6" stroke="#C9A847" />
        <circle cx="86" cy="112" r="14" fill="none" stroke="#fff" strokeWidth="1.5" />
        <path d="M72 112 q14 -8 28 0 M72 112 q14 8 28 0" fill="none" stroke="#fff" strokeWidth="1.2" />
        <text
          x="124"
          y="160"
          transform="rotate(-90 124 160)"
          fontFamily={SANS_FONT}
          fontSize="10"
          letterSpacing="3"
          fill="#6b5a2a"
        >
          RAFA 2 ANOS
        </text>
      </g>
    </ArtworkFrame>
  );
}
