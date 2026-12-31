# Group the libraries by domain

Status: design approved by the user on 2026-12-31. This spec awaits the user's review.

## Goal

Each library holds one domain, with its state, its logic and its components together. Today `@app/web-kit` and `@app/server-kit` each mix several domains, and the domains "theme" and "language" are each spread over two libraries.

The app and the server behave exactly as before. This is a move of files, not a change of features.

For: developers who copy this starter and want to find, keep or remove a domain as a whole.

### Decided by the user

- One library per domain on the frontend.
- The SCSS tokens get a library of their own, `styles`.
- The backend is split too.

### Decided in the design, approved with it

- Two pull requests: the frontend first, then the backend. Part 1 starts from `refactor/scss-design-tokens`, because the styles it moves were made there. Part 2 starts from the result of part 1, because both change the same documents. The base of each pull request is `master`, or the branch before it while that one is not merged.
- The logger and the wide event stay in one library, `logging`.
- `readSettings` goes into `lifecycle`, because it is one function.
- The log-capture test helper gets a second entry, `@app/logging/test`.

## Out of scope

- `shared/common` and everything in the two `apps` folders, except their imports, manifests, build settings and `paths`.
- The copy of `captureLogs` in `backend/apps/api/src/test`. It uses the name of the app and a smaller type.
- New features, renamed selectors, renamed storage keys, new versions of packages.
- Compatibility packages under the old names. All users of the libraries are in this repository.

## Rules for every new library

- Path `<side>/libs/<name>`, package `@app/<name>`, Nx project `frontend-<name>` or `backend-<name>`, tags `layer:<side>` and `type:lib`.
- The config files (`package.json`, `eslint.config.ts`, the three `tsconfig` files and, on the backend, `vitest.config.mts`) are copied from the library that the code comes from. `theme` gets code from two libraries and starts from the files of `web-kit`. `styles` is the exception, see below.
- `package.json` lists only what that library uses. The lint rule `modular-boundaries/dependency-checks` reports an import that is missing there, and an entry in `dependencies` that no TypeScript file imports.
- A library with one slice puts its layer folders directly into `src/lib`, as `frontend/libs/ui` does today. A library with several slices keeps one folder for each slice.
- Specs, stubs and fixtures move together with the module they belong to.
- Files are moved with `git mv`, so that the history follows them.
- The public names stay the same, except for `UiThemeChoice`, see "theme".

## Part 1: frontend

### Target

| Library       | Slices in `src/lib`                | Public exports                                                                                                                                                                                                               |
| ------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `styles`      | none, only SCSS in `src`           | none, used through the include path                                                                                                                                                                                          |
| `theme`       | one, so layer folders directly     | `THEME_STORAGE_KEY`, `ThemeChoice`, `provideTheme`, `ThemeService`, `UiThemeMenuComponent`, `UiThemeMenuLabels`                                                                                                              |
| `translation` | `language`, `texts`                | `LANGUAGE_STORAGE_KEY`, `redirectToLanguage`, `LanguageService`, `provideTranslation`, `languageGuard`, `languageMatch`, `TextLoaders`, `TextsByLanguage`, `findTextProblems`, `UiLanguageMenuComponent`, `UiLanguageOption` |
| `monitoring`  | `browser-logger`, `error-handling` | `BrowserLogger`, `provideErrorHandling`                                                                                                                                                                                      |
| `http`        | one, so layer folders directly     | `retryReadsInterceptor`                                                                                                                                                                                                      |
| `ui`          | one, as today                      | `UiNoticeKind`, `UiNoticeComponent`, `isFocusFree`                                                                                                                                                                           |

`frontend/libs/web-kit` is deleted.

### Moves

| From                                                        | To                                                     |
| ----------------------------------------------------------- | ------------------------------------------------------ |
| `ui/styles/**`                                              | `styles/src/**`                                        |
| `ui/src/lib/ui/menu.scss`                                   | `styles/src/components/_menu.scss`                     |
| `web-kit/src/lib/theme/**`                                  | `theme/src/lib/**`                                     |
| `ui/src/lib/ui/theme-menu.component.*`                      | `theme/src/lib/ui/`                                    |
| `UiThemeMenuLabels` in `ui/src/lib/common/ui.type.ts`       | `theme/src/lib/common/theme.type.ts`                   |
| `ui/src/lib/ui/language-menu.component.*`                   | `translation/src/lib/language/ui/`                     |
| `UiLanguageOption` in `ui/src/lib/common/ui.type.ts`        | `translation/src/lib/language/common/language.type.ts` |
| `web-kit/src/lib/browser-logger/**` and `error-handling/**` | `monitoring/src/lib/` with the same slice names        |
| `web-kit/src/lib/http/**`                                   | `http/src/lib/**`                                      |

### styles

- It has a `package.json`, an `eslint.config.ts`, a `stylelint.config.ts` and a `stylelint` target. It has no `index.ts`, no `exports`, no `tsconfig` and no `test` or `typecheck` target, because it has no TypeScript apart from its config files. The root `tsconfig.json` checks those.
- `@angular/material` stands in its `devDependencies`. `_theme.scss` needs it, and the lint rule would report it as unused in `dependencies`, because it reads TypeScript only.
- No TypeScript imports this library, so Nx cannot see who uses it. `frontend-web`, `frontend-ui`, `frontend-theme` and `frontend-translation` name `frontend-styles` in `implicitDependencies` in their `nx` block. Without that, a changed token would leave an old build in the cache.
- In `frontend/apps/web/package.json`, `styles` becomes `frontend/libs/styles/src/base.scss` and `includePaths` becomes `frontend/libs/styles/src`. The lines `@use 'tokens/...'` in the components stay as they are. The tests of the libraries need no setting of their own: their `buildTarget` is `frontend-web:build:development`, so they use the include path of the app.

### The shared menu styles

- Both menus use one stylesheet today. After the move each menu has its own file, `theme-menu.component.scss` and `language-menu.component.scss`, that holds only `@use 'components/menu'`.
- `.icon__filled` stays in `_menu.scss`, although only the theme menu uses it. In `theme-menu.component.scss` the rule `lint-suite/bem-pattern` would reject it, because it accepts only classes that begin with `theme-menu` there.
- The lint rule `no-unstyled-classes` follows `@use` only relative to the file, not through the include path. So `globalStyles` in `frontend/eslint.config.ts` lists `frontend/libs/styles/src/base.scss` and `frontend/libs/styles/src/components/_menu.scss`. The cost: the rule then accepts the classes `icon`, `icon__filled` and `option` in every template.
- `theme` and `translation` get their first styles, so both get a `stylelint.config.ts` and a `stylelint` target. `translation` also gets its first component, so its `package.json` needs Angular Material and what the spec of the menu imports.

### theme

- `UiThemeChoice` is deleted. The menu uses `ThemeChoice`, which has the same three values.
- The menu stays a component of the `ui` layer: it takes the choice and the labels as inputs, emits `chosen`, and injects nothing. `ThemeService` is not used in it.

### Dependencies between the libraries

- `ui`, `theme` and `translation` use `styles`, through SCSS only.
- No other frontend library uses another one. So only `frontend/apps/web/tsconfig.spec.json` needs `paths`, with these five entries: `@app/http`, `@app/monitoring`, `@app/theme`, `@app/translation`, `@app/ui`.

## Part 2: backend

### Target

| Library     | Slices in `src/lib`                           | Public exports                                                                                                                                                                  |
| ----------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `logging`   | `logger`, `wide-event`, and the folder `test` | `setServiceName`, `logger`, `createLoggerOptions`, `trackOperation`, `enrichWideEvent`, `createLogController`, `wideEventPlugin`                                                |
| `errors`    | one, so layer folders directly                | `BadRequestException`, `ConflictException`, `ForbiddenException`, `HttpException`, `NotFoundException`, `UnauthorizedException`, `registerErrorHandler`, `answerFrameworkError` |
| `database`  | one, so layer folders directly                | `openDatabase`                                                                                                                                                                  |
| `lifecycle` | `settings`, `shutdown`                        | `readSettings`, `closeConnectionsWhenStopping`, `closeInTime`                                                                                                                   |

`backend/libs/server-kit` is deleted.

### Moves

| From `server-kit/src/lib`               | To                                            |
| --------------------------------------- | --------------------------------------------- |
| `logger/**`, `wide-event/**`, `test/**` | `logging/src/lib/` with the same folder names |
| `errors/**`                             | `errors/src/lib/**`                           |
| `database/**`                           | `database/src/lib/**`                         |
| `settings/**`                           | `lifecycle/src/lib/settings/**`               |
| `lifecycle/**`                          | `lifecycle/src/lib/shutdown/**`               |

### The test helper

- The specs of `errors` and `lifecycle` need `captureLogs` and the type `LogCapture`. Both come from `@app/logging/test`.
- `logging/package.json` gets the second entry `"./test": "./src/lib/test/index.ts"`. That file exports `captureLogs` and `LogCapture`, and nothing else.
- Only specs and `test` folders import `@app/logging/test`. The lint rule `boundaries/dependencies` already allows an import from a `test` folder only there, also through the name of the package.
- Nx leaves `test` folders out of the `production` inputs, so a changed helper would not run the specs of `errors` and `lifecycle` again. Both projects set `"inputs": ["default", "^default"]` for `test` and `typecheck`.

### Dependencies between the libraries

- `lifecycle` uses `logging`, because `closeInTime` writes a log line. It stands in `dependencies`.
- `errors` uses `logging` only in its specs. It stands in `devDependencies`.
- `database` and `logging` use no other backend library.
- The specs that cross a border today use only `logger`, `createLogController` and `wideEventPlugin`, apart from the test helper. All three are public already, so no internal of `logging` becomes public.

## Documents

Part 1 changes the frontend names, part 2 the backend names:

- `README.md`: the folder table, the code example and the text about logs, the note about login, and the paragraph about settings files and `stylelint`.
- `CLAUDE.md`: the list of project names. Part 2 also adds the exception for `@app/logging/test` to the sentence about the one `src/index.ts`.
- `frontend/CLAUDE.md`: the list of libraries, the path of the styles, and the folder `components` for rules that several components share.
- `backend/CLAUDE.md`: the description of the libraries and the two rules that name `@app/server-kit`.
- The comment in `frontend/apps/web/src/app/ngxs.config.ts` that names `@app/web-kit`.

## Risks

- **The work needs `lint-suite` 4.3.1.** With 4.3.0, lint reports errors in `frontend/apps/web/e2e`, because 3c82fce removed the `PAGE_ASSERTIONS` override. Version 4.3.1 has that setting built in. The update of `pnpm-workspace.yaml` and `pnpm-lock.yaml` is committed before part 1 starts, and is not part of it.
- **Old cache or links.** Workspace packages change, so `pnpm install` must run after each part. `pnpm-lock.yaml` may change only in its `importers` block. A trial install without network also changed the version of `code-block-writer`; if the real install does so too, that change is undone.
- **Stored choices of users.** The keys for theme and language must keep their values, or a stored choice is lost. The existing `ngxs.config.spec.ts` covers this.
- **Size of the page.** The production build fails above 700 kB for the first load. The same code is loaded as before, so the size should stay about the same.

## Tests

No new behaviour, so no new tests. The existing specs move and only their imports change, with two exceptions in part 2: the folder prefix `server-kit-` in `database.spec.ts` becomes `database-`, and the sample text `@app/server-kit` in `private-text.util.spec.ts` becomes `@app/logging`. What the specs check stays the same, and no spec is deleted.

## Acceptance

For each part:

1. Before the first change, `pnpm check` exits 0, and the number of passing tests is written down for each side.
2. After the last change, `pnpm check` exits 0, and the number of passing tests on each side is the same.
3. `git grep` for the deleted names finds nothing outside `.claude/local`. Part 1: `web-kit`, `UiThemeChoice`, `libs/ui/styles`. Part 2: `server-kit`. The folders `frontend/libs/ui/styles`, `frontend/libs/web-kit` and `backend/libs/server-kit` are gone.
4. `git diff` of `pnpm-lock.yaml` shows changes under `importers` only.

For part 1 also:

5. A changed value in `styles/src/tokens` makes Nx build `frontend-web` again instead of taking it from the cache.
6. In the running app the theme menu and the language menu look the same as before, in light and dark, and a chosen theme and language are still there after a reload.

For part 2 also:

7. A changed line in `logging/src/lib/test/utils/log-capture.spec.util.ts` makes Nx run the tests of `backend-errors` and `backend-lifecycle` again.
8. The built server starts, answers a request and stops cleanly. The whole-app tests in `pnpm check` cover the first two.

## Evidence for the claims about existing code

| Claim                                                                                                     | Verified by                                                                                                                 |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `UiThemeChoice` and `ThemeChoice` have the same values                                                    | `frontend/libs/ui/src/lib/common/ui.type.ts`, `frontend/libs/web-kit/src/lib/theme/common/theme.type.ts`                    |
| Both menus share one stylesheet, and only the theme menu uses `.icon__filled`                             | `styleUrl` in both components, both templates in `frontend/libs/ui/src/lib/ui`                                              |
| `error-handling` uses `browser-logger`; `http` and `theme` use neither                                    | `git grep` of the imports in `frontend/libs/web-kit/src`                                                                    |
| No frontend library imports another one                                                                   | `git grep "from '@app"` in `frontend/libs` finds only `@app/shared-common`                                                  |
| Outside specs, only `wide-event` and `lifecycle` import another slice of `server-kit`, and it is `logger` | `git grep` of the imports in `backend/libs/server-kit/src`                                                                  |
| `wide-event` uses internals of `logger` that are not public                                               | `wide-event/common/wide-event.const.ts`, `wide-event/domain-logic/wide-event.ts`, `wide-event/feature/wide-event.plugin.ts` |
| The style lint resolves `@use` relative to the file only                                                  | `resolveStylesheetImport` in `@lint-suite/eslint-no-unstyled-classes/index.js`                                              |
| The dependency lint checks `dependencies` for unused entries, not `devDependencies`                       | `CHECKED_SECTIONS` in `@lint-suite/eslint-modular-boundaries/index.js`                                                      |
| `production` leaves out `test` folders                                                                    | `namedInputs` in `nx.json`                                                                                                  |
| New libraries need no change of the workspace file                                                        | `frontend/libs/*` and `backend/libs/*` in `pnpm-workspace.yaml`                                                             |
| A class such as `.icon__filled` fails stylelint in `theme-menu.component.scss`                            | trial in a clone, message of `lint-suite/bem-pattern`                                                                       |
| `@app/logging/test` works in lint, typecheck and Vitest, and production code cannot import it             | trial in a clone, with a forbidden import in `error-handler.ts` that lint rejected                                          |
| The override of `inputs` runs the dependent tests again                                                   | trial in a clone, with a changed helper                                                                                     |
