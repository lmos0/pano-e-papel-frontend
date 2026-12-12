import { useState } from 'react';
import {
  latestRequest,
  requestableKind,
  type CustomerOrder,
  type CustomerOrderRequest,
} from '../../domain/customerOrders';
import type { OrderRequestKind } from '../../domain/orders';
import { CUSTOMER_COPY, REQUEST_KIND_COPY, REQUEST_STATUS_COPY } from './customerCopy';
import { OrderRequestForm } from './OrderRequestForm';
import type { OrderRequestSubmission } from './ports';
import { useOrderRequestSubmission, type RequestSubmissionController } from './useOrderRequestSubmission';

function RequestStatusNote({ request }: { readonly request: CustomerOrderRequest }) {
  const hasOwnerNote = request.ownerNote !== null && request.ownerNote.trim() !== '';
  return (
    <div className="cliente-solicitacao">
      <p>
        Solicitação de {REQUEST_KIND_COPY[request.kind].noun}:{' '}
        <strong>{REQUEST_STATUS_COPY[request.status]}</strong>
      </p>
      {hasOwnerNote && <p className="sacola-nota">Resposta do ateliê: {request.ownerNote}</p>}
    </div>
  );
}

interface RequestActionProps {
  readonly kind: OrderRequestKind;
  readonly submission: RequestSubmissionController;
}

/** The "Pedir cancelamento/devolução" button, which opens the form with the reason. */
function RequestAction({ kind, submission }: RequestActionProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { state } = submission;

  function handleSubmit(request: OrderRequestSubmission) {
    void submission.submit(request).then((isSent) => {
      if (isSent) setIsFormOpen(false);
    });
  }

  if (!isFormOpen) {
    return (
      <button
        type="button"
        className="btn btn-claro"
        onClick={() => {
          setIsFormOpen(true);
        }}
      >
        {REQUEST_KIND_COPY[kind].action}
      </button>
    );
  }

  return (
    <OrderRequestForm
      kind={kind}
      isSubmitting={state.status === 'submitting'}
      failureMessage={state.status === 'failed' ? state.message : null}
      onSubmit={handleSubmit}
      onCancel={() => {
        setIsFormOpen(false);
      }}
    />
  );
}

interface OrderRequestPanelProps {
  readonly order: CustomerOrder;
  readonly sendRequest: (submission: OrderRequestSubmission) => Promise<void>;
}

/** Cancellation (paid, not yet in production) or return (delivered), with a reason (RF-26..RF-29). */
export function OrderRequestPanel({ order, sendRequest }: OrderRequestPanelProps) {
  const submission = useOrderRequestSubmission(sendRequest);
  const latest = latestRequest(order);
  const kind = requestableKind(order);

  // Nothing to tell and nothing to ask for: no request can be sent from here, so no section either.
  const hasNothingToShow = latest === null && kind === null && submission.state.status === 'idle';
  if (hasNothingToShow) return null;

  return (
    <section className="cliente-bloco" aria-label="Cancelamento e devolução">
      {latest !== null && <RequestStatusNote request={latest} />}
      <p className="sacola-nota" role="status">
        {submission.state.status === 'sent' ? CUSTOMER_COPY.requestSent : ''}
      </p>
      {kind !== null && <RequestAction kind={kind} submission={submission} />}
    </section>
  );
}
