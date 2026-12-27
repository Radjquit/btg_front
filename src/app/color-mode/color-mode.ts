import { afterNextRender, DOCUMENT, inject, Service, Signal, signal } from '@angular/core';

/** Color modes of the site. */
export type ColorMode = 'light' | 'dark' | 'accessible';

/** Every color mode, in the order of the buttons. */
export const COLOR_MODES: readonly ColorMode[] = ['light', 'dark', 'accessible'];

/** Color mode of the prerendered page, and of a visitor without a choice or a dark device. */
export const DEFAULT_COLOR_MODE: ColorMode = 'light';

/** Key of the chosen color mode in `localStorage`. */
export const COLOR_MODE_STORAGE_KEY = 'color-mode';

/**
 * Color mode displayed by the site. After the first render in the browser, takes the saved choice,
 * otherwise the mode of the device, and writes it in the `data-color-mode` attribute of the `html`
 * element. Without that attribute, `styles.css` follows the device: light or dark.
 */
@Service()
export class ColorModeService {
  private readonly document = inject(DOCUMENT);
  private readonly mode = signal(DEFAULT_COLOR_MODE);

  /** Color mode displayed. */
  readonly current: Signal<ColorMode> = this.mode.asReadonly();

  constructor() {
    // Only in the browser, and after the first render: it must be the same as the server's one.
    afterNextRender(() => this.show(readSavedMode() ?? readDeviceMode()));
  }

  /** Displays a color mode and saves it as the choice of the visitor. */
  choose(mode: ColorMode): void {
    this.show(mode);
    saveMode(mode);
  }

  private show(mode: ColorMode): void {
    this.mode.set(mode);
    this.document.documentElement.setAttribute('data-color-mode', mode);
  }
}

/** Returns undefined when nothing valid is saved, or when `localStorage` is unavailable. */
function readSavedMode(): ColorMode | undefined {
  try {
    const saved = localStorage.getItem(COLOR_MODE_STORAGE_KEY);
    return COLOR_MODES.find((mode) => mode === saved);
  } catch {
    return undefined;
  }
}

function readDeviceMode(): ColorMode {
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : DEFAULT_COLOR_MODE;
}

function saveMode(mode: ColorMode): void {
  try {
    localStorage.setItem(COLOR_MODE_STORAGE_KEY, mode);
  } catch {
    // Without localStorage, the choice only lasts until the page is closed.
  }
}
