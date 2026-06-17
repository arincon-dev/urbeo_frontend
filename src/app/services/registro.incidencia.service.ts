import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  CategoriaDTO,
  CreacionIncidenciaDTO,
  EstadoDTO,
  IncidenciaDTO,
  IncidenciaPostDTO,
  IncidenciaRegistroDTO,
  UsuarioDTO,
} from '../models/incidencia.models';

@Injectable({
  providedIn: 'root'
})
export class RegistroIncidenciaService {

  private api = 'http://localhost:8080';

  constructor(private http: HttpClient) { }

  obtenerUsuarioPorId(id: number): Observable<UsuarioDTO> {
    let headers = new HttpHeaders();
    const datosSesion = localStorage.getItem('usuarioSesion');

    if (datosSesion) {
      try {
        const usuario = JSON.parse(datosSesion);
        if (usuario.correo && usuario.password) {
          headers = headers
            .set('correo', usuario.correo)
            .set('password', usuario.password);
        }
      } catch (e) {
        console.error('Error inyectando cabeceras de sesión', e);
      }
    }
    return this.http.get<UsuarioDTO>(
      `${this.api}/inicio/usuarios/${id}`,
      { headers }
    );
  }

  obtenerIncidencia(id: number): Observable<IncidenciaDTO> {
    return this.http.get<IncidenciaDTO>(`${this.api}/incidencias/${id}`);
  }

  crearIncidencia(idUsuario: number, payload: CreacionIncidenciaDTO): Observable<IncidenciaDTO> {
    return this.http.post<IncidenciaDTO>(`${this.api}/incidencias/${idUsuario}`, payload);
  }

  crearIncidenciaConFoto(idUsuario: number, formData: FormData): Observable<IncidenciaRegistroDTO> {
    let headers = new HttpHeaders();
    const datosSesion = localStorage.getItem('usuarioSesion');

    if (datosSesion) {
      try {
        const usuario = JSON.parse(datosSesion);
        if (usuario.correo && usuario.password) {
          headers = headers
            .set('correo', usuario.correo)
            .set('password', usuario.password);
        }
      } catch (e) {
        console.error('Error inyectando cabeceras de sesión', e);
      }
    }

    return this.http.post<IncidenciaRegistroDTO>(
      `${this.api}/registro-incidencia/registro/${idUsuario}`,
      formData,
      { headers }
    );
  }

  actualizarIncidencia(id: number, payload: IncidenciaPostDTO): Observable<IncidenciaDTO> {
    return this.http.put<IncidenciaDTO>(`${this.api}/incidencias/${id}`, payload);
  }

  listarIncidenciasPorUsuario(idUsuario: number): Observable<IncidenciaDTO[]> {
    return this.http.get<IncidenciaDTO[]>(`${this.api}/incidencias/usuario/${idUsuario}`);
  }

  listarIncidenciasPorUsuarioYEstado(idUsuario: number, enTramite: boolean = false): Observable<IncidenciaDTO[]> {
    let params = new HttpParams().set('enTramite', String(enTramite));
    let headers = new HttpHeaders();
    const datosSesion = localStorage.getItem('usuarioSesion');
    if (datosSesion) {
      try {
        const usuario = JSON.parse(datosSesion);
        if (usuario.correo && usuario.password) {
          headers = headers.set('correo', usuario.correo).set('password', usuario.password);
        }
      } catch (e) { }
    }
    return this.http.get<IncidenciaDTO[]>(`${this.api}/incidencias/usuario/${idUsuario}/activas`, { params, headers });
  }

  listarIncidenciasConFiltros(idCategoria?: number, idEstado?: number, fechaInicio?: string, fechaFin?: string, enTramite: boolean = false): Observable<IncidenciaDTO[]> {
    let params = new HttpParams().set('enTramite', String(enTramite));
    if (idCategoria != null) params = params.set('idCategoria', String(idCategoria));
    if (idEstado != null) params = params.set('idEstado', String(idEstado));
    if (fechaInicio) params = params.set('fechaInicio', fechaInicio);
    if (fechaFin) params = params.set('fechaFin', fechaFin);
    return this.http.get<IncidenciaDTO[]>(`${this.api}/incidencias`, { params });
  }

  listarCategorias(): Observable<CategoriaDTO[]> {
    return this.http.get<CategoriaDTO[]>(`${this.api}/categorias`);
  }

  listarEstados(): Observable<EstadoDTO[]> {
    return this.http.get<EstadoDTO[]>(`${this.api}/estados`);
  }

  obtenerRegistros(idIncidencia: number): Observable<IncidenciaRegistroDTO[]> {
    return this.http.get<IncidenciaRegistroDTO[]>(`${this.api}/registro-incidencia/lista-registros/${idIncidencia}`);
  }

  obtenerUltimoRegistro(idIncidencia: number): Observable<IncidenciaRegistroDTO | null> {
    return this.http.get<IncidenciaRegistroDTO | null>(`${this.api}/registro-incidencia/ultimo-registro/${idIncidencia}`);
  }

  crearRegistro(idUsuario: number, payload: IncidenciaRegistroDTO): Observable<IncidenciaRegistroDTO> {
    const formData = new FormData();

    formData.append(
      'datos',
      new Blob([JSON.stringify(payload)], { type: 'application/json' })
    );

    return this.http.post<IncidenciaRegistroDTO>(
      `${this.api}/registro-incidencia/agregar-registro/${idUsuario}`,
      formData
    );
  }

  eliminarIncidencia(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/incidencias/${id}`);
  }

  obtenerFotoRegistro(idRegistro: number): Observable<Uint8Array> {
    return this.http.get(`${this.api}/registro-incidencia/registro/${idRegistro}/foto`, {
      responseType: 'arraybuffer'
    }).pipe(
      map((buffer: ArrayBuffer) => new Uint8Array(buffer))
    );
  }

}