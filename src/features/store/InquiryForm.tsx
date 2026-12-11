import type { SubmitEvent } from 'react';
import { classNames } from '../../ui/classNames';
import { useReveal } from '../../ui/hooks/useReveal';

interface InquiryFormProps {
  /** Prototype: the form is not sent anywhere yet; the backend will receive it. */
  readonly onSubmitted: () => void;
}

export function InquiryForm({ onSubmitted }: InquiryFormProps) {
  const reveal = useReveal<HTMLFormElement>();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    onSubmitted();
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
      <button className="btn btn-primario" type="submit">
        Enviar pedido de orçamento
      </button>
    </form>
  );
}
