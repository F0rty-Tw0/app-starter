# App Starter

A small working app to copy when you begin a new one: an Angular page, a Fastify server and a contract that both share. Lint, tests, logs, translations and themes are set up. It needs no keys and no accounts.

The notes page is only an example of how a feature is built. [Delete it](#delete-the-notes-example) when you have seen enough.

## What you need

- Node 26
- pnpm 12. It switches by itself to the exact version in `package.json`.
- Google Chrome, for the whole-app tests in `pnpm check`

## Start

```sh
pnpm install
pnpm dev
```

Open http://127.0.0.1:4200. The page and the server restart when you change a file, also one in `shared/common`.

## Commands

| Command         | What it does                                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`      | Runs the server on port 3000 and the page on port 4200. The database is `tmp/dev.db`                                              |
| `pnpm build`    | Builds the server to `dist/backend/apps/api/main.mjs` and the page to `dist/frontend/apps/web/browser`                            |
| `pnpm start`    | Builds what is out of date, then runs the built server with the built page on http://127.0.0.1:3000. The database is `tmp/app.db` |
| `pnpm check`    | Everything the GitHub check runs: format, lint, stylelint, typecheck, tests, build and the whole-app tests in Chrome              |
| `pnpm lint`     | Checks the rules for code and styles, without tests                                                                               |
| `pnpm lint:fix` | Repairs what ESLint and Stylelint can repair, then formats. If errors are left, it stops before the format                        |
| `pnpm format`   | Formats all files                                                                                                                 |

One project or one test file:

```sh
pnpm exec nx run-many -t lint typecheck test -p backend-api
pnpm exec nx test backend-api src/browser-log
pnpm exec nx test frontend-web --include="**/home.component.spec.ts"
pnpm exec nx e2e frontend-web app.e2e.ts
```

## Folders

| Folder                      | What is in it                                                          |
| --------------------------- | ---------------------------------------------------------------------- |
| `frontend/apps/web`         | The Angular app and the whole-app tests (`e2e/`)                       |
| `frontend/libs/ui`          | Notice, and the check whether the focus is free                        |
| `frontend/libs/styles`      | Colours, sizes, the Material theme, styles that components share       |
| `frontend/libs/theme`       | The chosen theme and its menu                                          |
| `frontend/libs/translation` | Languages in the address, loading of the text files, the language menu |
| `frontend/libs/monitoring`  | Error handling, the browser's log lines                                |
| `frontend/libs/http`        | Retries of failed reads                                                |
| `backend/apps/api`          | The server: routes, settings, database steps                           |
| `backend/libs/logging`      | Logger, wide event                                                     |
| `backend/libs/errors`       | Exceptions, error answers                                              |
| `backend/libs/database`     | Opening SQLite                                                         |
| `backend/libs/lifecycle`    | Settings reader, clean stop                                            |
| `shared/common`             | The contract: zod schemas, addresses, languages, the name of the app   |

What every app needs is in the libraries. What only your app needs goes into the two `apps` folders.

## Settings of the server

| Variable        | Default     | What it is                                                                          |
| --------------- | ----------- | ----------------------------------------------------------------------------------- |
| `DATABASE_PATH` | none        | The SQLite file, or `:memory:`. The server does not start without it                |
| `WEB_ROOT`      | not set     | Folder with the built page. Without it the server answers only `/health` and `/api` |
| `HOST`          | `127.0.0.1` | Use `0.0.0.0` in a container or behind a proxy on another machine                   |
| `PORT`          | `3000`      | 0 means any free port                                                               |
| `LOG_LEVEL`     | `info`      | `debug`, `info`, `warn` or `error`                                                  |
| `APP_VERSION`   | not set     | Goes into each request's log line                                                   |

`pnpm dev` and `pnpm start` take their values from `backend/apps/api/env/`. A variable in your shell or in a `.env` file at the root wins over them. Relative paths start at the folder the server is started in.

The built server needs no `node_modules`. Copy `main.mjs` and the `browser` folder to any machine with Node 26, set `DATABASE_PATH` and `WEB_ROOT`, and run `node main.mjs`.

## Logs

The server writes JSON lines to stdout. Each request gives one line, the "wide event", with all that is known about it. Two cases have no line: `/health` while it works, and a request that is refused before the app sees it, such as one for `/%zz`.

```json
{
  "level": "info",
  "time": 1798686986277,
  "service": "Your App",
  "requestId": "f0d0ee14-1b60-42c2-943d-4199451b1568",
  "method": "POST",
  "path": "/api/orders",
  "route": "/api/orders",
  "statusCode": 201,
  "durationMs": 4.84,
  "outcome": "success",
  "userAgent": "curl/8.18.0",
  "operations": [{ "name": "orders.add", "durationMs": 0.22, "isOk": true }],
  "orderId": "f53499b8-3afe-4559-b3bf-10b1eeb2bd0e",
  "msg": "Request"
}
```

(In the real log it is one line.) `level` is a word, not a number. `outcome` is `success`, `client_error`, `server_error` or `aborted`; the last one means that the visitor left before the answer, and then there is no `statusCode`. `version` and `error` appear when there is one. The `requestId` also goes back to the visitor in the header `x-request-id`.

Add a field, or time a piece of work, anywhere in the code that runs for a request:

```ts
import { enrichWideEvent, trackOperation } from '@app/logging';

const order = await trackOperation('orders.find', () => findOrder(id));

enrichWideEvent({ orderId: order.id });
```

`trackOperation` returns what the work returns, and throws what it throws. Watch out for these:

- A field cannot have a name that the event uses itself, such as `path` or `error`. It is dropped without a warning.
- A field named `req` or `res` arrives empty, because Fastify has its own way to write those two.
- An operation that still runs when the request ends is not in the line.
- The IP address, the body and the query are left out on purpose, because they can hold personal data. Think of that before you add a field.

For a line of its own use `logger.info('Mail sent', { orderId })`, also from `@app/logging`. Inside a request it carries the same `requestId`. `setServiceName(APP_NAME)` stays the first call in `backend/apps/api/src/main.ts`, so that even the line about a bad setting names the app.

Errors in the browser that no code handled arrive in the same log, with `"source": "browser"`. This works in the built page only; `pnpm dev` shows them in the browser's console. Query strings and `#` parts of addresses are removed first. All visitors together can send 60 such lines a minute, so one visitor can use them up.

## Size of the page

The first load is 578 kB. The server compresses the files of the page, so about 167 kB goes over the network. (The build prints a smaller estimate, for brotli.) The build fails above 700 kB. The limit is `maximumError` in `frontend/apps/web/package.json`.

## Make a new app from this

1. Press "Use this template" on GitHub and clone your new repo. Without GitHub: clone this one, delete its `.git` folder, run `git init -b master` and commit everything once. Another branch name also needs a change in `nx.json`, `.github/workflows/ci.yml` and `.claude/gate.json`.
2. Give it your name in three places:
   - `name` in the `package.json` at the root
   - `APP_NAME` in `shared/common/src/lib/app/app.const.ts`
   - the heading of this file, and the sentence below it: say what your app does
3. Put your own name into `LICENSE`, or your own licence, and your own picture into `frontend/apps/web/public/favicon.svg`.
4. Change the sentence `home.intro` in `frontend/apps/web/src/i18n/en.json` and `da.json`. A test reads the English one: `frontend/apps/web/src/app/home/feature/home.component.spec.ts`.
5. Run `pnpm install` and `pnpm check`.
6. Delete this section when you are done.

The packages are called `@app/...` in every app, so no import changes.

## Delete the notes example

1. Delete the files:

   ```sh
   git rm -r backend/apps/api/src/notes frontend/apps/web/src/app/notes shared/common/src/lib/note
   git rm -r frontend/apps/web/e2e/notes frontend/apps/web/e2e/notes.e2e.ts
   ```

2. Server:
   - `backend/apps/api/src/shell/build-app.ts`: the import of `notesRoutes` and the line that registers it
   - `backend/apps/api/src/shared/data-access/schema-steps.ts`: the one step. The empty list `[]` stays
3. Contract:
   - `shared/common/src/index.ts`: the three exports from `./lib/note/`
   - `shared/common/src/lib/api/api.const.ts` and `api.type.ts`: `notes`
4. Page:
   - `frontend/apps/web/src/app/app.routes.ts`: the route `notes`
   - `frontend/apps/web/src/app/home/feature/home.component.html`: the link
   - `home.component.ts` beside it: `MatButton` and `RouterLink`, each as import and in `imports`
   - `home.component.spec.ts` beside it: the last case and the import of `Router`
   - `frontend/apps/web/src/i18n/en.json` and `da.json`: the group `notes`
   - `frontend/apps/web/package.json`: `@angular/forms`, until you build a form yourself
5. Documents: the line that starts with "Example" in `CLAUDE.md`, `frontend/CLAUDE.md` and `backend/CLAUDE.md`, and the second paragraph of this file. The first load is then 478 kB, about 138 kB sent. Write that into "Size of the page", lower `maximumError` in `frontend/apps/web/package.json` to `600kB`, and change "above 700 kB" in that section to "above 600 kB".
6. Delete the folder `tmp`. A database that has run the removed step stops the server at the start.
7. Run `pnpm install`, `pnpm format` and `pnpm check`.
8. Delete this section.

Some tests, test data and comments still use a made-up address like `/en/notes` or a text like "Note not found". They can stay.

## What to add when

- Login: when somebody has data of their own. Check the session in a Fastify hook of `backend/apps/api`, and answer with `UnauthorizedException` from `@app/errors`.
- Server rendering: when search engines or link previews must read your pages. Add `@angular/ssr` to `frontend/apps/web`.
- Another language: when enough readers want it. [These are the places](#add-a-language).
- Docker: when you deploy to something that runs containers. A Node 26 image, `main.mjs` and the `browser` folder are enough; set `HOST=0.0.0.0` and put the database on a volume.
- Pages of a list: when a list can grow. Until then a route can send all rows at once.
- Limits per visitor: when strangers can write data, or fill the 60 log lines a minute. `@fastify/rate-limit` is installed; set Fastify's `trustProxy` first, or all visitors behind a proxy count as one.
- A proxy in front: before strangers can reach the server. It limits the connections of one visitor and can keep the files of the page. The server itself allows 20 requests per connection, but any number of connections.
- A log vendor: when you want to search or get alerts. Let the machine send stdout to it. The code stays the same.

## Add a language

1. `shared/common/src/lib/language/language.type.ts` and `language.const.ts`: its code, such as `de`. From here on `pnpm exec nx run-many -t typecheck` names the places that still lack it.
2. In `frontend/apps/web/src`:
   - `i18n/de.json`: the texts, with the same keys as `en.json`
   - `i18n/texts.spec.ts`: the file, so that its keys are checked
   - `app/config/text-loaders.config.ts`: the loader of the file
   - `app/shell/app.component.ts`: its name in the language menu
   - `app/page-load/common/page-load.const.ts`: the two texts for a page that does not load
3. `frontend/libs/translation/src/lib/test/stubs/texts.stub.ts`: a loader for the tests. It can load the English file there.

## Lint and TypeScript settings

ESLint, Stylelint and Prettier take their rules from `lint-suite`. Their settings are TypeScript files, so a misspelled setting of ESLint or Stylelint fails `typecheck`. A wrong option of a rule fails when the linter runs. Lint warnings and lint comments that nothing needs fail the check too.

The settings at the root hold for all code. `frontend/eslint.config.ts`, `backend/eslint.config.ts` and `frontend/stylelint.config.ts` extend them for one side. Each app and library has its own `eslint.config.ts`. Those with styles, `frontend/apps/web` and the libraries `styles`, `theme`, `translation` and `ui`, also have a `stylelint.config.ts` and a `stylelint` target in their `package.json`. Add both to a library when it gets its first styles, or nothing checks them. A library with styles also names `frontend-styles` in `implicitDependencies`, or Nx keeps an old build after a change of the styles. The files of a project extend those of its side, and `shared/common` extends the root. Rules for one project only go there, as in `frontend/apps/web/eslint.config.ts`.

The TypeScript settings stand in three files, and each project extends one of them. They leave out what TypeScript 6 and 7 switch on by themselves, such as `strict`. `target` stays, because Vite and Angular need it:

- `tsconfig.base.json`: the strict rules for all code, and the import rules of Node
- `backend/tsconfig.base.json`: the newer JavaScript functions that Node 26 has, and Node's types
- `frontend/tsconfig.base.json`: the browser's types, the bundler's import rules and Angular's template checks

After a change in these files delete `node_modules/.vitest-cache` and `.angular`: Vitest and Angular keep compiled files there and do not notice the change. In a git worktree, Angular uses the `.angular` of the main folder.

## Updates

All versions are exact and stand in `pnpm-workspace.yaml`. `pnpm outdated -r` lists what is newer. Two are held back on purpose: TypeScript 6 for the page and the tools, because Angular, Nx and typescript-eslint do not accept 7 yet (the server and the contract use 7), and Stylelint, because `lint-suite` pins its version.
