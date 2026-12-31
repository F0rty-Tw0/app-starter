export { openDatabase } from './lib/database/data-access/database.ts';

export { BadRequestException } from './lib/errors/common/bad-request.exception.ts';

export { ConflictException } from './lib/errors/common/conflict.exception.ts';

export { ForbiddenException } from './lib/errors/common/forbidden.exception.ts';

export { HttpException } from './lib/errors/common/http.exception.ts';

export { NotFoundException } from './lib/errors/common/not-found.exception.ts';

export { UnauthorizedException } from './lib/errors/common/unauthorized.exception.ts';

export { registerErrorHandler } from './lib/errors/feature/error-handler.ts';

export { answerFrameworkError } from './lib/errors/feature/framework-error.ts';

export { closeConnectionsWhenStopping } from './lib/lifecycle/feature/close-connections.ts';

export { closeInTime } from './lib/lifecycle/feature/close-in-time.ts';

export { setServiceName } from './lib/logger/data-access/logger.store.ts';

export { logger } from './lib/logger/domain-logic/logger.ts';

export { createLoggerOptions } from './lib/logger/utils/logger-options.util.ts';

export { readSettings } from './lib/settings/utils/read-settings.util.ts';

export { trackOperation } from './lib/wide-event/domain-logic/track-operation.ts';

export { enrichWideEvent } from './lib/wide-event/domain-logic/wide-event.ts';

export { createLogController } from './lib/wide-event/feature/log-controller.ts';

export { wideEventPlugin } from './lib/wide-event/feature/wide-event.plugin.ts';
