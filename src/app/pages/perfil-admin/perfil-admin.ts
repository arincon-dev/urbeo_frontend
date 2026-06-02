import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-perfil-admin',
  templateUrl: './perfil-admin.html',
  styleUrl: './perfil-admin.css',
  imports: [CommonModule, FormsModule]
})
export class PerfilAdminComponent implements OnInit {

  // Datos del admin que se muestran en pantalla
  nombre: string = '';
  correo: string = '';

  // Variables del modal de password
  mostrarModalPassword: boolean = false;
  passwordActual: string = '';
  passwordNueva: string = '';
  passwordConfirmar: string = '';
  errorPassword: string = '';

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    // Leemos los datos del admin desde el servicio de autenticacion
    const usuario = this.authService.getUsuario();

    // Si no hay usuario logueado o no es admin redirigimos al inicio
    if (!usuario || !usuario.esAdmin) {
      this.router.navigate(['/']);
      return;
    }

    // Cargamos los datos reales del admin logueado
    this.nombre = usuario.nombre;
    this.correo = usuario.correo;
  }

  // Abre el modal de cambio de password
  abrirModalPassword(): void {
    this.passwordActual = '';
    this.passwordNueva = '';
    this.passwordConfirmar = '';
    this.errorPassword = '';
    this.mostrarModalPassword = true;
  }

  // Cierra el modal sin guardar
  cerrarModalPassword(): void {
    this.mostrarModalPassword = false;
  }

  // Valida y guarda la nueva password
  guardarNuevaPassword(): void {
    if (this.passwordNueva !== this.passwordConfirmar) {
      this.errorPassword = 'Las passwords no coinciden';
      return;
    }

    if (this.passwordNueva.length < 6) {
      this.errorPassword = 'La password debe tener al menos 6 caracteres';
      return;
    }

    // Aqui mas adelante llamaremos al backend
    console.log('Cambiando password del admin...');
    this.cerrarModalPassword();
  }

  // Navega a crear nuevo admin
  irCrearAdmin(): void {
    this.router.navigate(['/crear-admin']);
  }

  // Navega a ver usuarios
  irVerUsuarios(): void {
    this.router.navigate(['/ver-usuarios']);
  }

  // Vuelve al home del admin
  irHome(): void {
    this.router.navigate(['/home-admin']);
  }

  // Cierra la sesion y vuelve al inicio
  cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.router.navigate(['/']);
  }

}