import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// jsdom does not implement scrolling.
Element.prototype.scrollIntoView = vi.fn();
window.scrollTo = vi.fn();

afterEach(() => {
  cleanup();
  // replaceState changes the URL without a late hashchange event leaking into the next test.
  window.history.replaceState(null, '', window.location.pathname);
  window.localStorage.clear();
  window.sessionStorage.clear();
});
