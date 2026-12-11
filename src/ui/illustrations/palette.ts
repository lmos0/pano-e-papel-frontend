export const PALETTE = {
  navy: '#2E3A55',
  kraft: '#C9A57A',
  gold: '#C8A45A',
  goldDark: '#9C7D3A',
  silver: '#A3A8AE',
  cream: '#F7F1E6',
  brown: '#5E4134',
  wood: '#D9BC8C',
  red: '#9B3A33',
  skin: '#F0D5C2',
  ink: '#3B2B26',
} as const;

export const SANS_FONT = "'Jost', 'Helvetica Neue', sans-serif";
export const HAND_FONT = "Caveat, 'Segoe Print', cursive";
export const SCRIPT_FONT = "'Pinyon Script', 'Snell Roundhand', 'Brush Script MT', cursive";

const STAR_TIPS = 5;
const DEGREES_PER_POINT = 180 / STAR_TIPS;
const TOP_ANGLE_DEGREES = -90;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function starPoints(
  centerX: number,
  centerY: number,
  outerRadius: number,
  innerRadius: number,
): string {
  return Array.from({ length: STAR_TIPS * 2 }, (_, pointIndex) => {
    const angle = toRadians(TOP_ANGLE_DEGREES + pointIndex * DEGREES_PER_POINT);
    const radius = pointIndex % 2 === 0 ? outerRadius : innerRadius;
    return `${(centerX + radius * Math.cos(angle)).toFixed(1)},${(centerY + radius * Math.sin(angle)).toFixed(1)}`;
  }).join(' ');
}

export function pointOnCircle(centerX: number, centerY: number, radius: number, degrees: number) {
  const angle = toRadians(degrees);
  return {
    x: (centerX + radius * Math.cos(angle)).toFixed(1),
    y: (centerY + radius * Math.sin(angle)).toFixed(1),
  };
}
