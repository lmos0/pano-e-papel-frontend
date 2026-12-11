import { formatRelativeDateCompact } from '../../../domain/dates';
import {
  filterMessages,
  MESSAGE_FILTERS,
  unreadCount,
  type InquiryMessage,
  type MessageFilter,
  type MessageStatus,
} from '../../../domain/messages';
import { classNames } from '../../../ui/classNames';
import { MESSAGE_FILTER_LABELS } from '../statusLabels';
import { MessageDetail } from './MessageDetail';

interface MessagesViewProps {
  readonly messages: readonly InquiryMessage[];
  readonly filter: MessageFilter;
  readonly openMessageId: string | null;
  readonly now: Date;
  readonly onFilterChange: (filter: MessageFilter) => void;
  readonly onOpen: (messageId: string) => void;
  readonly onClose: () => void;
  readonly onReply: (message: InquiryMessage) => void;
  readonly onStatusChange: (message: InquiryMessage, status: MessageStatus) => void;
  readonly onMarkUnread: (message: InquiryMessage) => void;
  readonly onNotesChange: (message: InquiryMessage, notes: string) => void;
}

export function MessagesView({
  messages,
  filter,
  openMessageId,
  now,
  onFilterChange,
  onOpen,
  onClose,
  ...detailHandlers
}: MessagesViewProps) {
  const visibleMessages = filterMessages(messages, filter);
  const unread = unreadCount(messages);
  const openMessage = messages.find((message) => message.id === openMessageId);

  return (
    <div className={classNames('inbox', openMessage !== undefined && 'com-detalhe')}>
      <section className="painel inbox-lista">
        <div className="abas abas-mini" role="group" aria-label="Filtrar mensagens">
          {MESSAGE_FILTERS.map((option) => (
            <button
              key={option}
              type="button"
              className="aba"
              aria-pressed={filter === option}
              onClick={() => {
                onFilterChange(option);
              }}
            >
              {MESSAGE_FILTER_LABELS[option]}
              {option === 'unread' && unread > 0 && <span> {unread}</span>}
            </button>
          ))}
        </div>
        <ul>
          {visibleMessages.length === 0 && <li className="vazio">Nada por aqui.</li>}
          {visibleMessages.map((message) => (
            <li key={message.id}>
              <button
                type="button"
                className={classNames(
                  'msg-item',
                  !message.isRead && 'nao-lida',
                  message.id === openMessageId && 'ativa',
                )}
                aria-current={message.id === openMessageId ? 'true' : undefined}
                onClick={() => {
                  onOpen(message.id);
                }}
              >
                <span className="msg-item-topo">
                  <strong>{message.name}</strong>
                  <small>{formatRelativeDateCompact(message.date, now)}</small>
                </span>
                <span className="msg-item-tema">{message.theme === '' ? 'Sem tema' : message.theme}</span>
                <span className="msg-item-txt">{message.body}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <article className="painel inbox-detalhe">
        <MessageDetail message={openMessage} now={now} onBack={onClose} {...detailHandlers} />
      </article>
    </div>
  );
}
