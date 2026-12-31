import type { RequestFacts } from '../common/wide-event.type.ts';
import { REQUEST_FACTS_STUB } from '../test/stubs/wide-event.stub.ts';
import { enrichWideEvent, finishWideEvent, recordError, runWithWideEvent, startWideEvent } from './wide-event.ts';

const ANY_NUMBER: unknown = expect.any(Number);

describe('FEATURE: wide event', () => {
  describe('GIVEN an event that has begun', () => {
    it('WHEN it is finished THEN it describes the request and leaves the query out', () => {
      const draft = startWideEvent({});
      const facts: RequestFacts = { ...REQUEST_FACTS_STUB, url: '/cars/7?name=secret' };

      const event = finishWideEvent(draft, facts);

      expect(event).toStrictEqual({
        version: '1.2.3',
        method: 'GET',
        path: '/cars/7',
        route: '/cars/:id',
        statusCode: 200,
        durationMs: ANY_NUMBER,
        outcome: 'success',
        userAgent: 'test',
        error: undefined,
        operations: undefined
      });
    });

    it('WHEN two errors are recorded THEN the first one stays', () => {
      const request = {};
      const draft = startWideEvent(request);

      recordError(request, new Error('first'));
      recordError(request, new Error('second'));

      expect(draft.error?.message).toBe('first');
    });

    it('WHEN an added field has a name that the event uses THEN the event keeps its own value and other fields are added', () => {
      const draft = startWideEvent({});

      runWithWideEvent(draft, () => enrichWideEvent({ statusCode: 999, error: 'x', requestId: 'x', carId: 7 }));
      const event = finishWideEvent(draft, REQUEST_FACTS_STUB);

      expect(event).toMatchObject({ statusCode: 200, error: undefined, carId: 7 });
      expect(event).not.toHaveProperty('requestId');
    });
  });

  describe('GIVEN no running request', () => {
    it('WHEN fields are added THEN nothing happens', () => {
      const enrich = (): void => enrichWideEvent({ carId: 7 });

      expect(enrich).not.toThrow();
    });

    it('WHEN an error is recorded for an unknown request THEN nothing happens', () => {
      const record = (): void => recordError({}, new Error('lost'));

      expect(record).not.toThrow();
    });
  });
});
