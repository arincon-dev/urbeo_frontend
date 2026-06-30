import { Component, OnInit, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { forkJoin } from 'rxjs';
import { RegistroIncidenciaService } from '../../services/registro.incidencia.service';
import { CategoriaDTO, EstadoDTO, IncidenciaDTO, IncidenciaRegistroDTO } from '../../models/incidencia.models';
import { FormsModule } from '@angular/forms';
import { PLATFORM_ID, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ConfirmarModal } from '../confirmacion-modal/confirmar-modal';

let L: any;

@Component({
  selector: 'app-modificar-incidencia',
  templateUrl: './modificar-incidencia.html',
  styleUrl: './modificar-incidencia.css',
  imports: [CommonModule, FormsModule, ConfirmarModal]
})

export class ModificarIncidenciaComponent implements OnInit, AfterViewInit {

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
  latitud: number | null = null;
  longitud: number | null = null;
  descripcionEditada: string = '';
  comentarioAdmin: string = '';
  imagenSeleccionada: string | null = null;
  imagenBytes: number[] | null = null;
  nuevoEstado: number | null = null;
  map: any;
  marker: any;
  private iconDefault: any;
  private http = inject(HttpClient);

  cargando = false;
  error = '';
  errorFormulario: string = '';
  enEdicion = false;

  private estadosMap = new Map<number, string>();
  mostrarModalBorrar = false;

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

  async ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) return;

    const leaflet = await import('leaflet');
    L = (leaflet as any).default || leaflet;

    setTimeout(() => {
      this.initMap();
      this.map.invalidateSize();
      this.mostrarUbicacionGuardada();
    }, 100);
  }

  private initMap() {
    this.map = L.map('map-ubicacion').setView([37.1773, -3.5986], 13);

    this.iconDefault = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });

    L.Marker.prototype.options.icon = this.iconDefault;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(this.map);

    this.map.on('click', (e: any) => {
      if (this.esAdmin || this.incidenciaEnTramite) return;

      const lat = e.latlng.lat;
      const lng = e.latlng.lng;

      this.latitud = lat;
      this.longitud = lng;

      if (this.marker) {
        this.map.removeLayer(this.marker);
      }
      this.marker = L.marker(e.latlng, { icon: this.iconDefault }).addTo(this.map);

      this.ubicacionEditada = 'Obteniendo dirección...';
      this.cdr.detectChanges();

      this.http.get<any>(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
      ).subscribe({
        next: (data) => {
          this.ubicacionEditada =
            data?.display_name ?? `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
          this.cdr.detectChanges();
        },
        error: () => {
          this.ubicacionEditada = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
          this.cdr.detectChanges();
        }
      });
    });
  }

  private mostrarUbicacionGuardada(): void {
    if (
      !this.map ||
      this.latitud === null ||
      this.longitud === null
    ) {
      return;
    }

    this.map.setView(
      [this.latitud, this.longitud],
      17
    );

    if (this.marker) {
      this.map.removeLayer(this.marker);
    }
    this.marker = L.marker(
      [this.latitud, this.longitud],
      { icon: this.iconDefault }
    ).addTo(this.map);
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
          this.latitud = incidencia.latitud ?? null;
          this.longitud = incidencia.longitud ?? null;
          this.descripcionEditada = this.estadoActual?.descripcion ?? '';
          this.nuevoEstado = this.estadoActual?.idEstado ?? null;

          // Cargar imagen existente del último registro
          if (this.estadoActual?.imagen) {
            this.imagenBytes = this.estadoActual.imagen;
            this.imagenSeleccionada = 'Imagen existente';
          } else if (this.estadoActual?.id) {
            // Si no viene en el listado, intentar cargarla por endpoint
            this.registroSvc.obtenerFotoRegistro(this.estadoActual.id).subscribe({
              next: (bytes) => {
                if (bytes && bytes.length > 0) {
                  this.imagenBytes = Array.from(bytes);
                  this.imagenSeleccionada = 'Imagen existente';
                  this.cdr.detectChanges();
                }
              },
              error: () => { /* Sin imagen, no pasa nada */ }
            });
          }

          this.mostrarUbicacionGuardada();

          if (
            this.map &&
            this.latitud !== null &&
            this.longitud !== null
          ) {
            this.map.setView([this.latitud, this.longitud], 17);

            if (this.marker) {
              this.map.removeLayer(this.marker);
            }
            this.marker = L.marker(
              [this.latitud, this.longitud],
              { icon: this.iconDefault }
            ).addTo(this.map);
          }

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

  get incidenciaEnTramite(): boolean {
    if (!this.estadoActual || this.esAdmin) return false;
    const nombre = (this.estadosMap.get(this.estadoActual.idEstado) ?? '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    return nombre.includes('tramite');
  }

  guardarCambios(): void {
    if (!this.idIncidencia || !this.idUsuarioActual) {
      this.errorFormulario = 'Datos incompletos. Intenta nuevamente.';
      return;
    }

    // Modo solo-comentario: incidencia en trámite, ciudadano no puede modificar
    if (!this.esAdmin && this.incidenciaEnTramite) {
      if (!this.comentarioAdmin.trim()) {
        this.errorFormulario = 'El comentario es obligatorio.';
        return;
      }

      this.errorFormulario = '';
      this.cargando = true;

      const registroComentario: IncidenciaRegistroDTO = {
        idIncidencia: this.idIncidencia,
        idUsuario: this.idUsuarioActual,
        idEstado: this.estadoActual?.idEstado ?? 1,
        descripcion: this.descripcionEditada.trim(),
        imagen: this.imagenBytes,
        comentarioAdmin: this.comentarioAdmin.trim(),
      };

      this.registroSvc.crearRegistro(this.idUsuarioActual, registroComentario).subscribe({
        next: () => {
          this.cargando = false;
          this.router.navigate(['/detalle-incidencia', this.idIncidencia]);
        },
        error: () => {
          this.errorFormulario = 'Error al enviar el comentario.';
          this.cargando = false;
        }
      });
      return;
    }

    // Validaciones para modificación completa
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

    this.errorFormulario = '';
    this.cargando = true;

    // Primero actualizamos la incidencia
    this.registroSvc.actualizarIncidencia(this.idIncidencia, {
      idCategoria: this.categoriaSeleccionada,
      ubicacion: this.ubicacionEditada.trim(),
      latitud: this.latitud ?? undefined,
      longitud: this.longitud ?? undefined,
    }).subscribe({
      next: () => {
        // Luego creamos un nuevo registro con los cambios
        const idEstadoFinal = this.esAdmin && this.nuevoEstado
          ? this.nuevoEstado
          : this.estadoActual?.idEstado ?? 1;

        const nuevoRegistro: IncidenciaRegistroDTO = {
          idIncidencia: this.idIncidencia,
          idUsuario: this.idUsuarioActual!,
          idEstado: idEstadoFinal,
          descripcion: this.descripcionEditada.trim(),
          imagen: this.imagenBytes,
          comentarioAdmin: this.comentarioAdmin.trim() || null,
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

  irDetalle(): void {
    this.router.navigate(['/detalle-incidencia', this.idIncidencia]);
  }

  eliminarIncidencia(): void {
    this.mostrarModalBorrar = true;
  }

  manejarRespuestaModal(confirmado: boolean): void {
    this.mostrarModalBorrar = false;

    if (confirmado && this.estadoActual?.idEstado === 1) {
      this.registroSvc.eliminarIncidencia(this.idIncidencia).subscribe({
        next: () => {
          console.log("Incidencia eliminada");
          this.router.navigate(['/home']);
        },
        error: () => {
          this.error = 'Error al eliminar la incidencia';
        }
      });
    } else {
      console.log("Eliminación cancelada");
    }
  }

  obtenerNombreEstadoLista(idEstado: number): string {
    return this.estadosMap.get(idEstado) ?? `Estado ${idEstado}`;
  }

  obtenerNombreCategoria(id: number | null): string {
    if (!id || !this.categorias?.length) return '';
    return this.categorias.find(c => c.id === id)?.nombre || '';
  }

}