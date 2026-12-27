---
name: front
description: Conventions for the BTG front (Angular) - signals, French and English texts, RGAA accessibility, responsive layout, color modes, server-side rendering and tests. Use when creating or changing components, templates or styles in btg_front.
---

# Work on the front

Look at `src/app/health-checks` for an example of signals, requests and tests. For texts, colors and accessibility, follow this skill rather than the existing code.

## Components

- Standalone components, one per folder, with the `app-` prefix. No NgModule.
- Use `input()`, `output()`, `inject()`, and `@if`, `@for` and `@switch` in templates.
- Put logic in the class. Templates only display.
- Create a service or a shared component when it makes the code easier to read.

## State: signals, without zone.js

Every component must work without `zone.js`:

- Everything a template displays comes from a signal: `signal`, `computed`, `input`, or `httpResource` to read data.
- Never rely on `setTimeout`, a promise or a subscription to refresh the page. Write the result in a signal.
- Don't use `NgZone`, `fakeAsync` or `ChangeDetectorRef.detectChanges()`.
- Use `effect` only to act outside Angular, such as saving a preference. Use `computed` to derive a value.

## French and English

- Every text a user can read exists in French and in English. That includes `aria-label`, `alt`, `title`, error messages and the page title.
- Use the translation system of the project. Never write a text directly in a component, and don't build another system.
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

## Responsive

- Every page must work on a smartphone screen as well as on a computer screen, with no horizontal scrolling.
- Write the styles for the small screen first, then add `@media (min-width: …)` rules for larger ones.
- Prefer flexible layouts (flexbox, grid, `rem`, `%`) to fixed widths.
- Everything must be usable by touch: large enough buttons with space between them, and nothing that only works on hover.

## Color modes: light, dark and accessible

- Every screen must work in the three modes. The accessible mode is also for color-blind users.
- Use the CSS variables of the theme, named after their role (`--color-text`), not their value. Never write a color directly in a component.
- Check the contrast in each mode.

## Server-side rendering

- Pages are prerendered during the build. `window`, `document` and `localStorage` don't exist there: use them only in `afterNextRender`, or in an event handler. One exception: `public/color-mode.js`, which applies the saved color mode before the first display.
- The first render in the browser must be the same as the one of the server, or hydration fails.

## Tests

- Vitest and `TestBed`, in a `.spec.ts` file next to the code.
- Test what the user sees and does, through the DOM. Use `HttpTestingController` for requests.
- Wait with `await fixture.whenStable()`.
- Cover the errors and the loading state, not only the success.
