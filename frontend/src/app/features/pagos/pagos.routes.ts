import { Routes } from '@angular/router';

/** CU005 - RF5, RF6 */
export const PAGOS_ROUTES: Routes = [
  {
    path: '',
    title: 'Pagos - Inversiones Flash',
    loadComponent: () => import('./registrar-pago.component').then(m => m.RegistrarPagoComponent)
  }
];
