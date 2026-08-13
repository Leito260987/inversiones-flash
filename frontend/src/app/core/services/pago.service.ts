import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Cuota, Pago, PagoRequest } from '../models';

/** CU005 - RF5, RF6. Alineado con PagoController. */
@Injectable({ providedIn: 'root' })
export class PagoService {

  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/pagos`;

  registrar(dto: PagoRequest): Observable<Pago> {
    return this.http.post<Pago>(this.base, dto);
  }

  /** RF6 - cuotas exigibles con la mora recalculada por el backend al dia de hoy. */
  cuotasPorCobrar(idContrato: number): Observable<Cuota[]> {
    return this.http.get<Cuota[]>(`${this.base}/contrato/${idContrato}/por-cobrar`);
  }

  historial(idContrato: number): Observable<Pago[]> {
    return this.http.get<Pago[]>(`${this.base}/contrato/${idContrato}`);
  }

  obtener(idPago: number): Observable<Pago> {
    return this.http.get<Pago>(`${this.base}/${idPago}`);
  }
}
