import { compareMostRecentFirst } from './dates';

export const MESSAGE_STATUSES = ['new', 'answered', 'archived'] as const;
export type MessageStatus = (typeof MESSAGE_STATUSES)[number];

export const MESSAGE_FILTERS = ['all', 'unread', 'answered', 'archived'] as const;
export type MessageFilter = (typeof MESSAGE_FILTERS)[number];

/** A quote request sent through the site's "Conte sua ideia" form. */
export interface InquiryMessage {
  readonly id: string;
  readonly name: string;
  readonly contact: string;
  readonly date: string;
  readonly partyDate: string | null;
  readonly theme: string;
  readonly isRead: boolean;
  readonly status: MessageStatus;
  readonly internalNotes: string;
  readonly body: string;
}

const MESSAGE_FILTER_PREDICATES = {
  all: (message) => message.status !== 'archived',
  unread: isUnread,
  answered: (message) => message.status === 'answered',
  archived: (message) => message.status === 'archived',
} as const satisfies Record<MessageFilter, (message: InquiryMessage) => boolean>;

export function isUnread(message: InquiryMessage): boolean {
  return !message.isRead && message.status !== 'archived';
}

export function filterMessages(
  messages: readonly InquiryMessage[],
  filter: MessageFilter,
): readonly InquiryMessage[] {
  return messages.filter(MESSAGE_FILTER_PREDICATES[filter]).toSorted(compareMostRecentFirst);
}

export function unreadCount(messages: readonly InquiryMessage[]): number {
  return messages.filter(isUnread).length;
}

export function isEmailContact(contact: string): boolean {
  return contact.includes('@');
}
