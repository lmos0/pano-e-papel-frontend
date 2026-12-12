import { ArtworkFrame } from '../ArtworkFrame';
import { PALETTE, SCRIPT_FONT } from '../palette';

const SPARK_RAY_ANGLES = Array.from({ length: 12 }, (_, rayIndex) => rayIndex * 30);

export function NameTopperArtwork() {
  return (
    <ArtworkFrame>
      <line x1="68" y1="96" x2="60" y2="205" stroke={PALETTE.silver} strokeWidth="2" />
      <line x1="136" y1="92" x2="144" y2="205" stroke={PALETTE.silver} strokeWidth="2" />
      <g transform="translate(46 150)">
        {SPARK_RAY_ANGLES.map((angle) => (
          <line
            key={angle}
            x1="0"
            y1="0"
            x2="0"
            y2="-17"
            stroke={PALETTE.silver}
            strokeWidth="1.6"
            transform={`rotate(${angle})`}
          />
        ))}
        <circle r="8" fill="#E6E8EA" stroke={PALETTE.silver} />
      </g>
      <line x1="46" y1="158" x2="40" y2="205" stroke={PALETTE.silver} strokeWidth="1.4" />
      <text
        x="102"
        y="96"
        textAnchor="middle"
        fontFamily={SCRIPT_FONT}
        fontSize="66"
        fill="none"
        stroke="#8E949B"
        strokeWidth="2.6"
        strokeLinejoin="round"
      >
        Malu
      </text>
    </ArtworkFrame>
  );
}
