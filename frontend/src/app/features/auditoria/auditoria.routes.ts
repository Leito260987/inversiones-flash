import { Routes } from '@angular/router';

/** CU009 - RF10 */
export const AUDITORIA_ROUTES: Routes = [
  {
    path: '',
    title: 'Auditoria - Inversiones Flash',
    loadComponent: () => import('./auditoria-list.component').then(m => m.AuditoriaListComponent)
  }
];
