import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  CategoriaDTO,
  CreacionIncidenciaDTO,
  EstadoDTO,
  IncidenciaDTO,
  IncidenciaPostDTO,
  IncidenciaRegistroDTO,
} from '../models/incidencia.models';

@Injectable({
  providedIn: 'root'
})
export class RegistroIncidenciaService {

  private api = 'http://localhost:8080';

  constructor(private http: HttpClient) { }

  obtenerIncidencia(id: number): Observable<IncidenciaDTO> {
    return this.http.get<IncidenciaDTO>(
      `${this.api}/incidencias/${id}`
    );
  }

  crearIncidencia(idUsuario: number, payload: CreacionIncidenciaDTO): Observable<IncidenciaDTO> {
    return this.http.post<IncidenciaDTO>(
      `${this.api}/incidencias/${idUsuario}`,
      payload
    );
  }

  actualizarIncidencia(id: number, payload: IncidenciaPostDTO): Observable<IncidenciaDTO> {
    return this.http.put<IncidenciaDTO>(
      `${this.api}/incidencias/${id}`,
      payload
    );
  }

  listarIncidenciasPorUsuario(idUsuario: number, enTramite: boolean): Observable<IncidenciaDTO[]> {
    return this.http.get<IncidenciaDTO[]>(
      `${this.api}/incidencias/usuario/${idUsuario}/activas`,
      {
        params: {
          enTramite: String(enTramite),
        },
      }
    );
  }

  listarIncidenciasConFiltros(
    idCategoria?: number,
    idEstado?: number,
    fechaInicio?: string,
    fechaFin?: string,
    enTramite: boolean = false,
  ): Observable<IncidenciaDTO[]> {
    let params = new HttpParams().set('enTramite', String(enTramite));

    if (idCategoria != null) {
      params = params.set('idCategoria', String(idCategoria));
    }

    if (idEstado != null) {
      params = params.set('idEstado', String(idEstado));
    }

    if (fechaInicio) {
      params = params.set('fechaInicio', fechaInicio);
    }

    if (fechaFin) {
      params = params.set('fechaFin', fechaFin);
    }

    return this.http.get<IncidenciaDTO[]>(
      `${this.api}/incidencias`,
      { params }
    );
  }

  listarCategorias(): Observable<CategoriaDTO[]> {
    return this.http.get<CategoriaDTO[]>(`${this.api}/categorias`);
  }

  listarEstados(): Observable<EstadoDTO[]> {
    return this.http.get<EstadoDTO[]>(`${this.api}/estados`);
  }

  obtenerRegistros(idIncidencia: number): Observable<IncidenciaRegistroDTO[]> {
    return this.http.get<IncidenciaRegistroDTO[]>(
      `${this.api}/registro-incidencia/lista-registros/${idIncidencia}`
    );
  }

  obtenerUltimoRegistro(idIncidencia: number): Observable<IncidenciaRegistroDTO | null> {
    return this.http.get<IncidenciaRegistroDTO | null>(
      `${this.api}/registro-incidencia/ultimo-registro/${idIncidencia}`
    );
  }

  crearRegistro(idUsuario: number, payload: IncidenciaRegistroDTO): Observable<IncidenciaRegistroDTO> {
    return this.http.post<IncidenciaRegistroDTO>(
      `${this.api}/registro-incidencia/registro/${idUsuario}`,
      payload
    );
  }

  eliminarIncidencia(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/registro-incidencia/registros/${id}`)
    return this.http.delete<void>(`${this.api}/incidencias/${id}`);
  }
}

