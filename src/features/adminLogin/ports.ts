export interface SessionStarter {
  signIn(email: string): void;
}

export interface AdminLoginServices {
  readonly session: SessionStarter;
  /** Called once the (prototype) sign-in succeeds; the app decides where to go. */
  readonly goToPanel: () => void;
  readonly storeUrl: string;
}
