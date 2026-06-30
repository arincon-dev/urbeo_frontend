import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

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

  private readonly platformId = inject(PLATFORM_ID);
  private readonly claveSesion = 'usuarioSesion';

  // Usuario logueado actualmente
  // Es null cuando no hay nadie logueado
  private usuarioActual: Usuario | null = null;

  // Guarda el usuario en el servicio despues de hacer login
  guardarSesion(usuario: Usuario): void {
    this.usuarioActual = usuario;

    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.claveSesion, JSON.stringify(usuario));
    }
  }

  // Devuelve el usuario logueado actualmente
  // Si no hay nadie logueado devuelve null
  getUsuario(): Usuario | null {
    if (this.usuarioActual) {
      return this.usuarioActual;
    }

    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    const datos = localStorage.getItem(this.claveSesion);
    if (!datos) {
      return null;
    }

    try {
      const usuario = JSON.parse(datos) as Partial<Usuario>;
      if (
        typeof usuario.id === 'number' &&
        typeof usuario.nombre === 'string' &&
        typeof usuario.correo === 'string' &&
        typeof usuario.dni === 'string' &&
        typeof usuario.esAdmin === 'boolean'
      ) {
        this.usuarioActual = {
          id: usuario.id,
          nombre: usuario.nombre,
          correo: usuario.correo,
          dni: usuario.dni,
          esAdmin: usuario.esAdmin,
        };
        return this.usuarioActual;
      }
    } catch {
      localStorage.removeItem(this.claveSesion);
    }

    return this.usuarioActual;
  }

  // Devuelve true si hay un usuario logueado
  estaLogueado(): boolean {
    return this.getUsuario() !== null;
  }

  // Devuelve true si el usuario logueado es admin
  esAdmin(): boolean {
    return this.getUsuario()?.esAdmin === true;
  }

  //Coge la contraseña y la guarda en local
  getPassword(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('passwordSesion');
    }
    return null;
  }

  // Elimina el usuario de la sesion
  // Lo llamamos cuando el usuario cierra sesion
  cerrarSesion(): void {
    this.usuarioActual = null;

    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.claveSesion);
      localStorage.removeItem('passwordSesion');
    }
  }

}