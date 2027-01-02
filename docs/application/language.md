# Language

This page explains how the site switches between French and English, and how to add or change a text.

## Which language the page shows

1. The language that the visitor chose on an earlier visit, saved in `localStorage` under `language`.
2. Otherwise, French. The language of the browser is not used.

The FR/EN switch in the header changes all the texts without reloading the page. The address stays the same.

The page is prerendered in French, and the saved language is read after the first display. A visitor who chose English therefore sees French for a short moment.

## Who does what

| File                               | Role                                                                                   |
| ---------------------------------- | -------------------------------------------------------------------------------------- |
| `src/app/language/language.ts`     | Keeps the current language and the `lang` attribute of the page, and saves the choice  |
| `src/app/language/language-toggle` | Shows the switch in the header                                                         |
| `src/app/language/translations`    | Holds the texts: their names in `translations.ts`, their values in `fr.ts` and `en.ts` |
| `src/app/app.ts`                   | Updates the title of the browser tab                                                   |

## Add a text

1. In `src/app/language/translations/translations.ts`, add its name.
2. In `fr.ts` and `en.ts`, in the same folder, write it. The build fails if one is missing.
3. In the class of the component, add `protected readonly texts = inject(LanguageService).texts;` if it isn't there.
4. In the template, read it: `{{ texts().healthChecks.ping }}`. The build fails if the name is wrong.
5. Run `npm start` and check the text in both positions of the switch.

## Change the title of the tab

Change `page.title` in `fr.ts` and `en.ts`. The French title is also in `src/index.html`: change it there too.
