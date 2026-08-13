import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';

import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';

/**
 * RNF1 - Adjunta "Authorization: Bearer <token>" a las llamadas a la API.
 *
 * Solo se adjunta si la peticion va dirigida al backend propio: enviar el token
 * a un dominio de terceros equivaldria a entregarle la sesion del usuario.
 * Tampoco se adjunta en /auth/login, donde todavia no existe.
 */
export const jwtInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
  const auth = inject(AuthService);
  const token = auth.token;

  const esLogin = peticion.url.includes('/auth/login');
  const esApiPropia = peticion.url.startsWith(environment.apiUrl);

  if (!token || esLogin || !esApiPropia) {
    return siguiente(peticion);
  }

  return siguiente(
    peticion.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    })
  );
};
