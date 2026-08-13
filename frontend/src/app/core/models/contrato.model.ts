import { EstadoContrato, EstadoCuota } from './comunes.model';

/** Espejo de CuotaResponse */
export interface Cuota {
  idCuota: number;
  idContrato: number;
  numCuota: number;
  fechaVenc: string;
  montoCuota: number;
  amortizacion: number;
  interes: number;
  saldoCapital: number;
  saldoPendiente: number;
  estado: EstadoCuota;
  diasAtraso?: number;
  moraEstimada?: number;
}

/** Espejo de ContratoResponse */
export interface Contrato {
  idContrato: number;
  numeroContrato: string;
  idCliente: number;
  dniCliente: string;
  nombreCliente: string;
  idGarantia: number;
  descripcionGarantia: string;
  valorGarantia: number;
  idSede: number;
  sede: string;
  analista: string;
  monto: number;
  tasa: number;
  plazoMeses: number;
  fechaEmision: string;
  estado: EstadoContrato;
  totalInteres?: number;
  totalAPagar?: number;
  saldoPendiente?: number;
  cronograma?: Cuota[];
}

/** Espejo de ContratoRequest */
export interface ContratoRequest {
  idCliente: number;
  idGarantia: number;
  idSede: number;
  monto: number;
  tasa: number;
  plazoMeses: number;
  fechaEmision?: string;
}
