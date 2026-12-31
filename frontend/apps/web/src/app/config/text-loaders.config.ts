import type { TextLoaders } from '@app/translation';

export const TEXT_LOADERS: TextLoaders = {
  en: async () => import('../../i18n/en.json'),
  da: async () => import('../../i18n/da.json')
};
