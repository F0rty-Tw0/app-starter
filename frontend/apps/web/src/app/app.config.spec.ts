import { HttpClient } from '@angular/common/http';
import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { firstValueFrom } from 'rxjs';

import { provideTestApp } from './test/utils/provide-test-app.spec.util.ts';

const ADDRESS = '/api/notes';
const UNAVAILABLE = { status: 503, statusText: 'Service Unavailable' };

describe('FEATURE: providers of the app', () => {
  describe('GIVEN a server that is not available for a moment', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      TestBed.configureTestingModule({ providers: provideTestApp() });
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('WHEN a GET fails THEN it is sent again after 2 seconds', async () => {
      const http = TestBed.inject(HttpTestingController);
      const answer = firstValueFrom(TestBed.inject(HttpClient).get(ADDRESS));

      http.expectOne(ADDRESS).flush(null, UNAVAILABLE);
      vi.advanceTimersByTime(2000);
      http.expectOne(ADDRESS).flush('fine');

      await expect(answer).resolves.toBe('fine');
    });
  });
});
