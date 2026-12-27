import { Provider } from '@angular/core';
import { provideTranslateLoader, provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

import { DEFAULT_LANGUAGE, Language } from './language';
import { EN } from './translations/en';
import { FR } from './translations/fr';
import { Translations } from './translations/translations';

const TRANSLATIONS: Record<Language, Translations> = { fr: FR, en: EN };

/** Sets up ngx-translate with the French and English texts, included in the build. */
export function provideTranslations(): Provider[] {
  return provideTranslateService({
    lang: DEFAULT_LANGUAGE,
    loader: provideTranslateLoader(() => ({
      // `of` answers at once, so the first render already has its texts.
      getTranslation: (language: string) => of({ ...TRANSLATIONS[language as Language] }),
    })),
  });
}
