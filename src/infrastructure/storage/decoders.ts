import { ValidationError } from '../../shared/errors';
import { err, ok, type Result } from '../../shared/result';

// Hand-written decoders for untrusted data: the front end keeps its runtime dependencies to
// react, react-dom and react-router (RNF-52), so there is no schema library here.

/** Returns the trusted value, or throws InvalidDataError naming where the input went wrong. */
export type Decoder<T> = (input: unknown, path: string) => T;

type UnknownRecord = Readonly<Record<string, unknown>>;

type FieldReader = <T>(key: string, decoder: Decoder<T>) => T;

const ROOT_PATH = '$';

class InvalidDataError extends ValidationError {
  constructor(readonly path: string) {
    super(`Invalid value at ${path}.`);
  }
}

function fail(path: string): never {
  throw new InvalidDataError(path);
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Runs a decoder at the boundary; the error is the path of the first invalid value. */
export function decode<T>(decoder: Decoder<T>, input: unknown): Result<T, string> {
  try {
    return ok(decoder(input, ROOT_PATH));
  } catch (error: unknown) {
    if (error instanceof InvalidDataError) return err(error.path);
    // Value Object constructors (toCents, toProductId) reject with a plain ValidationError.
    if (error instanceof ValidationError) return err(ROOT_PATH);
    throw error;
  }
}

export const anyText: Decoder<string> = (input, path) => (typeof input === 'string' ? input : fail(path));

export const nonEmptyText: Decoder<string> = (input, path) => {
  const text = anyText(input, path);
  return text === '' ? fail(path) : text;
};

export function textUpTo(maxLength: number): Decoder<string> {
  return (input, path) => {
    const text = anyText(input, path);
    return text.length > maxLength ? fail(path) : text;
  };
}

export function textMatching(pattern: RegExp): Decoder<string> {
  return (input, path) => {
    const text = anyText(input, path);
    return pattern.test(text) ? text : fail(path);
  };
}

export const trueOrFalse: Decoder<boolean> = (input, path) =>
  typeof input === 'boolean' ? input : fail(path);

export function integerBetween(min: number, max: number): Decoder<number> {
  return (input, path) => {
    if (typeof input !== 'number' || !Number.isSafeInteger(input)) return fail(path);
    return input < min || input > max ? fail(path) : input;
  };
}

export function numberBetween(min: number, max: number): Decoder<number> {
  return (input, path) => {
    if (typeof input !== 'number' || !Number.isFinite(input)) return fail(path);
    return input < min || input > max ? fail(path) : input;
  };
}

export function oneOf<const T extends string>(values: readonly T[]): Decoder<T> {
  return (input, path) => values.find((value) => value === input) ?? fail(path);
}

export function nullable<T>(decoder: Decoder<T>): Decoder<T | null> {
  return (input, path) => (input === null ? null : decoder(input, path));
}

export function listOf<T>(decoder: Decoder<T>, maxLength = Number.MAX_SAFE_INTEGER): Decoder<readonly T[]> {
  return (input, path) => {
    if (!Array.isArray(input) || input.length > maxLength) return fail(path);
    return input.map((item: unknown, index) => decoder(item, `${path}[${index}]`));
  };
}

/** Builds an object from the listed fields only; unknown fields are dropped. */
export function objectOf<T>(build: (field: FieldReader) => T): Decoder<T> {
  return (input, path) => {
    if (!isRecord(input)) return fail(path);
    return build((key, decoder) => decoder(input[key], `${path}.${key}`));
  };
}

/** Decodes, then converts into a Value Object (cents, branded ids). */
export function convertedWith<T, U>(decoder: Decoder<T>, convert: (value: T) => U): Decoder<U> {
  return (input, path) => convert(decoder(input, path));
}
