import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { forkJoin } from 'rxjs';
import { RegistroIncidenciaService } from '../../services/registro.incidencia.service';
import { CategoriaDTO, EstadoDTO, IncidenciaDTO, IncidenciaRegistroDTO } from '../../models/incidencia.models';
import { PLATFORM_ID, inject } from '@angular/core';

interface Incidencia {
  id: number;
  categoria: string;
  ubicacion: string;
  descripcion: string;
  estado: string;
  fechaCreacion: string;
}

@Component({
  selector: 'app-historico-incidencias',
  templateUrl: './historico-incidencias.html',
  styleUrl: './historico-incidencias.css',
  imports: [CommonModule]
})
export class HistoricoIncidenciasComponent implements OnInit {

  // Lista completa de incidencias del historico
  incidencias: Incidencia[] = [];

  cargando: boolean = false;
  error: string = '';
  private readonly platformId = inject(PLATFORM_ID);

  constructor(private router: Router, private registroIncidenciaService: RegistroIncidenciaService) {}

  ngOnInit(): void {
    this.cargarHistorico();
  }

  private cargarHistorico(): void {
    const idUsuario = this.obtenerUsuarioId();
    if (idUsuario === null) {
      this.error = 'No se pudo identificar el usuario. Vuelve a iniciar sesion.';
      this.incidencias = [];
      return;
    }

    this.cargando = true;
    this.error = '';

    forkJoin({
      categorias: this.registroIncidenciaService.listarCategorias(),
      estados: this.registroIncidenciaService.listarEstados(),
      incidencias: this.registroIncidenciaService.listarIncidenciasPorUsuario(idUsuario, false),
    }).subscribe({
      next: ({ categorias, estados, incidencias }) => {
        if (incidencias.length === 0) {
          this.incidencias = [];
          this.cargando = false;
          return;
        }

        forkJoin(incidencias.map((incidencia) => this.registroIncidenciaService.obtenerUltimoRegistro(incidencia.id))).subscribe({
          next: (ultimosRegistros) => {
            this.incidencias = this.mapearIncidenciasHistorico(incidencias, ultimosRegistros, categorias, estados);
            this.cargando = false;
          },
          error: () => {
            this.error = 'No se pudieron cargar los estados del historico.';
            this.cargando = false;
          }
        });
      },
      error: () => {
        this.error = 'No se pudo cargar el historico de incidencias.';
        this.cargando = false;
      }
    });
  }

  // Devuelve la clase CSS segun el estado de la incidencia
  obtenerClaseEstado(estado: string): string {
    const estadoNormalizado = estado.toLowerCase();

    if (estadoNormalizado.includes('resuelta') || estadoNormalizado.includes('solucionada')) {
      return 'estado-solucionada';
    }

    if (estadoNormalizado.includes('denegada') || estadoNormalizado.includes('cancelada')) {
      return 'estado-denegada';
    }

    if (estadoNormalizado.includes('tramite')) {
      return 'estado-en-tramite';
    }

    return 'estado-pendiente';
  }

  irDetalle(idIncidencia: number): void {
    this.router.navigate(['/detalle-incidencia', idIncidencia]);
  }

  private mapearIncidenciasHistorico(
    incidencias: IncidenciaDTO[],
    ultimosRegistros: Array<IncidenciaRegistroDTO | null>,
    categorias: CategoriaDTO[],
    estados: EstadoDTO[],
  ): Incidencia[] {
    const categoriasMap = new Map<number, string>();
    categorias.forEach((categoria) => categoriasMap.set(categoria.id, categoria.nombre));

    const estadosMap = new Map<number, string>();
    estados.forEach((estado) => estadosMap.set(estado.id, estado.nombre));

    return incidencias.map((incidencia, index) => {
      const ultimoRegistro = ultimosRegistros[index];
      return {
        id: incidencia.id,
        categoria: categoriasMap.get(incidencia.idCategoria) ?? 'Sin categoria',
        ubicacion: incidencia.ubicacion,
        descripcion: ultimoRegistro?.descripcion ?? 'Sin descripcion',
        estado: ultimoRegistro ? (estadosMap.get(ultimoRegistro.idEstado) ?? 'Sin estado') : 'Sin estado',
        fechaCreacion: ultimoRegistro?.fecha ?? '',
      };
    });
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

  // Vuelve al home del ciudadano
  irHome(): void {
    this.router.navigate(['/home']);
  }

}