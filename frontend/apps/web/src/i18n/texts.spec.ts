import { findTextProblems } from '@app/translation';
import type { TextsByLanguage } from '@app/translation';

import da from './da.json';
import en from './en.json';

// The type asks for every supported language, so that none is forgotten here.
const TEXTS: TextsByLanguage = { en, da };

describe('FEATURE: texts of the app', () => {
  describe('GIVEN the texts in every language', () => {
    it('WHEN they are compared THEN none is missing and none is empty', () => {
      expect(findTextProblems(TEXTS)).toStrictEqual([]);
    });
  });
});
