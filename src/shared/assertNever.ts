import { UnexpectedStateError } from './errors';

export function assertNever(value: never): never {
  throw new UnexpectedStateError(`Unhandled variant: ${JSON.stringify(value)}`);
}
