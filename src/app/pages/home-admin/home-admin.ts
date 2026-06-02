import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Interfaz para los comentarios de cada incidencia
interface Comentario {
  texto: string;
  fecha: Date;
}

// Interfaz que define como es una incidencia en la vista del admin
// Incluye el nombre del ciudadano que la creo, que el ciudadano no ve
interface Incidencia {
  id: number;
  categoria: string;
  ubicacion: string;
  descripcion: string;
  estado: string;
  fechaCreacion: Date;
  nombreCiudadano: string;
  comentarios: Comentario[];
}

@Component({
  selector: 'app-home-admin',
  templateUrl: './home-admin.html',
  styleUrl: './home-admin.css',
  // CommonModule es necesario para *ngFor, *ngIf y [ngClass]
  // FormsModule es necesario para [(ngModel)]
  imports: [CommonModule, FormsModule]
})
export class HomeAdminComponent implements OnInit {

  // Lista completa de incidencias del municipio
  todasLasIncidencias: Incidencia[] = [];

  // Lista que se muestra en pantalla despues de aplicar los filtros
  incidenciasFiltradas: Incidencia[] = [];

  // Categorias unicas extraidas de las incidencias para el filtro
  categorias: string[] = [];

  // Valores de los tres filtros
  // Por defecto mostramos las que estan en tramite ordenadas por mas reciente
  filtroEstado: string = 'En tramite';
  filtroCategoria: string = '';
  filtroOrden: string = 'reciente';

  // Variables del modal de detalle
  incidenciaSeleccionada: Incidencia | null = null;
  mostrarModalDetalle: boolean = false;
  nuevoEstado: string = '';

  // Variables del modal de comentario
  mostrarModalComentario: boolean = false;
  nuevoComentario: string = '';
  errorComentario: string = '';

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.cargarIncidencias();
  }

  // Carga los datos de prueba
  // Mas adelante esto sera una llamada al backend
  cargarIncidencias(): void {
    this.todasLasIncidencias = [
      {
        id: 1,
        categoria: 'Bache',
        ubicacion: 'Calle Mayor 5',
        descripcion: 'Bache grande en el carril derecho.',
        estado: 'En tramite',
        fechaCreacion: new Date('2025-05-01'),
        nombreCiudadano: 'Ivan Garcia',
        comentarios: []
      },
      {
        id: 2,
        categoria: 'Farola rota',
        ubicacion: 'Av. Principal 12',
        descripcion: 'Farola sin luz desde hace tres dias.',
        estado: 'En tramite',
        fechaCreacion: new Date('2025-05-02'),
        nombreCiudadano: 'Maria Lopez',
        comentarios: []
      },
      {
        id: 3,
        categoria: 'Basura',
        ubicacion: 'Plaza Central',
        descripcion: 'Contenedores desbordados.',
        estado: 'Solucionada',
        fechaCreacion: new Date('2025-04-28'),
        nombreCiudadano: 'Carlos Ruiz',
        comentarios: [
          {
            texto: 'Resuelto por el equipo de limpieza.',
            fecha: new Date('2025-04-30')
          }
        ]
      }
    ];

    // Extraemos las categorias unicas para el desplegable de filtros
    // Set elimina automaticamente los duplicados
    // Array.from convierte el Set de vuelta a un array normal
    this.categorias = Array.from(
      new Set(this.todasLasIncidencias.map(i => i.categoria))
    );

    // Aplicamos los filtros por defecto al cargar la pagina
    this.aplicarFiltros();
  }

  // Filtra y ordena la lista segun los valores de los tres filtros
  aplicarFiltros(): void {

    // Empezamos con todas las incidencias y vamos reduciendo
    let resultado = [...this.todasLasIncidencias];

    // Si hay un estado seleccionado filtramos por ese estado
    if (this.filtroEstado) {
      resultado = resultado.filter(i => i.estado === this.filtroEstado);
    }

    // Si hay una categoria seleccionada filtramos por esa categoria
    if (this.filtroCategoria) {
      resultado = resultado.filter(i => i.categoria === this.filtroCategoria);
    }

    // Ordenamos por fecha segun el filtro de orden
    resultado.sort((a, b) => {
      if (this.filtroOrden === 'reciente') {
        // Restamos timestamps para ordenar de mas nuevo a mas antiguo
        return b.fechaCreacion.getTime() - a.fechaCreacion.getTime();
      } else {
        return a.fechaCreacion.getTime() - b.fechaCreacion.getTime();
      }
    });

    this.incidenciasFiltradas = resultado;
  }

  // Abre el modal de detalle con la incidencia que se ha pulsado
  abrirDetalle(incidencia: Incidencia): void {
    this.incidenciaSeleccionada = incidencia;
    this.nuevoEstado = incidencia.estado;
    this.mostrarModalDetalle = true;
  }

  // Cierra el modal de detalle
  cerrarDetalle(): void {
    this.mostrarModalDetalle = false;
    this.incidenciaSeleccionada = null;
  }

  // Guarda el nuevo estado de la incidencia seleccionada
  guardarCambios(): void {
    if (this.incidenciaSeleccionada) {
      this.incidenciaSeleccionada.estado = this.nuevoEstado;
      console.log('Estado actualizado:', this.nuevoEstado);
      this.cerrarDetalle();
      // Volvemos a filtrar para que la lista refleje el nuevo estado
      this.aplicarFiltros();
    }
  }

  // Abre el modal de comentario
  abrirModalComentario(): void {
    this.nuevoComentario = '';
    this.errorComentario = '';
    this.mostrarModalComentario = true;
  }

  // Cierra el modal de comentario
  cerrarModalComentario(): void {
    this.mostrarModalComentario = false;
  }

  // Guarda el comentario en la incidencia seleccionada
  guardarComentario(): void {
    if (!this.nuevoComentario.trim()) {
      this.errorComentario = 'El comentario no puede estar vacio';
      return;
    }

    this.incidenciaSeleccionada?.comentarios.push({
      texto: this.nuevoComentario,
      fecha: new Date()
    });

    this.cerrarModalComentario();
  }

  // Devuelve la clase CSS segun el estado de la incidencia
  obtenerClaseEstado(estado: string): string {
    switch (estado) {
      case 'Solucionada': return 'estado-solucionada';
      case 'Denegada': return 'estado-denegada';
      case 'En tramite': return 'estado-en-tramite';
      default: return 'estado-pendiente';
    }
  }

  // Navega al perfil del admin
  irPerfil(): void {
    this.router.navigate(['/perfil-admin']);
  }

}