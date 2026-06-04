import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IncidenciaDTO, IncidenciaRegistroDTO } from '../pages/detalle-incidencia/detalle-incidencia';

@Injectable({
  providedIn: 'root'
})
export class RegistroIncidenciaService {

  private api = 'http://localhost:8080';

  constructor(private http: HttpClient) { }

  obtenerIncidencia(id: number) {
    return this.http.get<IncidenciaDTO>(
      `${this.api}/incidencias/${id}`
    );
  }


  obtenerRegistros(idIncidencia: number) {
    return this.http.get<IncidenciaRegistroDTO[]>(
      `${this.api}/registro-incidencia/lista-registros/${idIncidencia}`
    );
  }

  eliminarIncidencia(id: number) {
    return this.http.delete(`${this.api}/${id}`);
  }
}

