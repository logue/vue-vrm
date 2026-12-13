/*
  UI shell of the demo page (owned by index.html, not by the Vue app):
  header, footer, theme switching and embedding in the documentation site.

  The Vue app only renders the contents of `<main id="main-content">`.

  Call `setupShell()` from the entry point. Do not rely on a bare
  `import './shell'`: package.json `sideEffects` does not list src-demo/, so
  the bundler would drop a side-effect-only import.
*/
import '@carbon/web-components/es/components/ui-shell/index.js';
import '@carbon/web-components/es/components/skip-to-content/index.js';
import '@carbon/web-components/es/components/icon/index.js';

import asleepIcon from '@carbon/icons/es/asleep/20.js';
import lightIcon from '@carbon/icons/es/light/20.js';

import type CDSIcon from '@carbon/web-components/es/components/icon/icon.js';

/** Look up an element that must exist in index.html. */
function $(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Element not found: ${selector}`);
  return element;
}

/** Wire up the page shell defined in index.html (icons, theme toggle, iframe embedding). */
export function setupShell(): void {
  // ---- Icons ------------------------------------------------------------------

  /** Icons usable as `<cds-icon data-icon="name">` in index.html (names follow `@carbon/icons`). */
  const ICONS: Partial<Record<string, CDSIcon['icon']>> = {
    asleep: asleepIcon,
    light: lightIcon
  };

  // `icon` takes an icon descriptor object, which cannot be passed as an attribute.
  for (const element of document.querySelectorAll<CDSIcon>('cds-icon[data-icon]')) {
    const name = element.dataset.icon ?? '';
    const icon = ICONS[name];
    if (icon) {
      element.icon = icon;
    } else {
      console.warn(`Unknown icon: ${name}`);
    }
  }

  // ---- Theme ------------------------------------------------------------------

  const THEME_STORAGE_KEY = 'vue-vrm:dark';
  const themeButton = $('#theme-toggle');
  const themeIcon = themeButton.querySelector<CDSIcon>('cds-icon');

  /** Switch the Carbon theme (white / g100) and update the header action. */
  function applyTheme(dark: boolean): void {
    document.documentElement.dataset.carbonTheme = dark ? 'g100' : 'white';
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    // The action shows what it switches *to*.
    const label = dark ? 'Switch to light theme' : 'Switch to dark theme';
    themeButton.setAttribute('aria-label', label);
    themeButton.setAttribute('tooltip-text', label);
    if (themeIcon) themeIcon.icon = dark ? lightIcon : asleepIcon;
  }

  const isDark = (): boolean => document.documentElement.dataset.carbonTheme === 'g100';

  const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  applyTheme(
    storedTheme === null
      ? globalThis.matchMedia('(prefers-color-scheme: dark)').matches
      : storedTheme === 'true'
  );

  themeButton.addEventListener('click', () => {
    const dark = !isDark();
    localStorage.setItem(THEME_STORAGE_KEY, String(dark));
    applyTheme(dark);
  });

  // ---- Embedding (documentation site iframe) ----------------------------------
  // Messages are defined in `src-docs/components/DemoIframe.tsx`; keep them in sync.

  const isEmbedded = globalThis.self !== globalThis.top;

  /** Tell the parent page the content height so it can fit the iframe. */
  function notifyResize(): void {
    globalThis.parent.postMessage(
      { type: 'resize-iframe', height: String(document.documentElement.scrollHeight) },
      globalThis.location.origin
    );
  }

  if (isEmbedded) {
    globalThis.addEventListener('message', (event: MessageEvent<unknown>) => {
      if (event.origin !== globalThis.location.origin) return;
      const data = event.data as { type?: string; dark?: boolean } | null;
      if (data?.type === 'set-theme' && typeof data.dark === 'boolean') {
        applyTheme(data.dark);
      }
    });
    new ResizeObserver(notifyResize).observe(document.body);
  }
}
