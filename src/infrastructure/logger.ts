type LogContext = Readonly<Record<string, string | number | boolean | null>>;

/** The only module allowed to touch the console. Never pass PII in the context. */
export const logger = {
  info(event: string, context: LogContext = {}): void {
    console.info(event, context);
  },
  warn(event: string, context: LogContext = {}): void {
    console.warn(event, context);
  },
  error(event: string, context: LogContext = {}): void {
    console.error(event, context);
  },
};
