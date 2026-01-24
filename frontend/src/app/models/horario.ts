/* istanbul ignore file */

export interface Horario {
  id?: number;
  linea: string;
  dia: string;
  horaInicio: string; // "08:00"
  horaFin: string;    // "17:00"
  estado: string;
}