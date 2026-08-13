import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { finalize } from 'rxjs';

import { LoadingService } from '../services/loading.service';

/** RNF3 - Mantiene el contador de peticiones activas para la barra de progreso. */
export const loadingInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
  const loading = inject(LoadingService);
  loading.iniciar();
  return siguiente(peticion).pipe(finalize(() => loading.finalizar()));
};
