# Integration

This page explains what the front expects from what surrounds it: its container, its variables, Nginx, Docker Compose and the backend. The values used in production are in [`compose.yaml`](https://github.com/Radjquit/btg_infra/blob/main/compose.yaml) of `btg_infra`.

## The image

|      | Value                                                                                  |
| ---- | -------------------------------------------------------------------------------------- |
| Port | 4000, over HTTP. Only Nginx calls it.                                                  |
| User | 1000 (`node`), without root rights. This user must be able to write in the log folder. |
| Data | None                                                                                   |

See [File architecture](https://github.com/Radjquit/btg_infra/blob/main/docs/vps/file-architecture.md) in `btg_infra` for the log folder on the VPS.

## Variables

All are optional.

| Variable    | Use                                                                 | Without it                      |
| ----------- | ------------------------------------------------------------------- | ------------------------------- |
| `LOG_FILE`  | File where the logs are saved                                       | The logs only go to the console |
| `LOG_LEVEL` | Least serious messages to write: `debug`, `info`, `warn` or `error` | `info`                          |
| `PORT`      | Port of the server. The `Dockerfile` sets it to 4000.               | 4000                            |

To change the level in production, see [Logs](https://github.com/Radjquit/btg_infra/blob/main/docs/vps/logs.md#change-the-log-level-for-a-while) in `btg_infra`.

## Host names

`security.allowedHosts` in `angular.json` lists the host names that the server of the front accepts: `localhost`, `radjquit.com` and its subdomains. With another name, the page answers 400. To use another domain, add it there.

## Health check

Docker Compose calls `/health`, which answers `{"status":"ok"}` when the server runs. It doesn't check the backend. Nginx only starts when this check succeeds, and the deployment fails if it doesn't succeed in time.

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

With the proxy, the page only calls `http://localhost:4200/api/...`, which is its own origin. The dev server then calls the backend itself, and CORS doesn't apply between servers. In production, Nginx does the same.

So don't write a full address such as `http://localhost:8080/...` in the front: the browser would block the call.
