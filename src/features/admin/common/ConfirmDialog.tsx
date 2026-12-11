export interface ConfirmRequest {
  readonly title: string;
  readonly text: string;
  readonly confirmLabel: string;
  readonly onConfirm: () => void;
}

interface ConfirmDialogProps {
  readonly request: ConfirmRequest;
  readonly titleId: string;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

/** Every confirmation in the panel guards a destructive action, so the button is always the danger style. */
export function ConfirmDialog({ request, titleId, onCancel, onConfirm }: ConfirmDialogProps) {
  return (
    <div className="confirmar">
      <h2 id={titleId}>{request.title}</h2>
      <p>{request.text}</p>
      <div className="modal-acoes">
        <button type="button" className="btn btn-claro" onClick={onCancel}>
          Cancelar
        </button>
        <button type="button" className="btn btn-perigo-cheio" onClick={onConfirm}>
          {request.confirmLabel}
        </button>
      </div>
    </div>
  );
}
