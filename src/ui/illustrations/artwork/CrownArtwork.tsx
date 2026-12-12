import { ArtworkFrame } from '../ArtworkFrame';
import { PALETTE, SANS_FONT } from '../palette';

export function CrownArtwork() {
  return (
    <ArtworkFrame>
      <path d="M40 150 L40 76 L70 112 L100 54 L130 112 L160 76 L160 150 Z" fill={PALETTE.gold} />
      <path d="M40 150 L40 76 L70 112 L70 150 Z" fill={PALETTE.goldDark} opacity=".22" />
      <path d="M130 112 L160 76 L160 150 L130 150Z" fill="#fff" opacity=".12" />
      <rect x="40" y="128" width="120" height="22" fill={PALETTE.goldDark} opacity=".3" />
      <text
        x="100"
        y="144"
        textAnchor="middle"
        fontFamily={SANS_FONT}
        fontSize="11"
        letterSpacing="4"
        fill="#4d3c1a"
      >
        HECTOR
      </text>
    </ArtworkFrame>
  );
}
