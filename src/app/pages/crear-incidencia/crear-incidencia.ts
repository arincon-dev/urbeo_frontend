import { Component, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { RegistroIncidenciaService } from '../../services/registro.incidencia.service'; 
import { CategoriaDTO, EstadoDTO, CreacionIncidenciaDTO } from '../../models/incidencia.models';
import { PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';

let L: any;

@Component({
  selector: 'app-crear-incidencia',
  templateUrl: './crear-incidencia.html',
  styleUrl: './crear-incidencia.css',
  imports: [CommonModule, FormsModule]
})
export class CrearIncidenciaComponent implements OnInit, AfterViewInit {

  categorias: CategoriaDTO[] = [];
  estados: EstadoDTO[] = [];

  categoriaSeleccionada: number | null = null;
  ubicacion: string = ''; 
  latitud: number | null = null;
  longitud: number | null = null;
  descripcion: string = '';

  imagenSeleccionada: string | null = null; 
  fotoArchivo: File | null = null;          

  errorFormulario: string = ''; 
  cargando: boolean = false;
  private readonly platformId = inject(PLATFORM_ID);
  map: any;
  marker: any;
  private http = inject(HttpClient);
  private detector = inject(ChangeDetectorRef);

  constructor(private router: Router, private registroIncidenciaService: RegistroIncidenciaService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.cargando = true;
    forkJoin({
      categorias: this.registroIncidenciaService.listarCategorias(),
      estados: this.registroIncidenciaService.listarEstados(),
    }).subscribe({
      next: ({ categorias, estados }) => {
        this.categorias = categorias;
        this.estados = estados;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorFormulario = 'No se pudieron cargar categorias y estados.';
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }

  async ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) return;
    const leaflet = await import('leaflet');
    L = (leaflet as any).default || leaflet;
    setTimeout(() => {
      this.initMap();
      this.map.invalidateSize();
    }, 100);
  }

  private initMap() {
    this.map = L.map('map-ubicacion').setView([37.1773, -3.5986], 13);
    const iconDefault = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });
    L.Marker.prototype.options.icon = iconDefault;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap' }).addTo(this.map);

    this.map.on('click', (e: any) => {
      const lat = e.latlng.lat;
      const lng = e.latlng.lng;
      this.latitud = lat;
      this.longitud = lng;

      if (this.marker) {
        this.marker.setLatLng(e.latlng);
      } else {
        this.marker = L.marker(e.latlng).addTo(this.map);
      }

      this.ubicacion = 'Obteniendo dirección...';
      this.detector.detectChanges();

      this.http.get<any>(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`).subscribe({
        next: (data) => {
          this.ubicacion = data?.display_name ?? `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
          this.detector.detectChanges();
        },
        error: () => {
          this.ubicacion = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
          this.detector.detectChanges();
        }
      });
    });
  }  

  seleccionarImagen(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const archivo = input.files[0];

      // 1. Validar Tipo
    if (!archivo.type.startsWith('image/')) {
      this.errorFormulario = 'El archivo seleccionado debe ser una imagen (PNG, JPG, JPEG).';
      return;
      }

    // 2. Validar Tamaño (5 MB = 5 * 1024 * 1024 bytes)
    if (archivo.size > 5242880) {
      this.errorFormulario = 'La imagen no puede superar los 5 MB.';
      return;
    }

    this.fotoArchivo = archivo;
    this.imagenSeleccionada = archivo.name;
    this.errorFormulario = ''; // Limpiar errores previos
    }
  }

  crearIncidencia(): void {
    if (!this.categoriaSeleccionada || !this.ubicacion.trim() || this.latitud === null || this.longitud === null || !this.descripcion.trim()) {
      this.errorFormulario = 'Por favor, rellena todos los campos obligatorios del mapa y formulario.';
      return;
    }

    const idUsuario = this.obtenerUsuarioId();
    if (idUsuario === null) {
      this.errorFormulario = 'No se pudo identificar el usuario. Vuelve a iniciar sesion.';
      return;
    }

    const estadoInicial = this.obtenerEstadoInicial();
    if (!estadoInicial) {
      this.errorFormulario = 'No hay estados configurados para crear la incidencia.';
      return;
    }

    this.errorFormulario = '';
    this.cargando = true;

    const formData = new FormData();

    // Estructuramos el objeto igual que tu CreacionIncidenciaDTO de Spring Boot
    const payloadCreacion: CreacionIncidenciaDTO = {
      idUsuarioCreacion: idUsuario,
      idCategoria: this.categoriaSeleccionada,
      ubicacion: this.ubicacion.trim(),
      latitud: this.latitud,
      longitud: this.longitud,
      idEstado: estadoInicial.id,
      descripcion: this.descripcion.trim(),
      imagen: null // Viajará de forma independiente a través del archivo físico adjunto
    };

    // Metemos el JSON serializado como Blob indicando su tipo application/json
    formData.append('datos', new Blob([JSON.stringify(payloadCreacion)], { type: 'application/json' }));

    // Adjuntamos el archivo de la imagen si el usuario seleccionó uno
    if (this.fotoArchivo) {
      formData.append('imagen', this.fotoArchivo, this.fotoArchivo.name);
    }

    // Invocamos el servicio pasándole el FormData completo
    this.registroIncidenciaService.crearIncidenciaConFoto(idUsuario, formData).subscribe({
      next: () => {
        this.cargando = false;
        this.router.navigate(['/home']);
      },
      error: () => {
        this.errorFormulario = 'No se pudo crear la incidencia.';
        this.cargando = false;
      }
    });
  }

  irHome(): void {
    this.router.navigate(['/home']);
  }

  private obtenerUsuarioId(): number | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    const datos = localStorage.getItem('usuarioSesion');
    if (!datos) return null;
    const usuario = JSON.parse(datos) as { id?: number };
    return typeof usuario.id === 'number' ? usuario.id : null;
  }

  private obtenerEstadoInicial(): EstadoDTO | null {
    const estadoPendiente = this.estados.find((estado) => estado.nombre.toLowerCase().includes('pendiente'));
    if (estadoPendiente) return estadoPendiente;
    const estadoEnTramite = this.estados.find((estado) => estado.nombre.toLowerCase().includes('tramite'));
    if (estadoEnTramite) return estadoEnTramite;
    return this.estados.length > 0 ? this.estados[0] : null;
  }
}