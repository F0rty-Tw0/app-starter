import { isFocusFree } from './is-focus-free.util.ts';

describe('FEATURE: is focus free', () => {
  let button: HTMLButtonElement;
  let content: HTMLElement;
  let target: HTMLInputElement;

  beforeEach(() => {
    button = document.createElement('button');
    content = document.createElement('main');
    target = document.createElement('input');
    content.tabIndex = -1;
    content.append(target);
    document.body.append(button, content);
  });

  afterEach(() => {
    button.remove();
    content.remove();
  });

  describe('GIVEN a page where nothing has the focus', () => {
    it('WHEN it is checked THEN the focus is free', () => {
      const isFree = isFocusFree(target);

      expect(isFree).toBe(true);
    });
  });

  describe('GIVEN a container that has the focus', () => {
    beforeEach(() => {
      content.focus();
    });

    it('WHEN the target is in it THEN the focus is free', () => {
      const isFree = isFocusFree(target);

      expect(isFree).toBe(true);
    });

    it('WHEN the target is outside of it THEN the focus is taken', () => {
      const isFree = isFocusFree(button);

      expect(isFree).toBe(false);
    });
  });

  describe('GIVEN a button that has the focus', () => {
    beforeEach(() => {
      button.focus();
    });

    it('WHEN it is on THEN the focus is taken', () => {
      const isFree = isFocusFree(target);

      expect(isFree).toBe(false);
    });

    it('WHEN it is off THEN the focus is free', () => {
      button.disabled = true;

      const isFree = isFocusFree(target);

      expect(isFree).toBe(true);
    });

    it('WHEN it is gone THEN the focus is free', () => {
      button.remove();

      const isFree = isFocusFree(target);

      expect(isFree).toBe(true);
    });
  });
});
