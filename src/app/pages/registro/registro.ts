import { Component } from '@angular/core';
import { Router } from '@angular/router';

// FormsModule es necesario para usar [(ngModel)] en el HTML
// Sin esto, el two-way binding no funciona
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-registro',
    templateUrl: './registro.html',
    styleUrl: './registro.scss',
    // imports es donde declaramos qué módulos extra necesita este componente
    imports: [FormsModule]
})
export class RegistroComponent {

    // Variables enlazadas con los inputs del formulario mediante [(ngModel)]
    // Empiezan vacías y se van rellenando cuando el usuario escribe
    dni: string = '';
    nombre: string = '';
    correo: string = '';
    password: string = '';

    constructor(private router: Router) { }

    // Se ejecuta cuando el usuario envía el formulario
    registrar(): void {
        // Por ahora solo mostramos los datos en consola para comprobar que funciona
        // Aquí más adelante llamaremos al backend
        console.log('Datos del registro:', this.dni, this.nombre, this.correo);

        // Después de registrarse redirigimos al inicio
        this.router.navigate(['/']);
    }

    // Vuelve a la página de inicio sin hacer nada
    volverInicio(): void {
        this.router.navigate(['/']);
    }

}