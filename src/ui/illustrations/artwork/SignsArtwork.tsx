import { ArtworkFrame } from '../ArtworkFrame';
import { HAND_FONT, PALETTE } from '../palette';

interface SignProps {
  readonly x: number;
  readonly y: number;
  readonly rotation: number;
  readonly word: string;
  readonly color: string;
}

function Sign({ x, y, rotation, word, color }: SignProps) {
  return (
    <g transform={`rotate(${rotation} ${x} ${y})`}>
      <line x1={x} y1={y + 14} x2={x} y2="215" stroke={PALETTE.wood} strokeWidth="3" />
      <rect x={x - 36} y={y - 15} width="72" height="31" rx="4" fill={color} />
      <rect
        x={x - 30}
        y={y - 9}
        width="60"
        height="19"
        fill={PALETTE.cream}
        stroke={color}
        strokeDasharray="2 2"
      />
      <text x={x} y={y + 5} textAnchor="middle" fontFamily={HAND_FONT} fontSize="15" fill={PALETTE.ink}>
        {word}
      </text>
    </g>
  );
}

const LEAF_GREEN = '#4F6B5C';

export function SignsArtwork() {
  return (
    <ArtworkFrame>
      <circle cx="156" cy="46" r="14" fill="#A63A32" />
      <path
        d="M156 33 l-6 -7 M156 33 l6 -7 M156 33 l0 -8"
        stroke={LEAF_GREEN}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <Sign x={66} y={64} rotation={-10} word="sapori" color={LEAF_GREEN} />
      <Sign x={128} y={104} rotation={8} word="pasta" color={PALETTE.red} />
      <Sign x={76} y={146} rotation={-4} word="grazie" color={PALETTE.red} />
    </ArtworkFrame>
  );
}
