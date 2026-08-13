import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Contrato, ContratoRequest, Cuota, PageResponse, ParametrosPagina } from '../models';

/** CU004 - RF3, RF4. Alineado con ContratoController. */
@Injectable({ providedIn: 'root' })
export class ContratoService {

  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/contratos`;

  /** Genera contrato y cronograma en una sola transaccion del backend. */
  generar(dto: ContratoRequest): Observable<Contrato> {
    return this.http.post<Contrato>(this.base, dto);
  }

  listar(filtros: { idSede?: number; estado?: string } & ParametrosPagina = {}): Observable<PageResponse<Contrato>> {
    let params = new HttpParams();
    if (filtros.idSede) params = params.set('idSede', filtros.idSede);
    if (filtros.estado) params = params.set('estado', filtros.estado);
    params = params
      .set('page', filtros.page ?? 0)
      .set('size', filtros.size ?? 10);

    return this.http.get<PageResponse<Contrato>>(this.base, { params });
  }

  obtener(id: number): Observable<Contrato> {
    return this.http.get<Contrato>(`${this.base}/${id}`);
  }

  porNumero(numeroContrato: string): Observable<Contrato> {
    return this.http.get<Contrato>(`${this.base}/numero/${numeroContrato}`);
  }

  /** RF4 - cronograma de cuotas para el modal. */
  cronograma(idContrato: number): Observable<Cuota[]> {
    return this.http.get<Cuota[]>(`${this.base}/${idContrato}/cronograma`);
  }

  /** RF9 - busca por numero, DNI o nombre del cliente. */
  buscar(criterio: string): Observable<Contrato[]> {
    const params = new HttpParams().set('q', criterio);
    return this.http.get<Contrato[]>(`${this.base}/buscar`, { params });
  }

  declararInsoluto(id: number, motivo: string): Observable<Contrato> {
    const params = new HttpParams().set('motivo', motivo);
    return this.http.patch<Contrato>(`${this.base}/${id}/insoluto`, {}, { params });
  }
}
