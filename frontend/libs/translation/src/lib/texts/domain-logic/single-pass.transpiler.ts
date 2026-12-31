import { Injectable } from '@angular/core';

import { DefaultTranspiler, getValue } from '@jsverse/transloco';
import type { TranspileParams } from '@jsverse/transloco';

/**
 * Puts each value into a text once. Transloco's own transpiler also fills the placeholders inside the values, and a value
 * such as `{{name}}` for the placeholder `name` keeps it busy forever.
 */
@Injectable({ providedIn: 'root' })
export class SinglePassTranspiler extends DefaultTranspiler {
  public override transpile(source: TranspileParams): unknown {
    const { value, params = {}, translation } = source;

    if (typeof value !== 'string') return super.transpile(source);

    const fillPlaceholder = (_placeholder: string, inner: string): string => {
      const name = inner.trim();
      const param: unknown = getValue(params, name);
      const text: unknown = param ?? this.transpile({ ...source, value: translation[name] }) ?? '';

      return String(text);
    };

    return value.replaceAll(this.interpolationMatcher, fillPlaceholder);
  }
}
