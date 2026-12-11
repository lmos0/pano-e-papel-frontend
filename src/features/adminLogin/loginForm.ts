import { z } from 'zod';

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export type LoginField = keyof z.infer<typeof loginSchema>;

export type LoginValidation =
  | { readonly ok: true; readonly email: string }
  | { readonly ok: false; readonly invalidFields: readonly LoginField[] };

const FIELD_ORDER: readonly LoginField[] = ['email', 'password'];

function isLoginField(value: unknown): value is LoginField {
  return value === 'email' || value === 'password';
}

export function validateLogin(input: { readonly email: string; readonly password: string }): LoginValidation {
  const parsed = loginSchema.safeParse({ email: input.email.trim(), password: input.password });
  if (parsed.success) return { ok: true, email: parsed.data.email };
  const invalid = new Set(parsed.error.issues.map((issue) => issue.path[0]).filter(isLoginField));
  return { ok: false, invalidFields: FIELD_ORDER.filter((field) => invalid.has(field)) };
}
