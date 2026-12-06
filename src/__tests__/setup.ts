import { afterEach, rs } from 'rstack/test';

/**
 * jsdom does not implement `ResizeObserver`. A no-op stub is enough: sizing falls back to the
 * `width` prop, and specs that need resize callbacks install their own mock.
 */
rs.stubGlobal(
  'ResizeObserver',
  class ResizeObserver {
    observe(): void {
      // no-op
    }
    unobserve(): void {
      // no-op
    }
    disconnect(): void {
      // no-op
    }
  }
);

/**
 * Shared test setup, registered through `setupFiles` in `rstack.config.ts`.
 *
 * Clears the DOM after every test so specs do not leak elements into each other.
 */
afterEach(() => {
  document.body.innerHTML = '';
});
