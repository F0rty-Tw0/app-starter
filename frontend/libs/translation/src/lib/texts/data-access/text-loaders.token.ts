import { InjectionToken } from '@angular/core';

import type { TextLoaders } from '../common/texts.type.ts';

export const TEXT_LOADERS: InjectionToken<TextLoaders> = new InjectionToken<TextLoaders>('TEXT_LOADERS');
