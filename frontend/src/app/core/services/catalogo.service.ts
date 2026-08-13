import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';

import { environment } from '../../../environments/environment';
import { RolCatalogo, SedeCatalogo } from '../models';

/**
 * Listas maestras de los combos.
 * Cambian muy poco, asi que se cachean con shareReplay para no repetir la
 * llamada cada vez que se abre un formulario (RNF3).
 */
@Injectable({ providedIn: 'root' })
export class CatalogoService {

  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/catalogos`;

  private roles$?: Observable<RolCatalogo[]>;
  private sedes$?: Observable<SedeCatalogo[]>;

  roles(): Observable<RolCatalogo[]> {
    this.roles$ ??= this.http.get<RolCatalogo[]>(`${this.base}/roles`).pipe(shareReplay(1));
    return this.roles$;
  }

  sedes(): Observable<SedeCatalogo[]> {
    this.sedes$ ??= this.http.get<SedeCatalogo[]>(`${this.base}/sedes`).pipe(shareReplay(1));
    return this.sedes$;
  }

  estadosGarantia(): Observable<string[]> {
    return this.http.get<string[]>(`${this.base}/estados-garantia`);
  }
}
