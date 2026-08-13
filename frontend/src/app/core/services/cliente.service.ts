import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Cliente, ClienteRequest, PageResponse, ParametrosPagina } from '../models';

/** CU002 - RF1. Alineado con ClienteController. */
@Injectable({ providedIn: 'root' })
export class ClienteService {

  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/clientes`;

  listar(filtros: { q?: string; estado?: string } & ParametrosPagina = {}): Observable<PageResponse<Cliente>> {
    let params = new HttpParams();
    if (filtros.q)      params = params.set('q', filtros.q);
    if (filtros.estado) params = params.set('estado', filtros.estado);
    params = params
      .set('page', filtros.page ?? 0)
      .set('size', filtros.size ?? 10)
      .set('sort', filtros.sort ?? 'apellidos,asc');

    return this.http.get<PageResponse<Cliente>>(this.base, { params });
  }

  obtener(id: number): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.base}/${id}`);
  }

  porDni(dni: string): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.base}/dni/${dni}`);
  }

  crear(dto: ClienteRequest): Observable<Cliente> {
    return this.http.post<Cliente>(this.base, dto);
  }

  actualizar(id: number, dto: ClienteRequest): Observable<Cliente> {
    return this.http.put<Cliente>(`${this.base}/${id}`, dto);
  }

  /** Baja logica: el backend conserva el registro por trazabilidad (RF10). */
  darDeBaja(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  reactivar(id: number): Observable<Cliente> {
    return this.http.patch<Cliente>(`${this.base}/${id}/reactivar`, {});
  }
}
