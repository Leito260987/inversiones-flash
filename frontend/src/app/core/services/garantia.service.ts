import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Garantia, GarantiaRequest, PageResponse, ParametrosPagina } from '../models';

/** CU003 - RF2. Alineado con GarantiaController. */
@Injectable({ providedIn: 'root' })
export class GarantiaService {

  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/garantias`;

  listar(filtros: { idCliente?: number; estado?: string } & ParametrosPagina = {}): Observable<PageResponse<Garantia>> {
    let params = new HttpParams();
    if (filtros.idCliente) params = params.set('idCliente', filtros.idCliente);
    if (filtros.estado)    params = params.set('estado', filtros.estado);
    params = params
      .set('page', filtros.page ?? 0)
      .set('size', filtros.size ?? 10);

    return this.http.get<PageResponse<Garantia>>(this.base, { params });
  }

  /** Garantias en custodia: las unicas que pueden respaldar un contrato nuevo. */
  disponibles(): Observable<Garantia[]> {
    return this.http.get<Garantia[]>(`${this.base}/disponibles`);
  }

  porCliente(idCliente: number): Observable<Garantia[]> {
    return this.http.get<Garantia[]>(`${this.base}/cliente/${idCliente}`);
  }

  obtener(id: number): Observable<Garantia> {
    return this.http.get<Garantia>(`${this.base}/${id}`);
  }

  registrar(dto: GarantiaRequest): Observable<Garantia> {
    return this.http.post<Garantia>(this.base, dto);
  }

  actualizar(id: number, dto: GarantiaRequest): Observable<Garantia> {
    return this.http.put<Garantia>(`${this.base}/${id}`, dto);
  }

  cambiarEstado(id: number, estado: string): Observable<Garantia> {
    const params = new HttpParams().set('estado', estado);
    return this.http.patch<Garantia>(`${this.base}/${id}/estado`, {}, { params });
  }
}
