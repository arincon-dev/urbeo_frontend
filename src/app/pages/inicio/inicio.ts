// Component es el decorador que convierte esta clase en un componente de Angular
import { Component } from '@angular/core';

// Router es el servicio de Angular que nos permite navegar entre páginas por código
import { Router } from '@angular/router';

// El decorador @Component le dice a Angular cómo se llama, qué HTML usa y qué CSS usa
@Component({
    selector: 'app-inicio',       // nombre de la etiqueta HTML del componente
    templateUrl: './inicio.html', // archivo HTML que usa este componente
    styleUrl: './inicio.scss'     // archivo de estilos que usa este componente
})
export class InicioComponent {

    // Inyectamos el Router en el constructor para poder usarlo dentro de la clase
    // Esto se llama "inyección de dependencias": Angular nos da el Router automáticamente
    constructor(private router: Router) { }

    // Navega a la página de registro
    irRegistro(): void {
        this.router.navigate(['/registro']);
    }

    // Navega a la página de login
    irLogin(): void {
        this.router.navigate(['/login']);
    }

}