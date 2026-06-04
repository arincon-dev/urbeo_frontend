import { ChangeDetectorRef, Component, PLATFORM_ID, inject } from '@angular/core';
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
    private readonly changeDetectorRef = inject(ChangeDetectorRef);

    iniciarSesion(): void {
        this.error = '';
        this.cargando = true;
        const payload = {
            correo: this.correo,
            password: this.password
        };
        this.http.post<{id: number; dni: string; nombre: string; correo: string; esAdmin?: boolean}>("http://localhost:8080/inicio/iniciar-sesion", payload).subscribe({
            next: (usuario) => {
                this.cargando = false;
                if (isPlatformBrowser(this.platformId)) {
                    const usuarioSesion = {
                        id: usuario?.id ?? 0,
                        dni: usuario?.dni ?? '',
                        nombre: usuario?.nombre ?? '',
                        correo: usuario?.correo || this.correo,
                        esAdmin: usuario?.esAdmin === true,
                    };

                    localStorage.setItem('usuarioSesion', JSON.stringify(usuarioSesion));
                }//añadir que si es admin navegue al home admin
                this.changeDetectorRef.detectChanges();
                this.router.navigate([usuario?.esAdmin ? '/home-admin' : '/home']);
            },
            error: (err: HttpErrorResponse) => {
                this.cargando = false;
                this.error = this.obtenerMensajeError(err);
                this.changeDetectorRef.detectChanges();

                console.error('Error en el inicio de sesion', err)
            }
        });
    }

    private obtenerMensajeError(err: HttpErrorResponse): string {
        if (err.status === 400 || err.status === 401) {
            return 'Credenciales incorrectas. Inténtalo de nuevo.';
        }

        if (typeof err.error === 'string' && err.error.trim().length > 0) {
            return err.error;
        }

        if (err.error && typeof err.error === 'object') {
            const message = (err.error as { message?: unknown; detail?: unknown }).message;
            if (typeof message === 'string' && message.trim().length > 0) {
                return message;
            }

            const detail = (err.error as { message?: unknown; detail?: unknown }).detail;
            if (typeof detail === 'string' && detail.trim().length > 0) {
                return detail;
            }
        }

        return 'No se pudo iniciar sesion. Intentalo de nuevo.';
    }

    irHome(): void {
        this.router.navigate(['/home']);
    }
    volverInicio(): void {
        this.router.navigate(['/']);
    }
}

