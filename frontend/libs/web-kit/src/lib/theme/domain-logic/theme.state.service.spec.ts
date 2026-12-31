import { TestBed } from '@angular/core/testing';

import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';
import { provideStore } from '@ngxs/store';

import { provideThemeState } from '../data-access/+state/theme.state.provider.ts';
import { ThemeStateService } from './theme.state.service.ts';

const STORAGE_KEY = 'theme.choice';

const startState = (): ThemeStateService => {
  const storagePlugin = withNgxsStoragePlugin({ keys: [] });

  TestBed.configureTestingModule({ providers: [provideStore([], storagePlugin), provideThemeState()] });

  return TestBed.inject(ThemeStateService);
};

describe('FEATURE: theme state service', () => {
  beforeEach(() => {
    localStorage.clear();
    // NGXS reports a stored text that is no JSON, but only in a build for development.
    vi.spyOn(console, 'error').mockReturnValue();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('GIVEN nothing stored', () => {
    it('WHEN the choice is read THEN it is system', () => {
      const choice = startState().get();

      expect(choice()).toBe('system');
    });

    it('WHEN a choice is set THEN it can be read', () => {
      const state = startState();

      state.set('dark');

      expect(state.get()()).toBe('dark');
    });

    it('WHEN a choice is set THEN the browser keeps it', () => {
      startState().set('dark');

      expect(localStorage.getItem(STORAGE_KEY)).toBe('"dark"');
    });
  });

  describe('GIVEN a stored theme', () => {
    it.each(['light', 'dark', 'system'])('WHEN it is %s THEN the choice is the same', (stored) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));

      const choice = startState().get();

      expect(choice()).toBe(stored);
    });
  });

  describe('GIVEN a stored value that is no theme', () => {
    it.each(['"purple"', 'null', '5', '{"choice":"dark"}', 'not json', ''])('WHEN it is %s THEN the choice is system', (stored) => {
      localStorage.setItem(STORAGE_KEY, stored);

      const choice = startState().get();

      expect(choice()).toBe('system');
    });

    it('WHEN a theme is chosen after it THEN the choice is that theme', () => {
      localStorage.setItem(STORAGE_KEY, 'null');
      const state = startState();

      state.set('dark');

      expect(state.get()()).toBe('dark');
    });
  });
});
