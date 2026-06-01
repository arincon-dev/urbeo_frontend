import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Interfaz que define como es un usuario en esta lista
interface Usuario {
  id: number;
  nombre: string;
  dni: string;
  correo: string;
  esAdmin: boolean;
  activo: boolean;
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

  constructor(private router: Router) { }

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  // Carga los datos de prueba
  // Mas adelante esto sera una llamada al backend
  cargarUsuarios(): void {
    this.todosLosUsuarios = [
      { id: 1, nombre: 'Ivan', dni: '12345678A', correo: 'ivan@correo.com', esAdmin: false, activo: true },
      { id: 2, nombre: 'Cintia', dni: '87654321B', correo: 'cintia@correo.com', esAdmin: false, activo: true },
      { id: 3, nombre: 'Jose', dni: '11223344C', correo: 'jose@correo.com', esAdmin: true, activo: false },
      { id: 4, nombre: 'Alvaro', dni: '00000000A', correo: 'alvaro@urbeo.com', esAdmin: true, activo: true },
      { id: 5, nombre: 'Rafa', dni: '55667788D', correo: 'rafa@correo.com', esAdmin: false, activo: true },
    ];

    this.aplicarFiltros();
  }

  // Cambia entre ver ciudadanos o admins
  cambiarTipo(tipo: string): void {
    this.filtroTipo = tipo;
    // Volvemos a la primera pagina al cambiar de tipo
    this.paginaActual = 1;
    this.aplicarFiltros();
  }

  // Filtra la lista segun los filtros activos y actualiza la paginacion
  aplicarFiltros(): void {

    let resultado = this.todosLosUsuarios.filter(u => {

      // Filtramos por tipo de usuario
      const esTipoCorrector = this.filtroTipo === 'admin' ? u.esAdmin : !u.esAdmin;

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
    if (usuario.esAdmin && usuario.activo) {
      const adminsActivos = this.todosLosUsuarios.filter(u => u.esAdmin && u.activo);
      if (adminsActivos.length <= 1) {
        alert('No puedes desactivar el ultimo admin del sistema');
        return;
      }
    }

    // Cambiamos el estado
    usuario.activo = !usuario.activo;
    console.log('Estado cambiado:', usuario.nombre, usuario.activo);
    // Aqui mas adelante llamaremos al backend
  }

  // Borra un usuario con confirmacion previa
  borrarUsuario(usuario: Usuario): void {

    // Si es admin comprobamos que no sea el ultimo
    if (usuario.esAdmin) {
      const adminsActivos = this.todosLosUsuarios.filter(u => u.esAdmin && u.activo);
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