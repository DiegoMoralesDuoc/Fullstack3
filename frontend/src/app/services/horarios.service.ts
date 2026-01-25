/* istanbul ignore file */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Horario } from '../models/horario';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class HorariosService {

  private apiUrl = `${environment.apiUrl}/horarios`;

  constructor(private http: HttpClient) {}

  // Obtener todos los horarios
  getAll(): Observable<Horario[]> {
    return this.http.get<Horario[]>(this.apiUrl);
  }

  // Obtener horario por ID
  getById(id: number): Observable<Horario> {
    return this.http.get<Horario>(`${this.apiUrl}/${id}`);
  }

  // Crear horario
  create(horario: Horario): Observable<Horario> {
    return this.http.post<Horario>(this.apiUrl, horario);
  }

  // Actualizar horario
  update(id: number, horario: Horario): Observable<Horario> {
    return this.http.put<Horario>(`${this.apiUrl}/${id}`, horario);
  }

  // Eliminar horario
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Buscar por línea
  getByLinea(linea: string): Observable<Horario[]> {
    return this.http.get<Horario[]>(`${this.apiUrl}/linea/${linea}`);
  }

  // Buscar por línea y día
  getByLineaAndDia(linea: string, dia: string): Observable<Horario[]> {
    return this.http.get<Horario[]>(
      `${this.apiUrl}/linea/${linea}/dia/${dia}`
    );
  }
}
