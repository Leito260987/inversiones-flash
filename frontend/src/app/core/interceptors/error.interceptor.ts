import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { ApiError } from '../models/comunes.model';
import { AuthService } from '../services/auth.service';
import { NotificacionService } from '../services/notificacion.service';

/**
 * RNF5 - Traduce cada error HTTP a un mensaje entendible con SweetAlert2.
 *
 * Aprovecha que GlobalExceptionHandler del backend devuelve siempre el mismo
 * cuerpo ApiError, asi que basta leer 'mensaje' y 'campos'.
 *
 * El error se vuelve a propagar para que el componente pueda reaccionar
 * (por ejemplo, dejar de mostrar su propio spinner).
 */
export const errorInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
  const notificacion = inject(NotificacionService);
  const auth = inject(AuthService);
  const router = inject(Router);

  return siguiente(peticion).pipe(
    catchError((respuesta: HttpErrorResponse) => {
      const cuerpo = respuesta.error as ApiError | null;
      const mensaje = cuerpo?.mensaje;

      switch (respuesta.status) {
        case 0:
          notificacion.error(
            'Sin conexion con el servidor',
            'Verifique su red o que el servicio este disponible.'
          );
          break;

        case 400:
          // Bean Validation devuelve el detalle campo a campo.
          if (cuerpo?.campos && Object.keys(cuerpo.campos).length > 0) {
            notificacion.errorValidacion(cuerpo.campos);
          } else {
            notificacion.advertencia('Operacion no valida', mensaje);
          }
          break;

        case 401:
          // El login fallido lo maneja la propia pantalla, sin cerrar sesion.
          if (!peticion.url.includes('/auth/login')) {
            auth.logout(false);
            notificacion.advertencia(
              'Su sesion expiro',
              'Por seguridad debe volver a iniciar sesion.'
            );
            void router.navigate(['/login']);
          }
          break;

        case 403:
          notificacion.error(
            'Acceso denegado',
            mensaje ?? 'Su rol no tiene permiso para realizar esta operacion.'
          );
          break;

        case 404:
          notificacion.advertencia('No encontrado', mensaje);
          break;

        case 405:
          notificacion.error('Operacion no permitida', mensaje);
          break;

        case 409:
          notificacion.advertencia('Conflicto con los datos existentes', mensaje);
          break;

        case 422:
          notificacion.advertencia('Datos incompletos', mensaje);
          break;

        default:
          if (respuesta.status >= 500) {
            notificacion.error(
              'Error en el servidor',
              mensaje ?? 'Intente nuevamente o comunique el incidente al area de sistemas.'
            );
          } else {
            notificacion.error('Ocurrio un error', mensaje);
          }
      }

      return throwError(() => respuesta);
    })
  );
};
