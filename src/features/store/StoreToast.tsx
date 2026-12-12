export interface StoreToastMessage {
  readonly highlight: string | null;
  readonly text: string;
  readonly hasCartShortcut: boolean;
}

interface StoreToastProps {
  readonly message: StoreToastMessage | null;
  readonly isVisible: boolean;
  readonly onCartOpen: () => void;
}

export function StoreToast({ message, isVisible, onCartOpen }: StoreToastProps) {
  return (
    <div className={isVisible ? 'pp-toast visivel' : 'pp-toast'} role="status" aria-live="polite">
      {message !== null && (
        <>
          <span>
            {message.highlight !== null && <strong>{message.highlight}</strong>} {message.text}
          </span>
          {message.hasCartShortcut && (
            <button type="button" onClick={onCartOpen}>
              Ver sacola
            </button>
          )}
        </>
      )}
    </div>
  );
}
