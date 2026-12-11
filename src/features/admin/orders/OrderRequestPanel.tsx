import { useState } from 'react';
import { formatRelativeDateTime } from '../../../domain/dates';
import type { RequestDecision } from '../../../domain/orderWorkflow';
import type { OrderRequest } from '../../../domain/orders';
import { REQUEST_KIND_LABELS, REQUEST_STATUS_LABELS } from '../statusLabels';

const MAX_OWNER_NOTE_LENGTH = 500;

interface OrderRequestPanelProps {
  readonly request: OrderRequest;
  readonly now: Date;
  readonly onDecide: (decision: RequestDecision) => void;
}

/** A cancellation or return waiting for the studio (RF-44): nothing changes until she decides. */
export function OrderRequestPanel({ request, now, onDecide }: OrderRequestPanelProps) {
  const [ownerNote, setOwnerNote] = useState('');
  const [shouldRestock, setShouldRestock] = useState(false);
  const labels = REQUEST_KIND_LABELS[request.kind];
  const isReturn = request.kind === 'return';

  function decide(isApproved: boolean) {
    onDecide({ isApproved, ownerNote, shouldRestock: isReturn && shouldRestock });
  }

  return (
    <section className="bloco solicitacao" aria-labelledby={`solicitacao-${request.id}`}>
      <h3 id={`solicitacao-${request.id}`}>
        {labels.title} <span className="chip chip-alerta">{REQUEST_STATUS_LABELS.requested}</span>
      </h3>
      <p className="gaveta-meta">
        recebido {formatRelativeDateTime(request.createdAt, now)} · motivo do cliente:
      </p>
      <blockquote className="mao">“{request.reason}”</blockquote>
      <label className="campo">
        <span>
          Observação para o cliente <small>(vai no e-mail com a decisão)</small>
        </span>
        <textarea
          rows={2}
          maxLength={MAX_OWNER_NOTE_LENGTH}
          placeholder="Ex.: Pode mandar pelo código de postagem que enviei por e-mail."
          value={ownerNote}
          onChange={(event) => {
            setOwnerNote(event.target.value);
          }}
        ></textarea>
      </label>
      {isReturn ? (
        <label className="check">
          <input
            type="checkbox"
            checked={shouldRestock}
            onChange={(event) => {
              setShouldRestock(event.target.checked);
            }}
          />
          <span>A peça voltou em bom estado e pode ser vendida de novo (volta ao estoque)</span>
        </label>
      ) : (
        <p className="ajuda">Ao aprovar, o estoque e a vaga na fila voltam, e o estorno fica pendente.</p>
      )}
      <div className="msg-acoes">
        <button
          type="button"
          className="btn btn-claro"
          onClick={() => {
            decide(false);
          }}
        >
          Recusar
        </button>
        <button
          type="button"
          className="btn btn-primario"
          onClick={() => {
            decide(true);
          }}
        >
          {labels.approveLabel}
        </button>
      </div>
    </section>
  );
}
