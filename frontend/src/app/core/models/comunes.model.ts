/** Espejo de com.inversionesflash.api.dto.response.PageResponse<T> */
export interface PageResponse<T> {
  contenido: T[];
  pagina: number;
  tamanio: number;
  totalElementos: number;
  totalPaginas: number;
  ultima: boolean;
}

/** Espejo de ApiError: formato uniforme de error del backend (RNF5) */
export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  mensaje: string;
  ruta: string;
  campos?: Record<string, string>;
  detalles?: string[];
}

export type Rol = 'ADMINISTRADOR' | 'ANALISTA' | 'CAJERO';

export type EstadoGeneral = 'ACTIVO' | 'INACTIVO';
export type EstadoGarantia = 'CUSTODIA' | 'VINCULADA' | 'DEVUELTA' | 'REMATADA';
export type EstadoContrato = 'VIGENTE' | 'CANCELADO' | 'INSOLUTO';
export type EstadoCuota = 'PENDIENTE' | 'PAGADA' | 'VENCIDA';

export interface OpcionCatalogo {
  id: number;
  nombre: string;
  descripcion?: string;
}

export interface ParametrosPagina {
  page?: number;
  size?: number;
  sort?: string;
}
