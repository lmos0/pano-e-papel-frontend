import { useRef, useState, type SubmitEvent } from 'react';
import {
  ADMIN_PASSWORD_MAX_LENGTH,
  ADMIN_PASSWORD_MIN_LENGTH,
  parsePasswordChange,
  type PasswordChange,
  type PasswordChangeProblem,
} from '../../../domain/adminAuth';
import { userErrorMessage } from '../../../shared/errors';
import { classNames } from '../../../ui/classNames';
import { PasswordField } from '../../../ui/PasswordField';
import type { AdminAccountGateway, PasswordChangeRejection } from '../ports';

type PasswordChangeField = 'current' | 'new' | 'confirmation';

interface FieldError {
  readonly field: PasswordChangeField;
  readonly message: string;
}

/** `field` is null for failures no field can fix, such as the server being down or too many attempts. */
type FormError = FieldError | { readonly field: null; readonly message: string };

const PROBLEM_ERRORS = {
  currentMissing: { field: 'current', message: 'Digite a sua senha atual.' },
  newTooShort: {
    field: 'new',
    message: `A nova senha precisa ter pelo menos ${ADMIN_PASSWORD_MIN_LENGTH} caracteres.`,
  },
  newTooLong: {
    field: 'new',
    message: `A nova senha pode ter no máximo ${ADMIN_PASSWORD_MAX_LENGTH} caracteres.`,
  },
  newBlank: { field: 'new', message: 'A nova senha não pode ser feita só de espaços.' },
  newUnchanged: { field: 'new', message: 'A nova senha precisa ser diferente da atual.' },
  confirmationMismatch: { field: 'confirmation', message: 'As duas senhas novas não estão iguais.' },
} as const satisfies Record<PasswordChangeProblem, FieldError>;

const REJECTION_FIELDS = {
  wrongCurrentPassword: 'current',
  invalidNewPassword: 'new',
} as const satisfies Record<PasswordChangeRejection['reason'], PasswordChangeField>;

const NEW_PASSWORD_HINT = `De ${ADMIN_PASSWORD_MIN_LENGTH} a ${ADMIN_PASSWORD_MAX_LENGTH} caracteres.`;
const CHANGE_FALLBACK_MESSAGE = 'Não foi possível trocar a senha agora. Tente novamente em instantes.';

interface ChangePasswordDialogProps {
  readonly titleId: string;
  readonly account: AdminAccountGateway;
  readonly onCancel: () => void;
  readonly onChanged: () => void;
}

/** ADMIN_AUTH_MODE=password: the signed-in person changes their own password, confirming the current one. */
export function ChangePasswordDialog({ titleId, account, onCancel, onChanged }: ChangePasswordDialogProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<FormError | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fieldRefs = {
    current: useRef<HTMLInputElement>(null),
    new: useRef<HTMLInputElement>(null),
    confirmation: useRef<HTMLInputElement>(null),
  } as const satisfies Record<PasswordChangeField, unknown>;

  function showFieldError(fieldError: FieldError) {
    setError(fieldError);
    fieldRefs[fieldError.field].current?.focus();
  }

  const fieldNote = (field: PasswordChangeField) => (error?.field === field ? error.message : undefined);

  async function submit(change: PasswordChange) {
    setError(null);
    setIsSubmitting(true);
    try {
      const result = await account.changePassword(change);
      if (result.ok) {
        onChanged();
        return;
      }
      if (result.error.reason === 'wrongCurrentPassword') setCurrentPassword('');
      showFieldError({ field: REJECTION_FIELDS[result.error.reason], message: result.error.message });
    } catch (changeError: unknown) {
      setError({ field: null, message: userErrorMessage(changeError, CHANGE_FALLBACK_MESSAGE) });
    }
    setIsSubmitting(false);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    const change = parsePasswordChange({ currentPassword, newPassword, confirmation });
    if (!change.ok) {
      showFieldError(PROBLEM_ERRORS[change.error]);
      return;
    }
    // submit handles its own failures.
    void submit(change.value);
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <p className="mao gaveta-sobre">sua conta</p>
      <h2 id={titleId}>Alterar senha</h2>
      <p className="ajuda">
        Você continua conectada aqui. Se o painel estiver aberto em outro aparelho, ele vai pedir a senha
        nova.
      </p>

      <div className="form-erro" role="alert" hidden={error?.field !== null}>
        {error?.field === null ? error.message : ''}
      </div>

      <PasswordField
        label="Senha atual"
        name="current-password"
        autoComplete="current-password"
        maxLength={ADMIN_PASSWORD_MAX_LENGTH}
        inputRef={fieldRefs.current}
        value={currentPassword}
        isInvalid={error?.field === 'current'}
        note={fieldNote('current')}
        onChange={setCurrentPassword}
      />
      <PasswordField
        label="Nova senha"
        name="new-password"
        autoComplete="new-password"
        maxLength={ADMIN_PASSWORD_MAX_LENGTH}
        inputRef={fieldRefs.new}
        value={newPassword}
        isInvalid={error?.field === 'new'}
        note={fieldNote('new') ?? NEW_PASSWORD_HINT}
        onChange={setNewPassword}
      />
      <PasswordField
        label="Repita a nova senha"
        name="new-password-confirmation"
        autoComplete="new-password"
        maxLength={ADMIN_PASSWORD_MAX_LENGTH}
        inputRef={fieldRefs.confirmation}
        value={confirmation}
        isInvalid={error?.field === 'confirmation'}
        note={fieldNote('confirmation')}
        onChange={setConfirmation}
      />

      <div className="modal-acoes">
        <button type="button" className="btn btn-claro" onClick={onCancel}>
          Cancelar
        </button>
        <button
          type="submit"
          className={classNames('btn btn-primario', isSubmitting && 'carregando')}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Salvando…' : 'Salvar nova senha'}
        </button>
      </div>
    </form>
  );
}
