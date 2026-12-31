import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { provideTestApp } from '../../test/utils/provide-test-app.spec.util.ts';
import { PageChangeService } from './page-change.service.ts';

describe('FEATURE: page change', () => {
  let service: PageChangeService;

  const open = async (address: string): Promise<void> => {
    await TestBed.inject(Router).navigateByUrl(address);
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: provideTestApp() });
    service = TestBed.inject(PageChangeService);
  });

  describe('GIVEN no page yet', () => {
    it('WHEN the first page opens THEN it is no change', async () => {
      await open('/en');

      expect(service.nextPage()).toBeNull();
    });
  });

  describe('GIVEN an open page', () => {
    beforeEach(async () => open('/en/unknown'));

    it('WHEN another page opens THEN it is a change', async () => {
      await open('/en');

      expect(service.nextPage()).toBe('/:lang');
    });

    it.each([
      { name: 'its language changes', address: '/da/unknown' },
      { name: 'its query changes', address: '/en/unknown?page=2' }
    ])('WHEN only $name THEN it is no change', async ({ address }) => {
      await open(address);

      expect(service.nextPage()).toBeNull();
    });
  });
});
