import type { ReactNode } from 'react';

interface ArtworkFrameProps {
  readonly children: ReactNode;
}

export function ArtworkFrame({ children }: ArtworkFrameProps) {
  return (
    <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}
