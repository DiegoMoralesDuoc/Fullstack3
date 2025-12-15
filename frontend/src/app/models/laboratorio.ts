/* istanbul ignore file */
import { Usuario } from './usuario';
import { Analisis } from './analisis';

export interface Laboratorio {
  id: number;
  nombre: string;
  region: string;
  comuna: string;
  direccion: string;
  tipoanalisis: string;
  jefe?: Usuario;
  analisis: Analisis;
}