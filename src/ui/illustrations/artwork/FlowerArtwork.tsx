import { ArtworkFrame } from '../ArtworkFrame';
import { PALETTE, pointOnCircle } from '../palette';

const OUTER_PETAL_ANGLES = Array.from({ length: 10 }, (_, petalIndex) => petalIndex * 36);
const INNER_PETAL_ANGLES = Array.from({ length: 8 }, (_, petalIndex) => petalIndex * 45 + 22);
const SEED_POINTS = OUTER_PETAL_ANGLES.map((angle) => ({ angle, ...pointOnCircle(100, 102, 7, angle) }));

export function FlowerArtwork() {
  return (
    <ArtworkFrame>
      {OUTER_PETAL_ANGLES.map((angle) => (
        <ellipse
          key={angle}
          cx="100"
          cy="66"
          rx="21"
          ry="38"
          transform={`rotate(${angle} 100 102)`}
          fill="#E9DCC8"
          stroke="#D2BEA1"
          strokeWidth="1"
        />
      ))}
      {INNER_PETAL_ANGLES.map((angle) => (
        <ellipse
          key={angle}
          cx="100"
          cy="80"
          rx="15"
          ry="25"
          transform={`rotate(${angle} 100 102)`}
          fill="#F4ECDF"
          stroke="#DCCAAE"
          strokeWidth="1"
        />
      ))}
      <circle cx="100" cy="102" r="13" fill={PALETTE.kraft} />
      {SEED_POINTS.map((seed) => (
        <circle key={seed.angle} cx={seed.x} cy={seed.y} r="1.6" fill={PALETTE.brown} opacity=".45" />
      ))}
    </ArtworkFrame>
  );
}
