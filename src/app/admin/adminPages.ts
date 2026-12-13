/** The panel's two pages, side by side under /admin/ (admin/index.html and admin/painel.html). */
export const LOGIN_PAGE_URL = 'index.html';
export const PANEL_PAGE_URL = 'painel.html';

const SESSION_PARAM = 'sessao';
const SESSION_ENDED_VALUE = 'encerrada';

/** Where the panel sends the person when the API says the session is gone. */
export function loginPageAfterSessionEnded(): string {
  return `${LOGIN_PAGE_URL}?${new URLSearchParams({ [SESSION_PARAM]: SESSION_ENDED_VALUE }).toString()}`;
}

export function hasSessionEnded(search: string): boolean {
  return new URLSearchParams(search).get(SESSION_PARAM) === SESSION_ENDED_VALUE;
}
