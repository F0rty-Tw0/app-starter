import { bootstrapApplication } from '@angular/platform-browser';

import { appConfig } from './app/app.config.ts';
import { AppComponent } from './app/shell/app.component.ts';

await bootstrapApplication(AppComponent, appConfig);
