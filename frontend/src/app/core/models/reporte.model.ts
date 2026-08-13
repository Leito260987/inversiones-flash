import { Cliente } from './cliente.model';
import { Contrato } from './contrato.model';

/** Espejo de ResumenReporte.ItemSede */
export interface ItemSede {
  idSede: number;
  sede: string;
  contratos: number;
  colocado: number;
  recaudado: number;
  mora: number;
}

/** Espejo de ResumenReporte */
export interface ResumenReporte {
  periodo: string;
  totalColocado: number;
  totalRecaudado: number;
  totalMora: number;
  contratosEmitidos: number;
  contratosVigentes: number;
  clientesEnMora: number;
  porSede: ItemSede[];
}

/** Espejo de ResultadoBusqueda (RF9) */
export interface ResultadoBusqueda {
  criterio: string;
  clientes: Cliente[];
  contratos: Contrato[];
  totalResultados: number;
}
