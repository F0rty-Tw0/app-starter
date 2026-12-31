import { ApplicationInitStatus } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';
import { provideStore } from '@ngxs/store';

import { provideTheme } from './theme.provider.ts';

const startApp = async (): Promise<void> => {
  const storagePlugin = withNgxsStoragePlugin({ keys: [] });

  TestBed.configureTestingModule({ providers: [provideStore([], storagePlugin), provideTheme()] });
  await TestBed.inject(ApplicationInitStatus).donePromise;
  TestBed.tick();
};

describe('FEATURE: theme provider', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('style');
  });

  describe('GIVEN an app in which nothing asks for the theme', () => {
    it('WHEN the visitor chose nothing yet THEN the page starts with the theme of the system', async () => {
      await startApp();

      expect(document.documentElement.style.colorScheme).toBe('light dark');
    });

    it.each(['light', 'dark'])('WHEN %s is stored THEN the page starts with it', async (choice) => {
      localStorage.setItem('theme.choice', JSON.stringify(choice));

      await startApp();

      expect(document.documentElement.style.colorScheme).toBe(choice);
    });
  });
});
