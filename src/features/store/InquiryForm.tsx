import { useState, type SubmitEvent } from 'react';
import { userErrorMessage } from '../../shared/errors';
import { classNames } from '../../ui/classNames';
import { useReveal } from '../../ui/hooks/useReveal';
import type { QuoteRequestSubmission } from './ports';

const SUBMIT_ERROR_FALLBACK = 'Não foi possível enviar seu pedido de orçamento agora. Tente novamente.';

interface InquiryFormProps {
  readonly onSubmitInquiry?: ((input: QuoteRequestSubmission) => Promise<void>) | undefined;
  readonly onSubmitted: () => void;
}

function readFormText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

export function InquiryForm({ onSubmitInquiry, onSubmitted }: InquiryFormProps) {
  const reveal = useReveal<HTMLFormElement>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function submitToBackend(
    form: HTMLFormElement,
    handler: (input: QuoteRequestSubmission) => Promise<void>,
  ) {
    const formData = new FormData(form);
    const partyDate = readFormText(formData, 'partyDate');
    const theme = readFormText(formData, 'theme');
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await handler({
        name: readFormText(formData, 'name'),
        contact: readFormText(formData, 'contact'),
        partyDate: partyDate === '' ? null : partyDate,
        theme: theme === '' ? null : theme,
        details: readFormText(formData, 'message'),
      });
      form.reset();
      onSubmitted();
    } catch (error: unknown) {
      setErrorMessage(userErrorMessage(error, SUBMIT_ERROR_FALLBACK));
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    if (onSubmitInquiry === undefined) {
      event.currentTarget.reset();
      onSubmitted();
      return;
    }
    void submitToBackend(event.currentTarget, onSubmitInquiry);
  }

  return (
    <form
      ref={reveal.ref}
      className={classNames('form-encomenda', reveal.isRevealed && 'visivel')}
      id="contato"
      data-revelar
      onSubmit={handleSubmit}
    >
      <span className="fita" aria-hidden="true"></span>
      <h3>Conte sua ideia</h3>
      <div className="form-grade">
        <label className="campo">
          <span>Seu nome</span>
          <input required name="name" autoComplete="name" />
        </label>
        <label className="campo">
          <span>E-mail ou WhatsApp</span>
          <input required name="contact" />
        </label>
        <label className="campo">
          <span>Data da festa</span>
          <input type="date" name="partyDate" />
        </label>
        <label className="campo">
          <span>Tema</span>
          <input name="theme" placeholder="Ex.: fundo do mar, circo, fadas…" />
        </label>
        <label className="campo campo-largo">
          <span>Conte mais</span>
          <textarea
            name="message"
            rows={4}
            placeholder="Nome do aniversariante, idade, número de convidados, cores…"
          ></textarea>
        </label>
      </div>
      {errorMessage !== null && (
        <p className="campo-erro" role="alert">
          {errorMessage}
        </p>
      )}
      <button className="btn btn-primario" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Enviando…' : 'Enviar pedido de orçamento'}
      </button>
    </form>
  );
}
