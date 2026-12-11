import { useEffect, useRef, type ReactNode } from 'react';

interface DrawerProps {
  readonly isOpen: boolean;
  readonly titleId: string;
  /** Changes when different content opens, so the drawer scrolls back to the top. */
  readonly contentKey: string;
  readonly children: ReactNode;
}

export function Drawer({ isOpen, titleId, contentKey, children }: DrawerProps) {
  const drawerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const drawer = drawerRef.current;
    if (!isOpen || drawer === null) return;
    drawer.scrollTop = 0;
    drawer.focus({ preventScroll: true });
  }, [isOpen, contentKey]);

  return (
    <aside
      ref={drawerRef}
      className="gaveta"
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
      aria-labelledby={titleId}
      inert={!isOpen}
      tabIndex={-1}
    >
      {children}
    </aside>
  );
}
