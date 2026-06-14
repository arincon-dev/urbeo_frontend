import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Incidencia } from '../../models/incidencia.models'

@Injectable({
  providedIn: 'root'
})

export class IncidenciasService {

  private apiUrl = 'http://localhost:8080/api/incidencias';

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

  cargarIncidencias(): Observable<Incidencia[]> {
    return this.http.get<Incidencia[]>(this.apiUrl, { headers: this.getHeaders() });
  }

  crearIncidencia(incidencia: Incidencia): Observable<Incidencia> {
    return this.http.post<Incidencia>(this.apiUrl, incidencia, { headers: this.getHeaders() });
  }

  guardarIncidencia(incidencia: Incidencia): Observable<Incidencia> {
    if (incidencia.id) {
      return this.http.put<Incidencia>(`${this.apiUrl}/${incidencia.id}`, incidencia, { headers: this.getHeaders() });
    } else {
      return this.crearIncidencia(incidencia);
    }
  }

}
