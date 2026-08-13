/** Espejo de AuditoriaResponse (RF10) */
export interface Auditoria {
  idAuditoria: number;
  idUsuario?: number;
  usuario: string;
  rol?: string;
  accion: 'INSERT' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT';
  tablaAfectada: string;
  idRegistro?: number;
  detalle?: string;
  fechaHora: string;
}

export interface FiltroAuditoria {
  usuario?: number;
  tabla?: string;
  desde?: string;
  hasta?: string;
}
