import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { API_INICIO_URL } from '../../core/constants/api.constants';

// Interfaz que define como es un usuario en el perfil
// Por ahora los datos son de prueba, mas adelante vendran del backend
interface Usuario {
  id: number;
  dni: string;
  nombre: string;
  correo: string;
}

@Component({
  selector: 'app-perfil-ciudadano',
  templateUrl: './perfil-ciudadano.html',
  styleUrl: './perfil-ciudadano.css',
  imports: [CommonModule, FormsModule]
})
export class PerfilCiudadanoComponent implements OnInit {

  // Datos del usuario que se muestran en la pagina
  // Mas adelante estos datos vienen del backend
  usuario: Usuario = {
    id: 0,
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

  constructor(private router: Router, private http: HttpClient) { }

  private readonly platformId = inject(PLATFORM_ID);

  // Al cargar el componente, cargamos los datos del usuario
  ngOnInit(): void {
    this.cargarUsuarioPersistido();
  }

  private cargarUsuarioPersistido(): void {
    if (isPlatformBrowser(this.platformId)) {
      const datos = localStorage.getItem('usuarioSesion');

      if (datos) {
        const usuarioPersistido = JSON.parse(datos) as Partial<Usuario>;
        this.usuario = {
          id: usuarioPersistido.id ?? 0,
          dni: usuarioPersistido.dni ?? '',
          nombre: usuarioPersistido.nombre ?? '',
          correo: usuarioPersistido.correo ?? '',
        };
      }
    }
  }

  // Abre el modal de cambio de password
  // Limpia los campos y errores por si el usuario lo habia abierto antes
  abrirModalPassword(): void {
    this.cargarUsuarioPersistido();

    this.passwordActual = '';
    this.passwordNueva = '';
    this.passwordConfirmar = '';
    this.errorPassword = this.usuario.correo
      ? ''
      : 'No se pudo identificar el usuario. Vuelve a iniciar sesión.';
    this.mostrarModalPassword = true;
  }

  // Cierra el modal sin guardar nada
  cerrarModalPassword(): void {
    this.mostrarModalPassword = false;
  }

  guardarNuevaPassword(): void {

    if (!this.usuario.correo) {
      this.errorPassword = 'No se pudo identificar el usuario. Vuelve a iniciar sesión.';
      return;
    }

    if (this.passwordNueva !== this.passwordConfirmar) {
      this.errorPassword = 'Las contraseñas no coinciden';
      return;
    }

    if (this.passwordNueva.length < 6) {
      this.errorPassword = 'La contraseña debe tener al menos 6 caracteres';
      return;
    }

    const payload = {
      id: this.usuario.id,
      passwordActual: this.passwordActual,
      passwordNueva: this.passwordNueva,
      repetirPasswordNueva: this.passwordConfirmar
    };

    const params = {
      correo: this.usuario.correo,
      password: this.passwordActual
    };

    this.http.patch(
      `${API_INICIO_URL}/modificar-password`,
      payload,
      { params }
    ).subscribe({

      next: () => {
        if (isPlatformBrowser(this.platformId)) {
          localStorage.setItem('passwordSesion', this.passwordNueva);
        }
        this.cerrarModalPassword();
      },

      error: (err) => {
        // Cubrimos varios formatos posibles en los que el backend puede enviar el error
        // Si el backend devuelve un string directo, lo usamos tal cual
        // Si devuelve un objeto, miramos los campos message, detail o error
        // Si nada tiene texto, mostramos un mensaje genérico para que el usuario siempre vea algo
        this.errorPassword =
          (typeof err?.error === 'string' && err.error.trim().length > 0 ? err.error : null) ||
          err?.error?.message ||
          err?.error?.detail ||
          err?.error?.error ||
          'No se ha podido cambiar la contraseña. Comprueba que la contraseña actual es correcta.';
      }

    });
  }

  // Cierra la sesion y redirige al inicio
  cerrarSesion(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('usuarioSesion');
      localStorage.removeItem('passwordSesion');
    }
    this.router.navigate(['/']);
  }

  // Vuelve al home del ciudadano
  irHome(): void {
    this.router.navigate(['/home']);
  }

  mostrarModalEliminarCuenta: boolean = false;
  password: string = '';
  error: string = '';
  abrirModalEliminarCuenta(): void {
    this.cargarUsuarioPersistido();
    this.error = '';
    this.mostrarModalEliminarCuenta = true;
    this.password = '';
  }
  cerrarModalEliminarCuenta(): void {
    this.mostrarModalEliminarCuenta = false;
  }
  // Elimina la cuenta del usuario
  eliminarCuenta(): void {
    if (!this.usuario.correo) {
      this.error = 'No se pudo identificar el usuario. Vuelve a iniciar sesión.';
      return;
    }

    if (!this.password) {
      this.error = 'Introduce tu contraseña para confirmar.';
      return;
    }

    this.error = '';

    this.http.delete(`${API_INICIO_URL}/eliminar-cuenta`, {
      params: {
        correo: this.usuario.correo,
        password: this.password,
        idUsuario: String(this.usuario.id)
      }
    }).subscribe({
      next: () => {
        this.cerrarModalEliminarCuenta();
        if (isPlatformBrowser(this.platformId)) {
          localStorage.removeItem('usuarioSesion');
          localStorage.removeItem('passwordSesion');
        }
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.error = err?.error?.message || err?.error?.detail || 'No se pudo eliminar la cuenta';
      }
    });



  }
}



