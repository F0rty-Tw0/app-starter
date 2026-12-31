import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import type { Mock } from 'vitest';

import { retryReadsInterceptor } from './retry-reads.interceptor.ts';

const ADDRESS = '/api/notes';

describe('FEATURE: retry reads interceptor', () => {
  let http: HttpTestingController;
  let onValue: Mock<(value: unknown) => void>;
  let onError: Mock<(error: unknown) => void>;

  const send = (method: string): void => {
    TestBed.inject(HttpClient).request(method, ADDRESS).subscribe({ next: onValue, error: onError });
  };
  const answer = (status: number): void => {
    const request = http.expectOne(ADDRESS);

    if (status === 0) {
      request.error(new ProgressEvent('error'));

      return;
    }

    request.flush(null, { status, statusText: 'Failed' });
  };

  beforeEach(() => {
    vi.useFakeTimers();
    onValue = vi.fn();
    onError = vi.fn();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([retryReadsInterceptor])), provideHttpClientTesting()]
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe.each([0, 503])('GIVEN a GET that fails with status %i', (status) => {
    beforeEach(() => {
      send('GET');
      answer(status);
    });

    it('WHEN less than 2 seconds pass THEN it is not sent again', () => {
      vi.advanceTimersByTime(1999);

      expect(http.match(ADDRESS)).toHaveLength(0);
    });

    it('WHEN the second try succeeds THEN the caller gets the answer', () => {
      vi.advanceTimersByTime(2000);
      http.expectOne(ADDRESS).flush('fine');

      expect(onValue).toHaveBeenCalledExactlyOnceWith('fine');
    });

    it('WHEN all three tries fail THEN the caller gets the error', () => {
      vi.advanceTimersByTime(2000);
      answer(status);
      vi.advanceTimersByTime(2000);
      answer(status);

      expect(onError).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ status }));
    });

    it('WHEN all three tries have failed THEN there is no fourth', () => {
      vi.advanceTimersByTime(2000);
      answer(status);
      vi.advanceTimersByTime(2000);
      answer(status);
      vi.advanceTimersByTime(60_000);

      expect(http.match(ADDRESS)).toHaveLength(0);
    });
  });

  describe.each([
    { method: 'GET', status: 404 },
    { method: 'POST', status: 0 },
    { method: 'POST', status: 503 },
    { method: 'DELETE', status: 503 }
  ])('GIVEN a $method that fails with status $status', ({ method, status }) => {
    beforeEach(() => {
      send(method);
      answer(status);
    });

    it('WHEN the answer arrives THEN the caller gets the error at once', () => {
      expect(onError).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ status }));
    });

    it('WHEN time goes by THEN it is not sent again', () => {
      vi.advanceTimersByTime(60_000);

      expect(http.match(ADDRESS)).toHaveLength(0);
    });
  });
});
