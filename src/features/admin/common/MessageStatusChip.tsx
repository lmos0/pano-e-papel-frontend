import type { MessageStatus } from '../../../domain/messages';
import { MESSAGE_STATUS_PRESENTATION } from '../statusLabels';

interface MessageStatusChipProps {
  readonly status: MessageStatus;
}

export function MessageStatusChip({ status }: MessageStatusChipProps) {
  const { label, chipClass } = MESSAGE_STATUS_PRESENTATION[status];
  return <span className={`chip ${chipClass}`}>{label}</span>;
}
