import { angular, angularTemplate, rxjs } from 'lint-suite/eslint';

import baseConfig from '../eslint.config.mjs';

export default [...baseConfig, ...rxjs, ...angular, ...angularTemplate];
