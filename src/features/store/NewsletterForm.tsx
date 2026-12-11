import type { SubmitEvent } from 'react';

interface NewsletterFormProps {
  readonly onSubmitted: () => void;
}

export function NewsletterForm({ onSubmitted }: NewsletterFormProps) {
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    onSubmitted();
  }

  return (
    <form className="news" onSubmit={handleSubmit}>
      <label className="sr" htmlFor="news-email">
        Seu e-mail
      </label>
      <input id="news-email" type="email" required placeholder="receba novidades por e-mail" />
      <button type="submit" aria-label="Assinar">
        →
      </button>
    </form>
  );
}
