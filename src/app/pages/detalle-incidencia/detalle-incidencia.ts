import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { RegistroIncidenciaService } from '../../services/registro.incidencia.service';
import { CategoriaDTO, EstadoDTO, IncidenciaDTO, IncidenciaRegistroDTO, UsuarioDTO } from '../../models/incidencia.models';

@Component({
  selector: 'app-detalle-incidencia',
  templateUrl: './detalle-incidencia.html',
  styleUrl: './detalle-incidencia.css',
  imports: [CommonModule]
})

export class DetalleIncidenciaComponent implements OnInit {

  incidencia: IncidenciaDTO | null = null;

  estadoActual: IncidenciaRegistroDTO | null = null;

  historial: IncidenciaRegistroDTO[] = [];

  cargando = false;
  esAdmin = false;
  error = '';
  idIncidencia!: number;
  nombreUsuarioCreacion: string = '';

  categoriaNombre: string = '';
  estadoNombreActual: string = '';
  estadoActualId: number | null = null;
  descripcionActual: string = '';
  private estadosMap = new Map<number, string>();

  constructor(private router: Router, private route: ActivatedRoute, private registroSvc: RegistroIncidenciaService, private cdr: ChangeDetectorRef) {
  }

  ngOnInit(): void {

    const usuarioString = localStorage.getItem('usuarioSesion');

    if (usuarioString) {
      const usuario = JSON.parse(usuarioString);
      this.esAdmin = usuario.esAdmin === true;
    }

    this.idIncidencia = Number(
      this.route.snapshot.paramMap.get('id')
    );

    console.log('ID recibido:', this.idIncidencia);


    if (!this.idIncidencia) {
      this.error = 'ID inválido';
      return;
    }

    this.cargarDatos(this.idIncidencia);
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
        this.incidencia = incidencia;
        this.historial = registros;
        this.estadoActual = registros.length ? registros[0] : null;
        this.estadosMap.clear();
        estados.forEach((estado) => this.estadosMap.set(estado.id, estado.nombre));

        this.categoriaNombre = this.obtenerNombreCategoria(categorias, incidencia.idCategoria);
        this.estadoNombreActual = this.estadoActual
          ? this.obtenerNombreEstado(this.estadoActual.idEstado)
          : 'Sin estado';
        this.estadoActualId = this.estadoActual?.idEstado ?? null;
        this.descripcionActual = this.estadoActual?.descripcion ?? 'Sin descripcion';

        if(incidencia.idUsuarioCreacion) {
          this.registroSvc.obtenerUsuarioPorId(incidencia.idUsuarioCreacion)
            .subscribe(usuario => {
              this.nombreUsuarioCreacion = this.formarNombreUsuario(usuario);
            });
        }
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Error cargando detalle de la incidencia';
        this.cargando = false;
      }
    });
  }

  irHome(): void {
    this.router.navigate([
      this.esAdmin ? '/home-admin' : '/home'
    ]);
  }

  eliminarIncidencia(): void {
    const confirmado: boolean = window.confirm("¿Estás seguro de que quieres eliminar la incidencia?");
    if (confirmado) {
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
    return this.obtenerNombreEstado(idEstado);
  }

  private obtenerNombreCategoria(categorias: CategoriaDTO[], idCategoria: number): string {
    return categorias.find((categoria) => categoria.id === idCategoria)?.nombre ?? 'Sin categoria';
  }

  private obtenerNombreEstado(idEstado: number): string {
    return this.estadosMap.get(idEstado) ?? `Estado ${idEstado}`;
  }

  irModificarIncidencia(): void {
    this.router.navigate(['/modificar-incidencia', this.incidencia!.id]);
  }

  manejarErrorImagen(event: Event): void {
    const target = event.target as HTMLImageElement;
    // Si la imagen da error (404/500), se inyecta un marcador de posición limpio
    target.src = '/assets/city/imagenes/placeholder-incidencia.png';
  }

  private formarNombreUsuario(usuario: UsuarioDTO): string {
    return `${usuario.nombre} ${usuario.primerApellido} ${usuario.segundoApellido ?? ''}`.trim();
  }

}