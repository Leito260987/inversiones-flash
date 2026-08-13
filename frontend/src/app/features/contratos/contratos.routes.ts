import { Routes } from '@angular/router';

/** CU004 - RF3, RF4 */
export const CONTRATOS_ROUTES: Routes = [
  {
    path: '',
    title: 'Contratos - Inversiones Flash',
    loadComponent: () => import('./contrato-list.component').then(m => m.ContratoListComponent)
  },
  {
    path: 'nuevo',
    title: 'Nuevo contrato',
    loadComponent: () => import('./contrato-form.component').then(m => m.ContratoFormComponent)
  },
  {
    path: ':id',
    title: 'Detalle del contrato',
    loadComponent: () => import('./contrato-detalle.component').then(m => m.ContratoDetalleComponent)
  }
];
