import { Routes } from '@angular/router';

/** CU003 - RF2 */
export const GARANTIAS_ROUTES: Routes = [
  {
    path: '',
    title: 'Garantias - Inversiones Flash',
    loadComponent: () => import('./garantia-list.component').then(m => m.GarantiaListComponent)
  },
  {
    path: 'nueva',
    title: 'Nueva garantia',
    loadComponent: () => import('./garantia-form.component').then(m => m.GarantiaFormComponent)
  },
  {
    path: ':id/editar',
    title: 'Editar garantia',
    loadComponent: () => import('./garantia-form.component').then(m => m.GarantiaFormComponent)
  }
];
