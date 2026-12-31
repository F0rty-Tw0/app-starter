import { TestBed } from '@angular/core/testing';

import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';
import { provideStore } from '@ngxs/store';

import { provideThemeState } from '../data-access/+state/theme.state.provider.ts';
import { ThemeService } from './theme.service.ts';

describe('FEATURE: theme service', () => {
  describe('GIVEN a visitor who chose nothing yet', () => {
    let theme: ThemeService;

    beforeEach(() => {
      const storagePlugin = withNgxsStoragePlugin({ keys: [] });

      localStorage.clear();
      TestBed.configureTestingModule({ providers: [provideStore([], storagePlugin), provideThemeState()] });
      theme = TestBed.inject(ThemeService);
      TestBed.tick();
    });

    it('WHEN the choice is read THEN it is system', () => {
      const choice = theme.choice();

      expect(choice).toBe('system');
    });

    it.each(['light', 'dark'] as const)('WHEN %s is chosen THEN the page shows it', (choice) => {
      theme.choose(choice);
      TestBed.tick();

      expect(document.documentElement.style.colorScheme).toBe(choice);
    });

    it('WHEN the visitor goes from dark back to system THEN the page follows the system', () => {
      theme.choose('dark');
      TestBed.tick();

      theme.choose('system');
      TestBed.tick();

      expect(document.documentElement.style.colorScheme).toBe('light dark');
    });
  });
});
