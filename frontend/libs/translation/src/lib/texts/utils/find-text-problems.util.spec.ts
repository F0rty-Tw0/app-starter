import type { Translation } from '@jsverse/transloco';

import { findTextProblems } from './find-text-problems.util.ts';

type ProblemCase = [what: string, en: Translation, da: Translation, expected: string[]];

const ENGLISH_PAGE = { title: 'Home' };
const ENGLISH: Translation = { home: ENGLISH_PAGE };
const DANISH_PAGE = { title: 'Hjem' };
const DANISH: Translation = { home: DANISH_PAGE };

const PROBLEM_CASES: ProblemCase[] = [
  ['a key is only in English', ENGLISH, {}, ['da: "home.title" is missing']],
  ['a key is only in Danish', {}, DANISH, ['en: "home.title" is missing']],
  ['a text is a group in Danish', { home: 'Home' }, DANISH, ['en: "home.title" is missing', 'da: "home" is missing']],
  ['a text is empty', { title: 'Home' }, { title: '' }, ['da: "title" is empty']],
  ['a text holds only spaces', { title: ' \n' }, { title: 'Hjem' }, ['en: "title" is empty']],
  ['a value is a number', { title: 1 }, { title: 'Hjem' }, ['en: "title" is not a text']],
  ['a value is null', { title: 'Home' }, { title: null }, ['da: "title" is not a text']],
  ['a group is empty in both languages', { home: {} }, { home: {} }, ['en: "home" is empty', 'da: "home" is empty']],
  [
    'a group is empty in English',
    { home: {} },
    DANISH,
    ['en: "home" is empty', 'en: "home.title" is missing', 'da: "home" is missing']
  ],
  ['a key has the name of an object method', { toString: 'x' }, {}, ['da: "toString" is missing']]
];

describe('FEATURE: find text problems', () => {
  describe('GIVEN the texts of every language', () => {
    it('WHEN the keys are the same and every text says something THEN there is no problem', () => {
      const problems = findTextProblems({ en: ENGLISH, da: DANISH });

      expect(problems).toStrictEqual([]);
    });

    it('WHEN one language writes a key with a dot and the other nests it THEN there is no problem', () => {
      const english: Translation = { 'home.title': 'Home' };

      const problems = findTextProblems({ en: english, da: DANISH });

      expect(problems).toStrictEqual([]);
    });

    it.each(PROBLEM_CASES)('WHEN %s THEN the problem names the language and the key', (_what, en, da, expected) => {
      const problems = findTextProblems({ en, da });

      expect(problems).toStrictEqual(expected);
    });
  });
});
