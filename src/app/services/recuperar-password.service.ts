import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { API_INICIO_URL } from '../core/constants/api.constants';

// Respuesta esperada del endpoint que devuelve la pregunta de seguridad.
interface PreguntaSeguridadResponse {
  preguntaSeguridad?: string;
}

// Payload alineado con RecuperacionPasswordDTO del backend.
interface RecuperarPasswordPayload {
  correo: string;
  respuestaSeguridad: string;
  passwordNueva: string;
  repetirPasswordNueva: string;
}

@Injectable({
  providedIn: 'root'
})
export class RecuperarPasswordService {

  // Base común para mantener centralizada la URL de endpoints de inicio.
  private readonly apiBaseUrl = API_INICIO_URL;

  constructor(private readonly http: HttpClient) {}

  // Paso 1 del flujo: pedir pregunta de seguridad para el correo indicado.
  obtenerPreguntaSeguridad(correo: string): Observable<string> {
    return this.http.post<PreguntaSeguridadResponse>(
      `${this.apiBaseUrl}/recuperar-password/pregunta`,
      { correo }
    ).pipe(
      // Devolvemos string vacío si backend no envía pregunta para simplificar el control en componente.
      map((response) => response.preguntaSeguridad ?? '')
    );
  }

  // Paso 2 del flujo: validar respuesta y actualizar password.
  actualizarPassword(payload: RecuperarPasswordPayload): Observable<void> {
    return this.http.post<void>(`${this.apiBaseUrl}/recuperar-password`, payload);
  }
}
