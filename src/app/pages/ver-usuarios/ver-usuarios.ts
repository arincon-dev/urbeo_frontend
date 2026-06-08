import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

// Interfaz que define como es un usuario en esta lista
interface Usuario {
  id: number;
  nombre: string;
  dni: string;
  correo: string;
  esAdmin: boolean;
  estadoCuenta: boolean
}



@Component({
  selector: 'app-ver-usuarios',
  templateUrl: './ver-usuarios.html',
  styleUrl: './ver-usuarios.css',
  imports: [CommonModule, FormsModule]
})
export class VerUsuariosComponent implements OnInit {


  // Lista completa de usuarios
  todosLosUsuarios: Usuario[] = [];

  // Lista filtrada antes de paginar
  usuariosFiltrados: Usuario[] = [];

  // Lista que se muestra en pantalla (solo la pagina actual)
  usuariosPaginados: Usuario[] = [];

  // Filtros
  filtroTipo: string = 'ciudadano';
  filtroDni: string = '';
  filtroNombre: string = '';

  // Paginacion
  paginaActual: number = 1;
  usuariosPorPagina: number = 20;
  totalPaginas: number = 1;

  adminActualCorreo = '';
  adminActualPassword = '';
  mostrarPopupCredenciales = false;
  cargando = false;
  errorCarga = '';
  private contadorSolicitudes = 0;
  constructor(private router: Router, private authService: AuthService, private http: HttpClient) { }

  ngOnInit(): void {
    const usuario = this.authService.getUsuario();
    if (!usuario) {
      this.router.navigate(['/']);
      return;
    }
    if (!usuario.esAdmin) {
      this.router.navigate(['/']);
      return;
    }
    this.adminActualCorreo = usuario.correo;
    this.errorCarga = 'Introduce tu contraseña para cargar usuarios.';
    this.mostrarPopupCredenciales = true;
  }

  confirmarCredenciales(): void {
    this.cargarUsuarios(this.adminActualPassword);
  }

  
  cargarUsuarios(passwordActual?: string): void {
    if (this.cargando) {
      return;
    }

    if (typeof passwordActual === 'string') {
      this.adminActualPassword = passwordActual;
    }

    if (!this.adminActualCorreo.trim() || !this.adminActualPassword.trim()) {
      this.errorCarga = 'Introduce tu contraseña para cargar usuarios.';
      return;
    }
    this.cargando = true;
    this.errorCarga = '';
    const params: { [key: string]: string } = {
      correo: this.adminActualCorreo,
      password: this.adminActualPassword.trim()
    };
    if (this.filtroDni.trim()) {
      params['dni'] = this.filtroDni.trim();
    }
    if (this.filtroNombre.trim()) {
      params['nombre'] = this.filtroNombre.trim();
    }

    const numeroSolicitud = ++this.contadorSolicitudes;
    const esPrimeraSolicitud = numeroSolicitud === 1;

    if (esPrimeraSolicitud) {
      console.log('[ver-usuarios] Primera solicitud - params enviados', params);
    }

    this.http.get<Usuario[] | { data: Usuario[] }>(
      'http://localhost:8080/inicio/usuarios',
      { params, observe: 'response' }).subscribe({
        next: (response) => {
          if (esPrimeraSolicitud) {
            console.log('[ver-usuarios] Primera solicitud - status', response.status);
            console.log('[ver-usuarios] Primera solicitud - body', response.body);
          }

          const respuesta = response.body;
          const usuariosCrudos = Array.isArray(respuesta)
            ? respuesta
            : respuesta && Array.isArray(respuesta.data)
              ? respuesta.data
              : [];

          this.todosLosUsuarios = usuariosCrudos.map((usuario) => {
            return {
            id: usuario.id ?? 0,
            nombre: usuario.nombre ?? '',
            dni: usuario.dni ?? '',
            correo: usuario.correo ?? '',
            esAdmin: usuario.esAdmin === true,
            estadoCuenta: usuario.estadoCuenta === true
            };
          });
          this.mostrarPopupCredenciales = false;
          this.aplicarFiltros();
          this.cargando = false;

        },
        error: (err: HttpErrorResponse) => {
          if (esPrimeraSolicitud) {
            console.error('[ver-usuarios] Primera solicitud - error status', err.status);
            console.error('[ver-usuarios] Primera solicitud - error body', err.error);
            console.error('[ver-usuarios] Primera solicitud - error message', err.message);
          }

          this.cargando = false;
          this.errorCarga =
            err?.error?.message ||
            err?.error?.detail ||
            'No se pudieron cargar los usuarios.';

        }
      });



   
  }

  // Cambia entre ver ciudadanos o admins
  cambiarTipo(tipo: string): void {
    if (this.filtroTipo === tipo) {
      return;
    }

    this.filtroTipo = tipo;
    // Volvemos a la primera pagina al cambiar de tipo
    this.paginaActual = 1;
    this.aplicarFiltros();
  }

  onFiltroInput(campo: 'dni' | 'nombre', valor: string): void {
    if (campo === 'dni') {
      this.filtroDni = valor;
    } else {
      this.filtroNombre = valor;
    }

    this.paginaActual = 1;
    this.cargarUsuarios();
  }

  // Filtra la lista segun los filtros activos y actualiza la paginacion
  aplicarFiltros(): void {

    let resultado = this.todosLosUsuarios.filter(u => {

      // Filtramos por tipo de usuario
      const esTipoCorrector =
        this.filtroTipo === 'admin'
          ? u.esAdmin
          : this.filtroTipo === 'ciudadano'
            ? !u.esAdmin
            : true;

      // Filtramos por DNI si hay texto escrito
      // toLowerCase hace la busqueda insensible a mayusculas
      const coincideDni = this.filtroDni
        ? u.dni.toLowerCase().includes(this.filtroDni.toLowerCase())
        : true;

      // Filtramos por nombre si hay texto escrito
      const coincideNombre = this.filtroNombre
        ? u.nombre.toLowerCase().includes(this.filtroNombre.toLowerCase())
        : true;

      // El usuario aparece solo si cumple los tres filtros
      return esTipoCorrector && coincideDni && coincideNombre;
    });

    this.usuariosFiltrados = resultado;

    // Calculamos el total de paginas
    // Math.ceil redondea hacia arriba: 21 usuarios / 20 por pagina = 2 paginas
    this.totalPaginas = Math.ceil(resultado.length / this.usuariosPorPagina);

    // Si la pagina actual es mayor que el total nos vamos a la ultima
    if (this.paginaActual > this.totalPaginas) {
      this.paginaActual = 1;
    }

    this.paginar();
  }

  // Extrae los usuarios de la pagina actual
  paginar(): void {
    // Calculamos desde que indice empezamos
    const inicio = (this.paginaActual - 1) * this.usuariosPorPagina;
    // Calculamos hasta que indice llegamos
    const fin = inicio + this.usuariosPorPagina;
    // slice extrae una parte del array entre dos indices
    this.usuariosPaginados = this.usuariosFiltrados.slice(inicio, fin);
  }

  // Cambia a la pagina indicada
  cambiarPagina(pagina: number): void {
    this.paginaActual = pagina;
    this.paginar();
  }

  // Activa o desactiva un usuario
  toggleEstado(usuario: Usuario): void {

    // Si es admin comprobamos que no sea el ultimo antes de desactivar
    if (usuario.esAdmin && usuario.estadoCuenta) {
      const adminsActivos = this.todosLosUsuarios.filter(u => u.esAdmin && u.estadoCuenta);
      if (adminsActivos.length <= 1) {
        alert('No puedes desactivar el ultimo admin del sistema');
        return;
      }
    }

    // Cambiamos el estado
    usuario.estadoCuenta = !usuario.estadoCuenta;
    console.log('Estado cambiado:', usuario.nombre, usuario.estadoCuenta);
    // Aqui mas adelante llamaremos al backend
  }

  // Borra un usuario con confirmacion previa
  borrarUsuario(usuario: Usuario): void {

    // Si es admin comprobamos que no sea el ultimo
    if (usuario.esAdmin) {
      const adminsActivos = this.todosLosUsuarios.filter(u => u.esAdmin && u.estadoCuenta);
      if (adminsActivos.length <= 1) {
        alert('No puedes borrar el ultimo admin del sistema');
        return;
      }
    }

    const confirmado = confirm(`¿Estas seguro de que quieres borrar a ${usuario.nombre}?`);

    if (confirmado) {
      // Eliminamos el usuario del array local
      // filter devuelve un nuevo array sin el usuario borrado
      this.todosLosUsuarios = this.todosLosUsuarios.filter(u => u.id !== usuario.id);
      console.log('Usuario borrado:', usuario.nombre);
      // Aqui mas adelante llamaremos al backend
      this.aplicarFiltros();
    }
  }

  // Vuelve al home del admin
  irHome(): void {
    this.router.navigate(['/home-admin']);
  }

}