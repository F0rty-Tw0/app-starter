import type { EnvironmentProviders } from '@angular/core';

import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';
import { provideStore } from '@ngxs/store';
import type { NgxsModuleOptions } from '@ngxs/store';

// NGXS starts the slices of all providers at once, when the first of them has named its key. A key that another one
// names comes too late, and its stored value is never read. So the keys of `@app/web-kit` and `@app/translation` are here.
const STORED_KEYS = ['theme.choice', 'language.choice'];

// Without it NGXS makes functions out of texts, which the content policy of the server blocks: no page would show.
const compatibility = { strictContentSecurityPolicy: true };

const OPTIONS: NgxsModuleOptions = { compatibility };

/** The one store of the app. Each slice brings its own state. */
export const provideAppStore = (): EnvironmentProviders => {
  const storagePlugin = withNgxsStoragePlugin({ keys: STORED_KEYS });

  return provideStore([], OPTIONS, storagePlugin);
};
