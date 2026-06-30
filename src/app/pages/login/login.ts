// Importamos herramientas de Angular necesarias para el componente
import { ChangeDetectorRef, Component, PLATFORM_ID, inject } from '@angular/core';

// Permite comprobar si el código se está ejecutando en un navegador
import { isPlatformBrowser } from '@angular/common';

// Necesario para usar formularios con ngModel
import { FormsModule } from '@angular/forms';

// Herramientas para realizar peticiones HTTP y gestionar errores
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

// Permite navegar entre páginas de la aplicación
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { API_INICIO_URL } from '../../core/constants/api.constants';

@Component({
    // Nombre con el que se utilizará este componente en HTML
    selector: 'app-login',

    // Módulos que necesita este componente
    imports: [FormsModule],

    // Archivo HTML asociado al componente
    templateUrl: './login.html',

    // Archivo CSS asociado al componente
    styleUrl: './login.css'
})
export class LoginComponent {

    // Variables enlazadas a los inputs del formulario mediante ngModel
    correo: string = '';
    password: string = '';

    // Indica si se está realizando una petición al servidor
    cargando: boolean = false;

    // Almacena el mensaje de error que se mostrará al usuario
    error: string = '';

    // Angular inyecta automáticamente Router y HttpClient
    constructor(
        private router: Router,
        private http: HttpClient,
        private authService: AuthService
    ) { }

    // Obtiene información sobre la plataforma actual (navegador o servidor)
    private readonly platformId = inject(PLATFORM_ID);

    // Permite forzar una actualización de la vista si fuera necesario
    private readonly changeDetectorRef = inject(ChangeDetectorRef);

    /**
     * Se ejecuta cuando el usuario pulsa el botón de iniciar sesión
     */
    iniciarSesion(): void {

        // Limpiamos cualquier error anterior
        this.error = '';

        // Indicamos que la petición está en curso
        this.cargando = true;

        // Objeto que enviaremos al backend
        const payload = {
            correo: this.correo,
            password: this.password
        };

        // Enviamos una petición POST al backend con las credenciales
        this.http.post<{
            id: number;
            dni: string;
            nombre: string;
            correo: string;
            esAdmin?: boolean;
        }>(
            `${API_INICIO_URL}/iniciar-sesion`,
            payload
        ).subscribe({

            // Se ejecuta cuando el backend responde correctamente
            next: (usuario) => {

                // Ya no estamos cargando
                this.cargando = false;

                // Comprobamos si el usuario es administrador
                const esAdmin = usuario?.esAdmin === true;

                // localStorage sólo existe en el navegador,
                // por eso comprobamos primero la plataforma
                if (isPlatformBrowser(this.platformId)) {

                    // Creamos un objeto con la información del usuario
                    const usuarioSesion = {
                        id: usuario?.id ?? 0,
                        dni: usuario?.dni ?? '',
                        nombre: usuario?.nombre ?? '',
                        correo: usuario?.correo || this.correo,
                        esAdmin,
                    };

                    // Guardamos los datos en localStorage para mantener la sesión
                    localStorage.setItem(
                        'usuarioSesion',
                        JSON.stringify(usuarioSesion)
                    );

                    this.authService.guardarSesion(usuarioSesion);
                    localStorage.setItem('passwordSesion', this.password);
                }

                // Forzamos la actualización de la vista
                this.changeDetectorRef.detectChanges();

                // Si es administrador va a home-admin,
                // si no lo es va al home normal
                this.router.navigate([
                    esAdmin ? '/home-admin' : '/home'
                ]);
            },

            // Se ejecuta si ocurre algún error durante la petición
            error: (err: HttpErrorResponse) => {

                // Dejamos de mostrar el estado de carga
                this.cargando = false;

                // Obtenemos un mensaje amigable para el usuario
                this.error = this.obtenerMensajeError(err);

                // Actualizamos la vista
                this.changeDetectorRef.detectChanges();

                // Mostramos el error completo en la consola para depuración
                console.error('Error en el inicio de sesion', err);
            }
        });
    }

    /**
     * Convierte los errores técnicos del backend
     * en mensajes más fáciles de entender para el usuario.
     */
    private obtenerMensajeError(err: HttpErrorResponse): string {

        // 400 = solicitud incorrecta
        // 401 = usuario no autorizado
        if (err.status === 400 || err.status === 401) {
            return 'Credenciales incorrectas. Inténtalo de nuevo.';
        }

        // Si el backend devuelve directamente un texto
        if (typeof err.error === 'string' && err.error.trim().length > 0) {
            return err.error;
        }

        // Si el backend devuelve un objeto JSON
        if (err.error && typeof err.error === 'object') {

            // Intentamos obtener la propiedad "message"
            const message = (
                err.error as { message?: unknown; detail?: unknown }
            ).message;

            if (typeof message === 'string' && message.trim().length > 0) {
                return message;
            }

            // Si no existe "message", buscamos "detail"
            const detail = (
                err.error as { message?: unknown; detail?: unknown }
            ).detail;

            if (typeof detail === 'string' && detail.trim().length > 0) {
                return detail;
            }
        }

        // Mensaje genérico por defecto
        return 'No se pudo iniciar sesion. Intentalo de nuevo.';
    }

    /**
     * Navega a la página Home
     */
    irHome(): void {
        this.router.navigate(['/home']);
    }

    /**
     * Navega a la página de inicio de la aplicación
     */
    volverInicio(): void {
        this.router.navigate(['/']);
    }

    /**
     * Navega a la página de recuperación de contraseña
     */
    irRecuperarPassword(): void {
        this.router.navigate(['/recuperar-password']);
    }
}

