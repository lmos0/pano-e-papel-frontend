import type { AdminAuthMode } from '../../domain/adminAuth';

export interface SessionStarter {
  signIn(email: string): void;
}

export interface AdminCredentials {
  readonly email: string;
  readonly password: string;
}

/** The backend's login API. Wrong credentials reject with the server's message for the person. */
export interface AdminLoginGateway {
  fetchMode(signal: AbortSignal): Promise<AdminAuthMode>;
  /** Starts the session; the backend keeps it in an HttpOnly cookie. */
  signIn(credentials: AdminCredentials): Promise<void>;
}

export interface AdminLoginServices {
  readonly session: SessionStarter;
  /** Absent in demo mode (no API): the page keeps the prototype's e-mailed-code screen. */
  readonly login?: AdminLoginGateway;
  /** Called once the sign-in succeeds; the app decides where to go. */
  readonly goToPanel: () => void;
  readonly storeUrl: string;
}
