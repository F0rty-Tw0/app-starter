import { wideEventStorage } from '../data-access/wide-event.store.ts';
import { millisecondsBetween } from '../utils/milliseconds.util.ts';
import { isPromiseLike } from '../utils/promise-like.util.ts';

type Finish = (isOk: boolean) => void;

const startOperation = (name: string): Finish => {
  const draft = wideEventStorage.getStore();
  const startedAt = performance.now();

  return (isOk): void => {
    const durationMs = millisecondsBetween(startedAt, performance.now());

    draft?.operations.push({ name, durationMs, isOk });
  };
};

const settle = async (result: PromiseLike<unknown>, finish: Finish): Promise<unknown> => {
  try {
    const value = await result;

    finish(true);

    return value;
  } catch (error) {
    finish(false);

    throw error;
  }
};

/** Runs the work and adds its name, duration and success to `operations` of the request, also when the work throws. */
export function trackOperation<TResult>(name: string, work: () => PromiseLike<TResult>): Promise<TResult>;

export function trackOperation<TResult>(name: string, work: () => TResult): TResult;

export function trackOperation(name: string, work: () => unknown): unknown {
  const finish = startOperation(name);
  let result: unknown;

  try {
    result = work();
  } catch (error) {
    finish(false);

    throw error;
  }

  if (isPromiseLike(result)) return settle(result, finish);

  finish(true);

  return result;
}
