import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';

interface ModalProps {
  readonly isOpen: boolean;
  readonly titleId: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
}

const FIRST_FOCUSABLE_SELECTOR = 'input, select, button';

export function Modal({ isOpen, titleId, onClose, children }: ModalProps) {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    boxRef.current?.querySelector<HTMLElement>(FIRST_FOCUSABLE_SELECTOR)?.focus();
  }, [isOpen]);

  function handleBackdropClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) onClose();
  }

  return (
    // The backdrop click is a mouse shortcut; keyboard users have Escape and the Cancel button.
    <div
      className="modal"
      role="presentation"
      aria-hidden={!isOpen}
      inert={!isOpen}
      onClick={handleBackdropClick}
    >
      <div ref={boxRef} className="modal-caixa" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        {children}
      </div>
    </div>
  );
}
