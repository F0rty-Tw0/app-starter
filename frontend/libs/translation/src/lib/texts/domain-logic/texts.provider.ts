import { makeEnvironmentProviders } from '@angular/core';
import type { EnvironmentProviders } from '@angular/core';

import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from '@app/shared-common';
import { TRANSLOCO_LOADER, provideTransloco, provideTranslocoTranspiler } from '@jsverse/transloco';
import type { TranslocoConfig } from '@jsverse/transloco';

import type { TextLoaders } from '../common/texts.type.ts';
import { TEXT_LOADERS } from '../data-access/text-loaders.token.ts';
import { TextsLoader } from '../data-access/texts.loader.ts';
import { SinglePassTranspiler } from './single-pass.transpiler.ts';

const TRANSLOCO_SETTINGS: Partial<TranslocoConfig> = {
  availableLangs: [...SUPPORTED_LANGUAGES],
  defaultLang: DEFAULT_LANGUAGE,
  // No other language stands in for one that did not load. Without the empty list Transloco reports a missing setting instead.
  fallbackLang: [],
  reRenderOnLangChange: true
};

export const provideTexts = (loaders: TextLoaders): EnvironmentProviders => {
  const transloco = provideTransloco({ config: TRANSLOCO_SETTINGS });
  const transpiler = provideTranslocoTranspiler(SinglePassTranspiler);

  return makeEnvironmentProviders([
    { provide: TEXT_LOADERS, useValue: loaders },
    // The one that `TextsService` asks for a failure. The option `loader` of Transloco would make a second one.
    { provide: TRANSLOCO_LOADER, useExisting: TextsLoader },
    transloco,
    transpiler
  ]);
};
