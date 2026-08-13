import { Injectable, signal } from '@angular/core';

/**
 * RNF3 - Contador de peticiones HTTP en vuelo. El shell muestra la barra de
 * progreso mientras haya al menos una activa, para que el usuario perciba que
 * el sistema esta respondiendo.
 */
@Injectable({ providedIn: 'root' })
export class LoadingService {

  private peticiones = 0;
  private readonly _cargando = signal(false);
  readonly cargando = this._cargando.asReadonly();

  iniciar(): void {
    this.peticiones++;
    this._cargando.set(true);
  }

  finalizar(): void {
    this.peticiones = Math.max(0, this.peticiones - 1);
    if (this.peticiones === 0) {
      this._cargando.set(false);
    }
  }
}
