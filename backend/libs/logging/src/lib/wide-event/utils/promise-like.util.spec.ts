import { isPromiseLike } from './promise-like.util.ts';

const answer = (): string => 'Saab';

const FUNCTION_THEN = { then: answer };

const TEXT_THEN = { then: 'later' };

const callable = Object.assign((): string => 'Saab', FUNCTION_THEN);

describe('FEATURE: promise-like value', () => {
  describe('GIVEN what some work returned', () => {
    it.each([
      { name: 'a promise', value: Promise.resolve('Saab'), expected: true },
      { name: 'an object with a function then', value: FUNCTION_THEN, expected: true },
      { name: 'a function with a function then', value: callable, expected: true },
      { name: 'an object with a text then', value: TEXT_THEN, expected: false },
      { name: 'an object without then', value: {}, expected: false },
      { name: 'a function', value: answer, expected: false },
      { name: 'null', value: null, expected: false },
      { name: 'nothing', value: undefined, expected: false },
      { name: 'a text', value: 'Saab', expected: false }
    ])('WHEN it is $name THEN the answer is $expected', ({ value, expected }) => {
      const isPromise = isPromiseLike(value);

      expect(isPromise).toBe(expected);
    });
  });
});
