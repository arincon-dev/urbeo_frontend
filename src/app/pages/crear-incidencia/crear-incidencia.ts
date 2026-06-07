import { Component, OnInit } from '@angular/core';
import { ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { RegistroIncidenciaService } from '../../services/registro.incidencia.service';
import { CategoriaDTO, EstadoDTO } from '../../models/incidencia.models';
import { PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-crear-incidencia',
  templateUrl: './crear-incidencia.html',
  styleUrl: './crear-incidencia.css',
  imports: [CommonModule, FormsModule]
})
export class CrearIncidenciaComponent implements OnInit {

  //Array de categorias para el desplegable
  categorias: CategoriaDTO[] = [];
  estados: EstadoDTO[] = [];

  //Variables campos formulario
  categoriaSeleccionada: number | null = null;
  ubicacion: string = '';
  descripcion: string = '';

  imagenSeleccionada: string | null = null; // Para almacenar la imagen seleccionada
  imagenBytes: number[] | null = null;

  errorFormulario: string = ''; // Mensaje error en el formulario
  cargando: boolean = false;
  private readonly platformId = inject(PLATFORM_ID);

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

        // 🔥 FORZAR REFRESH
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorFormulario = 'No se pudieron cargar categorias y estados.';
        this.cargando = false;

        this.cdr.detectChanges();
      }
    });
  }

  seleccionarImagen(event: Event): void {

    //Obtenemos el elemento input del evento
    //Hacemos un cast a HTMLInputElemnent para que TypeScript sepa que tiene files
    const input = event.target as HTMLInputElement

    //Comprobarmos archivos
    if (input.files && input.files.length > 0) {
      //guardamos el nombre del archivo para modificarlo en html
      this.imagenSeleccionada = input.files[0].name; // Guardamos el nombre de la imagen seleccionada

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

  crearIncidencia(): void {

    if (!this.categoriaSeleccionada) {
      this.errorFormulario = 'Selecciona una categoría.';
      return;
    }

    if (!this.ubicacion.trim()) {
      this.errorFormulario = 'Ubicacion obligatoria.';
      return;
    }

    if (!this.descripcion.trim()) {
      this.errorFormulario = 'Descripcion obligatoria.';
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

    this.registroIncidenciaService.crearIncidencia(idUsuario, {
      idCategoria: this.categoriaSeleccionada,
      ubicacion: this.ubicacion.trim(),
      idEstado: estadoInicial.id,
      descripcion: this.descripcion.trim(),
      imagen: this.imagenBytes,
    }).subscribe({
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
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    const datos = localStorage.getItem('usuarioSesion');
    if (!datos) {
      return null;
    }

    const usuario = JSON.parse(datos) as { id?: number };
    return typeof usuario.id === 'number' ? usuario.id : null;
  }

  private obtenerEstadoInicial(): EstadoDTO | null {
    const estadoPendiente = this.estados.find((estado) => estado.nombre.toLowerCase().includes('pendiente'));
    if (estadoPendiente) {
      return estadoPendiente;
    }

    const estadoEnTramite = this.estados.find((estado) => estado.nombre.toLowerCase().includes('tramite'));
    if (estadoEnTramite) {
      return estadoEnTramite;
    }

    return this.estados.length > 0 ? this.estados[0] : null;
  }

}