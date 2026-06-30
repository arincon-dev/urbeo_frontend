import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { API_INICIO_URL } from '../../core/constants/api.constants';

@Component({
  selector: 'app-perfil-admin',
  templateUrl: './perfil-admin.html',
  styleUrl: './perfil-admin.css',
  imports: [CommonModule, FormsModule]
})
export class PerfilAdminComponent implements OnInit {

  private readonly platformId = inject(PLATFORM_ID);

  // Datos del admin que se muestran en pantalla
  usuario = {
    id: 0,
    dni: '',
    nombre: '',
    correo: '',
    esAdmin: false,
  };

  // Variables del modal de password
  mostrarModalPassword: boolean = false;
  passwordActual: string = '';
  passwordNueva: string = '';
  passwordConfirmar: string = '';
  errorPassword: string = '';

  // Variables del modal de eliminar cuenta
  mostrarModalEliminarCuenta: boolean = false;
  passwordEliminar: string = '';
  errorEliminarCuenta: string = '';

  constructor(
    private router: Router,
    private authService: AuthService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.cargarUsuarioAdmin();
  }

  private cargarUsuarioAdmin(): void {
    // Leemos los datos del admin desde el servicio de autenticacion
    const usuario = this.authService.getUsuario();

    // Si no hay usuario logueado o no es admin redirigimos al inicio
    if (!usuario || !usuario.esAdmin) {
      this.router.navigate(['/']);
      return;
    }

    // Cargamos los datos reales del admin logueado
    this.usuario = {
      id: usuario.id,
      dni: usuario.dni,
      nombre: usuario.nombre,
      correo: usuario.correo,
      esAdmin: usuario.esAdmin,
    };
  }

  // Abre el modal de cambio de password
  abrirModalPassword(): void {
    this.cargarUsuarioAdmin();

    this.passwordActual = '';
    this.passwordNueva = '';
    this.passwordConfirmar = '';
    this.errorPassword = this.usuario.correo
      ? ''
      : 'No se pudo identificar el usuario. Vuelve a iniciar sesión.';
    this.mostrarModalPassword = true;
  }

  // Cierra el modal sin guardar
  cerrarModalPassword(): void {
    this.mostrarModalPassword = false;
  }

  // Valida y guarda la nueva password
  guardarNuevaPassword(): void {
    if (this.usuario.id <= 0) {
      this.errorPassword = 'No se pudo identificar el usuario. Vuelve a iniciar sesión.';
      return;
    }

    if (!this.usuario.correo) {
      this.errorPassword = 'No se pudo identificar el usuario. Vuelve a iniciar sesión.';
      return;
    }

    if (!this.passwordActual.trim()) {
      this.errorPassword = 'Introduce tu contraseña actual.';
      return;
    }

    if (!this.passwordNueva.trim() || !this.passwordConfirmar.trim()) {
      this.errorPassword = 'Completa todos los campos de contraseña.';
      return;
    }

    if (this.passwordNueva !== this.passwordConfirmar) {
      this.errorPassword = 'Las contraseñas no coinciden';
      return;
    }

    if (this.passwordNueva.length < 6) {
      this.errorPassword = 'La contraseña debe tener al menos 6 caracteres';
      return;
    }

    const payload = {
      id: this.usuario.id,
      passwordActual: this.passwordActual,
      passwordNueva: this.passwordNueva,
      repetirPasswordNueva: this.passwordConfirmar
    };

    const params = {
      correo: this.usuario.correo,
      password: this.passwordActual
    };

    this.errorPassword = '';

    this.http.patch(
      `${API_INICIO_URL}/modificar-password`,
      payload,
      { params }
    ).subscribe({
      next: () => {
        if (isPlatformBrowser(this.platformId)) {
          localStorage.setItem('passwordSesion', this.passwordNueva.trim());
        }
        this.cerrarModalPassword();
      },
      error: (err: HttpErrorResponse) => {
        this.errorPassword = this.obtenerMensajeErrorPassword(err);
      }
    });
  }

  private obtenerMensajeErrorPassword(err: HttpErrorResponse): string {
    if (typeof err.error === 'string') {
      const texto = err.error.trim();
      if (texto.length > 0) {
        return texto;
      }
    }

    if (err.error && typeof err.error === 'object') {
      const errorObj = err.error as { message?: unknown; detail?: unknown };
      if (typeof errorObj.message === 'string' && errorObj.message.trim().length > 0) {
        return errorObj.message;
      }

      if (typeof errorObj.detail === 'string' && errorObj.detail.trim().length > 0) {
        return errorObj.detail;
      }
    }

    return `No se ha podido cambiar la contraseña (HTTP ${err.status})`;
  }

  abrirModalEliminarCuenta(): void {
    this.cargarUsuarioAdmin();
    this.errorEliminarCuenta = '';
    this.passwordEliminar = '';
    this.mostrarModalEliminarCuenta = true;
  }

  cerrarModalEliminarCuenta(): void {
    this.mostrarModalEliminarCuenta = false;
  }

  eliminarCuenta(): void {
    if (!this.usuario.correo) {
      this.errorEliminarCuenta = 'No se pudo identificar el usuario. Vuelve a iniciar sesión.';
      return;
    }

    if (!this.passwordEliminar.trim()) {
      this.errorEliminarCuenta = 'Introduce tu contraseña para confirmar.';
      return;
    }

    this.errorEliminarCuenta = '';

    this.http.delete(`${API_INICIO_URL}/eliminar-cuenta`, {
      params: {
        correo: this.usuario.correo,
        password: this.passwordEliminar,
        idUsuario: String(this.usuario.id)
      }
    }).subscribe({
      next: () => {
        this.cerrarModalEliminarCuenta();
        this.authService.cerrarSesion();
        this.router.navigate(['/']);
      },
      error: (err: HttpErrorResponse) => {
        this.errorEliminarCuenta =
          this.obtenerMensajeErrorPassword(err) ||
          'No se pudo eliminar la cuenta';
      }
    });
  }

  
  // Navega a crear nuevo admin
  irCrearAdmin(): void {
    this.router.navigate(['/crear-admin']);
  }

  // Navega a ver usuarios
  irVerUsuarios(): void {
    this.router.navigate(['/ver-usuarios']);
  }

  // Vuelve al home del admin
  irHome(): void {
    this.router.navigate(['/home-admin']);
  }

  // Cierra la sesion y vuelve al inicio
  cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.router.navigate(['/']);
  }

}