import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.html',
  styleUrl: './registro.css',
  imports: [FormsModule, CommonModule]
})
export class RegistroComponent {

  dni: string = '';
  nombre: string = '';
  correo: string = '';
  password: string = '';

  // Mensaje de error del formulario
  errorFormulario: string = '';

  constructor(private router: Router) {}

  registrar(): void {

    // Limpiamos el error anterior
    this.errorFormulario = '';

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

    if (!this.password.trim()) {
      this.errorFormulario = 'La password es obligatoria';
      return;
    }

    // Validacion basica del formato del DNI
    const dniRegex = /^\d{8}[A-Z]$/;
    if (!dniRegex.test(this.dni)) {
      this.errorFormulario = 'El DNI debe tener 8 numeros y una letra mayuscula. Ej: 12345678A';
      return;
    }

    // Si todo es correcto mostramos en consola
    // Aqui mas adelante llamaremos al backend
    console.log('Datos del registro:', this.dni, this.nombre, this.correo);

    // Despues de registrarse redirigimos al inicio
    this.router.navigate(['/']);
  }

  volverInicio(): void {
    this.router.navigate(['/']);
  }

}