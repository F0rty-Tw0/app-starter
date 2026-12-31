import { StateToken } from '@ngxs/store';

import type { LanguageStateModel } from '../../common/language.type.ts';

export const LANGUAGE_STATE_TOKEN: StateToken<LanguageStateModel> = new StateToken<LanguageStateModel>('language');
