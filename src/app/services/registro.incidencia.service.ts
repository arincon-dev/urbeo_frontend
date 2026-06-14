import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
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

  private getHeaders(): HttpHeaders {
    const usuarioString = localStorage.getItem('usuarioSesion');
    const usuario = usuarioString ? JSON.parse(usuarioString) : null;

    const correo = usuario?.correo ?? '';
    const password = localStorage.getItem('password') ?? '';

    return new HttpHeaders({
      correo: correo,
      password: password
    });
  }


  obtenerIncidencia(id: number): Observable<IncidenciaDTO> {
    return this.http.get<IncidenciaDTO>(
      `${this.api}/incidencias/${id}`,
      { headers: this.getHeaders() }
    );
  }

  crearIncidencia(idUsuario: number, payload: CreacionIncidenciaDTO): Observable<IncidenciaDTO> {
    return this.http.post<IncidenciaDTO>(
      `${this.api}/incidencias/${idUsuario}`,
      payload,
      { headers: this.getHeaders() }
    );
  }

  actualizarIncidencia(id: number, payload: IncidenciaPostDTO): Observable<IncidenciaDTO> {
    return this.http.put<IncidenciaDTO>(
      `${this.api}/incidencias/${id}`,
      payload,
      { headers: this.getHeaders() }
    );
  }

  listarIncidenciasPorUsuario(idUsuario: number): Observable<IncidenciaDTO[]> {
    return this.http.get<IncidenciaDTO[]>(
      `${this.api}/incidencias/usuario/${idUsuario}`,
      { headers: this.getHeaders() }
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
      { params, headers: this.getHeaders() }
    );
  }

  listarCategorias(): Observable<CategoriaDTO[]> {
    return this.http.get<CategoriaDTO[]>(`${this.api}/categorias`, { headers: this.getHeaders() });
  }

  listarEstados(): Observable<EstadoDTO[]> {
    return this.http.get<EstadoDTO[]>(`${this.api}/estados`,
      { headers: this.getHeaders() });
  }

  obtenerRegistros(idIncidencia: number): Observable<IncidenciaRegistroDTO[]> {
    return this.http.get<IncidenciaRegistroDTO[]>(
      `${this.api}/registro-incidencia/lista-registros/${idIncidencia}`,
      { headers: this.getHeaders() }
    );
  }

  obtenerUltimoRegistro(idIncidencia: number): Observable<IncidenciaRegistroDTO | null> {
    return this.http.get<IncidenciaRegistroDTO | null>(
      `${this.api}/registro-incidencia/ultimo-registro/${idIncidencia}`,
      { headers: this.getHeaders() }
    );
  }

  crearRegistro(idUsuario: number, payload: IncidenciaRegistroDTO): Observable<IncidenciaRegistroDTO> {
    return this.http.post<IncidenciaRegistroDTO>(
      `${this.api}/registro-incidencia/registro/${idUsuario}`,
      payload,
      { headers: this.getHeaders() }
    );
  }

  eliminarIncidencia(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/incidencias/${id}`, { headers: this.getHeaders() });
  }
}

