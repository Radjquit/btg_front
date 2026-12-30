# Local development

This page explains how to run, test and format the front on your computer, where its logs go, and how it reaches the backend.

## Requirements

- Node, in the version written in the `FROM` lines of the `Dockerfile`. The pipeline uses the same one.
- The dependencies, installed as in the pipeline: `npm ci --ignore-scripts`.

## Run the front with the backend

1. Start the backend (`btg_back`). It listens on `http://localhost:8080`.
2. In `btg_front`, run `npm start` and open `http://localhost:4200`.

## Test and format

| Command                     | What it does                                          |
| --------------------------- | ----------------------------------------------------- |
| `npm test`                  | Runs the tests again after each change                |
| `npm test -- --watch=false` | Runs the tests once                                   |
| `npm run format`            | Formats the files                                     |
| `npm run lint`              | Looks for mistakes, including some accessibility ones |

The pipeline fails if a test fails, if a file isn't formatted or if the linter finds an error. Run them before each commit.

## Logs

Everything that the server of the front writes with `console.log` or `console.error` goes to the console. When the `LOG_FILE` variable is set, as in production, it is also saved in that file, with a new file each day. This variable is defined in docker compose file.
The last 10 old files are kept, compressed. What runs in the browser isn't saved.

`npm start` never writes a file. To try it, run the production build:

```powershell
npm run build
$env:LOG_FILE = "$env:TEMP\btg-logs\front.log"
node dist/front_BTG/server/server.mjs
```

The file must contain `Node Express server listening`. Stop the server with Ctrl+C, then run `Remove-Item Env:LOG_FILE` to go back to the console only.

The `LOG_LEVEL` variable chooses the least serious messages to write, in the console and in the file: `debug`, `info` (the default), `warn` or `error`. `console.log` counts as `info`. With an unknown level, the server uses `info` and writes a warning in the console. `npm start` ignores this variable. To try it with the production build:

```powershell
$env:LOG_LEVEL = "error"
node dist/front_BTG/server/server.mjs
```

`Node Express server listening` must not appear. Stop the server with Ctrl+C, then run `Remove-Item Env:LOG_LEVEL`.

To read the logs of the VPS, see [the installation page of `btg_infra`](https://github.com/Radjquit/btg_infra/blob/main/docs/INSTALL.md#15-back-and-front-logs).

## How the front reaches the backend

The front always calls the backend with a relative address that starts with `/api`, for example `/api/actuator/health`. Something in front of the backend removes `/api` and forwards the call:

| Where         | Who forwards                             | Forwards to                         |
| ------------- | ---------------------------------------- | ----------------------------------- |
| Your computer | The `ng serve` proxy (`proxy.conf.json`) | `http://localhost:8080`             |
| The VPS       | Nginx (`btg_infra`)                      | The backend container, on port 8080 |

`angular.json` uses `proxy.conf.json` only in the `serve` development configuration. The production build and the Docker image don't contain it.

After a change in `proxy.conf.json`, restart `npm start`.

## Why the backend needs no CORS configuration

A browser applies CORS when a page calls another origin (scheme, host and port). `http://localhost:4200` and `http://localhost:8080` are two different origins.

With the proxy, the page only calls `http://localhost:4200/api/...`, which is its own origin. The dev server then calls the backend itself, and CORS doesn't apply between servers.

So don't write a full address such as `http://localhost:8080/...` in the front: the browser would block the call.
