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

    // Variables enlazadas con los inputs del formulario mediante [(ngModel)]
    // Empiezan vacías y se van rellenando cuando el usuario escribe
    dni: string = '';
    nombre: string = '';
    primerApellido: string = '';
    segundoApellido: string = '';
    correo: string = '';
    password: string = '';

    cargando: boolean = false; // Indica si se esta procesando el registro
    error: string = ''; // Mensaje de error a mostrar si el registro falla

    constructor(private router: Router, private http: HttpClient) { }

    // Se ejecuta cuando el usuario envía el formulario
    registrar(): void {
        this.error = '';
        this.cargando = true;

        const payload = {
            dni: this.dni,
            nombre: this.nombre,
            primerApellido: this.primerApellido,
            segundoApellido: this.segundoApellido,
            correo: this.correo,
            password: this.password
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
}