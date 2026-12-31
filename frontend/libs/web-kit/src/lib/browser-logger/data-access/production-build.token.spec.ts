import { TestBed } from '@angular/core/testing';

import { IS_PRODUCTION_BUILD } from './production-build.token.ts';

describe('FEATURE: production build token', () => {
  describe('GIVEN a build for development, as in this test', () => {
    it('WHEN it is read THEN it is off', () => {
      const isProductionBuild = TestBed.inject(IS_PRODUCTION_BUILD);

      expect(isProductionBuild).toBe(false);
    });
  });
});
