import { HttpErrorResponse } from '@angular/common/http';

import { BROWSER_LOG_MESSAGE_LENGTH, BROWSER_LOG_PATH_LENGTH, BROWSER_LOG_STACK_LENGTH, browserLogSchema } from '@app/shared-common';

import { toBrowserLog } from './to-browser-log.util.ts';

const WRONG_TYPES = { message: 5, stack: 5 };

describe('FEATURE: to browser log', () => {
  describe('GIVEN an error', () => {
    it('WHEN it becomes a line THEN the line holds its level, message, stack and path', () => {
      const error = new Error('Broken');

      error.stack = 'Error: Broken at main.js:1:1';

      const line = toBrowserLog('error', error, '/en/notes');

      expect(line).toStrictEqual({ level: 'error', message: 'Broken', stack: 'Error: Broken at main.js:1:1', path: '/en/notes' });
    });

    it('WHEN its texts and the path are too long THEN they are cut to the limits of the contract', () => {
      const error = new Error('m'.repeat(BROWSER_LOG_MESSAGE_LENGTH + 1));

      error.stack = 's'.repeat(BROWSER_LOG_STACK_LENGTH + 1);

      const line = toBrowserLog('error', error, 'p'.repeat(BROWSER_LOG_PATH_LENGTH + 1));

      expect(line).toStrictEqual({
        level: 'error',
        message: 'm'.repeat(BROWSER_LOG_MESSAGE_LENGTH),
        stack: 's'.repeat(BROWSER_LOG_STACK_LENGTH),
        path: 'p'.repeat(BROWSER_LOG_PATH_LENGTH)
      });
    });

    it('WHEN its texts and the path hold a query string THEN the line holds none', () => {
      const error = new Error('Failed for /api/notes?token=abc');

      error.stack = 'at http://host/main.js?token=abc:1:1';

      const line = toBrowserLog('error', error, '/en/notes?token=abc');

      expect(line).toStrictEqual({
        level: 'error',
        message: 'Failed for /api/notes',
        stack: 'at http://host/main.js:1:1',
        path: '/en/notes'
      });
    });

    it('WHEN it has no stack THEN the line has no stack either', () => {
      const error = new Error('Broken');

      delete error.stack;

      const line = toBrowserLog('warn', error, '/');

      expect(line).toStrictEqual({ level: 'warn', message: 'Broken', path: '/' });
    });

    it('WHEN it has a chain of causes THEN the message names each of them', () => {
      const missingFile = new TypeError('Failed to fetch /da.js?v=1');
      const failedLoad = new Error('No texts', { cause: missingFile });
      const error = new Error('The page did not load', { cause: failedLoad });

      const line = toBrowserLog('error', error, '/');

      expect(line.message).toBe('The page did not load. Cause: No texts. Cause: Failed to fetch /da.js');
    });

    it('WHEN its cause is a text THEN the message names it', () => {
      const line = toBrowserLog('error', new Error('Broken', { cause: 'No memory' }), '/');

      expect(line.message).toBe('Broken. Cause: No memory');
    });

    it('WHEN its cause says nothing THEN the message stays as it is', () => {
      const line = toBrowserLog('error', new Error('Broken', { cause: 5 }), '/');

      expect(line.message).toBe('Broken');
    });

    it('WHEN it is its own cause THEN the message ends', () => {
      const error = new Error('Broken');

      error.cause = error;

      const line = toBrowserLog('error', error, '/');

      expect(line.message).toBe('Broken. Cause: Broken. Cause: Broken. Cause: Broken');
    });

    it('WHEN it is too long with its cause THEN the message is cut to the limit of the contract', () => {
      const cause = new Error('c'.repeat(BROWSER_LOG_MESSAGE_LENGTH));

      const line = toBrowserLog('error', new Error('Broken', { cause }), '/');

      expect([line.message.length, line.message.startsWith('Broken. Cause: ccc')]).toStrictEqual([BROWSER_LOG_MESSAGE_LENGTH, true]);
    });

    it('WHEN its message is empty THEN its name takes the place', () => {
      const line = toBrowserLog('error', new TypeError(''), '/');

      expect(line.message).toBe('TypeError');
    });
  });

  describe('GIVEN a failed request, which is no Error', () => {
    it('WHEN it becomes a line THEN the line holds its message', () => {
      const failure = new HttpErrorResponse({ status: 500, statusText: 'Server Error', url: '/api/notes?page=2' });

      const line = toBrowserLog('error', failure, '/');

      expect(line.message).toBe('Http failure response for /api/notes: 500 Server Error');
    });
  });

  describe('GIVEN a thrown value that is no Error', () => {
    it.each([
      { value: 'Plain text', expected: 'Plain text' },
      { value: '', expected: 'Unknown error' },
      { value: '?token=abc', expected: 'Unknown error' },
      { value: undefined, expected: 'Unknown error' },
      { value: null, expected: 'Unknown error' },
      { value: 5, expected: 'Unknown error' },
      { value: {}, expected: 'Unknown error' },
      { value: WRONG_TYPES, expected: 'Unknown error' }
    ])('WHEN it is $value THEN the message is "$expected"', ({ value, expected }) => {
      const line = toBrowserLog('error', value, '/');

      expect(line).toStrictEqual({ level: 'error', message: expected, path: '/' });
    });

    it('WHEN it becomes a line THEN the contract accepts the line', () => {
      const line = toBrowserLog('error', undefined, '/en?a=1');

      expect(browserLogSchema.safeParse(line).success).toBe(true);
    });
  });
});
