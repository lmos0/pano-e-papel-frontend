import { useId, useState, type Ref } from 'react';
import { classNames } from './classNames';

interface PasswordFieldProps {
  readonly label: string;
  readonly name: string;
  readonly autoComplete: 'current-password' | 'new-password';
  readonly value: string;
  readonly maxLength: number;
  readonly onChange: (value: string) => void;
  readonly inputRef?: Ref<HTMLInputElement>;
  readonly placeholder?: string;
  readonly isInvalid?: boolean;
  /** Shown under the field and read as its description: a hint, or the field's own error. */
  readonly note?: string | undefined;
  /** A message elsewhere that also describes the field, such as the form's error alert. */
  readonly describedBy?: string | undefined;
}

function joinIds(...ids: readonly (string | undefined)[]): string | undefined {
  const present = ids.filter((id) => id !== undefined);
  return present.length > 0 ? present.join(' ') : undefined;
}

/** A password input with a "mostrar" toggle. The text is kept exactly as typed. */
export function PasswordField({
  label,
  name,
  autoComplete,
  value,
  maxLength,
  onChange,
  inputRef,
  placeholder,
  isInvalid = false,
  note,
  describedBy,
}: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  const inputId = useId();
  const noteId = useId();

  return (
    // A <label> wrapping the toggle would add "mostrar" to the field's name, hence htmlFor.
    <div className={classNames('campo', isInvalid && 'invalido')}>
      <label htmlFor={inputId}>{label}</label>
      <span className="campo-senha">
        <input
          ref={inputRef}
          id={inputId}
          type={isVisible ? 'text' : 'password'}
          name={name}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          required
          maxLength={maxLength}
          placeholder={placeholder}
          value={value}
          aria-invalid={isInvalid}
          aria-describedby={joinIds(describedBy, note === undefined ? undefined : noteId)}
          onChange={(event) => {
            onChange(event.target.value);
          }}
        />
        <button
          type="button"
          className="ver-senha"
          aria-label={`${isVisible ? 'Esconder' : 'Mostrar'} ${label.toLowerCase()}`}
          onClick={() => {
            setIsVisible((wasVisible) => !wasVisible);
          }}
        >
          {isVisible ? 'esconder' : 'mostrar'}
        </button>
      </span>
      {note !== undefined && <small id={noteId}>{note}</small>}
    </div>
  );
}
