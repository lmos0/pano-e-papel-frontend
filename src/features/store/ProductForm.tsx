import { useEffect, useId, useRef, useState, type SubmitEvent } from 'react';
import { clampQuantity, MIN_LINE_QUANTITY } from '../../domain/cart';
import { isCustomizable, type Product } from '../../domain/catalog';
import { formatMoney } from '../../domain/money';

const MAX_NOTE_LENGTH = 120;

interface ProductFormProps {
  readonly product: Product;
  readonly categoryName: string;
  readonly titleId: string;
  readonly onSubmit: (product: Product, quantity: number, note: string) => void;
}

export function ProductForm({ product, categoryName, titleId, onSubmit }: ProductFormProps) {
  const [quantity, setQuantity] = useState(MIN_LINE_QUANTITY);
  const [note, setNote] = useState('');
  const [hasNoteError, setHasNoteError] = useState(false);
  const noteInputRef = useRef<HTMLInputElement>(null);
  const submitButtonRef = useRef<HTMLButtonElement>(null);
  const noteErrorId = useId();
  const needsNote = isCustomizable(product);

  useEffect(() => {
    (noteInputRef.current ?? submitButtonRef.current)?.focus();
  }, []);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (needsNote && note.trim() === '') {
      setHasNoteError(true);
      noteInputRef.current?.focus();
      return;
    }
    onSubmit(product, quantity, note);
  }

  return (
    <form className="pp-modal-info" noValidate onSubmit={handleSubmit}>
      <p className="card-cat">{categoryName}</p>
      <h2 id={titleId} className="pp-modal-nome">
        {product.name}
      </h2>
      <p className="pp-modal-preco">{formatMoney(product.priceCents)}</p>
      <p className="pp-modal-desc">{product.description}</p>
      <ul className="pp-modal-lista">
        <li>Feito à mão no ateliê</li>
        <li>Produção em até {product.productionDays} dias úteis</li>
        <li>{needsNote ? 'Personalizado para a sua festa' : 'Pronta entrega a confirmar'}</li>
      </ul>
      {needsNote && (
        <label className="campo">
          <span>{product.personalizationPrompt}</span>
          <input
            ref={noteInputRef}
            name="note"
            required
            maxLength={MAX_NOTE_LENGTH}
            autoComplete="off"
            placeholder="Escreva aqui"
            value={note}
            aria-invalid={hasNoteError}
            aria-describedby={hasNoteError ? noteErrorId : undefined}
            onChange={(event) => {
              setNote(event.target.value);
              setHasNoteError(false);
            }}
          />
        </label>
      )}
      {hasNoteError && (
        <p id={noteErrorId} className="campo-erro" role="alert">
          Escreva a personalização para continuar.
        </p>
      )}
      <div className="pp-modal-acoes">
        <div className="qtd">
          <button
            type="button"
            aria-label="Diminuir"
            onClick={() => {
              setQuantity((current) => clampQuantity(current - 1));
            }}
          >
            −
          </button>
          <input name="quantity" value={quantity} inputMode="numeric" aria-label="Quantidade" readOnly />
          <button
            type="button"
            aria-label="Aumentar"
            onClick={() => {
              setQuantity((current) => clampQuantity(current + 1));
            }}
          >
            +
          </button>
        </div>
        <button ref={submitButtonRef} type="submit" className="btn btn-primario">
          Adicionar à sacola
        </button>
      </div>
    </form>
  );
}
