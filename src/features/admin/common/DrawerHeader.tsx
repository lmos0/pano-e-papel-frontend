import type { ReactNode } from 'react';
import { Icon } from '../../../ui/icons/Icon';

interface DrawerHeaderProps {
  readonly eyebrow: string;
  readonly title: string;
  readonly titleId: string;
  readonly onClose: () => void;
  readonly children?: ReactNode;
}

export function DrawerHeader({ eyebrow, title, titleId, onClose, children }: DrawerHeaderProps) {
  return (
    <header className="gaveta-topo">
      <div>
        <p className="mao gaveta-sobre">{eyebrow}</p>
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
      <button type="button" className="btn-icone" aria-label="Fechar" onClick={onClose}>
        <Icon name="close" />
      </button>
    </header>
  );
}
