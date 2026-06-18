import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';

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
        this.http.post("http://localhost:8080/inicio/registro", payload).subscribe({
            next: () => {
                this.cargando = false;
                this.router.navigate(['/login']);
            },
            error: (err: HttpErrorResponse) => {
                this.cargando = false;
                this.error = this.obtenerMensajeError(err);
                console.error('Error en el registro:', err);
            }
        });
    }

    volverInicio(): void {
        this.router.navigate(['/']);
    }

    private obtenerMensajeError(err: HttpErrorResponse): string {
        if (typeof err.error === 'string' && err.error.trim().length > 0) {
            return err.error;
        }

        if (err.error && typeof err.error === 'object' && 'message' in err.error) {
            const message = (err.error as { message?: unknown }).message;
            if (typeof message === 'string' && message.trim().length > 0) {
                return message;
            }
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