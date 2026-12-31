import type { Routes } from '@angular/router';

import { provideNotesState } from './data-access/+state/notes.state.provider.ts';
import { NotesComponent } from './feature/notes.component.ts';

const NOTES_ROUTES: Routes = [{ path: '', title: 'notes.title', component: NotesComponent, providers: [provideNotesState()] }];

// The router takes a default export from `loadChildren` by itself.
export default NOTES_ROUTES;
