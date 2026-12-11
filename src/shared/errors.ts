export type AppErrorCode = 'validation_failed' | 'unexpected_state' | 'storage_failed';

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
