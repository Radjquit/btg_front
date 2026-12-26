---
name: front
description: Conventions for the BeeTeaGether front (Angular) - signals, French and English texts, RGAA accessibility, color modes, server-side rendering and tests. Use when creating or changing components, templates or styles in btg_front.
---

# Work on the front

Look at `src/app/health-checks` first: it shows the expected style of components and tests.

## Components

- Standalone components, one per folder, with the `app-` prefix. No NgModule.
- Use `input()`, `output()`, `inject()`, and `@if`, `@for` and `@switch` in templates.
- Put logic in the class. Templates only display.
- Don't create a service, a base class or a shared component before two places need it.

## State: signals, without zone.js

The application is moving to zoneless ([btg_front #31](https://github.com/Radjquit/btg_front/issues/31)). Write every new component so that it already works that way:

- Everything a template displays comes from a signal: `signal`, `computed`, `input`, or `httpResource` to read data.
- Never rely on `setTimeout`, a promise or a subscription to refresh the page. Write the result in a signal.
- Don't use `NgZone`, `fakeAsync` or `ChangeDetectorRef.detectChanges()`.
- Use `effect` only to act outside Angular, such as saving a preference. Use `computed` to derive a value.

## French and English

- Every text a user can read exists in French and in English. That includes `aria-label`, `alt`, `title`, error messages and the page title.
- Use the translation system of the project. It doesn't exist yet: it is the subject of [#31](https://github.com/Radjquit/btg_front/issues/31). Until then, write the texts in English and don't build your own system.
- The `lang` attribute of the page matches the language displayed.
- Don't build a sentence by joining translated pieces. Format dates and numbers for the language.
- French texts are often longer: check that the layout still holds.

## Accessibility: RGAA

The target is the [RGAA](https://accessibilite.numerique.gouv.fr/), level AA, in the version in force. For each change, check that:

- the HTML is semantic: `button` for an action, `a` for a link, headings in order, `header`, `nav`, `main` and `footer`;
- everything works with the keyboard alone, in a logical order, with a visible focus;
- each field has a `label`, and its error is linked to it with `aria-describedby`;
- an image has a useful `alt`, or an empty one if it is decorative;
- contrast is at least 4.5:1 for text, and 3:1 for large text, icons and borders of controls;
- information is never given by color alone;
- a message that appears without reloading the page is announced, with `role="status"` or `role="alert"`;
- the page still works at 200% zoom and on a screen 320 pixels wide;
- animations respect `prefers-reduced-motion`.

Use ARIA only when HTML has no element for the need. `npm run lint` finds some of these problems, not all.

## Color modes: light, dark and accessible

- Every screen must work in the three modes. The accessible mode is also for color-blind users.
- Use the CSS variables of the theme, named after their role (`--color-text`), not their value. They don't exist yet: they are the subject of [#9](https://github.com/Radjquit/btg_front/issues/9). Until then, group the colors of a component as CSS variables at the top of its stylesheet.
- Check the contrast in each mode.

## Server-side rendering

- Pages are prerendered during the build. `window`, `document` and `localStorage` don't exist there: use them only in `afterNextRender`, or in an event handler.
- The first render in the browser must be the same as the one of the server, or hydration fails.

## Tests

- Vitest and `TestBed`, in a `.spec.ts` file next to the code.
- Test what the user sees and does, through the DOM. Use `HttpTestingController` for requests.
- Wait with `await fixture.whenStable()`.
- Cover the errors and the loading state, not only the success.
