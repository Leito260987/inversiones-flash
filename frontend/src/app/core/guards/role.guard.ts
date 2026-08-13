import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Rol } from '../models/comunes.model';
import { AuthService } from '../services/auth.service';

/**
 * RF8 - Restringe la ruta a los roles indicados.
 *
 * Es una barrera de interfaz, no de seguridad: evita que el usuario navegue a
 * pantallas que no le corresponden. La autorizacion real la aplica Spring
 * Security en cada endpoint, y este guard replica exactamente ese mapa de roles.
 *
 * Uso:  canActivate: [authGuard, roleGuard(['ANALISTA'])]
 */
export const roleGuard = (rolesPermitidos: Rol[]): CanActivateFn => {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (!auth.autenticado()) {
      return router.createUrlTree(['/login']);
    }

    if (auth.tieneRol(...rolesPermitidos)) {
      return true;
    }

    return router.createUrlTree(['/sin-permiso']);
  };
};
