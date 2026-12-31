# Frontend

Angular 22 without zone.js, Angular Material, NGXS for state, Transloco for texts. The app is `apps/web` (`frontend-web`); the libraries are `libs/ui`, `libs/styles`, `libs/theme`, `libs/translation`, `libs/monitoring` and `libs/http`.

## Commands

- One spec file: `pnpm exec nx test frontend-web --include="**/home.component.spec.ts"`
- One whole-app test file: `pnpm exec nx e2e frontend-web app.e2e.ts`. It builds first and needs Google Chrome.
- Typecheck runs `ngc`, because `tsc` does not see errors in templates.

## A new page

1. Make a slice in `apps/web/src/app/<name>`, with the layers from the root `CLAUDE.md`.
2. Add a lazy route to `PAGES` in `app.routes.ts`. Its `title` is a translation key.
3. Put its texts into `apps/web/src/i18n/en.json` and `da.json`. A test fails when a key is missing in one of them.

Example: `apps/web/src/app/notes`, with a list, a form, loading, errors and its own state.

## Rules

- Services use `@Service()`. Components in `ui` have the class prefix `Ui`, take inputs, emit outputs and inject no services of the app.
- Only `<name>.state.service.ts` injects the NGXS `Store`. Only `data-access` injects `HttpClient`.
- Each slice brings its own state. The one store is in `ngxs.config.ts`. A state that is kept in local storage needs its key there, or the stored value is never read.
- Server answers are parsed with the schema from `@app/shared-common`.
- A failed `GET` is sent again up to twice by `retryReadsInterceptor`. Writes are not.
- State holds translation keys, not texts, so that a message follows a change of the language.
- The address starts with the language: `/en/...`. Links inside the app are relative or begin with the current language.
- Handle an error where it can be shown. Then also pass it to `BrowserLogger.handledError(error)`, which logs only faults in the code, such as an answer that breaks the contract. What nobody handles goes to `BrowserLogger` and, in the built page, to the server's log.
- After an answer, move the focus only when `isFocusFree(target)` from `@app/ui` says so, or it is taken from somebody who types. The frame puts the focus on `main` after a change of page; a page does not do that itself.

## Look

- Styles have two levels in `libs/styles/src`, as in Material: `primitives` hold the raw values, `tokens` give them a role under Material's names. A component uses tokens only: `@use 'tokens/spacing'`, then `spacing.$space-200`. No primitives and no fixed colours in components. Rules that several components share are in `components`; add such a file to `globalStyles` in `frontend/eslint.config.ts`.
- Use Material's buttons, fields and lists directly. Icons are inline SVG.
- Every page works from 320 px width, in light and dark, by keyboard and with a screen reader. `app.e2e.ts` checks the width and runs axe for the pages it opens; add yours.
- The content policy of the server allows only files from its own address, and no inline scripts.

## Tests

- Unit tests run in Angular's own Vitest runner. It refuses `vi.mock` with a relative path: replace a service through `TestBed`.
- `provideTestApp()` gives the real app with a test in place of the server.
- Whole-app tests fail on any error in the browser's console.
- The app, and each library that imports another Angular library, needs an entry for that library in `paths` of its `tsconfig.spec.json`. Without it the test runner loads it uncompiled.
