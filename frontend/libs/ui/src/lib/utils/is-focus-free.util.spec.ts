import { isFocusFree } from './is-focus-free.util.ts';

describe('FEATURE: is focus free', () => {
  let button: HTMLButtonElement;

  beforeEach(() => {
    button = document.createElement('button');
    document.body.append(button);
  });

  afterEach(() => {
    button.remove();
  });

  describe('GIVEN a page where nothing has the focus', () => {
    it('WHEN it is checked THEN the focus is free', () => {
      const isFree = isFocusFree(document);

      expect(isFree).toBe(true);
    });
  });

  describe('GIVEN a button that has the focus', () => {
    beforeEach(() => {
      button.focus();
    });

    it('WHEN it is on THEN the focus is taken', () => {
      const isFree = isFocusFree(document);

      expect(isFree).toBe(false);
    });

    it('WHEN it is off THEN the focus is free', () => {
      button.disabled = true;

      const isFree = isFocusFree(document);

      expect(isFree).toBe(true);
    });

    it('WHEN it is gone THEN the focus is free', () => {
      button.remove();

      const isFree = isFocusFree(document);

      expect(isFree).toBe(true);
    });
  });
});
