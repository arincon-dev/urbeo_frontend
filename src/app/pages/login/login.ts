import { Component } from '@angular/core';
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

    // Variables enlazadas con los inputs del formulario
    correo: string = '';
    password: string = '';

    cargando: boolean = false; // Indica si se esta procesando el inicio
    error: string = ''; // Mensaje de error a mostrar si el registro falla
    constructor(private router: Router, private http: HttpClient) { }

    iniciarSesion():void {
        this.error = '';
        this.cargando = true;
        const payload = {
            correo: this.correo,
            password: this.password
        };
        this.http.post("http://localhost:8080/inicio/iniciar-sesion", payload).subscribe({
            next: () => {
                this.cargando = false;
                this.router.navigate(['/home']);
            },
            error: (err: HttpErrorResponse) => {
                this.cargando = false;
                
                console.error('Error en el inicio de sesion', err)
            }
        });
}
}
    
