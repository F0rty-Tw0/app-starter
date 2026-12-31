import { AsyncLocalStorage } from 'node:async_hooks';

import type { WideEventDraft } from '../common/wide-event.type.ts';

export const wideEventStorage = new AsyncLocalStorage<WideEventDraft>();

/** For code that has the request but runs outside its async context, such as a stream that breaks. */
export const wideEventsByRequest = new WeakMap<object, WideEventDraft>();
