import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { API_INICIO_URL } from '../../core/constants/api.constants';

@Component({
    selector: 'app-registro',
    imports: [FormsModule],
    templateUrl: './registro.html',
    styleUrl: './registro.css',

})
export class RegistroComponent {

    private readonly letrasDni = 'TRWAGMYFPDXBNJZSQVHLCKE';

    // Variables enlazadas con los inputs del formulario mediante [(ngModel)]
    // Empiezan vacías y se van rellenando cuando el usuario escribe
    dni: string = '';
    nombre: string = '';
    primerApellido: string = '';
    segundoApellido: string = '';
    correo: string = '';
    password: string = '';
    repetirPassword: string = '';
    preguntaSeguridad: string = '';
    respuestaSeguridad: string = '';

    cargando: boolean = false; // Indica si se esta procesando el registro
    error: string = ''; // Mensaje de error a mostrar si el registro falla

    constructor(private router: Router, private http: HttpClient) { }

    // Se ejecuta cuando el usuario envía el formulario
    registrar(): void {
        this.error = '';

        const dni = this.dni.trim().toUpperCase();
        const nombre = this.nombre.trim();
        const primerApellido = this.primerApellido.trim();
        const segundoApellido = this.segundoApellido.trim();
        const correo = this.correo.trim();
        const password = this.password.trim();
        const repetirPassword = this.repetirPassword.trim();
        const preguntaSeguridad = this.preguntaSeguridad.trim();
        const respuestaSeguridad = this.respuestaSeguridad.trim();

        if (!dni || !nombre || !primerApellido || !correo || !password || !repetirPassword || !preguntaSeguridad || !respuestaSeguridad) {
            this.error = 'Completa todos los campos obligatorios antes de registrarte.';
            return;
        }

        if (!this.esDniValido(dni)) {
            this.error = 'El DNI no es válido. Debe tener 8 números y la letra de control correcta. Ej: 12345678Z';
            return;
        }

        if (password.length < 6) {
            this.error = 'La contraseña debe tener al menos 6 caracteres.';
            return;
        }
        // Comprobamos que las dos contraseñas coinciden antes de enviar la solicitud al backend
        if (password !== this.repetirPassword.trim()) {
            this.error = 'Las contraseñas no coinciden. Comprueba que has escrito la misma en ambos campos.';
            return;
        }

        if (password !== repetirPassword) {
            this.error = 'Las contraseñas no coinciden. Comprueba que has escrito la misma en ambos campos.';
            return;
        }

        this.cargando = true;

        const payload = {
            dni,
            nombre,
            primerApellido,
            segundoApellido: segundoApellido || null,
            correo,
            password,
            preguntaSeguridad,
            respuestaSeguridad
        };
        this.http.post(`${API_INICIO_URL}/registro`, payload).subscribe({
            next: () => {
                this.cargando = false;
                this.router.navigate(['/login']);
            },
            error: (err: HttpErrorResponse) => {
                this.cargando = false;
                this.error = this.obtenerMensajeError(err);
                console.error('Error en el registro — status:', err.status);
                console.error('Error en el registro — body:', err.error);
            }
        });
    }

    volverInicio(): void {
        this.router.navigate(['/']);
    }

    private obtenerMensajeError(err: HttpErrorResponse): string {
        // Respuesta de texto plano
        if (typeof err.error === 'string' && err.error.trim().length > 0) {
            return err.error;
        }

        if (err.error && typeof err.error === 'object') {
            // Spring Boot validation errors: { errors: [{ defaultMessage: '...' }] }
            const errObj = err.error as Record<string, unknown>;

            if (Array.isArray(errObj['errors']) && errObj['errors'].length > 0) {
                const msgs = (errObj['errors'] as Array<Record<string, unknown>>)
                    .map(e => e['defaultMessage'] ?? e['message'] ?? '')
                    .filter(m => typeof m === 'string' && (m as string).length > 0);
                if (msgs.length > 0) return msgs.join('. ');
            }

            // Spring Boot { message: '...' }
            if (typeof errObj['message'] === 'string' && errObj['message'].trim().length > 0) {
                return errObj['message'];
            }

            // Spring Boot { error: '...' }
            if (typeof errObj['error'] === 'string' && errObj['error'].trim().length > 0) {
                return errObj['error'];
            }
        }

        if (err.status === 409) {
            return 'Ya existe un usuario con ese DNI o correo electrónico.';
        }

        if (err.status === 400) {
            return 'No se pudo registrar el usuario. Revisa los datos y prueba de nuevo.';
        }

        return 'Error al registrar. Por favor, intentalo de nuevo.';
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