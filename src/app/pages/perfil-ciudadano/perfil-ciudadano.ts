import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Interfaz que define como es un usuario en el perfil
// Por ahora los datos son de prueba, mas adelante vendran del backend
interface Usuario {
  dni: string;
  nombre: string;
  correo: string;
}

@Component({
  selector: 'app-perfil-ciudadano',
  templateUrl: './perfil-ciudadano.html',
  styleUrl: './perfil-ciudadano.scss',
  imports: [CommonModule, FormsModule]
})
export class PerfilCiudadanoComponent implements OnInit {

  // Datos del usuario que se muestran en la pagina
  // Mas adelante estos datos vienen del backend
  usuario: Usuario = {
    dni: '',
    nombre: '',
    correo: ''
  };

  // Controla si el modal de cambio de password se muestra o no
  // Empieza en false porque el modal comienza oculto
  mostrarModalPassword: boolean = false;

  // Variables enlazadas con los inputs del formulario del modal
  passwordActual: string = '';
  passwordNueva: string = '';
  passwordConfirmar: string = '';

  // Mensaje de error que se muestra si algo falla en el cambio de password
  // Empieza vacio porque no hay ningun error al principio
  errorPassword: string = '';

  constructor(private router: Router) {}

  // Al cargar el componente, cargamos los datos del usuario
  // Por ahora usamos datos de prueba
  ngOnInit(): void {
    // Datos de prueba hasta que conectemos el backend
    this.usuario = {
      dni: '12345678A',
      nombre: 'Ivan Garcia',
      correo: 'ivan@correo.com'
    };
  }

  // Abre el modal de cambio de password
  // Limpia los campos y errores por si el usuario lo habia abierto antes
  abrirModalPassword(): void {
    this.passwordActual = '';
    this.passwordNueva = '';
    this.passwordConfirmar = '';
    this.errorPassword = '';
    this.mostrarModalPassword = true;
  }

  // Cierra el modal sin guardar nada
  cerrarModalPassword(): void {
    this.mostrarModalPassword = false;
  }

  // Se ejecuta cuando el usuario pulsa Guardar en el modal
  guardarNuevaPassword(): void {

    // Comprobamos que la nueva password y la confirmacion coinciden
    // Si no coinciden, mostramos un error y no hacemos nada mas
    if (this.passwordNueva !== this.passwordConfirmar) {
      this.errorPassword = 'Las passwords no coinciden';
      return; // return detiene la ejecucion del metodo aqui
    }

    // Comprobamos que la nueva password tiene al menos 6 caracteres
    if (this.passwordNueva.length < 6) {
      this.errorPassword = 'La password debe tener al menos 6 caracteres';
      return;
    }

    // Si todo es correcto, mostramos un mensaje en consola
    // Aqui mas adelante llamaremos al backend para guardar el cambio
    console.log('Cambiando password...');

    // Cerramos el modal
    this.cerrarModalPassword();
  }

  // Cierra la sesion y redirige al inicio
  cerrarSesion(): void {
    // Aqui mas adelante eliminaremos el token de sesion
    this.router.navigate(['/']);
  }

  // Vuelve al home del ciudadano
  irHome(): void {
    this.router.navigate(['/home']);
  }

  // Elimina la cuenta del usuario
  eliminarCuenta(): void {
    // Pedimos confirmacion antes de hacer algo irreversible
    // confirm() es una funcion del navegador que muestra un dialogo de si/no
    const confirmado = confirm('¿Estas seguro de que quieres eliminar tu cuenta? Esta accion no se puede deshacer.');

    if (confirmado) {
      // Aqui mas adelante llamaremos al backend para eliminar la cuenta
      console.log('Eliminando cuenta...');
      this.router.navigate(['/']);
    }
  }

}