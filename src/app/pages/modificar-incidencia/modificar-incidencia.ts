import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { forkJoin } from 'rxjs';
import { RegistroIncidenciaService } from '../../services/registro.incidencia.service';
import { CategoriaDTO, EstadoDTO, IncidenciaDTO, IncidenciaRegistroDTO } from '../../models/incidencia.models';
import { FormsModule } from '@angular/forms';
import { PLATFORM_ID, inject } from '@angular/core';

@Component({
  selector: 'app-modificar-incidencia',
  templateUrl: './modificar-incidencia.html',
  styleUrl: './modificar-incidencia.css',
  imports: [CommonModule, FormsModule]
})

export class ModificarIncidenciaComponent implements OnInit {

  incidencia: IncidenciaDTO | null = null;
  estadoActual: IncidenciaRegistroDTO | null = null;
  historial: IncidenciaRegistroDTO[] = [];
  categorias: CategoriaDTO[] = [];
  estados: EstadoDTO[] = [];

  esAdmin: boolean = false;
  idUsuarioActual: number | null = null;
  idIncidencia!: number;
  private readonly platformId = inject(PLATFORM_ID);

  // Variables para edición
  categoriaSeleccionada: number | null = null;
  ubicacionEditada: string = '';
  descripcionEditada: string = '';
  comentarioAdmin: string = '';
  imagenSeleccionada: string | null = null;
  imagenBytes: number[] | null = null;

  cargando = false;
  error = '';
  errorFormulario: string = '';
  enEdicion = false;

  private estadosMap = new Map<number, string>();

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private registroSvc: RegistroIncidenciaService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.idIncidencia = Number(this.route.snapshot.paramMap.get('id'));

    if (!this.idIncidencia) {
      this.error = 'ID inválido';
      return;
    }

    this.obtenerUsuario();
    this.cargarDatos(this.idIncidencia);
  }

  private obtenerUsuario(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const datos = localStorage.getItem('usuarioSesion');
    if (!datos) return;

    const usuario = JSON.parse(datos) as { id?: number; esAdmin?: boolean };
    this.idUsuarioActual = usuario.id ?? null;
    this.esAdmin = usuario.esAdmin === true;
  }

  private cargarDatos(idIncidencia: number): void {
    this.cargando = true;

    forkJoin({
      incidencia: this.registroSvc.obtenerIncidencia(idIncidencia),
      registros: this.registroSvc.obtenerRegistros(idIncidencia),
      categorias: this.registroSvc.listarCategorias(),
      estados: this.registroSvc.listarEstados(),
    }).subscribe({
      next: ({ incidencia, registros, categorias, estados }) => {
        setTimeout(() => {
          this.incidencia = incidencia;
          this.historial = registros;
          this.estadoActual = registros.length ? registros[0] : null;
          this.categorias = categorias;
          this.estados = estados;

          this.estadosMap.clear();
          estados.forEach((estado) => this.estadosMap.set(estado.id, estado.nombre));

          // Inicializar valores editables
          this.categoriaSeleccionada = incidencia.idCategoria;
          this.ubicacionEditada = incidencia.ubicacion;
          this.descripcionEditada = this.estadoActual?.descripcion ?? '';

          this.cargando = false;
          this.cdr.detectChanges();
        }, 0);
      },
      error: () => {
        this.error = 'Error cargando detalle de la incidencia';
        this.cargando = false;
      }
    });
  }

  seleccionarImagen(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      this.imagenSeleccionada = input.files[0].name;

      const reader = new FileReader();
      reader.onload = () => {
        const resultado = reader.result;
        if (typeof resultado === 'string') {
          const base64 = resultado.split(',')[1] ?? '';
          const bytes = atob(base64);
          this.imagenBytes = Array.from(bytes, (char) => char.charCodeAt(0));
        }
      };
      reader.readAsDataURL(input.files[0]);
    }
  }

  guardarCambios(): void {
    // Validaciones
    if (!this.categoriaSeleccionada) {
      this.errorFormulario = 'Selecciona una categoría.';
      return;
    }

    if (!this.ubicacionEditada.trim()) {
      this.errorFormulario = 'La ubicación es obligatoria.';
      return;
    }

    if (!this.descripcionEditada.trim()) {
      this.errorFormulario = 'La descripción es obligatoria.';
      return;
    }

    if (this.esAdmin && !this.comentarioAdmin.trim()) {
      this.errorFormulario = 'Como administrador, debes agregar un comentario.';
      return;
    }

    if (!this.idIncidencia || !this.idUsuarioActual) {
      this.errorFormulario = 'Datos incompletos. Intenta nuevamente.';
      return;
    }

    this.errorFormulario = '';
    this.cargando = true;

    // Primero actualizamos la incidencia
    this.registroSvc.actualizarIncidencia(this.idIncidencia, {
      idCategoria: this.categoriaSeleccionada,
      ubicacion: this.ubicacionEditada.trim(),
    }).subscribe({
      next: () => {
        // Luego creamos un nuevo registro con los cambios
        const nuevoRegistro: IncidenciaRegistroDTO = {
          idIncidencia: this.idIncidencia,
          idUsuario: this.idUsuarioActual!,
          idEstado: this.estadoActual?.idEstado ?? 1,
          descripcion: this.descripcionEditada.trim(),
          imagen: this.imagenBytes,
          comentarioAdmin: this.esAdmin ? this.comentarioAdmin.trim() : null,
        };

        this.registroSvc.crearRegistro(this.idUsuarioActual!, nuevoRegistro).subscribe({
          next: () => {
            this.cargando = false;
            this.router.navigate(['/detalle-incidencia', this.idIncidencia]);
          },
          error: () => {
            this.errorFormulario = 'Error al guardar el registro de cambios.';
            this.cargando = false;
          }
        });
      },
      error: () => {
        this.errorFormulario = 'Error al actualizar la incidencia.';
        this.cargando = false;
      }
    });
  }

  irHome(): void {
    this.router.navigate(['/home']);
  }

  eliminarIncidencia(): void {
    const confirmado = window.confirm('¿Estás seguro de que quieres eliminar la incidencia?');
    if (confirmado) {
      this.registroSvc.eliminarIncidencia(this.idIncidencia).subscribe({
        next: () => {
          this.router.navigate(['/home']);
        },
        error: () => {
          this.error = 'Error al eliminar la incidencia';
        }
      });
    }
  }

  obtenerNombreEstadoLista(idEstado: number): string {
    return this.estadosMap.get(idEstado) ?? `Estado ${idEstado}`;
  }

}