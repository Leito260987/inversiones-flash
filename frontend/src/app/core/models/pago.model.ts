import { EstadoContrato, EstadoCuota } from './comunes.model';

/** Espejo de PagoResponse */
export interface Pago {
  idPago: number;
  numeroRecibo: string;
  idCuota: number;
  numCuota: number;
  numeroContrato: string;
  nombreCliente: string;
  montoCuota: number;
  montoPagado: number;
  moraAplicada: number;
  diasAtraso: number;
  saldoCuota: number;
  estadoCuota: EstadoCuota;
  estadoContrato: EstadoContrato;
  cajero: string;
  fechaPago: string;
}

/** Espejo de PagoRequest */
export interface PagoRequest {
  idCuota: number;
  montoPagado: number;
}
