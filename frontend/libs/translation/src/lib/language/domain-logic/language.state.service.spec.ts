import { TestBed } from '@angular/core/testing';

import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';
import { provideStore } from '@ngxs/store';

import { provideLanguageState } from '../data-access/+state/language.state.provider.ts';
import { LanguageStateService } from './language.state.service.ts';

const STORAGE_KEY = 'language.choice';

const startState = (): LanguageStateService => {
  const storagePlugin = withNgxsStoragePlugin({ keys: [] });

  TestBed.configureTestingModule({ providers: [provideStore([], storagePlugin), provideLanguageState()] });

  return TestBed.inject(LanguageStateService);
};

describe('FEATURE: language state service', () => {
  beforeEach(() => {
    localStorage.clear();
    // NGXS reports a stored text that is no JSON, but only in a build for development.
    vi.spyOn(console, 'error').mockReturnValue();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('GIVEN nothing stored', () => {
    it('WHEN the choice is read THEN there is none', () => {
      const choice = startState().get();

      expect(choice()).toBeUndefined();
    });

    it('WHEN a choice is set THEN it can be read', () => {
      const state = startState();

      state.set('da');

      expect(state.get()()).toBe('da');
    });

    it('WHEN a choice is set THEN the browser keeps it', () => {
      startState().set('da');

      expect(localStorage.getItem(STORAGE_KEY)).toBe('"da"');
    });
  });

  describe('GIVEN a stored language', () => {
    it('WHEN the choice is read THEN it is that language', () => {
      localStorage.setItem(STORAGE_KEY, '"da"');

      const choice = startState().get();

      expect(choice()).toBe('da');
    });
  });

  describe('GIVEN a stored value that is no supported language', () => {
    it.each(['"fr"', 'null', '5', '{"choice":"da"}', 'not json', ''])('WHEN it is %s THEN there is no choice', (stored) => {
      localStorage.setItem(STORAGE_KEY, stored);

      const choice = startState().get();

      expect(choice()).toBeUndefined();
    });
  });
});
