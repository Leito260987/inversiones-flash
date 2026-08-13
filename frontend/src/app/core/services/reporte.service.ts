import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ResumenReporte } from '../models';

export interface FiltroReporte {
  desde?: string;
  hasta?: string;
  idSede?: number;
}

/** CU007 - RF7. Alineado con ReporteController. */
@Injectable({ providedIn: 'root' })
export class ReporteService {

  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/reportes`;

  resumen(filtro: FiltroReporte = {}): Observable<ResumenReporte> {
    return this.http.get<ResumenReporte>(`${this.base}/resumen`, { params: this.params(filtro) });
  }

  /**
   * Descarga el reporte como binario. responseType 'blob' es obligatorio:
   * sin el, Angular intentaria interpretar el PDF como JSON y fallaria.
   */
  exportar(formato: 'pdf' | 'excel', filtro: FiltroReporte = {}): Observable<Blob> {
    const params = this.params(filtro).set('formato', formato);
    return this.http.get(this.base, { params, responseType: 'blob' });
  }

  private params(filtro: FiltroReporte): HttpParams {
    let params = new HttpParams();
    if (filtro.desde)  params = params.set('desde', filtro.desde);
    if (filtro.hasta)  params = params.set('hasta', filtro.hasta);
    if (filtro.idSede) params = params.set('idSede', filtro.idSede);
    return params;
  }
}
