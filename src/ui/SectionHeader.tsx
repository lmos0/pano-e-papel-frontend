import type { ReactNode } from 'react';
import { classNames } from './classNames';
import { useReveal } from './hooks/useReveal';

interface SectionHeaderProps {
  readonly eyebrow: string;
  readonly children: ReactNode;
}

export function SectionHeader({ eyebrow, children }: SectionHeaderProps) {
  const reveal = useReveal<HTMLElement>();
  return (
    <header
      ref={reveal.ref}
      className={classNames('secao-topo', reveal.isRevealed && 'visivel')}
      data-revelar
    >
      <p className="mao sobretitulo">{eyebrow}</p>
      <h2>{children}</h2>
    </header>
  );
}
