import type { LogFields } from '../../logger/common/logger.type.ts';
import { errorFields } from '../../logger/utils/error-fields.util.ts';
import { withoutKeys } from '../../logger/utils/without-keys.util.ts';
import { WIDE_EVENT_KEYS } from '../common/wide-event.const.ts';
import type { RequestFacts, WideEvent, WideEventDraft } from '../common/wide-event.type.ts';
import { wideEventStorage, wideEventsByRequest } from '../data-access/wide-event.store.ts';
import { millisecondsBetween } from '../utils/milliseconds.util.ts';
import { outcomeOf } from '../utils/outcome.util.ts';

export const startWideEvent = (request: object): WideEventDraft => {
  const addedFields = new Map<string, unknown>();
  const startedAt = performance.now();
  const draft: WideEventDraft = { startedAt, addedFields, operations: [] };

  wideEventsByRequest.set(request, draft);

  return draft;
};

/** Runs work so that `enrichWideEvent` and `trackOperation` find the event of this request. */
export const runWithWideEvent = (draft: WideEventDraft, work: () => void): void => {
  wideEventStorage.run(draft, work);
};

export const recordError = (request: object, error: unknown): void => {
  const draft = wideEventsByRequest.get(request);

  if (draft) draft.error ??= errorFields(error);
};

/** Adds fields to the line of the running request. A field cannot replace one of the event's own. Outside a request it does nothing. */
export const enrichWideEvent = (fields: LogFields): void => {
  const draft = wideEventStorage.getStore();

  if (!draft) return;

  for (const [key, value] of Object.entries(fields)) {
    draft.addedFields.set(key, value);
  }
};

export const finishWideEvent = (draft: WideEventDraft, facts: RequestFacts): WideEvent => {
  const { method, url, route, userAgent, version, statusCode } = facts;
  const durationMs = millisecondsBetween(draft.startedAt, performance.now());
  const [path] = url.split('?');
  const added = Object.fromEntries(draft.addedFields);
  const allowed = withoutKeys(added, WIDE_EVENT_KEYS);
  const operations = draft.operations.length > 0 ? draft.operations : undefined;
  const event: WideEvent = {
    version,
    method,
    path,
    route,
    statusCode,
    durationMs,
    outcome: outcomeOf(statusCode),
    userAgent,
    error: draft.error,
    operations,
    ...allowed
  };

  return event;
};
