export type AppErrorCode =
  'validation_failed' | 'unexpected_state' | 'storage_failed' | 'network_failed' | 'api_error';

export class AppError extends Error {
  constructor(
    readonly code: AppErrorCode,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = new.target.name;
  }
}

export class ValidationError extends AppError {
  constructor(message: string, options?: ErrorOptions) {
    super('validation_failed', message, options);
  }
}

export class UnexpectedStateError extends AppError {
  constructor(message: string, options?: ErrorOptions) {
    super('unexpected_state', message, options);
  }
}

export class ApiError extends AppError {
  constructor(
    readonly status: number,
    readonly apiCode: string,
    message: string,
    options?: ErrorOptions,
  ) {
    super('api_error', message, options);
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

export function userErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof AppError && error.code === 'network_failed') return error.message;
  return fallback;
}
