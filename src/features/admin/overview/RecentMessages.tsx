import { formatRelativeDateCompact } from '../../../domain/dates';
import type { InquiryMessage } from '../../../domain/messages';
import { classNames } from '../../../ui/classNames';

interface RecentMessagesProps {
  readonly messages: readonly InquiryMessage[];
  readonly now: Date;
  readonly onMessageOpen: (messageId: string) => void;
}

export function RecentMessages({ messages, now, onMessageOpen }: RecentMessagesProps) {
  return (
    <ul className="msgs-mini">
      {messages.map((message) => (
        <li key={message.id}>
          <button
            type="button"
            className={classNames('msg-mini', !message.isRead && 'nao-lida')}
            onClick={() => {
              onMessageOpen(message.id);
            }}
          >
            <span className="msg-mini-topo">
              <strong>{message.name}</strong>
              <small>{formatRelativeDateCompact(message.date, now)}</small>
            </span>
            <span className="msg-mini-tema">{message.theme}</span>
            <span className="msg-mini-txt">{message.body}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
