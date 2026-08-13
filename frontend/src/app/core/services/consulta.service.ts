import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ResultadoBusqueda } from '../models';

/** CU006 - RF9. Alineado con ConsultaController. */
@Injectable({ providedIn: 'root' })
export class ConsultaService {

  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/consultas`;

  buscar(criterio: string): Observable<ResultadoBusqueda> {
    const params = new HttpParams().set('criterio', criterio);
    return this.http.get<ResultadoBusqueda>(this.base, { params });
  }
}
