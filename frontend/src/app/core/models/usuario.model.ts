import { EstadoGeneral, Rol } from './comunes.model';

/** Espejo de LoginRequest */
export interface LoginRequest {
  usuario: string;
  password: string;
}

/** Espejo de LoginResponse */
export interface LoginResponse {
  token: string;
  tipo: string;
  expiraEnSegundos: number;
  idUsuario: number;
  usuario: string;
  nombreCompleto: string;
  rol: Rol;
  idSede: number;
  sede: string;
}

/** Claims que viajan dentro del JWT emitido por JwtService */
export interface JwtClaims {
  sub: string;
  iss: string;
  idUsuario: number;
  nombre: string;
  rol: Rol;
  idSede: number;
  sede: string;
  iat: number;
  exp: number;
}

/** Espejo de UsuarioResponse */
export interface Usuario {
  idUsuario: number;
  usuario: string;
  nombreCompleto: string;
  idRol: number;
  rol: Rol;
  idSede: number;
  sede: string;
  estado: EstadoGeneral;
  fechaCreacion?: string;
}

/** Espejo de UsuarioRequest */
export interface UsuarioRequest {
  usuario: string;
  password?: string;
  nombreCompleto: string;
  idRol: number;
  idSede: number;
}

export interface RolCatalogo {
  idRol: number;
  nombreRol: Rol;
  descripcion: string;
}

export interface SedeCatalogo {
  idSede: number;
  nombreSede: string;
  direccion: string;
}
