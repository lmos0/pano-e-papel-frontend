import { ADMIN_PASSWORD_MAX_LENGTH, parsePasswordChange } from './adminAuth';

const CURRENT_PASSWORD = 'senha-antiga';

function change(newPassword: string, confirmation = newPassword, currentPassword = CURRENT_PASSWORD) {
  return parsePasswordChange({ currentPassword, newPassword, confirmation });
}

describe('admin password change rules', () => {
  it('accepts a new password of at least 8 characters, kept exactly as typed', () => {
    expect(change(' nova senha ')).toEqual({
      ok: true,
      value: { currentPassword: CURRENT_PASSWORD, newPassword: ' nova senha ' },
    });
  });

  it.each([
    ['the current password is missing', change('nova-senha', 'nova-senha', ''), 'currentMissing'],
    ['the new password is shorter than 8 characters', change('curta12'), 'newTooShort'],
    [
      'the new password is longer than the backend accepts',
      change('a'.repeat(ADMIN_PASSWORD_MAX_LENGTH + 1)),
      'newTooLong',
    ],
    ['the new password is only spaces', change('         '), 'newBlank'],
    ['the new password is the current one', change(CURRENT_PASSWORD), 'newUnchanged'],
    ['the confirmation differs', change('nova-senha', 'nova-senhA'), 'confirmationMismatch'],
  ])('refuses the change when %s', (_scenario, result, problem) => {
    expect(result).toEqual({ ok: false, error: problem });
  });
});
