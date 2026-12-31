import type { WideEventDraft } from '../common/wide-event.type.ts';
import { trackOperation } from './track-operation.ts';
import { runWithWideEvent, startWideEvent } from './wide-event.ts';

const failNow = (): never => {
  throw new Error('no such car');
};

const failLater = async (): Promise<never> => {
  await Promise.resolve();

  return failNow();
};

const findLater = async (): Promise<string> => {
  await new Promise((resolve) => setTimeout(resolve, 30));

  return 'Saab';
};

/** Starts its work when somebody waits for it, as the builders of Knex and Drizzle do. */
const queryBuilder = (work: () => Promise<string>): PromiseLike<string> => {
  const builder: PromiseLike<string> = {
    then: async (onDone, onFailed) => work().then(onDone, onFailed)
  };

  return builder;
};

const FIELD_THEN = { then: 'later' };

const ANY_NUMBER: unknown = expect.any(Number);

describe('FEATURE: track operation', () => {
  describe('GIVEN work inside a request', () => {
    let draft: WideEventDraft;
    let run: (work: () => void) => void;

    beforeEach(() => {
      draft = startWideEvent({});
      run = (work): void => runWithWideEvent(draft, work);
    });

    it('WHEN it returns a value THEN the value comes back and the operation is ok', () => {
      run(() => {
        const name = trackOperation('cars.find', () => 'Saab');

        expect(name).toBe('Saab');
      });

      expect(draft.operations).toStrictEqual([{ name: 'cars.find', durationMs: ANY_NUMBER, isOk: true }]);
    });

    it('WHEN it throws THEN the error comes through and the operation is not ok', () => {
      run(() => {
        const track = (): unknown => trackOperation('cars.find', failNow);

        expect(track).toThrow('no such car');
      });

      expect(draft.operations).toMatchObject([{ name: 'cars.find', isOk: false }]);
    });

    it('WHEN it returns a promise THEN the operation lasts until the promise ends', async () => {
      let result: Promise<string> | undefined;

      run(() => {
        result = trackOperation('cars.find', findLater);
      });
      const name = await result;

      expect(name).toBe('Saab');
      expect(draft.operations).toMatchObject([{ name: 'cars.find', isOk: true }]);
      expect(draft.operations[0]?.durationMs).toBeGreaterThan(20);
    });

    it('WHEN its promise fails THEN the error comes through and the operation is not ok', async () => {
      let result: Promise<never> | undefined;

      run(() => {
        result = trackOperation('cars.find', failLater);
      });

      await expect(result).rejects.toThrow('no such car');
      expect(draft.operations).toMatchObject([{ name: 'cars.find', isOk: false }]);
    });
  });

  describe('GIVEN work that returns a query builder, which is no Promise but has a function then', () => {
    let draft: WideEventDraft;

    beforeEach(() => {
      draft = startWideEvent({});
    });

    it('WHEN it succeeds THEN the operation lasts until its end', async () => {
      let result: Promise<string> | undefined;

      runWithWideEvent(draft, () => {
        result = trackOperation('cars.find', () => queryBuilder(findLater));
      });
      const name = await result;

      expect(name).toBe('Saab');
      expect(draft.operations).toMatchObject([{ name: 'cars.find', isOk: true }]);
      expect(draft.operations[0]?.durationMs).toBeGreaterThan(20);
    });

    it('WHEN it fails THEN the error comes through and the operation is not ok', async () => {
      let result: Promise<string> | undefined;

      runWithWideEvent(draft, () => {
        result = trackOperation('cars.find', () => queryBuilder(failLater));
      });

      await expect(result).rejects.toThrow('no such car');
      expect(draft.operations).toMatchObject([{ name: 'cars.find', isOk: false }]);
    });
  });

  describe('GIVEN work that returns no promise', () => {
    it.each([
      { name: 'null', value: null },
      { name: 'nothing', value: undefined },
      { name: 'an object with a field then', value: FIELD_THEN }
    ])('WHEN it returns $name THEN the same value comes back', ({ value }) => {
      const result = trackOperation('cars.find', () => value);

      expect(result).toBe(value);
    });
  });

  describe('GIVEN work outside a request', () => {
    it('WHEN it is tracked THEN it runs and its value comes back', () => {
      const name = trackOperation('cars.find', () => 'Saab');

      expect(name).toBe('Saab');
    });
  });
});
