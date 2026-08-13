import { Routes } from '@angular/router';

/** CU007 - RF7 */
export const REPORTES_ROUTES: Routes = [
  {
    path: '',
    title: 'Reportes - Inversiones Flash',
    loadComponent: () => import('./reportes-dashboard.component').then(m => m.ReportesDashboardComponent)
  }
];
