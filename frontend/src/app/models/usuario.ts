/* istanbul ignore file */

export interface Usuario {
  id?: number;
  nombre: string;
  apellidos: string;
  password?: string;
  correo: string;
  rol?: string;
  provider?: string;
  activo?: boolean;
}
