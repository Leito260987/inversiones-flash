import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Auditoria, FiltroAuditoria, PageResponse, ParametrosPagina } from '../models';

/**
 * CU009 - RF10.
 * Solo expone consultas: el servicio no tiene metodos de escritura, igual que
 * el controlador del backend, que unicamente declara GET.
 */
@Injectable({ providedIn: 'root' })
export class AuditoriaService {

  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/auditoria`;

  consultar(filtro: FiltroAuditoria & ParametrosPagina = {}): Observable<PageResponse<Auditoria>> {
    let params = new HttpParams();
    if (filtro.usuario) params = params.set('usuario', filtro.usuario);
    if (filtro.tabla)   params = params.set('tabla', filtro.tabla);
    if (filtro.desde)   params = params.set('desde', filtro.desde);
    if (filtro.hasta)   params = params.set('hasta', filtro.hasta);
    params = params
      .set('page', filtro.page ?? 0)
      .set('size', filtro.size ?? 20);

    return this.http.get<PageResponse<Auditoria>>(this.base, { params });
  }
}
