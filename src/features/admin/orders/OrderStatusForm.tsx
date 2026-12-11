import { useState, type SubmitEvent } from 'react';
import { hasTracking, ORDER_STATUSES, type Order, type OrderStatus } from '../../../domain/orders';
import { ORDER_STATUS_PRESENTATION } from '../statusLabels';

export interface OrderStatusUpdate {
  readonly status: OrderStatus;
  readonly trackingCode: string | null;
  readonly shouldNotifyCustomer: boolean;
}

interface OrderStatusFormProps {
  readonly order: Order;
  readonly onSubmit: (update: OrderStatusUpdate) => void;
}

function isOrderStatus(value: string): value is OrderStatus {
  return ORDER_STATUSES.some((status) => status === value);
}

export function OrderStatusForm({ order, onSubmit }: OrderStatusFormProps) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [trackingCode, setTrackingCode] = useState(order.trackingCode ?? '');
  const [shouldNotifyCustomer, setShouldNotifyCustomer] = useState(true);
  const showsTracking = hasTracking(status);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedCode = trackingCode.trim();
    onSubmit({
      status,
      trackingCode: showsTracking && trimmedCode !== '' ? trimmedCode : null,
      shouldNotifyCustomer,
    });
  }

  return (
    <form className="form-status" onSubmit={handleSubmit}>
      <div className="grade-2">
        <label className="campo">
          <span>Alterar status</span>
          <select
            name="status"
            value={status}
            onChange={(event) => {
              if (isOrderStatus(event.target.value)) setStatus(event.target.value);
            }}
          >
            {ORDER_STATUSES.map((option) => (
              <option key={option} value={option}>
                {ORDER_STATUS_PRESENTATION[option].label}
              </option>
            ))}
          </select>
        </label>
        <label className="campo" hidden={!showsTracking}>
          <span>Código de rastreio</span>
          <input
            name="trackingCode"
            placeholder="Ex.: QB123456789BR"
            value={trackingCode}
            onChange={(event) => {
              setTrackingCode(event.target.value);
            }}
          />
        </label>
      </div>
      <label className="check">
        <input
          type="checkbox"
          name="notifyCustomer"
          checked={shouldNotifyCustomer}
          onChange={(event) => {
            setShouldNotifyCustomer(event.target.checked);
          }}
        />
        <span>Avisar a cliente por e-mail</span>
      </label>
      <button className="btn btn-primario" type="submit">
        Salvar alterações
      </button>
    </form>
  );
}
