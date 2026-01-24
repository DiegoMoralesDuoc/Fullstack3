/* istanbul ignore file */

export interface Vehiculo {
  id?: number;
  patente: string;
  tipo: string;      // AUTO | MOTO | CAMION | BUS
  linea?: string;    // Línea / recorrido
  latitud?: number;
  longitud?: number;
  estado?: string;   // EN_RUTA | DETENIDO | FUERA_SERVICIO
}
