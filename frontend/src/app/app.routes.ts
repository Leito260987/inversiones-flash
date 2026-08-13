import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

/**
 * RNF7 - Todo se carga de forma perezosa: actualizar "pagos" no obliga a
 * recompilar ni redesplegar "reportes", porque cada modulo viaja en su propio
 * bundle.
 *
 * RF8 - Cada rama declara los roles que la pueden ver. Este mapa es un espejo
 * exacto del de SecurityConfig en el backend.
 */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Inversiones Flash - Prestamos con garantia',
    loadComponent: () => import('./features/landing/landing.component').then(m => m.LandingComponent)
  },
  {
    path: 'login',
    title: 'Ingresar - Inversiones Flash',
    loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell.component').then(m => m.ShellComponent),
    children: [
      {
        path: 'inicio',
        title: 'Inicio - Inversiones Flash',
        loadComponent: () => import('./layout/inicio.component').then(m => m.InicioComponent)
      },

      // CU002 - RF1
      {
        path: 'clientes',
        canActivate: [roleGuard(['ANALISTA', 'ADMINISTRADOR'])],
        loadChildren: () => import('./features/clientes/clientes.routes').then(m => m.CLIENTES_ROUTES)
      },

      // CU003 - RF2
      {
        path: 'garantias',
        canActivate: [roleGuard(['ANALISTA', 'ADMINISTRADOR'])],
        loadChildren: () => import('./features/garantias/garantias.routes').then(m => m.GARANTIAS_ROUTES)
      },

      // CU004 - RF3, RF4. El cajero entra en modo lectura para cobrar.
      {
        path: 'contratos',
        canActivate: [roleGuard(['ANALISTA', 'CAJERO', 'ADMINISTRADOR'])],
        loadChildren: () => import('./features/contratos/contratos.routes').then(m => m.CONTRATOS_ROUTES)
      },

      // CU005 - RF5, RF6
      {
        path: 'pagos',
        canActivate: [roleGuard(['CAJERO', 'ADMINISTRADOR'])],
        loadChildren: () => import('./features/pagos/pagos.routes').then(m => m.PAGOS_ROUTES)
      },

      // CU006 - RF9
      {
        path: 'consultas',
        canActivate: [roleGuard(['ANALISTA', 'CAJERO', 'ADMINISTRADOR'])],
        loadChildren: () => import('./features/consultas/consultas.routes').then(m => m.CONSULTAS_ROUTES)
      },

      // CU007 - RF7
      {
        path: 'reportes',
        canActivate: [roleGuard(['ANALISTA', 'ADMINISTRADOR'])],
        loadChildren: () => import('./features/reportes/reportes.routes').then(m => m.REPORTES_ROUTES)
      },

      // CU008 - RF8
      {
        path: 'usuarios',
        canActivate: [roleGuard(['ADMINISTRADOR'])],
        loadChildren: () => import('./features/usuarios/usuarios.routes').then(m => m.USUARIOS_ROUTES)
      },

      // CU009 - RF10
      {
        path: 'auditoria',
        canActivate: [roleGuard(['ADMINISTRADOR'])],
        loadChildren: () => import('./features/auditoria/auditoria.routes').then(m => m.AUDITORIA_ROUTES)
      },

      {
        path: 'sin-permiso',
        title: 'Acceso restringido',
        loadComponent: () => import('./layout/sin-permiso.component').then(m => m.SinPermisoComponent)
      }
    ]
  },

  { path: '**', redirectTo: '' }
];
