import { Routes } from '@angular/router';

/** CU006 - RF9 */
export const CONSULTAS_ROUTES: Routes = [
  {
    path: '',
    title: 'Consultas - Inversiones Flash',
    loadComponent: () => import('./buscador-global.component').then(m => m.BuscadorGlobalComponent)
  }
];
