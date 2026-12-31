import { SLOW_REQUEST_MS } from '../common/wide-event.const.ts';
import type { Outcome, WideEventLevel, WideEventResult } from '../common/wide-event.type.ts';

export const outcomeOf = (statusCode: number | undefined): Outcome => {
  if (statusCode === undefined) return 'aborted';

  if (statusCode >= 500) return 'server_error';

  if (statusCode >= 400) return 'client_error';

  return 'success';
};

export const levelOf = ({ outcome, durationMs }: WideEventResult): WideEventLevel => {
  if (outcome === 'server_error') return 'error';

  const needsAttention = outcome === 'aborted' || durationMs >= SLOW_REQUEST_MS;

  return needsAttention ? 'warn' : 'info';
};
