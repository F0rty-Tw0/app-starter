import { makeEnvironmentProviders } from '@angular/core';
import type { EnvironmentProviders } from '@angular/core';

import { LANGUAGE_STORAGE_KEY } from '@app/translation';
import { THEME_STORAGE_KEY } from '@app/web-kit';
import { LOCAL_STORAGE_ENGINE, STORAGE_ENGINE, withNgxsStoragePlugin } from '@ngxs/storage-plugin';
import { provideStore } from '@ngxs/store';
import type { NgxsModuleOptions } from '@ngxs/store';

// NGXS starts the slices of all providers at once, when the first of them has named its key. A key that another one
// names comes too late, and its stored value is never read. So the keys of `@app/web-kit` and `@app/translation` are here.
const STORED_KEYS = [THEME_STORAGE_KEY, LANGUAGE_STORAGE_KEY];

// Without it NGXS makes functions out of texts, which the content policy of the server blocks: no page would show.
const compatibility = { strictContentSecurityPolicy: true };

const OPTIONS: NgxsModuleOptions = { compatibility };

// A browser that blocks the storage throws at the first touch of it. NGXS stores nothing where there is no engine.
const openLocalStorage = (): Storage | null => {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
};

/** The one store of the app. Each slice brings its own state. */
export const provideAppStore = (): EnvironmentProviders => {
  const storagePlugin = withNgxsStoragePlugin({ keys: STORED_KEYS });

  const store = provideStore([], OPTIONS, storagePlugin);

  // The first engine is for the keys that a library names, the second one for the keys above.
  return makeEnvironmentProviders([
    store,
    { provide: LOCAL_STORAGE_ENGINE, useFactory: openLocalStorage },
    { provide: STORAGE_ENGINE, useExisting: LOCAL_STORAGE_ENGINE }
  ]);
};
