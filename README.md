# btg_front

The BTG website, built with Angular and rendered on the server.

## Documentation

### Installation and integration

| Page                                                        | Content                                                                                                            |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| [Local development](docs/installation/local-development.md) | Run the front with the backend, test and format it                                                                 |
| [Integration](docs/installation/integration.md)             | What the front expects from its container, Nginx and Docker Compose, and how it reaches the backend through `/api` |

### What the application does

| Page                                                    | Content                                                                              |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| [How the front works](docs/application/how-it-works.md) | Server, prerendering, code, health checks screen and logs                            |
| [Color modes](docs/application/color-modes.md)          | How the light, dark and accessible modes work, and how to use or change their colors |
| [Language](docs/application/language.md)                | How the site switches between French and English, and how to add or change a text    |

### Other repositories

| Page                                                                                       | Content                                                                        |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| [Pipelines](https://github.com/Radjquit/btg_infra/blob/main/docs/cicd/pipelines.md)        | What runs on a pull request, and how a commit reaches the VPS (in `btg_infra`) |
| [Pipeline jobs](https://github.com/Radjquit/btg_shared/blob/main/docs/ci/pipeline-jobs.md) | What each job of the pipeline does, and when it fails (in `btg_shared`)        |

`CLAUDE.md` and `.claude/skills/front` hold the rules that Claude follows in this repository.
