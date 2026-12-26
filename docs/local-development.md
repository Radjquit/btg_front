# Local development

This page explains how to run, test and format the front on your computer, and how it reaches the backend.

## Requirements

- Node, in the version written in the `FROM` lines of the `Dockerfile`. The pipeline uses the same one.
- The dependencies, installed as in the pipeline: `npm ci --ignore-scripts`.

## Run the front with the backend

1. Start the backend (`btg_back`). It listens on `http://localhost:8080`.
2. In `btg_front`, run `npm start` and open `http://localhost:4200`.

## Run the production version

```bash
npm run build
npm run serve:ssr:front_BTG
```

Open `http://localhost:4000`. `http://localhost:4000/health` must answer `{"status":"ok"}`. This version has no `/api` proxy, so the calls to the backend fail.

## Test and format

| Command                     | What it does                                          |
| --------------------------- | ----------------------------------------------------- |
| `npm test`                  | Runs the tests again after each change                |
| `npm test -- --watch=false` | Runs the tests once                                   |
| `npm run format`            | Formats the files                                     |
| `npm run lint`              | Looks for mistakes, including some accessibility ones |

The pipeline fails if a test fails, if a file isn't formatted or if the linter finds an error. Run them before each commit.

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
