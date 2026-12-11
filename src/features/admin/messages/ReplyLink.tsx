import { mailtoLink, whatsAppLink } from '../../../domain/contact';
import { isEmailContact } from '../../../domain/messages';
import { Icon } from '../../../ui/icons/Icon';

const EMAIL_SUBJECT = 'Sua encomenda no ateliê Pano e Papel';

interface ReplyLinkProps {
  readonly contact: string;
}

/** The conversation happens outside the panel (RF-57): the link opens WhatsApp or the e-mail app. */
export function ReplyLink({ contact }: ReplyLinkProps) {
  const isEmail = isEmailContact(contact);
  const url = isEmail ? mailtoLink(contact, EMAIL_SUBJECT) : whatsAppLink(contact);
  if (url === null) return null;
  return (
    <a className="btn btn-primario" href={url} target="_blank" rel="noopener noreferrer">
      <Icon name={isEmail ? 'letter' : 'whatsapp'} /> {isEmail ? 'Responder por e-mail' : 'Abrir no WhatsApp'}
    </a>
  );
}
