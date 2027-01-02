# Color modes

This page explains how the light, dark and accessible modes work, and how to use or change their colors.

## Which mode the page shows

1. The mode that the visitor chose on an earlier visit, saved in `localStorage` under `color-mode`.
2. Otherwise, dark if the device is set to dark.
3. Otherwise, light.

The accessible mode has stronger contrasts and thicker borders. It replaces green and red with blue and orange, which color-blind people can tell apart.

## Who does what

The current mode is in the `data-color-mode` attribute of the `html` element. Without it, the page follows the device.

| File                                   | Role                                                                       |
| -------------------------------------- | -------------------------------------------------------------------------- |
| `src/styles.css`                       | Gives the colors their values in each mode                                 |
| `public/color-mode.js`                 | Sets the saved mode before the first display, because Angular starts later |
| `src/app/color-mode/color-mode.ts`     | Keeps the current mode, and saves it when the visitor chooses one          |
| `src/app/color-mode/color-mode-toggle` | Shows the three buttons in the header                                      |

## Use the colors in a component

Use the variables of `src/styles.css`, and never write a color in a component:

```css
.card {
  border: var(--border-width) solid var(--color-border);
  background: var(--color-background);
}
```

The component then works in the three modes.

## Change or add a color

In `src/styles.css`:

1. In `:root`, write the light color, then the dark one: `--color-border: light-dark(#6b7280, #9ca3af);`.
2. In `:root[data-color-mode='accessible']`, write the accessible color.
3. Run `npm start` and check the contrast in the three modes: at least 4.5:1 for text, and 3:1 for borders.

`light-dark()` needs a browser from about May 2024 or later. An older one shows the light and dark modes without their colors.

## Add a mode

1. In `src/app/color-mode/color-mode.ts`, add its name to `ColorMode` and `COLOR_MODES`. Its button then appears in the header.
2. In `src/app/language/translations`, add its text to `colorMode` in the three files, under the same name.
3. In `src/styles.css`, add a `:root[data-color-mode='…']` block with its colors, like the accessible one.
4. In `public/color-mode.js`, add its name to the list. The tests fail if you forget it.

## Change `public/color-mode.js`

Browsers keep this file for one year. After a change, give it a new address in `src/index.html` and in `src/index.spec.ts`, for example `color-mode.js?v=2`. Otherwise, returning visitors keep the old version.
