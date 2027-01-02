# btg_front

The BTG website: Angular 22 with server-side rendering, served by Express.

The shared rules and the workflow are in `btg_shared/CLAUDE.md`, next to this repository. Read the `front` skill (`.claude/skills/front/SKILL.md`) before changing the application.

## Commands

| Command                     | Use                                                     |
| --------------------------- | ------------------------------------------------------- |
| `npm start`                 | Development server on http://localhost:4200             |
| `npm test -- --watch=false` | Unit tests, once                                        |
| `npm run format`            | Format the code. Run it before every commit.            |
| `npm run lint`              | Linter, including the accessibility rules for templates |
| `npm run build`             | Production build                                        |

The pipeline runs the tests, `npm run format:check` and `npm run lint`.

## Structure

- `src/app`: the application. One folder per feature, and one folder per component inside it.
- `src/app/language`: French and English. Every text is in `translations`, one file per language, and templates read it from the `texts` signal of `LanguageService`, for example `texts().healthChecks.ping`.
- `src/app/color-mode`: the light, dark and accessible modes. The service writes the current one in the `data-color-mode` attribute of the page.
- `src/styles.css`: the color variables, named after their role, with their values in each mode, and the style of buttons and fields.
- `src/app/app.config.ts`: providers for the browser. `app.config.server.ts` adds those of the server.
- `src/app/app.routes.ts`: pages. `app.routes.server.ts`: how each one is rendered.
- `src/server.ts`: Express server, with its own health check on `/health`.

The backend is called with relative URLs that start with `/api`. Nginx on the VPS, and the proxy of `npm start` on your machine, remove that prefix and forward the request to the back. See `docs/installation/integration.md`.
