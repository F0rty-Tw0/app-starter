# Backend

Fastify 5 on Node 26, with SQLite through `node:sqlite`. The server is `apps/api` (`backend-api`); what any server needs is in `libs/logging`, `libs/errors`, `libs/database` and `libs/lifecycle`, which know nothing about this app.

## Commands

- One folder of tests: `pnpm exec nx test backend-api src/browser-log`
- `pnpm dev` runs the source directly with `node --watch`. `pnpm build` makes one file, `dist/backend/apps/api/main.mjs`.

## A new route

1. Put its schemas into `shared/common` and its address into `API_ROUTES`.
2. Make a slice in `apps/api/src/<name>`: `routes.ts`, `feature/<name>.handler.ts`, `domain-logic/<name>.ts`, `data-access/<name>.db.ts`.
3. Register the routes in `shell/build-app.ts` with `prefix: API_PREFIX`.
4. Test it with `app.inject` on the app from `buildApp()`, with the database `:memory:` and without mocks.

Example: `apps/api/src/notes`, with three routes, a table and both log helpers.

## Rules

- Every route has a schema for its input and for each answer. Spread `ERROR_ANSWERS` into `response`.
- Throw `NotFoundException` and the like from `@app/errors`; the error handler makes the answer. Fastify's own errors (codes with `FST_`) keep their text too. Any other error becomes a 500 with a fixed text, also one of an outside service that carries a status, and its reason goes to the log only.
- Handlers stay thin: read the request, call `domain-logic`, set the status.
- SQL is in `data-access`, always with `?` for values.
- A change of the tables is a new step at the end of `apps/api/src/shared/data-access/schema-steps.ts`. Never change a step that has run somewhere.
- Foreign keys are off while a step runs, so a table can be rebuilt without losing the rows that link to it. After each step the links are checked, and a broken one undoes the step and stops the start. Rebuild in this order: make the new table, copy the rows, drop the old table, rename the new one. Never rename the old one first: the links of other tables follow it to its new name, and the check misses that when those tables are empty. A step runs in a transaction, so write no `BEGIN`, `COMMIT` or `PRAGMA foreign_keys` in it.
- Settings are read once, in `config/app-env.schema.ts`. No other file reads `process.env`. A new one also goes into the table in the README.
- An outside call has a time limit: `AbortSignal.timeout(...)`.

## Logs

- Each request writes one line. Add to it with `enrichWideEvent({ ... })` and time work with `trackOperation('orders.find', work)`; do not write a second line for the same request.
- Use `logger` from `@app/logging`, never `console`.
- No personal data in the log: no names, no addresses, no body, no query.
- `setServiceName(APP_NAME)` stays the first call in `main.ts`.

## Traps

- `pino-pretty` is only a pipe in `pnpm dev`. Named in code, it breaks the build.
- `buildApp()` does not listen. The caller closes the app, and that closes the database.
- `requestTimeout` limits how long a request takes to arrive, not how long a handler runs. `headersTimeout` must not be longer, or a body gets the longer limit.
- A database call that waits for the lock of another process stops the whole server, for up to 5 seconds.
- A project whose specs import `@app/logging/test` sets `inputs` to `["default", "^default"]` for `test` and `typecheck`. Without it, Nx keeps old results after a change of the helper.
- The crash test prints a stack trace in the test output. That is expected.
