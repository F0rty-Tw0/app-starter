import type { EnvironmentProviders } from '@angular/core';

import { provideStates } from '@ngxs/store';

import { NotesState } from './notes.state.ts';

export const provideNotesState = (): EnvironmentProviders => provideStates([NotesState]);
