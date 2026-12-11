import { formatDaysUntil, formatLongDate, formatRelativeDateTime } from '../../../domain/dates';
import type { InquiryMessage, MessageStatus } from '../../../domain/messages';
import { Icon } from '../../../ui/icons/Icon';
import { Illustration } from '../../../ui/illustrations/Illustration';
import { MessageStatusChip } from '../common/MessageStatusChip';
import { ReplyLink } from './ReplyLink';

interface MessageDetailProps {
  readonly message: InquiryMessage | undefined;
  readonly now: Date;
  readonly onBack: () => void;
  readonly onStatusChange: (message: InquiryMessage, status: MessageStatus) => void;
  readonly onMarkUnread: (message: InquiryMessage) => void;
  readonly onNotesChange: (message: InquiryMessage, notes: string) => void;
}

export function MessageDetail({
  message,
  now,
  onBack,
  onStatusChange,
  onMarkUnread,
  onNotesChange,
}: MessageDetailProps) {
  if (message === undefined) {
    return (
      <div className="inbox-vazio">
        <Illustration name="tag" />
        <p className="mao">escolha uma mensagem para ler</p>
      </div>
    );
  }

  const isAnswered = message.status === 'answered';
  const isArchived = message.status === 'archived';

  return (
    <>
      <button type="button" className="voltar-lista" onClick={onBack}>
        <Icon name="chevronLeft" /> Mensagens
      </button>
      <header className="msg-cab">
        <div>
          <h2>{message.name}</h2>
          <p className="gaveta-meta">
            recebida {formatRelativeDateTime(message.date, now)} · formulário “Conte sua ideia”
          </p>
        </div>
        <MessageStatusChip status={message.status} />
      </header>
      <div className="ficha">
        <span className="ficha-furo" aria-hidden="true"></span>
        <dl>
          <div>
            <dt>Contato</dt>
            <dd>{message.contact}</dd>
          </div>
          <div>
            <dt>Data da festa</dt>
            <dd>
              {formatLongDate(message.partyDate)}
              {message.partyDate !== null && <small> ({formatDaysUntil(message.partyDate, now)})</small>}
            </dd>
          </div>
          <div>
            <dt>Tema</dt>
            <dd>{message.theme === '' ? '—' : message.theme}</dd>
          </div>
        </dl>
      </div>
      <div className="carta">
        <p>{message.body}</p>
      </div>
      <div className="msg-acoes">
        <ReplyLink contact={message.contact} />
        <button
          type="button"
          className="btn btn-claro"
          onClick={() => {
            onStatusChange(message, isAnswered ? 'new' : 'answered');
          }}
        >
          {!isAnswered && <Icon name="check" />} {isAnswered ? 'Reabrir' : 'Marcar como respondida'}
        </button>
        <button
          type="button"
          className="btn btn-claro"
          onClick={() => {
            onStatusChange(message, isArchived ? 'new' : 'archived');
          }}
        >
          {isArchived ? 'Desarquivar' : 'Arquivar'}
        </button>
        <button
          type="button"
          className="btn-texto"
          onClick={() => {
            onMarkUnread(message);
          }}
        >
          Marcar como não lida
        </button>
      </div>
      <label className="campo notas">
        <span>
          Notas internas <small>(só você vê)</small>
        </span>
        <textarea
          rows={3}
          placeholder="Ex.: orçamento enviado, aguardando resposta…"
          value={message.internalNotes}
          onChange={(event) => {
            onNotesChange(message, event.target.value);
          }}
        ></textarea>
      </label>
    </>
  );
}
