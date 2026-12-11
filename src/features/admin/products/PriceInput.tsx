import { useRef, useState, type KeyboardEvent } from 'react';
import { formatDecimalInput, parseReais, type Cents } from '../../../domain/money';
import { replayAnimation } from '../../../ui/replayAnimation';

interface PriceInputProps {
  readonly priceCents: Cents;
  readonly productName: string;
  /** Returns false when the value was rejected, so the field goes back to the saved price. */
  readonly onCommit: (priceCents: Cents | null) => boolean;
}

/** Inline price editing: saves on blur or Enter, like a spreadsheet cell. */
export function PriceInput({ priceCents, productName, onCommit }: PriceInputProps) {
  const savedValue = formatDecimalInput(priceCents);
  const [draft, setDraft] = useState<string | null>(null);
  const labelRef = useRef<HTMLLabelElement>(null);

  function commit() {
    if (draft === null || draft === savedValue) {
      setDraft(null);
      return;
    }
    const parsed = parseReais(draft);
    const isAccepted = onCommit(parsed === null || parsed === 0 ? null : parsed);
    setDraft(null);
    if (isAccepted && labelRef.current !== null) replayAnimation(labelRef.current, 'salvo');
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') event.currentTarget.blur();
  }

  return (
    <label ref={labelRef} className="preco">
      <span>R$</span>
      <input
        type="number"
        inputMode="decimal"
        min="0"
        step="0.01"
        value={draft ?? savedValue}
        aria-label={`Preço de ${productName}`}
        onChange={(event) => {
          setDraft(event.target.value);
        }}
        onBlur={commit}
        onKeyDown={handleKeyDown}
      />
    </label>
  );
}
