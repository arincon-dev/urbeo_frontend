import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { RecuperarPasswordService } from '../../services/recuperar-password.service';
import { passwordsCoincidenValidator } from './recuperar-password.validators';

@Component({
  selector: 'app-recuperar-password',
  imports: [ReactiveFormsModule],
  templateUrl: './recuperar-password.html',
  styleUrl: './recuperar-password.css'
})
export class RecuperarPasswordComponent {

  // Inyección por función para evitar problemas de inicialización con propiedades readonly.
  private readonly formBuilder = inject(FormBuilder);
  private readonly recuperarPasswordService = inject(RecuperarPasswordService);
  private readonly router = inject(Router);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  // Control del wizard de dos pasos y datos contextuales del flujo.
  pasoActual: 1 | 2 = 1;
  preguntaSeguridad: string = '';
  correoRecuperacion: string = '';

  // Estados de UI para feedback al usuario.
  cargando: boolean = false;
  error: string = '';
  success: string = '';

  // Flags para mostrar validaciones incluso antes de que todos los campos se toquen.
  intentoPaso1: boolean = false;
  intentoPaso2: boolean = false;

  // Paso 1: validamos formato de correo antes de consultar backend.
  readonly formPaso1 = this.formBuilder.nonNullable.group({
    correo: ['', [Validators.required, Validators.email]]
  });

  // Paso 2: validamos campos obligatorios y coherencia entre contraseñas.
  readonly formPaso2 = this.formBuilder.nonNullable.group({
    respuesta: ['', Validators.required],
    nuevaPassword: ['', Validators.required],
    repetirPassword: ['', Validators.required]
  }, {
    validators: passwordsCoincidenValidator('nuevaPassword', 'repetirPassword')
  });

  solicitarPreguntaSeguridad(): void {
    // Cada envío reinicia mensajes para no mezclar errores viejos con intentos nuevos.
    this.intentoPaso1 = true;
    this.error = '';
    this.success = '';

    if (this.formPaso1.invalid) {
      this.formPaso1.markAllAsTouched();
      return;
    }

    this.cargando = true;
    const correo = this.formPaso1.controls.correo.value.trim();

    this.recuperarPasswordService.obtenerPreguntaSeguridad(correo).subscribe({
      next: (pregunta) => {
        this.cargando = false;

        if (!pregunta) {
          this.error = 'No se pudo obtener la pregunta de seguridad para ese correo.';
          this.changeDetectorRef.detectChanges();
          return;
        }

        this.correoRecuperacion = correo;
        this.preguntaSeguridad = pregunta;
        this.pasoActual = 2;
        // Forzamos render para evitar que la UI quede congelada en "Consultando...".
        this.changeDetectorRef.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.cargando = false;
        this.error = this.obtenerMensajeError(err);
        this.changeDetectorRef.detectChanges();
      }
    });
  }

  actualizarPassword(): void {
    // En paso 2 verificamos datos antes de enviar para reducir peticiones inválidas.
    this.intentoPaso2 = true;
    this.error = '';
    this.success = '';

    if (this.formPaso2.invalid) {
      this.formPaso2.markAllAsTouched();
      return;
    }

    this.cargando = true;

    const respuestaSeguridad = this.formPaso2.controls.respuesta.value.trim();
    const passwordNueva = this.formPaso2.controls.nuevaPassword.value;
    const repetirPasswordNueva = this.formPaso2.controls.repetirPassword.value;

    const payload = {
      correo: this.correoRecuperacion,
      respuestaSeguridad,
      passwordNueva,
      repetirPasswordNueva
    };

    this.recuperarPasswordService.actualizarPassword(payload).subscribe({
      next: () => {
        this.cargando = false;
        this.changeDetectorRef.detectChanges();
        // Tras recuperar contraseña, llevamos al usuario a login para iniciar sesión.
        this.router.navigate(['/login']);
      },
      error: (err: HttpErrorResponse) => {
        this.cargando = false;
        // En este endpoint el 400 se usa para respuesta de seguridad incorrecta.
        this.error = err.status === 400
          ? 'Respuesta de seguridad incorrecta.'
          : this.obtenerMensajeError(err);
        this.changeDetectorRef.detectChanges();
      }
    });
  }

  volverPaso1(): void {
    this.error = '';
    this.success = '';
    this.pasoActual = 1;
    this.intentoPaso2 = false;
    this.formPaso2.reset();
  }

  irLogin(): void {
    this.router.navigate(['/login']);
  }

  volverInicio(): void {
    this.router.navigate(['/']);
  }

  get passwordsNoCoinciden(): boolean {
    // Exponemos un getter limpio para la plantilla y simplificamos las condiciones en HTML.
    return (this.formPaso2.hasError('passwordsNoCoinciden') &&
      (this.formPaso2.touched || this.intentoPaso2));
  }

  private reiniciarFormulario(): void {
    // Método de utilidad para dejar el componente en estado inicial.
    this.pasoActual = 1;
    this.intentoPaso1 = false;
    this.intentoPaso2 = false;
    this.preguntaSeguridad = '';
    this.correoRecuperacion = '';
    this.formPaso1.reset();
    this.formPaso2.reset();
  }

  private obtenerMensajeError(err: HttpErrorResponse): string {
    // Intentamos interpretar primero el texto real de backend para no perder contexto.
    const textoError = this.extraerTextoError(err.error);

    if (this.esRespuestaSeguridadIncorrecta(textoError)) {
      return 'Respuesta de seguridad incorrecta.';
    }

    if (typeof err.error === 'string' && err.error.trim().length > 0) {
      return err.error;
    }

    if (err.error && typeof err.error === 'object') {
      const message = (err.error as { message?: unknown }).message;
      if (typeof message === 'string' && message.trim().length > 0) {
        return message;
      }
    }

    if (err.status === 400) {
      return 'Los datos de recuperación no son válidos.';
    }

    if (err.status === 404) {
      return 'No existe un usuario con ese correo.';
    }

    return 'No se pudo completar la recuperación de contraseña. Inténtalo de nuevo.';
  }

  private extraerTextoError(error: unknown): string {
    // Normalizamos posibles formatos de error (string u objeto) a una sola cadena.
    if (typeof error === 'string') {
      return error.trim().toLowerCase();
    }

    if (error && typeof error === 'object') {
      const errorObj = error as { message?: unknown; detail?: unknown; error?: unknown };
      const candidatos = [errorObj.message, errorObj.detail, errorObj.error];

      for (const candidato of candidatos) {
        if (typeof candidato === 'string' && candidato.trim().length > 0) {
          return candidato.trim().toLowerCase();
        }
      }
    }

    return '';
  }

  private esRespuestaSeguridadIncorrecta(textoError: string): boolean {
    // Patrones defensivos por si backend devuelve mensajes con redacción variable.
    if (!textoError) {
      return false;
    }

    const patrones = [
      'respuesta de seguridad',
      'respuesta seguridad',
      'security answer',
      'respuesta incorrecta'
    ];

    return patrones.some((patron) => textoError.includes(patron));
  }
}
