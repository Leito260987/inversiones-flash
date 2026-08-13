import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { JwtClaims, LoginRequest, LoginResponse } from '../models';
import { Rol } from '../models/comunes.model';

/**
 * CU001 - Sesion del usuario.
 *
 * RNF1: el token se guarda en sessionStorage, no en localStorage. Asi la sesion
 * muere al cerrar la pestana y no queda un token vivo indefinidamente en el
 * equipo, que en una sede es compartido entre turnos.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly base = `${environment.apiUrl}/auth`;
  private static readonly CLAVE_TOKEN = 'if_token';

  /** Estado reactivo de la sesion, consumido por el shell y los guards. */
  private readonly _sesion = signal<JwtClaims | null>(this.leerTokenValido());

  readonly sesion = this._sesion.asReadonly();
  readonly autenticado = computed(() => this._sesion() !== null);
  readonly rol = computed<Rol | null>(() => this._sesion()?.rol ?? null);
  readonly nombre = computed(() => this._sesion()?.nombre ?? '');
  readonly sede = computed(() => this._sesion()?.sede ?? '');
  readonly idSede = computed(() => this._sesion()?.idSede ?? null);
  readonly idUsuario = computed(() => this._sesion()?.idUsuario ?? null);

  login(credenciales: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.base}/login`, credenciales).pipe(
      tap(respuesta => {
        sessionStorage.setItem(AuthService.CLAVE_TOKEN, respuesta.token);
        this._sesion.set(this.decodificar(respuesta.token));
      })
    );
  }

  logout(redirigir = true): void {
    sessionStorage.removeItem(AuthService.CLAVE_TOKEN);
    this._sesion.set(null);
    if (redirigir) {
      void this.router.navigate(['/login']);
    }
  }

  get token(): string | null {
    return sessionStorage.getItem(AuthService.CLAVE_TOKEN);
  }

  /** RF8 - true si el rol de la sesion esta entre los permitidos. */
  tieneRol(...roles: Rol[]): boolean {
    const actual = this.rol();
    return actual !== null && roles.includes(actual);
  }

  /** Comprueba expiracion antes de dar por buena la sesion. */
  private leerTokenValido(): JwtClaims | null {
    const token = sessionStorage.getItem(AuthService.CLAVE_TOKEN);
    if (!token) {
      return null;
    }
    const claims = this.decodificar(token);
    if (!claims || this.expirado(claims)) {
      sessionStorage.removeItem(AuthService.CLAVE_TOKEN);
      return null;
    }
    return claims;
  }

  private expirado(claims: JwtClaims): boolean {
    // exp viene en segundos desde epoch; 30 s de margen por desfase de reloj.
    return claims.exp * 1000 <= Date.now() + 30_000;
  }

  /**
   * Decodifica el payload del JWT.
   * Solo sirve para pintar la interfaz: la autorizacion real la impone
   * Spring Security en el backend, que ademas verifica la firma.
   */
  private decodificar(token: string): JwtClaims | null {
    try {
      const payload = token.split('.')[1];
      if (!payload) {
        return null;
      }
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const json = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(json) as JwtClaims;
    } catch {
      return null;
    }
  }
}
