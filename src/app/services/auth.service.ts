import { Injectable } from '@angular/core';

// Definimos como es el objeto Usuario que guardamos tras el login
export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  dni: string;
  // Este campo indica si el usuario es admin o ciudadano
  esAdmin: boolean;
}

// providedIn: 'root' significa que hay una sola instancia del servicio
// compartida por todos los componentes de la aplicacion
@Injectable({
  providedIn: 'root'
})
export class AuthService {

  // Usuario logueado actualmente
  // Es null cuando no hay nadie logueado
  private usuarioActual: Usuario | null = null;

  // Guarda el usuario en el servicio despues de hacer login
  guardarSesion(usuario: Usuario): void {
    this.usuarioActual = usuario;
  }

  // Devuelve el usuario logueado actualmente
  // Si no hay nadie logueado devuelve null
  getUsuario(): Usuario | null {
    return this.usuarioActual;
  }

  // Devuelve true si hay un usuario logueado
  estaLogueado(): boolean {
    return this.usuarioActual !== null;
  }

  // Devuelve true si el usuario logueado es admin
  esAdmin(): boolean {
    return this.usuarioActual?.esAdmin === true;
  }

  // Elimina el usuario de la sesion
  // Lo llamamos cuando el usuario cierra sesion
  cerrarSesion(): void {
    this.usuarioActual = null;
  }

}