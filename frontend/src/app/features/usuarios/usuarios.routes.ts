import { Routes } from '@angular/router';

/** CU008 - RF8 */
export const USUARIOS_ROUTES: Routes = [
  {
    path: '',
    title: 'Usuarios - Inversiones Flash',
    loadComponent: () => import('./usuario-list.component').then(m => m.UsuarioListComponent)
  },
  {
    path: 'nuevo',
    title: 'Nuevo usuario',
    loadComponent: () => import('./usuario-form.component').then(m => m.UsuarioFormComponent)
  },
  {
    path: ':id/editar',
    title: 'Editar usuario',
    loadComponent: () => import('./usuario-form.component').then(m => m.UsuarioFormComponent)
  }
];
