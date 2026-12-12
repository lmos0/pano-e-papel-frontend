interface ToastProps {
  readonly message: string | null;
  readonly isVisible: boolean;
}

export function Toast({ message, isVisible }: ToastProps) {
  return (
    <div className={isVisible ? 'toast visivel' : 'toast'} role="status" aria-live="polite">
      {message}
    </div>
  );
}
