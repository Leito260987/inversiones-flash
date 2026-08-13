import { EstadoGarantia } from './comunes.model';

/** Espejo de GarantiaResponse */
export interface Garantia {
  idGarantia: number;
  idCliente: number;
  dniCliente: string;
  nombreCliente: string;
  tipo: string;
  descripcion?: string;
  valor: number;
  estado: EstadoGarantia;
  fechaIngreso?: string;
}

/** Espejo de GarantiaRequest */
export interface GarantiaRequest {
  idCliente: number;
  tipo: string;
  descripcion?: string;
  valor: number;
}

export const TIPOS_GARANTIA = ['JOYA', 'ARTEFACTO', 'VEHICULO', 'OTRO'] as const;
