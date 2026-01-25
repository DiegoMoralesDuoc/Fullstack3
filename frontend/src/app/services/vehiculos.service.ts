/* istanbul ignore file */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Vehiculo } from '../models/vehiculo';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class VehiculosService {

  private apiUrl = `${environment.apiUrl}/vehiculos`;

  constructor(private http: HttpClient) {}

  // Obtener todos los vehículos
  getAllVehiculos(): Observable<Vehiculo[]> {
    return this.http.get<Vehiculo[]>(this.apiUrl);
  }

  // Obtener vehículo por ID
  getVehiculoById(id: number): Observable<Vehiculo> {
    return this.http.get<Vehiculo>(`${this.apiUrl}/${id}`);
  }

  // Crear vehículo
  createVehiculo(vehiculo: Vehiculo): Observable<Vehiculo> {
    return this.http.post<Vehiculo>(this.apiUrl, vehiculo);
  }

  // Actualizar vehículo completo
  updateVehiculo(id: number, vehiculo: Vehiculo): Observable<Vehiculo> {
    return this.http.put<Vehiculo>(`${this.apiUrl}/${id}`, vehiculo);
  }

  // Actualizar SOLO la ubicación
  actualizarUbicacion(
    id: number,
    latitud: number,
    longitud: number
  ): Observable<Vehiculo> {
    return this.http.put<Vehiculo>(
      `${this.apiUrl}/${id}/ubicacion`,
      null,
      {
        params: {
          latitud: latitud.toString(),
          longitud: longitud.toString()
        }
      }
    );
  }

  // Eliminar vehículo
  deleteVehiculo(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Buscar por patente
  getByPatente(patente: string): Observable<Vehiculo> {
    return this.http.get<Vehiculo>(`${this.apiUrl}/patente/${patente}`);
  }

  // Buscar por línea
  getByLinea(linea: string): Observable<Vehiculo[]> {
    return this.http.get<Vehiculo[]>(`${this.apiUrl}/linea/${linea}`);
  }

  // Buscar por estado
  getByEstado(estado: string): Observable<Vehiculo[]> {
    return this.http.get<Vehiculo[]>(`${this.apiUrl}/estado/${estado}`);
  }
}
