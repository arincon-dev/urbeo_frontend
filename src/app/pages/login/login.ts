import { Component, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';


@Component({
    selector: 'app-login',
    imports: [FormsModule],
    templateUrl: './login.html',
    styleUrl: './login.css'

})
export class LoginComponent {

  correo: string = '';
  password: string = '';

    cargando: boolean = false; // Indica si se esta procesando el inicio
    error: string = ''; // Mensaje de error a mostrar si el registro falla
    constructor(private router: Router, private http: HttpClient) { }

    private readonly platformId = inject(PLATFORM_ID);

    iniciarSesion(): void {
        this.error = '';
        this.cargando = true;
        const payload = {
            correo: this.correo,
            password: this.password
        };
        this.http.post<{id: number; dni: string; nombre: string; correo: string}>("http://localhost:8080/inicio/iniciar-sesion", payload).subscribe({
            next: (usuario) => {
                this.cargando = false;
                if (isPlatformBrowser(this.platformId)) {
                    const usuarioSesion = {
                        id: usuario?.id ?? 0,
                        dni: usuario?.dni ?? '',
                        nombre: usuario?.nombre ?? '',
                        correo: usuario?.correo || this.correo,
                    };

                    localStorage.setItem('usuarioSesion', JSON.stringify(usuarioSesion));
                }//añadir que si es admin navegue al home admin
                this.router.navigate(['/home']);
            },
            error: (err: HttpErrorResponse) => {
                this.cargando = false;
                this.error =
                    err.error?.message ||
                    (typeof err.error === 'string' ? err.error : '') ||
                    'Credenciales incorrectas. Intentalo de nuevo.';

                console.error('Error en el inicio de sesion', err)
            }
        });
    }
    irHome(): void {
        this.router.navigate(['/home']);
    }
    volverInicio(): void {
        this.router.navigate(['/']);
    }
}

