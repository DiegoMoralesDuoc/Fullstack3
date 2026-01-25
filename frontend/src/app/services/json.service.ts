import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

    /**
    * Componente que obtiene json locales y de github
    */

export interface MaterialDetalle {
  nombre: string;
  tamano: string;
}

export interface MaterialCategoria {
  categoria: string;
  materiales: MaterialDetalle[];
}

@Injectable({
  providedIn: 'root'
})

    /**
    * Se obtiene json de github con regiones y comunas como arreglo
    */

export class JsonService {

  private rol = '/assets/rol.json';

  constructor(private http: HttpClient) {}

  getRol(): Observable<string[]> {
    return this.http.get<string[]>(this.rol);
  }
}
