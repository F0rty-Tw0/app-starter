import type { TextFile, TextLoaders } from '../../texts/common/texts.type.ts';

export const TEXT_LOADERS_STUB: TextLoaders = {
  en: async (): Promise<TextFile> => import('../fixtures/texts/en.json'),
  da: async (): Promise<TextFile> => import('../fixtures/texts/da.json')
};
