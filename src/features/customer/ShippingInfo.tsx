import { useState } from 'react';
import { isAwaitingShipment, type CustomerOrder } from '../../domain/customerOrders';
import { formatLongDate } from '../../domain/dates';
import { CUSTOMER_COPY } from './customerCopy';
import type { ClipboardWriter } from './ports';

type CopyOutcome = 'idle' | 'copied' | 'failed';

const COPY_OUTCOME_MESSAGES = {
  idle: '',
  copied: CUSTOMER_COPY.trackingCopied,
  failed: CUSTOMER_COPY.trackingCopyFailed,
} as const satisfies Record<CopyOutcome, string>;

interface TrackingCodeProps {
  readonly code: string;
  readonly serviceName: string;
  readonly clipboard: ClipboardWriter;
}

function TrackingCode({ code, serviceName, clipboard }: TrackingCodeProps) {
  const [copyOutcome, setCopyOutcome] = useState<CopyOutcome>('idle');

  function handleCopy() {
    clipboard.writeText(code).then(
      () => {
        setCopyOutcome('copied');
      },
      () => {
        setCopyOutcome('failed');
      },
    );
  }

  return (
    <div className="cliente-rastreio">
      <p className="card-cat">código de rastreio</p>
      <div className="cliente-rastreio-linha">
        <code className="cliente-rastreio-codigo">{code}</code>
        <button type="button" className="btn btn-claro cliente-copiar" onClick={handleCopy}>
          Copiar código
        </button>
      </div>
      <p className="cliente-rastreio-envio">Envio por {serviceName}</p>
      <p className="sacola-nota" role="status">
        {COPY_OUTCOME_MESSAGES[copyOutcome]}
      </p>
    </div>
  );
}

interface ShippingInfoProps {
  readonly order: CustomerOrder;
  readonly clipboard: ClipboardWriter;
}

/** The expected ship date while the piece is being made; the tracking code once it ships. */
export function ShippingInfo({ order, clipboard }: ShippingInfoProps) {
  if (order.trackingCode !== null) {
    return (
      <TrackingCode code={order.trackingCode} serviceName={order.shippingServiceName} clipboard={clipboard} />
    );
  }
  if (!isAwaitingShipment(order.status) || order.shipBy === null) return null;

  return (
    <p className="cliente-previsao">
      Previsão de envio: <strong>{formatLongDate(order.shipBy)}</strong>
      <span> · {order.shippingServiceName}</span>
    </p>
  );
}
