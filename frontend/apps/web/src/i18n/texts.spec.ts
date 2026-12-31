import { findTextProblems } from '@app/translation';

import da from './da.json';
import en from './en.json';

describe('FEATURE: texts of the app', () => {
  describe('GIVEN the texts in every language', () => {
    it('WHEN they are compared THEN none is missing and none is empty', () => {
      expect(findTextProblems({ en, da })).toStrictEqual([]);
    });
  });
});
