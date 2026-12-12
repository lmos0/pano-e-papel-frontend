import { useId, useRef, useState, type SubmitEvent } from 'react';
import { isEmailAddress } from '../../domain/email';
import { userErrorMessage } from '../../shared/errors';
import { CUSTOMER_COPY } from './customerCopy';

type LinkRequestState =
  | { readonly status: 'idle' }
  | { readonly status: 'sending' }
  | { readonly status: 'sent' }
  | { readonly status: 'failed'; readonly message: string };

interface AccessLinkFormProps {
  readonly requestAccessLink: (email: string) => Promise<void>;
}

/** Asks for the magic link (RF-23). The confirmation never says whether the e-mail has orders (RF-25). */
export function AccessLinkForm({ requestAccessLink }: AccessLinkFormProps) {
  const emailId = useId();
  const errorId = useId();
  const [email, setEmail] = useState('');
  const [hasEmailError, setHasEmailError] = useState(false);
  const [requestState, setRequestState] = useState<LinkRequestState>({ status: 'idle' });
  const isSendingRef = useRef(false);

  async function sendLink(address: string) {
    isSendingRef.current = true;
    setRequestState({ status: 'sending' });
    try {
      await requestAccessLink(address);
      setRequestState({ status: 'sent' });
    } catch (error: unknown) {
      setRequestState({
        status: 'failed',
        message: userErrorMessage(error, CUSTOMER_COPY.linkRequestFailed),
      });
    } finally {
      isSendingRef.current = false;
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSendingRef.current) return;
    const address = email.trim();
    const isValid = isEmailAddress(address);
    setHasEmailError(!isValid);
    if (!isValid) return;
    void sendLink(address);
  }

  const isSending = requestState.status === 'sending';

  return (
    <form className="cliente-acesso" onSubmit={handleSubmit} noValidate>
      <label className="campo" htmlFor={emailId}>
        <span>Seu e-mail</span>
        <input
          id={emailId}
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          aria-invalid={hasEmailError}
          aria-describedby={hasEmailError ? errorId : undefined}
          onChange={(event) => {
            setEmail(event.target.value);
          }}
        />
      </label>
      {hasEmailError && (
        <p id={errorId} className="campo-erro">
          {CUSTOMER_COPY.invalidEmail}
        </p>
      )}
      <button type="submit" className="btn btn-primario btn-bloco" disabled={isSending}>
        {isSending ? 'Enviando…' : 'Receber link de acesso'}
      </button>
      <p className="sacola-nota" role="status">
        {requestState.status === 'sent' ? CUSTOMER_COPY.linkSent : ''}
      </p>
      {requestState.status === 'failed' && (
        <p className="campo-erro" role="alert">
          {requestState.message}
        </p>
      )}
    </form>
  );
}
