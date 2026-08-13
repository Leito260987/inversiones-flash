import { EstadoGeneral } from './comunes.model';

/** Espejo de ClienteResponse */
export interface Cliente {
  idCliente: number;
  dni: string;
  nombres: string;
  apellidos: string;
  nombreCompleto: string;
  telefono?: string;
  email?: string;
  direccion?: string;
  estado: EstadoGeneral;
  fechaRegistro?: string;
}

/** Espejo de ClienteRequest */
export interface ClienteRequest {
  dni: string;
  nombres: string;
  apellidos: string;
  telefono: string;
  email?: string;
  direccion?: string;
}
