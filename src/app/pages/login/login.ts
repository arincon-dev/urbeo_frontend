import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-login',
    templateUrl: './login.html',
    styleUrl: './login.scss',
    imports: [FormsModule]
})
export class LoginComponent {

    // Variables enlazadas con los inputs del formulario
    correo: string = '';
    password: string = '';

    constructor(private router: Router) { }

    // Se ejecuta cuando el usuario envía el formulario de login
    // Por ahora navega directamente al home, más adelante validará con el backend
    irHome(): void {
        // Aquí más adelante llamaremos al servicio de autenticación
        console.log('Intentando login con:', this.correo);

        // Navegamos al home ciudadano (la ruta la definiremos cuando creemos esa página)
        this.router.navigate(['/home']);
    }

    // Vuelve a la página de inicio
    volverInicio(): void {
        this.router.navigate(['/']);
    }

}