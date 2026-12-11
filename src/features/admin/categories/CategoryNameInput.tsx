import { useState, type KeyboardEvent } from 'react';
import { MAX_CATEGORY_NAME_LENGTH } from '../../../domain/categories';

interface CategoryNameInputProps {
  readonly name: string;
  /** Returns false when the name is refused, so the field goes back to the saved one. */
  readonly onCommit: (name: string) => boolean;
}

/** Inline renaming: saves on blur or Enter, like the price cells of the products table. */
export function CategoryNameInput({ name, onCommit }: CategoryNameInputProps) {
  const [draft, setDraft] = useState<string | null>(null);

  function commit() {
    if (draft === null || draft === name) {
      setDraft(null);
      return;
    }
    onCommit(draft);
    setDraft(null);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') event.currentTarget.blur();
    if (event.key === 'Escape') setDraft(null);
  }

  return (
    <input
      className="nome-inline"
      maxLength={MAX_CATEGORY_NAME_LENGTH}
      value={draft ?? name}
      aria-label={`Nome da categoria ${name}`}
      onChange={(event) => {
        setDraft(event.target.value);
      }}
      onBlur={commit}
      onKeyDown={handleKeyDown}
    />
  );
}
