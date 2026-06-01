import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

// Importamos el servicio de autenticacion
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrl: './login.css',
  imports: [FormsModule, CommonModule]
})
export class LoginComponent {

  correo: string = '';
  password: string = '';

  // Variable para mostrar el mensaje de error en el HTML
  errorLogin: string = '';

  constructor(
    private router: Router,
    private authService: AuthService
  ) { }

  irHome(): void {

    // Limpiamos el error anterior
    this.errorLogin = '';

    // Validamos que los campos no esten vacios
    if (!this.correo.trim() || !this.password.trim()) {
      this.errorLogin = 'Rellena todos los campos';
      return;
    }

    // Usuarios de prueba hasta conectar el backend
    // Cuando el backend este listo esto se sustituye por una llamada a la API
    if (this.correo === 'admin@urbeo.com' && this.password === '123456') {

      // Guardamos el usuario admin en el servicio
      this.authService.guardarSesion({
        id: 1,
        nombre: 'Admin Urbeo',
        correo: 'admin@urbeo.com',
        dni: '00000000A',
        esAdmin: true
      });

      // El admin va a su propio home
      this.router.navigate(['/home-admin']);

    } else if (this.correo === 'ciudadano@urbeo.com' && this.password === '123456') {

      // Guardamos el usuario ciudadano en el servicio
      this.authService.guardarSesion({
        id: 2,
        nombre: 'Ivan Garcia',
        correo: 'ciudadano@urbeo.com',
        dni: '12345678A',
        esAdmin: false
      });

      // El ciudadano va a su home
      this.router.navigate(['/home']);

    } else {
      // Credenciales incorrectas
      this.errorLogin = 'Correo o password incorrectos';
    }
  }

  volverInicio(): void {
    this.router.navigate(['/']);
  }

}