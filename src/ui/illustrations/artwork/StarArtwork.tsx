import { ArtworkFrame } from '../ArtworkFrame';
import { PALETTE, SANS_FONT, starPoints } from '../palette';

export function StarArtwork() {
  return (
    <ArtworkFrame>
      <polygon
        points={starPoints(156, 46, 20, 9)}
        fill={PALETTE.navy}
        opacity=".3"
        transform="rotate(14 156 46)"
      />
      <polygon
        points={starPoints(40, 160, 14, 6)}
        fill={PALETTE.navy}
        opacity=".2"
        transform="rotate(-10 40 160)"
      />
      <polygon points={starPoints(92, 100, 58, 25)} fill={PALETTE.navy} transform="rotate(-8 92 100)" />
      <polyline
        points="68,88 106,80 94,116 120,100 80,110 100,92"
        fill="none"
        stroke={PALETTE.gold}
        strokeWidth="1.1"
      />
      <circle cx="98" cy="98" r="3.2" fill="#d9dce0" />
      <line x1="98" y1="98" x2="112" y2="122" stroke={PALETTE.gold} strokeWidth="1" />
      <g transform="rotate(-16 142 128)">
        <rect x="100" y="116" width="86" height="23" fill="#fff" stroke="#E3DACB" />
        <text
          x="143"
          y="132"
          textAnchor="middle"
          fontFamily={SANS_FONT}
          fontWeight="300"
          fontSize="13"
          letterSpacing="1"
          fill={PALETTE.navy}
        >
          Leila
        </text>
      </g>
    </ArtworkFrame>
  );
}
