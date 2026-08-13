import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { PageResponse, ParametrosPagina, Usuario, UsuarioRequest } from '../models';

/** CU008 - RF8. Alineado con UsuarioController. */
@Injectable({ providedIn: 'root' })
export class UsuarioService {

  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/usuarios`;

  listar(parametros: ParametrosPagina = {}): Observable<PageResponse<Usuario>> {
    const params = new HttpParams()
      .set('page', parametros.page ?? 0)
      .set('size', parametros.size ?? 10)
      .set('sort', parametros.sort ?? 'usuario,asc');

    return this.http.get<PageResponse<Usuario>>(this.base, { params });
  }

  obtener(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.base}/${id}`);
  }

  crear(dto: UsuarioRequest): Observable<Usuario> {
    return this.http.post<Usuario>(this.base, dto);
  }

  actualizar(id: number, dto: UsuarioRequest): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.base}/${id}`, dto);
  }

  cambiarEstado(id: number, activo: boolean): Observable<Usuario> {
    const params = new HttpParams().set('activo', activo);
    return this.http.patch<Usuario>(`${this.base}/${id}/estado`, {}, { params });
  }
}
