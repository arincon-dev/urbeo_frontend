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
import {
  API_BASE_URL,
  API_CATEGORIAS_URL,
  API_ESTADOS_URL,
  API_INCIDENCIAS_URL,
  API_INICIO_URL,
  API_REGISTRO_INCIDENCIA_URL,
} from '../core/constants/api.constants';

@Injectable({
  providedIn: 'root'
})
export class RegistroIncidenciaService {

  private api = API_BASE_URL;

  constructor(private http: HttpClient) { }

  obtenerUsuarioPorId(id: number): Observable<UsuarioDTO> {
    return this.http.get<UsuarioDTO>(`${API_INICIO_URL}/usuarios/${id}`);
  }

  obtenerIncidencia(id: number): Observable<IncidenciaDTO> {
    return this.http.get<IncidenciaDTO>(`${API_INCIDENCIAS_URL}/${id}`);
  }

  crearIncidencia(idUsuario: number, payload: CreacionIncidenciaDTO): Observable<IncidenciaDTO> {
    return this.http.post<IncidenciaDTO>(`${API_INCIDENCIAS_URL}/${idUsuario}`, payload);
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
      `${API_REGISTRO_INCIDENCIA_URL}/registro/${idUsuario}`,
      formData,
      { headers }
    );
  }

  actualizarIncidencia(id: number, payload: IncidenciaPostDTO): Observable<IncidenciaDTO> {
    return this.http.put<IncidenciaDTO>(`${API_INCIDENCIAS_URL}/${id}`, payload);
  }

  listarIncidenciasPorUsuario(idUsuario: number): Observable<IncidenciaDTO[]> {
    return this.http.get<IncidenciaDTO[]>(`${API_INCIDENCIAS_URL}/usuario/${idUsuario}`);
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
    return this.http.get<IncidenciaDTO[]>(`${API_INCIDENCIAS_URL}/usuario/${idUsuario}/activas`, { params, headers });
  }

  listarIncidenciasConFiltros(idCategoria?: number, idEstado?: number, fechaInicio?: string, fechaFin?: string, enTramite: boolean = false): Observable<IncidenciaDTO[]> {
    let params = new HttpParams().set('enTramite', String(enTramite));
    if (idCategoria != null) params = params.set('idCategoria', String(idCategoria));
    if (idEstado != null) params = params.set('idEstado', String(idEstado));
    if (fechaInicio) params = params.set('fechaInicio', fechaInicio);
    if (fechaFin) params = params.set('fechaFin', fechaFin);
    return this.http.get<IncidenciaDTO[]>(API_INCIDENCIAS_URL, { params });
  }

  listarCategorias(): Observable<CategoriaDTO[]> {
    return this.http.get<CategoriaDTO[]>(API_CATEGORIAS_URL);
  }

  listarEstados(): Observable<EstadoDTO[]> {
    return this.http.get<EstadoDTO[]>(API_ESTADOS_URL);
  }

  obtenerRegistros(idIncidencia: number): Observable<IncidenciaRegistroDTO[]> {
    return this.http.get<IncidenciaRegistroDTO[]>(`${API_REGISTRO_INCIDENCIA_URL}/lista-registros/${idIncidencia}`);
  }

  obtenerUltimoRegistro(idIncidencia: number): Observable<IncidenciaRegistroDTO | null> {
    return this.http.get<IncidenciaRegistroDTO | null>(`${API_REGISTRO_INCIDENCIA_URL}/ultimo-registro/${idIncidencia}`);
  }

  crearRegistro(idUsuario: number, payload: IncidenciaRegistroDTO): Observable<IncidenciaRegistroDTO> {
    const formData = new FormData();

    formData.append(
      'datos',
      new Blob([JSON.stringify(payload)], { type: 'application/json' })
    );

    return this.http.post<IncidenciaRegistroDTO>(
      `${API_REGISTRO_INCIDENCIA_URL}/agregar-registro/${idUsuario}`,
      formData
    );
  }

  eliminarIncidencia(id: number): Observable<void> {
    return this.http.delete<void>(`${API_INCIDENCIAS_URL}/${id}`);
  }

  obtenerFotoRegistro(idRegistro: number): Observable<Uint8Array> {
    return this.http.get(`${API_REGISTRO_INCIDENCIA_URL}/registro/${idRegistro}/foto`, {
      responseType: 'arraybuffer'
    }).pipe(
      map((buffer: ArrayBuffer) => new Uint8Array(buffer))
    );
  }

  marcarComoLeida(idIncidencia: number): Observable<void> {
    return this.http.put<void>(`${API_INCIDENCIAS_URL}/${idIncidencia}/marcar-leida`, {});
  }
}