import { hidePrivateText } from './private-text.util.ts';

const roundTrip = (value: unknown): unknown => JSON.parse(hidePrivateText(JSON.stringify(value)));

describe('FEATURE: private text in a log line', () => {
  describe('GIVEN a line with an email address', () => {
    it.each([
      { name: 'in a sentence', text: 'mail a@b.dk now', expected: 'mail [email] now' },
      { name: 'after a line break', text: 'x\na@b.dk', expected: 'x\n[email]' },
      { name: 'after a backslash', text: String.raw`C:\a@b.dk`, expected: String.raw`C:\[email]` },
      { name: 'after a control character', text: '\u0001a@b.dk', expected: '\u0001[email]' },
      { name: 'in a coded address', text: '/users/a%40b.dk', expected: '/users/[email]' },
      { name: 'with letters outside English', text: 'søren.å@blå.dk', expected: '[email]' },
      { name: 'twice', text: 'a@b.dk,c.d+e@f.co.uk', expected: '[email],[email]' }
    ])('WHEN it stands $name THEN it is hidden and the line is valid JSON', ({ text, expected }) => {
      const line = roundTrip({ text });

      expect(line).toStrictEqual({ text: expected });
    });
  });

  describe('GIVEN a line without an email address', () => {
    it.each([
      { name: 'a package version', text: 'node_modules/fastify@5.12.10/lib/reply.js' },
      { name: 'a scoped package', text: '@app/server-kit' },
      { name: 'plain words', text: 'all is well' }
    ])('WHEN it holds $name THEN it stays as it is', ({ text }) => {
      const line = roundTrip({ text });

      expect(line).toStrictEqual({ text });
    });

    it('WHEN it is very long THEN the search still ends at once', () => {
      const text = `${'a'.repeat(200_000)}@`;
      const startedAt = performance.now();

      hidePrivateText(text);

      expect(performance.now() - startedAt).toBeLessThan(1000);
    });
  });

  describe('GIVEN a line with secret headers', () => {
    it.each([
      { name: 'only secrets', line: '{"headers":{"authorization":"Bearer x","cookie":"a=\\"b\\""}}', expected: '{"headers":{}}' },
      { name: 'a secret first', line: '{"headers":{"cookie":"a=1","host":"h"}}', expected: '{"headers":{"host":"h"}}' },
      { name: 'a secret in the middle', line: '{"a":{"host":"h","Cookie":"x","b":1}}', expected: '{"a":{"host":"h","b":1}}' },
      { name: 'a secret last', line: '{"a":{"b":{"host":"h","cookie":"a=1"}}}', expected: '{"a":{"b":{"host":"h"}}}' },
      { name: 'a list first', line: '{"a":{"authorization":["Bearer x"],"host":"h"}}', expected: '{"a":{"host":"h"}}' },
      { name: 'a list last', line: '{"a":{"host":"h","cookie":["a=\\"]\\"","b=2"]}}', expected: '{"a":{"host":"h"}}' },
      { name: 'a login for a proxy', line: '{"a":{"proxy-authorization":"Basic x","host":"h"}}', expected: '{"a":{"host":"h"}}' },
      { name: 'cookies of an answer', line: '{"a":{"host":"h","Set-Cookie":["a=1; Path=/","b=2"]}}', expected: '{"a":{"host":"h"}}' },
      { name: 'an empty list', line: '{"a":{"cookie":[]}}', expected: '{"a":{}}' }
    ])('WHEN there is $name THEN it is gone and the rest stays', ({ line, expected }) => {
      const shown = hidePrivateText(line);

      expect(shown).toBe(expected);
    });

    it('WHEN a text only speaks of a cookie THEN it stays', () => {
      const line = roundTrip({ text: '{"cookie":"x"}' });

      expect(line).toStrictEqual({ text: '{"cookie":"x"}' });
    });
  });
});
