import {
  afterNextRender,
  computed,
  DOCUMENT,
  inject,
  Service,
  Signal,
  signal,
} from '@angular/core';

import { EN } from './translations/en';
import { FR } from './translations/fr';
import { Translations } from './translations/translations';

/** Languages of the site. */
export type Language = 'fr' | 'en';

/** Language of the prerendered page, and of a visitor who hasn't chosen one. */
export const DEFAULT_LANGUAGE: Language = 'fr';

/** Key of the chosen language in `localStorage`. */
export const LANGUAGE_STORAGE_KEY = 'language';

const TRANSLATIONS: Record<Language, Translations> = { fr: FR, en: EN };

/**
 * Language displayed by the site. Starts with the default one, then restores the saved choice in
 * the browser. Keeps the `lang` attribute of the page up to date.
 */
@Service()
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly language = signal(DEFAULT_LANGUAGE);

  /** Language displayed. */
  readonly current: Signal<Language> = this.language.asReadonly();

  /** Language that `toggle` switches to. */
  readonly other: Signal<Language> = computed(() => (this.language() === 'fr' ? 'en' : 'fr'));

  /** Texts of the site, in the language displayed. */
  readonly texts: Signal<Translations> = computed(() => TRANSLATIONS[this.language()]);

  constructor() {
    this.show(DEFAULT_LANGUAGE);
    // Only in the browser, and after the first render: it must be the same as the server's one.
    afterNextRender(() => {
      const saved = readSavedLanguage();
      if (saved) {
        this.show(saved);
      }
    });
  }

  /** Switches to the other language and saves it as the choice of the visitor. */
  toggle(): void {
    this.show(this.other());
    saveLanguage(this.current());
  }

  private show(language: Language): void {
    this.language.set(language);
    this.document.documentElement.lang = language;
  }
}

/** Returns undefined when nothing valid is saved, or when `localStorage` is unavailable. */
function readSavedLanguage(): Language | undefined {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return saved === 'fr' || saved === 'en' ? saved : undefined;
  } catch {
    return undefined;
  }
}

function saveLanguage(language: Language): void {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Without localStorage, the choice only lasts until the page is closed.
  }
}
