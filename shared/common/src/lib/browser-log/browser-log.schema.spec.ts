import { browserLogSchema } from './browser-log.schema.ts';
import { BROWSER_LOG_STUB } from './test/stubs/browser-log.stub.ts';

const LONGEST_MESSAGE = 'a'.repeat(500);
const LONGEST_STACK = 'a'.repeat(4000);
const LONGEST_PATH = `/${'a'.repeat(199)}`;

describe('FEATURE: browser log schema', () => {
  describe('GIVEN a line that fits the contract', () => {
    it.each([
      { name: 'the warn level', key: 'level', value: 'warn' },
      { name: 'the error level', key: 'level', value: 'error' },
      { name: 'a message of one character', key: 'message', value: 'a' },
      { name: 'a message of 500 characters', key: 'message', value: LONGEST_MESSAGE },
      { name: 'a stack of 4000 characters', key: 'stack', value: LONGEST_STACK },
      { name: 'a path of 200 characters', key: 'path', value: LONGEST_PATH }
    ])('WHEN a line with $name is parsed THEN it comes back unchanged', ({ key, value }) => {
      const line = { ...BROWSER_LOG_STUB, [key]: value };

      const parsed = browserLogSchema.parse(line);

      expect(parsed).toStrictEqual(line);
    });

    it('WHEN a line without a stack is parsed THEN it comes back unchanged', () => {
      const line = { level: 'warn', message: 'Slow answer', path: '/en' };

      const parsed = browserLogSchema.parse(line);

      expect(parsed).toStrictEqual(line);
    });
  });

  describe('GIVEN a line with a field outside the contract', () => {
    it('WHEN it is parsed THEN that field is dropped', () => {
      const parsed = browserLogSchema.parse({ ...BROWSER_LOG_STUB, userAgent: 'Firefox' });

      expect(parsed).toStrictEqual(BROWSER_LOG_STUB);
    });
  });

  describe('GIVEN a line that breaks the contract', () => {
    it.each([
      { name: 'the info level', key: 'level', value: 'info' },
      { name: 'an empty message', key: 'message', value: '' },
      { name: 'no message', key: 'message', value: undefined },
      { name: 'a message of 501 characters', key: 'message', value: `${LONGEST_MESSAGE}a` },
      { name: 'a stack of 4001 characters', key: 'stack', value: `${LONGEST_STACK}a` },
      { name: 'a path of 201 characters', key: 'path', value: `${LONGEST_PATH}a` },
      { name: 'a path with a query', key: 'path', value: '/en/notes?name=ada' },
      { name: 'no path', key: 'path', value: undefined }
    ])('WHEN a line with $name is parsed THEN it is refused', ({ key, value }) => {
      const result = browserLogSchema.safeParse({ ...BROWSER_LOG_STUB, [key]: value });

      expect(result.success).toBe(false);
    });
  });
});
