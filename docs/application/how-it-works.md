# How the front works

This page explains how the front is built inside: what its server does, what happens in the browser, how the code is organised and how the logs are written.

The front is an Angular application with one page, which shows the state of the backend. An Express server sends it to the browser.

## From the build to the browser

1. **During the build**, Angular writes the HTML of the page, in French. This is called prerendering.
2. **When a visitor opens the site**, the server sends this HTML: the page is visible before Angular starts.
3. **In the browser**, `public/color-mode.js` applies the saved colors before the first display.
4. Angular starts and takes control of the HTML already displayed. This is called hydration. The saved language is read after that.

The HTML written during the build must be the same as the first one that Angular makes in the browser. `window`, `document` and `localStorage` don't exist during the build: only use them in `afterNextRender` or in an event handler.

## The server

`src/server.ts` answers the requests in this order:

| Request                               | Answer                                   |
| ------------------------------------- | ---------------------------------------- |
| `/health`                             | `{"status":"ok"}`, for Docker Compose    |
| A file of the build, such as a script | The file. Browsers keep it for one year. |
| `/`                                   | The page, through Angular                |
| Everything else                       | 404: no other page exists yet            |

The server never receives the calls to `/api`: Nginx sends them to the backend. See [Integration](../installation/integration.md#how-the-front-reaches-the-backend).

The names of the built scripts and styles change with their content, so a new version is never hidden by the old one. The files of `public` keep their name: see [Color modes](color-modes.md#change-publiccolor-modejs) for an example.

## The code

| Place                   | Role                                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------ |
| `src/app/app.ts`        | The page: header, title and health checks                                            |
| `src/app/health-checks` | One component per health check, and the button and the result that they share        |
| `src/app/color-mode`    | [Color modes](color-modes.md)                                                        |
| `src/app/language`      | [Language](language.md)                                                              |
| `src/app/app.config.ts` | Settings of Angular in the browser. `app.config.server.ts` adds those of the server. |
| `src/app/app.routes.ts` | Pages. Empty for now: the only page is in `app.ts`.                                  |
| `src/styles.css`        | Colors, and style of the buttons and fields                                          |
| `src/server.ts`         | Express server                                                                       |

What the page displays is kept in signals, and `zone.js` isn't used: changing a signal refreshes the page.

## The health checks screen

The page has four blocks. Each one calls a route of the backend when you click its button, and never before.

| Block             | Route                                                                                         |
| ----------------- | --------------------------------------------------------------------------------------------- |
| Health            | `/api/actuator/health`                                                                        |
| Liveness          | `/api/actuator/health/liveness`                                                               |
| Readiness         | `/api/actuator/health/readiness`                                                              |
| Readiness details | `/api/actuator/health/readiness-details`, with the user `user` and the password that you type |

- The result shows if the call succeeded, the HTTP status and the raw answer, or a message if the backend doesn't answer.
- The button ignores the clicks while a call is running.
- The password is only kept in the page: it is lost when you reload it.

[Health checks](https://github.com/Radjquit/btg_back/blob/main/docs/application/health-checks.md) in `btg_back` explains what each route verifies.

## Logs

Everything that the server of the front writes with `console.log` or `console.error` goes to the console. What runs in the browser isn't saved.

When `LOG_FILE` is set, the logs are also saved in that file (`src/save-logs.ts`):

- a new file starts each day, at midnight UTC;
- the last 10 old files are kept, compressed;
- if the file can't be written, the server keeps running, with the console only.

`LOG_LEVEL` chooses the least serious messages to write, in the console and in the file (`src/log-level.ts`). `console.log` counts as `info`. With an unknown level, the server uses `info` and writes a warning.

To try it, see [Local development](../installation/local-development.md#try-the-logs). To read the logs of the VPS, see [Logs](https://github.com/Radjquit/btg_infra/blob/main/docs/vps/logs.md) in `btg_infra`.
