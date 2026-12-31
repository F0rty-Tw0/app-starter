import { StateToken } from '@ngxs/store';

import type { ThemeStateModel } from '../../common/theme.type.ts';

export const THEME_STATE_TOKEN: StateToken<ThemeStateModel> = new StateToken<ThemeStateModel>('theme');
