import { ArtworkFrame } from '../ArtworkFrame';
import { PALETTE } from '../palette';

interface FairyProps {
  readonly x: number;
  readonly y: number;
  readonly dressColor: string;
  readonly hairColor: string;
  readonly scale: number;
}

function Fairy({ x, y, dressColor, hairColor, scale }: FairyProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <line x1="0" y1="44" x2="-4" y2="130" stroke="#7a7570" strokeWidth="1.3" />
      <ellipse
        cx="-17"
        cy="20"
        rx="17"
        ry="9"
        transform="rotate(-28 -17 20)"
        fill="none"
        stroke={PALETTE.silver}
        strokeWidth="1.6"
      />
      <ellipse
        cx="17"
        cy="20"
        rx="17"
        ry="9"
        transform="rotate(28 17 20)"
        fill="none"
        stroke={PALETTE.silver}
        strokeWidth="1.6"
      />
      <line x1="-13" y1="19" x2="13" y2="19" stroke={PALETTE.skin} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M0 10 L-14 43 L14 43 Z" fill={dressColor} />
      <line x1="-4" y1="43" x2="-6" y2="56" stroke={PALETTE.skin} strokeWidth="2.4" strokeLinecap="round" />
      <line x1="4" y1="43" x2="6" y2="56" stroke={PALETTE.skin} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="0" cy="0" r="9" fill={PALETTE.skin} />
      <circle cx="-8" cy="-8" r="4.2" fill={hairColor} />
      <circle cx="8" cy="-8" r="4.2" fill={hairColor} />
      <path d="M-9.5 0 A9.5 9.5 0 0 1 9.5 0 Q0 -4 -9.5 0Z" fill={hairColor} />
    </g>
  );
}

export function FairiesArtwork() {
  return (
    <ArtworkFrame>
      <Fairy x={70} y={52} dressColor="#D7A9A6" hairColor={PALETTE.brown} scale={1.1} />
      <Fairy x={138} y={92} dressColor="#A9C1D9" hairColor="#3a2a22" scale={0.92} />
    </ArtworkFrame>
  );
}
