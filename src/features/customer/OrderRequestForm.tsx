import { useId, useState, type SubmitEvent } from 'react';
import {
  REQUEST_REASON_MAX_LENGTH,
  validateRequestReason,
  type RequestReasonError,
} from '../../domain/customerOrders';
import type { OrderRequestKind } from '../../domain/orders';
import { CUSTOMER_COPY, REQUEST_KIND_COPY } from './customerCopy';
import type { OrderRequestSubmission } from './ports';

const REASON_ERROR_MESSAGES = {
  too_short: CUSTOMER_COPY.reasonTooShort,
  too_long: CUSTOMER_COPY.reasonTooLong,
} as const satisfies Record<RequestReasonError, string>;

interface OrderRequestFormProps {
  readonly kind: OrderRequestKind;
  readonly isSubmitting: boolean;
  readonly failureMessage: string | null;
  readonly onSubmit: (submission: OrderRequestSubmission) => void;
  readonly onCancel: () => void;
}

export function OrderRequestForm({
  kind,
  isSubmitting,
  failureMessage,
  onSubmit,
  onCancel,
}: OrderRequestFormProps) {
  const reasonId = useId();
  const errorId = useId();
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState<RequestReasonError | null>(null);
  const copy = REQUEST_KIND_COPY[kind];

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const error = validateRequestReason(reason);
    setReasonError(error);
    if (error !== null) return;
    onSubmit({ kind, reason });
  }

  return (
    <form className="cliente-pedido-form" onSubmit={handleSubmit} noValidate>
      <h3>{copy.title}</h3>
      <p className="sacola-nota">{copy.hint}</p>
      <label className="campo" htmlFor={reasonId}>
        <span>Motivo</span>
        <textarea
          id={reasonId}
          rows={4}
          maxLength={REQUEST_REASON_MAX_LENGTH}
          value={reason}
          aria-invalid={reasonError !== null}
          aria-describedby={reasonError === null ? undefined : errorId}
          onChange={(event) => {
            setReason(event.target.value);
          }}
        />
      </label>
      {reasonError !== null && (
        <p id={errorId} className="campo-erro">
          {REASON_ERROR_MESSAGES[reasonError]}
        </p>
      )}
      {failureMessage !== null && (
        <p className="campo-erro" role="alert">
          {failureMessage}
        </p>
      )}
      <div className="pp-modal-acoes">
        <button type="submit" className="btn btn-primario" disabled={isSubmitting}>
          {isSubmitting ? 'Enviando…' : 'Enviar solicitação'}
        </button>
        <button type="button" className="btn-texto" disabled={isSubmitting} onClick={onCancel}>
          Voltar
        </button>
      </div>
    </form>
  );
}
