import { ChangeDetectorRef, Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { API_INICIO_URL } from '../../core/constants/api.constants';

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
    private http: HttpClient,
    private changeDetectorRef: ChangeDetectorRef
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

    const passwordAdminActual = this.adminActualPassword.trim();

    if (!passwordAdminActual) {
      this.error = 'Introduce tu contraseña de administrador.';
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
      this.error = 'La contraseña del nuevo admin es obligatoria';
      return;
    }

    if (!this.nuevoAdmin.preguntaSeguridad.trim() || !this.nuevoAdmin.respuestaSeguridad.trim()) {
      this.error = 'La pregunta y respuesta de seguridad son obligatorias';
      return;
    }

    if (this.nuevoAdmin.password !== this.nuevoAdmin.confirmarPassword) {
      this.error = 'Las contraseñas no coinciden';
      return;
    }

    if (this.nuevoAdmin.password.trim().length < 6) {
      this.error = 'La contraseña del nuevo admin debe tener al menos 6 caracteres.';
      return;
    }

    const dniNormalizado = this.nuevoAdmin.dni.trim().toUpperCase();
    const nombreNormalizado = this.nuevoAdmin.nombre.trim();
    const primerApellidoNormalizado = this.nuevoAdmin.primerApellido.trim();
    const segundoApellidoNormalizado = this.nuevoAdmin.segundoApellido.trim();
    const correoNormalizado = this.nuevoAdmin.correo.trim();
    const passwordNormalizado = this.nuevoAdmin.password.trim();
    const preguntaSeguridadNormalizada = this.nuevoAdmin.preguntaSeguridad.trim();
    const respuestaSeguridadNormalizada = this.nuevoAdmin.respuestaSeguridad.trim();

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
      password: passwordAdminActual
    });

    const body = {
      dni: dniNormalizado,
      nombre: nombreNormalizado,
      primerApellido: primerApellidoNormalizado,
      segundoApellido: segundoApellidoNormalizado,
      correo: correoNormalizado,
      estadoCuenta: true,
      esAdmin: true,
      password: passwordNormalizado,
      preguntaSeguridad: preguntaSeguridadNormalizada,
      respuestaSeguridad: respuestaSeguridadNormalizada
    };

    this.cargando = true;

    this.http.post(
      `${API_INICIO_URL}/crear-admin`,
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
        this.changeDetectorRef.detectChanges();
        this.router.navigate(['/home-admin']);
      },
      error: (err: HttpErrorResponse) => {
        this.cargando = false;
        this.changeDetectorRef.detectChanges();
        console.error('Error creando admin', {
          status: err.status,
          statusText: err.statusText,
          url: err.url,
          error: err.error
        });

        if (typeof err.error === 'string' && err.error.trim().length > 0) {
          this.error = err.error;
          this.changeDetectorRef.detectChanges();
          return;
        }

        if (err.error && typeof err.error === 'object') {
          const message = (err.error as { message?: unknown; detail?: unknown; reason?: unknown; title?: unknown }).message;
          if (typeof message === 'string' && message.trim().length > 0) {
            this.error = message;
            this.changeDetectorRef.detectChanges();
            return;
          }

          const detail = (err.error as { message?: unknown; detail?: unknown; reason?: unknown; title?: unknown }).detail;
          if (typeof detail === 'string' && detail.trim().length > 0) {
            this.error = detail;
            this.changeDetectorRef.detectChanges();
            return;
          }

          const reason = (err.error as { message?: unknown; detail?: unknown; reason?: unknown; title?: unknown }).reason;
          if (typeof reason === 'string' && reason.trim().length > 0) {
            this.error = reason;
            this.changeDetectorRef.detectChanges();
            return;
          }

          const title = (err.error as { message?: unknown; detail?: unknown; reason?: unknown; title?: unknown }).title;
          if (typeof title === 'string' && title.trim().length > 0) {
            this.error = title;
            this.changeDetectorRef.detectChanges();
            return;
          }

          const backendError = (err.error as { error?: unknown }).error;
          if (typeof backendError === 'string' && backendError.trim().length > 0) {
            this.error = backendError;
            this.changeDetectorRef.detectChanges();
            return;
          }
        }

        this.error = `No se pudo crear el admin (HTTP ${err.status}).`;
        this.changeDetectorRef.detectChanges();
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

