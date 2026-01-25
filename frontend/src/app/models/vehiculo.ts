/* istanbul ignore file */

import { VehiculoTipo } from './vehiculo-tipo.enum';
import { VehiculoEstado } from './vehiculo-estado.enum';

export interface Vehiculo {
  id?: number;
  patente: string;
  tipo: VehiculoTipo;
  linea?: string;
  latitud?: number;
  longitud?: number;
  estado?: VehiculoEstado;
}
