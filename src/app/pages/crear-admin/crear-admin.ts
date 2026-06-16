import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
@Component({
  selector: 'app-crear-admin',
  templateUrl: './crear-admin.html',
  styleUrl: './crear-admin.css',
  imports: [CommonModule, FormsModule]
})
export class CrearAdminComponent {
  private readonly letrasDni = 'TRWAGMYFPDXBNJZSQVHLCKE';

  public adminActualCorreo = '';
  public adminActualPassword = '';
  public nuevoAdmin = {
    dni: '',
    nombre: '',
    primerApellido: '',
    segundoApellido: '',
    correo: '',
    password: '',
    confirmarPassword: '',
    preguntaSeguridad: '',
    respuestaSeguridad: ''
  };

  cargando = false;
  error = '';
  exito = '';

  constructor(
    private router: Router,
    private authService: AuthService,
    private http: HttpClient
  ) {
    const usuario = this.authService.getUsuario();
    if (usuario?.esAdmin) {
      this.adminActualCorreo = usuario.correo;
    }
  }

  crearAdmin(): void {
    if (this.cargando) {
      return;
    }

    this.error = '';
    this.exito = '';

    if (!this.adminActualPassword.trim()) {
      this.error = 'Introduce tu password de administrador.';
      return;
    }

    if (!this.nuevoAdmin.dni.trim()) {
      this.error = 'El DNI es obligatorio';
      return;
    }

    if (!this.nuevoAdmin.nombre.trim()) {
      this.error = 'El nombre es obligatorio';
      return;
    }

    if (!this.nuevoAdmin.primerApellido.trim()) {
      this.error = 'El primer apellido es obligatorio';
      return;
    }

    if (!this.nuevoAdmin.segundoApellido.trim()) {
      this.error = 'El segundo apellido es obligatorio';
      return;
    }

    if (!this.nuevoAdmin.correo.trim()) {
      this.error = 'El correo es obligatorio';
      return;
    }

    if (!this.nuevoAdmin.password.trim() || !this.nuevoAdmin.confirmarPassword.trim()) {
      this.error = 'La password del nuevo admin es obligatoria';
      return;
    }

    if (!this.nuevoAdmin.preguntaSeguridad.trim() || !this.nuevoAdmin.respuestaSeguridad.trim()) {
      this.error = 'La pregunta y respuesta de seguridad son obligatorias';
      return;
    }

    if (this.nuevoAdmin.password !== this.nuevoAdmin.confirmarPassword) {
      this.error = 'Las passwords no coinciden';
      return;
    }

    const dniNormalizado = this.nuevoAdmin.dni.trim().toUpperCase();
    if (!this.esDniValido(dniNormalizado)) {
      this.error = 'El DNI no es valido. Debe tener 8 numeros y la letra de control correcta. Ej: 12345678Z';
      return;
    }
    this.nuevoAdmin.dni = dniNormalizado;

    if (!this.adminActualCorreo.trim()) {
  this.error = 'No se pudo obtener el correo del admin logueado.';
  return;
}

const headers = new HttpHeaders({
  correo: this.adminActualCorreo.trim(),
  password: this.adminActualPassword.trim()
});

const body = {
  id: null,
  dni: this.nuevoAdmin.dni,
  nombre: this.nuevoAdmin.nombre,
  primerApellido: this.nuevoAdmin.primerApellido,
  segundoApellido: this.nuevoAdmin.segundoApellido,
  correo: this.nuevoAdmin.correo,
  estadoCuenta: true,
  esAdmin: true,
  password: this.nuevoAdmin.password,
  preguntaSeguridad: this.nuevoAdmin.preguntaSeguridad.trim(),
  respuestaSeguridad: this.nuevoAdmin.respuestaSeguridad.trim()
};

this.cargando = true;

this.http.post(
  'http://localhost:8080/inicio/crear-admin',
  body,
  { headers }
).subscribe({
  next: () => {
    this.exito = 'Admin creado correctamente.';
    this.adminActualPassword = '';
    this.nuevoAdmin = {
      dni: '',
      nombre: '',
      primerApellido: '',
      segundoApellido: '',
      correo: '',
      password: '',
      confirmarPassword: '',
      preguntaSeguridad: '',
      respuestaSeguridad: ''
    };
    this.cargando = false;
    this.router.navigate(['/home-admin']);
  },
  error: (err: HttpErrorResponse) => {
    this.cargando = false;

    if (typeof err.error === 'string' && err.error.trim().length > 0) {
      this.error = err.error;
      return;
    }

    if (err.error && typeof err.error === 'object') {
      const message = (err.error as { message?: unknown; detail?: unknown }).message;
      if (typeof message === 'string' && message.trim().length > 0) {
        this.error = message;
        return;
      }

      const detail = (err.error as { message?: unknown; detail?: unknown }).detail;
      if (typeof detail === 'string' && detail.trim().length > 0) {
        this.error = detail;
        return;
      }
    }

    this.error = `No se pudo crear el admin (HTTP ${err.status}).`;
  }
});

  }

  irHome(): void {
    this.router.navigate(['/home-admin']);
  }

  private esDniValido(dni: string): boolean {
    const dniRegex = /^\d{8}[A-Z]$/;
    if (!dniRegex.test(dni)) {
      return false;
    }

    const numero = Number(dni.slice(0, 8));
    const letra = dni.slice(8);
    const letraEsperada = this.letrasDni[numero % 23];
    return letra === letraEsperada;
  }

}

