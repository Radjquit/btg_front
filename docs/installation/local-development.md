# Local development

This page explains how to run, test and format the front on your computer.

## Requirements

- Node, in the version written in the `FROM` lines of the `Dockerfile`. The pipeline uses the same one.
- The dependencies, installed as in the pipeline: `npm ci --ignore-scripts`.

## Run the front with the backend

1. Start the backend: see [the local development page of `btg_back`](https://github.com/Radjquit/btg_back/blob/main/docs/installation/local-development.md). It listens on `http://localhost:8080`.
2. In `btg_front`, run `npm start` and open `http://localhost:4200`.

To check it, click the first button of the page: the answer must contain `UP`. [Integration](integration.md#how-the-front-reaches-the-backend) explains how the call reaches the backend.

## Test and format

| Command                     | What it does                                          |
| --------------------------- | ----------------------------------------------------- |
| `npm test`                  | Runs the tests again after each change                |
| `npm test -- --watch=false` | Runs the tests once                                   |
| `npm run format`            | Formats the files                                     |
| `npm run lint`              | Looks for mistakes, including some accessibility ones |

The pipeline fails if a test fails, if a file isn't formatted or if the linter finds an error. Run them before each commit.

## Try the logs

`npm start` never writes a log file, and ignores the log level. To save the logs in a file, as in production, run the production build:

```powershell
npm run build
$env:LOG_FILE = "$env:TEMP\btg-logs\front.log"
node dist/front_BTG/server/server.mjs
```

The file must contain `Node Express server listening`. Stop the server with Ctrl+C, then run `Remove-Item Env:LOG_FILE` to go back to the console only.

To change the level of the messages:

```powershell
$env:LOG_LEVEL = "error"
node dist/front_BTG/server/server.mjs
```

`Node Express server listening` must not appear. Stop the server with Ctrl+C, then run `Remove-Item Env:LOG_LEVEL`.

[How the front works](../application/how-it-works.md#logs) explains what these variables do.
