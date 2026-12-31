import { TestBed } from '@angular/core/testing';

import type { Translation } from '@jsverse/transloco';

import { SinglePassTranspiler } from './single-pass.transpiler.ts';

const TRANSLATION: Translation = { 'app.name': 'Notebook', 'app.hello': 'Hello {{ name }}' };

/** What is special about it, the text, its values and how it reads. */
type FillCase = [what: string, text: string, params: Record<string, unknown> | undefined, expected: string];

const VALUES_WITH_PLACEHOLDER: FillCase[] = [
  ['its own', 'Remove {{name}}', { name: '{{name}}' }, 'Remove {{name}}'],
  ['that of another value', '{{a}} and {{b}}', { a: '{{b}}', b: '{{a}}' }, '{{b}} and {{a}}'],
  ['the key of a text', 'At {{name}}', { name: '{{app.name}}' }, 'At {{app.name}}'],
  ['its own, one text deeper', '{{app.hello}}!', { name: '{{name}}' }, 'Hello {{name}}!'],
  ['the signs of a replacement', 'At {{name}}', { name: "$& $1 $'" }, "At $& $1 $'"]
];

const USER = { name: 'Ada' };

const PLAIN_VALUES: FillCase[] = [
  ['a value shows twice', '{{name}}, {{ name }}', { name: 'Ada' }, 'Ada, Ada'],
  ['the value is 0', '{{count}} notes', { count: 0 }, '0 notes'],
  ['the value lies in an object', 'By {{user.name}}', { user: USER }, 'By Ada'],
  ['the value is missing', 'By {{name}}', {}, 'By '],
  ['there are no values', '{{app.name}}: notes', undefined, 'Notebook: notes']
];

const fill = (value: unknown, params: Record<string, unknown> = {}): unknown => {
  const transpiler = TestBed.inject(SinglePassTranspiler);

  return transpiler.transpile({ value, params, translation: TRANSLATION, key: 'line' });
};

describe('FEATURE: single pass transpiler', () => {
  describe('GIVEN a value that holds a placeholder', () => {
    it.each(VALUES_WITH_PLACEHOLDER)('WHEN it is %s THEN it stays as it is', (_what, text, params, expected) => {
      const filled = fill(text, params);

      expect(filled).toBe(expected);
    });
  });

  describe('GIVEN a text with plain values', () => {
    it.each(PLAIN_VALUES)('WHEN %s THEN the text is filled', (_what, text, params, expected) => {
      const filled = fill(text, params);

      expect(filled).toBe(expected);
    });
  });

  describe('GIVEN a list of texts', () => {
    it('WHEN it is filled THEN each text is filled once', () => {
      const filled = fill(['By {{name}}', 'Open'], { name: '{{name}}' });

      expect(filled).toStrictEqual(['By {{name}}', 'Open']);
    });
  });
});
