import { Routes } from '@angular/router';

/** CU002 - RF1 */
export const CLIENTES_ROUTES: Routes = [
  {
    path: '',
    title: 'Clientes - Inversiones Flash',
    loadComponent: () => import('./cliente-list.component').then(m => m.ClienteListComponent)
  },
  {
    path: 'nuevo',
    title: 'Nuevo cliente',
    loadComponent: () => import('./cliente-form.component').then(m => m.ClienteFormComponent)
  },
  {
    path: ':id/editar',
    title: 'Editar cliente',
    loadComponent: () => import('./cliente-form.component').then(m => m.ClienteFormComponent)
  }
];
