import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ConfirmarModal } from '../confirmacion-modal/confirmar-modal';
import { API_INICIO_URL } from '../../core/constants/api.constants';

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
  imports: [CommonModule, FormsModule, ConfirmarModal]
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

  // Credenciales del admin autenticado para operaciones sensibles
  // (listar, activar/desactivar y borrar usuarios).
  adminActualCorreo = '';
  adminActualPassword = '';

  // Controla la visibilidad del modal de confirmación de acceso.
  // Se usa para forzar revalidación antes de operaciones administrativas.
  mostrarPopupCredenciales = false;
  //Controla la visibilidad del modal de confirmación.
  mostrarModalBorrar = false;
  usuarioParaBorrar: Usuario | null = null;
  tituloModal: string = '';
  mensajeModal: string = '';
  textoBotonModal: string = '';
  modalEsAlerta: boolean = false;

  // Estado visual para bloquear acciones repetidas mientras se carga.
  cargando = false;

  // Mensaje de error mostrado en pantalla cuando falla alguna operación.
  errorCarga = '';
  constructor(
    private router: Router,
    private authService: AuthService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    // Protegemos la ruta: solo usuarios autenticados y administradores.
    const usuario = this.authService.getUsuario();
    if (!usuario) {
      this.router.navigate(['/']);
      return;
    }
    if (!usuario.esAdmin) {
      this.router.navigate(['/']);
      return;
    }

    // Guardamos el correo del admin actual y pedimos contraseña
    // para confirmar acceso a la gestión de usuarios.
    this.adminActualCorreo = usuario.correo;
    this.errorCarga = 'Introduce tu contraseña para cargar usuarios.';
    this.mostrarPopupCredenciales = true;
  }

  confirmarCredenciales(): void {
    // Reutilizamos la carga de usuarios como punto único de validación.
    this.cargarUsuarios(this.adminActualPassword);
  }


  cargarUsuarios(passwordActual?: string): void {
    // Evita lanzar peticiones duplicadas al pulsar varias veces.
    if (this.cargando) {
      return;
    }

    if (typeof passwordActual === 'string') {
      this.adminActualPassword = passwordActual;
    }

    // Si faltan credenciales no tiene sentido consultar el backend.
    if (!this.adminActualCorreo.trim() || !this.adminActualPassword.trim()) {
      this.errorCarga = 'Introduce tu contraseña para cargar usuarios.';
      return;
    }

    // Inicializamos estado de carga y limpiamos errores antiguos.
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

    // El backend puede devolver array directo o un objeto con data.
    // Soportamos ambos formatos para evitar errores de integración.
    this.http.get<Usuario[] | { data: Usuario[] }>(
      `${API_INICIO_URL}/usuarios`,
      { params, observe: 'response' }).subscribe({
        next: (response) => {
          try {
            // Limpiamos el estado de carga inmediatamente para evitar quedarse bloqueado
            // si hay cualquier problema posterior de filtrado.
            this.cargando = false;
            this.mostrarPopupCredenciales = false;

            const respuesta = response.body;
            const usuariosCrudos = Array.isArray(respuesta)
              ? respuesta
              : respuesta && Array.isArray(respuesta.data)
                ? respuesta.data
                : [];

            // Normalizamos la respuesta para que el resto de la UI
            // trabaje con un modelo consistente de Usuario.
            this.todosLosUsuarios = usuariosCrudos
              .filter((usuario) => !!usuario && typeof usuario === 'object')
              .filter((usuario) => usuario.correo !== 'contenedor@urbeo.local')
              .map((usuario) => {
                return {
                  id: usuario.id ?? 0,
                  nombre: usuario.nombre ?? '',
                  dni: usuario.dni ?? '',
                  correo: usuario.correo ?? '',
                  esAdmin: usuario.esAdmin === true,
                  estadoCuenta: usuario.estadoCuenta === true
                };
              });

            this.aplicarFiltros();
          } finally {
            // Forzamos refresco por robustez ante callbacks async.
            this.cdr.detectChanges();
          }

        },
        error: (err: HttpErrorResponse) => {
          // Cerramos el estado de carga y mostramos el mejor mensaje posible.
          this.cargando = false;
          this.errorCarga =
            err?.error?.message ||
            err?.error?.detail ||
            'No se pudieron cargar los usuarios.';
          // Garantiza que el modal/screen refleje el nuevo estado.
          this.cdr.detectChanges();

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
    // Actualiza el filtro correspondiente según el input que cambió.
    if (campo === 'dni') {
      this.filtroDni = valor;
    } else {
      this.filtroNombre = valor;
    }

    this.paginaActual = 1;
    this.aplicarFiltros();
  }

  // Filtra la lista segun los filtros activos y actualiza la paginacion
  aplicarFiltros(): void {

    const resultado = this.todosLosUsuarios.filter(u => {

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
    // Solo recalculamos el trozo visible para no reprocesar filtros.
    this.paginaActual = pagina;
    this.paginar();
  }

  // Activa o desactiva la cuenta de un usuario
  toggleEstado(usuario: Usuario): void {

    // Si el usuario es administrador y actualmente está activo,
    // comprobamos que no sea el último administrador del sistema.
    if (usuario.esAdmin && usuario.estadoCuenta) {

      // Obtenemos todos los administradores que siguen activos.
      const adminsActivos = this.todosLosUsuarios.filter(
        u => u.esAdmin && u.estadoCuenta
      );

      // Si sólo queda un administrador activo, no permitimos desactivarlo.
      // Esto evita que el sistema se quede sin ningún admin.
      if (adminsActivos.length <= 1) {
        this.tituloModal = 'Acción no permitida';
        this.mensajeModal = 'No puedes desactivar al último administrador del sistema.';
        this.textoBotonModal = 'Entendido';
        this.modalEsAlerta = true;

        this.mostrarModalBorrar = true;
        this.cdr.detectChanges();
        return;
      }
    }

    // Verificamos que el administrador actual tenga credenciales válidas.
    // trim() elimina espacios al principio y al final.
    if (
      !this.adminActualCorreo.trim() ||
      !this.adminActualPassword.trim()
    ) {

      // Guardamos un mensaje de error para mostrarlo en pantalla.
      this.errorCarga =
        'La sesión de admin no es válida. Vuelve a introducir la contraseña.';

      // Mostramos el popup para volver a introducir credenciales.
      this.mostrarPopupCredenciales = true;

      return; // No continuamos con la operación
    }

    // Invertimos el estado actual del usuario.
    // Si está activo (true) pasará a desactivado (false).
    // Si está desactivado (false) pasará a activo (true).
    const nuevoEstado = !usuario.estadoCuenta;

    // Construimos los parámetros que enviaremos al backend.
    const params: { [key: string]: string } = {

      // Correo del administrador que realiza la acción.
      correo: this.adminActualCorreo,

      // Contraseña del administrador.
      password: this.adminActualPassword.trim(),

      // ID del usuario cuyo estado queremos modificar.
      idUsuario: String(usuario.id),

      // Nuevo estado que queremos asignar.
      estadoCuenta: String(nuevoEstado)
    };

    // Realizamos una petición PUT al backend para actualizar el estado.
    this.http.put<void>(
      `${API_INICIO_URL}/cambiar-estado`,
      null, // No enviamos body, sólo parámetros
      { params, observe: 'response' }
    ).subscribe({

      // Se ejecuta si la operación se realiza correctamente.
      next: () => {
        // Actualización inmutable para asegurar refresco de UI.
        this.todosLosUsuarios = this.todosLosUsuarios.map((u) =>
          u.id === usuario.id ? { ...u, estadoCuenta: nuevoEstado } : u
        );
        // Reaplica filtros y paginación porque pudo cambiar de vista.
        this.aplicarFiltros();
        this.cdr.detectChanges();
      },

      // Se ejecuta si ocurre algún error.
      error: (err: HttpErrorResponse) => {
        // Intentamos mostrar el mensaje que venga del backend.
        // Si no existe, mostramos uno genérico.
        this.errorCarga =
          err?.error?.message ||
          err?.error?.detail ||
          'No se pudo cambiar el estado del usuario.';
      }
    });
  }

  // Borra un usuario con confirmacion previa
  borrarUsuario(usuario: Usuario): void {
    // Requiere credenciales válidas para operación destructiva.
    if (!this.adminActualCorreo.trim() || !this.adminActualPassword.trim()) {
      this.errorCarga =
        'La sesión de admin no es válida. Vuelve a introducir la contraseña.';
      this.mostrarPopupCredenciales = true;
      this.cdr.detectChanges();
      return;
    }

    this.usuarioParaBorrar = usuario;

    this.tituloModal = '¿Eliminar usuario?';
    this.mensajeModal = `¿Estás seguro de que deseas eliminar permanentemente a ${usuario.nombre}? Esta acción no se puede deshacer.`;
    this.textoBotonModal = 'Eliminar';
    this.modalEsAlerta = false;
    this.mostrarModalBorrar = true;
    this.cdr.detectChanges();
  }

  manejarRespuestaModal(confirmado: boolean): void {
    this.mostrarModalBorrar = false;
    if (this.modalEsAlerta) {
      this.usuarioParaBorrar = null;
      return;
    }

    if (confirmado && this.usuarioParaBorrar) {
      const params: { [key: string]: string } = {
        correo: this.adminActualCorreo,
        password: this.adminActualPassword.trim(),
        idUsuario: String(this.usuarioParaBorrar.id)
      };

      this.http.delete<void>(`${API_INICIO_URL}/eliminar-cuenta`, { params, observe: 'response' })
        .subscribe({
          next: () => {
            this.todosLosUsuarios = this.todosLosUsuarios.filter(u => u.id !== this.usuarioParaBorrar?.id);
            this.usuarioParaBorrar = null;
            this.aplicarFiltros();
            this.cdr.detectChanges();
          },
          error: (err: HttpErrorResponse) => {
            const mensajeError = err?.error?.message || err?.error?.detail || 'No se pudo borrar el usuario.';
            this.errorCarga = mensajeError;
            this.tituloModal = 'Error al eliminar';
            this.mensajeModal = mensajeError; 
            this.textoBotonModal = 'Entendido';
            this.modalEsAlerta = true;       
            this.mostrarModalBorrar = true;
            this.cdr.detectChanges();
          }
        });
    } else {
      this.usuarioParaBorrar = null;
    }
  }

  // Vuelve al home del admin
  irHome(): void {
    this.router.navigate(['/home-admin']);
  }

}