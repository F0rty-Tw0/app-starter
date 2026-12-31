# For coding agents

One pnpm and Nx workspace: an Angular page, a Fastify server and a zod contract that both share. `README.md` has the folder table, the settings and the log format. Also read `frontend/CLAUDE.md` or `backend/CLAUDE.md` for the side you change.

## Commands

- `pnpm check` runs everything and must exit 0 before a change is done.
- While you work, check one project: `pnpm exec nx run-many -t lint stylelint typecheck test -p backend-api`. The names are `frontend-web`, `frontend-ui`, `frontend-translation`, `frontend-styles`, `frontend-theme`, `frontend-monitoring`, `frontend-http`, `backend-api`, `backend-logging`, `backend-errors`, `backend-database`, `backend-lifecycle` and `shared-common`.
- `pnpm lint:fix` repairs what the linters can repair, `pnpm format` writes the format. `pnpm dev` runs both sides on ports 4200 and 3000.

## Layers

- `frontend` imports `frontend` and `shared`. `backend` imports `backend` and `shared`. `shared` imports only `shared`. Lint fails otherwise.
- One feature is one folder, a slice. The slices of an app do not import each other; those of a library may. Code that several slices of the server use is in `backend/apps/api/src/shared/`.
- Inside a slice:

| Folder         | Job                                           | May import                                        |
| -------------- | --------------------------------------------- | ------------------------------------------------- |
| `feature`      | Takes a request or shows a page               | `ui`, `domain-logic`, `utils`, `common`, `config` |
| `ui`           | Shows its inputs and emits outputs            | `utils`, `common`                                 |
| `domain-logic` | Decides, and calls `data-access`              | `data-access`, `utils`, `common`, `config`        |
| `data-access`  | HTTP, SQL, storage, state                     | `utils`, `common`, `config`                       |
| `utils`        | Functions without side effects                | `common`                                          |
| `common`       | Types, constants and exceptions, no functions | nothing                                           |

- `config` beside the slices holds settings and wiring.
- `shell` puts the slices together. No slice imports it.
- Code that any app needs goes into a library. A library exports through its `src/index.ts`. The only other barrel is `@app/logging/test`, a helper that only specs and `test` folders import. `frontend/libs/styles` has none: its files are found through `includePaths` in `frontend/apps/web/package.json`.

Example: the slices `notes` in `backend/apps/api/src` and `frontend/apps/web/src/app` show every layer.

## Contract

- A shape that crosses the network is a zod schema in `shared/common`, and its type comes from `z.infer`. Import zod with `import * as z from 'zod'`; the other form puts every language of zod into the page.
- `shared/common` holds no secrets, because the page contains it.

## Conventions

- Relative imports end in `.ts`. Node runs the server's source as it is, so only TypeScript that can be erased is allowed: no `enum`, no parameter properties.
- No `as` casts, no `any`, no lint rule turned off without a reason in the same line.
- Specs stand beside their module as `<name>.spec.ts`. Titles read `FEATURE:`, `GIVEN`, `WHEN`, `THEN`. Files that only tests use are in a `test` folder.
- Comments say what the code cannot: a reason, a limit, a trap.
- Versions are exact and in the catalogs of `pnpm-workspace.yaml`. A `package.json` says `catalog:<name>`. No `overrides`.
- TypeScript 6 and Stylelint 18.2 are held back on purpose, see "Updates" in the README.
- Nx settings are in the `nx` block of each `package.json`.
- The name of the app is in three places only: the root `package.json`, `APP_NAME` and the heading of the README.
