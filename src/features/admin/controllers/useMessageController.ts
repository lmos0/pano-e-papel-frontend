import { useEffect, useRef, useState } from 'react';
import type { InquiryMessage, MessageFilter, MessageStatus } from '../../../domain/messages';
import { navigateTo } from '../adminViews';
import { runGatewayAction, type ControllerDependencies } from './controllerDependencies';

const NOTES_SAVE_DEBOUNCE_MS = 500;

export interface MessageController {
  readonly filter: MessageFilter;
  readonly openMessageId: string | null;
  readonly setFilter: (filter: MessageFilter) => void;
  readonly open: (messageId: string) => void;
  readonly close: () => void;
  readonly goTo: (messageId: string) => void;
  readonly changeStatus: (message: InquiryMessage, status: MessageStatus) => void;
  readonly markUnread: (message: InquiryMessage) => void;
  readonly changeNotes: (message: InquiryMessage, notes: string) => void;
}

export function useMessageController({
  dispatch,
  services,
  notify,
}: Pick<ControllerDependencies, 'dispatch' | 'services' | 'notify'>): MessageController {
  const { gateway } = services;
  const [filter, setFilter] = useState<MessageFilter>('all');
  const [openMessageId, setOpenMessageId] = useState<string | null>(null);
  const notesTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (notesTimerRef.current !== null) window.clearTimeout(notesTimerRef.current);
    },
    [],
  );

  function open(messageId: string) {
    setOpenMessageId(messageId);
    if (gateway !== undefined) {
      runGatewayAction(
        gateway.openMessage(messageId),
        (message) => {
          dispatch({ scope: 'messages', type: 'messageUpdated', message });
        },
        notify,
        'Não foi possível abrir a mensagem.',
      );
      return;
    }
    dispatch({ scope: 'messages', type: 'messageOpened', messageId });
  }

  function applyStatusNotice(status: MessageStatus) {
    if (status === 'archived') {
      setOpenMessageId(null);
      notify('Mensagem arquivada.');
      return;
    }
    if (status === 'answered') notify('Marcada como respondida.');
  }

  return {
    filter,
    openMessageId,
    setFilter,
    open,
    close: () => {
      setOpenMessageId(null);
    },
    goTo: (messageId) => {
      open(messageId);
      setFilter('all');
      navigateTo('messages');
    },
    changeStatus: (message, status) => {
      if (gateway !== undefined) {
        runGatewayAction(
          gateway.updateMessage(message.id, { status }),
          (updated) => {
            dispatch({ scope: 'messages', type: 'messageUpdated', message: updated });
            applyStatusNotice(status);
          },
          notify,
          'Não foi possível atualizar a mensagem.',
        );
        return;
      }
      dispatch({ scope: 'messages', type: 'messageStatusChanged', messageId: message.id, status });
      applyStatusNotice(status);
    },
    markUnread: (message) => {
      if (gateway !== undefined) {
        runGatewayAction(
          gateway.updateMessage(message.id, { markUnread: true }),
          (updated) => {
            dispatch({ scope: 'messages', type: 'messageUpdated', message: updated });
            setOpenMessageId(null);
          },
          notify,
          'Não foi possível marcar a mensagem como não lida.',
        );
        return;
      }
      dispatch({ scope: 'messages', type: 'messageMarkedUnread', messageId: message.id });
      setOpenMessageId(null);
    },
    changeNotes: (message, notes) => {
      dispatch({ scope: 'messages', type: 'messageNotesChanged', messageId: message.id, notes });
      if (gateway === undefined) return;
      if (notesTimerRef.current !== null) window.clearTimeout(notesTimerRef.current);
      notesTimerRef.current = window.setTimeout(() => {
        runGatewayAction(
          gateway.updateMessage(message.id, { internalNotes: notes }),
          () => undefined,
          notify,
          'Não foi possível salvar as anotações.',
        );
      }, NOTES_SAVE_DEBOUNCE_MS);
    },
  };
}
