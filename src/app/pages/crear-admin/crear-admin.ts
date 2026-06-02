import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-crear-admin',
  templateUrl: './crear-admin.html',
  styleUrl: './crear-admin.css',
  imports: [CommonModule, FormsModule]
})
export class CrearAdminComponent {

  // Variables enlazadas con los campos del formulario
  dni: string = '';
  nombre: string = '';
  correo: string = '';

  // Mensajes de error y exito del formulario
  errorFormulario: string = '';
  mensajeExito: string = '';

  constructor(
    private router: Router,
    private authService: AuthService
  ) { }

  crearAdmin(): void {

    // Limpiamos mensajes anteriores
    this.errorFormulario = '';
    this.mensajeExito = '';

    // Validamos que todos los campos esten rellenos
    if (!this.dni.trim()) {
      this.errorFormulario = 'El DNI es obligatorio';
      return;
    }

    if (!this.nombre.trim()) {
      this.errorFormulario = 'El nombre es obligatorio';
      return;
    }

    if (!this.correo.trim()) {
      this.errorFormulario = 'El correo es obligatorio';
      return;
    }

    // Validacion basica del formato del DNI
    // 8 numeros seguidos de una letra mayuscula
    const dniRegex = /^\d{8}[A-Z]$/;
    if (!dniRegex.test(this.dni)) {
      this.errorFormulario = 'El DNI debe tener 8 numeros y una letra mayuscula. Ej: 12345678A';
      return;
    }

    // Si todo es correcto mostramos mensaje de exito
    // Aqui mas adelante llamaremos al backend para crear el admin real
    console.log('Creando admin:', { dni: this.dni, nombre: this.nombre, correo: this.correo });
    this.mensajeExito = 'Admin creado correctamente. Se enviara un correo con la password temporal.';

    // Limpiamos el formulario despues de crear el admin
    this.dni = '';
    this.nombre = '';
    this.correo = '';
  }

  irHome(): void {
    this.router.navigate(['/home-admin']);
  }

}