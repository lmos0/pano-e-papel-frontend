import { useId } from 'react';
import { ArtworkFrame } from '../ArtworkFrame';
import { PALETTE } from '../palette';

const FISH_BODY_PATH =
  'M70 48 Q100 40 130 48 L134 138 Q100 150 66 138 Z M84 140 L100 152 L116 140 L130 180 L100 164 L70 180 Z';
const STRIPE_OFFSETS = Array.from({ length: 9 }, (_, stripeIndex) => 50 + stripeIndex * 16);

export function FishArtwork() {
  const clipId = useId();
  return (
    <ArtworkFrame>
      <defs>
        <clipPath id={clipId}>
          <path d={FISH_BODY_PATH} />
        </clipPath>
      </defs>
      <path d="M80 48 L100 12 L120 48" fill="none" stroke="#E4DCCD" strokeWidth="2.6" />
      <path d={FISH_BODY_PATH} fill={PALETTE.cream} />
      <g clipPath={`url(#${clipId})`}>
        {STRIPE_OFFSETS.map((offsetY) => (
          <rect key={offsetY} x="55" y={offsetY} width="90" height="8" fill={PALETTE.navy} />
        ))}
      </g>
      <path d="M131 82 q20 22 2 48" fill="#E2B85C" />
      <circle cx="88" cy="74" r="10" fill="#fff" />
      <circle cx="90" cy="75" r="5.5" fill="#1f1f1f" />
    </ArtworkFrame>
  );
}
