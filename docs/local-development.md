# Local development

## Run the front with the backend

1. Start the backend (`btg_back`). It listens on `http://localhost:8080`.
2. In `btg_front`, run `npm start` and open `http://localhost:4200`.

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
