import { levelOf, outcomeOf } from './outcome.util.ts';

describe('FEATURE: outcome and level of a wide event', () => {
  describe('GIVEN the status of a request', () => {
    it.each([
      { statusCode: 200, expected: 'success' },
      { statusCode: 399, expected: 'success' },
      { statusCode: 400, expected: 'client_error' },
      { statusCode: 499, expected: 'client_error' },
      { statusCode: 500, expected: 'server_error' },
      { statusCode: undefined, expected: 'aborted' }
    ])('WHEN it is $statusCode THEN the outcome is $expected', ({ statusCode, expected }) => {
      const outcome = outcomeOf(statusCode);

      expect(outcome).toBe(expected);
    });
  });

  describe('GIVEN an outcome and a duration', () => {
    it.each([
      { outcome: 'success', durationMs: 999.99, expected: 'info' },
      { outcome: 'success', durationMs: 1000, expected: 'warn' },
      { outcome: 'client_error', durationMs: 5, expected: 'info' },
      { outcome: 'client_error', durationMs: 1000, expected: 'warn' },
      { outcome: 'aborted', durationMs: 5, expected: 'warn' },
      { outcome: 'server_error', durationMs: 5, expected: 'error' },
      { outcome: 'server_error', durationMs: 1000, expected: 'error' }
    ] as const)('WHEN it is $outcome after $durationMs ms THEN the level is $expected', ({ outcome, durationMs, expected }) => {
      const level = levelOf({ outcome, durationMs });

      expect(level).toBe(expected);
    });
  });
});
