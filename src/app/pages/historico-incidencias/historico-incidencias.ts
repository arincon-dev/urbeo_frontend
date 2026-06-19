import { Component, OnInit, PLATFORM_ID, inject, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RegistroIncidenciaService } from '../../services/registro.incidencia.service';
import { IncidenciaDTO, CategoriaDTO, EstadoDTO } from '../../models/incidencia.models';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-historico-incidencias',
  templateUrl: './historico-incidencias.html',
  styleUrl: './historico-incidencias.css',
  standalone: true,
  imports: [CommonModule]
})
export class HistoricoIncidenciasComponent implements OnInit {

  incidencias: any[] = [];
  categorias: CategoriaDTO[] = [];
  estados: EstadoDTO[] = [];
  cargando: boolean = false;
  error: string = '';

  private readonly change = inject(ChangeDetectorRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private readonly registroIncidenciaService = inject(RegistroIncidenciaService);

  ngOnInit(): void {
    this.cargarDatosIniciales();
  }

  private cargarDatosIniciales(): void {
    const idUsuario = this.obtenerUsuarioId();
    if (idUsuario === null) {
      this.error = 'No se pudo identificar el usuario. Vuelve a iniciar sesión.';
      return;
    }

    this.cargando = true;
    this.error = '';

    // Se cargan en paralelo categorías, estados y el histórico 
    forkJoin({
      listaCategorias: this.registroIncidenciaService.listarCategorias(),
      listaEstados: this.registroIncidenciaService.listarEstados(),
      listaIncidencias: this.registroIncidenciaService.listarIncidenciasPorUsuario(idUsuario)
    }).subscribe({
      next: (resultado) => {
        this.categorias = resultado.listaCategorias;
        this.estados = resultado.listaEstados;

        this.incidencias = resultado.listaIncidencias
          .filter((incidencia: any) => incidencia.esLeida === true)
          .sort((a, b) => this.obtenerTimestamp(b.fechaCreacion) - this.obtenerTimestamp(a.fechaCreacion));

        // Procesamos las incidencias cruzando los IDs numéricos con sus nombres textuales
        this.incidencias.forEach(incidencia => {
          
          // 1. Mapeo de Categoría
          const catEncontrada = this.categorias.find(c => c.id === incidencia.idCategoria);
          incidencia.textoCategoria = catEncontrada ? catEncontrada.nombre : 'General';

          // 2. Mapeo de Estado
          incidencia.textoEstado = 'Cargando...';
          
          this.registroIncidenciaService.obtenerUltimoRegistro(incidencia.id).subscribe({
            next: (registro) => {
              if (registro && registro.idEstado) {
                // Buscamos el nombre del estado utilizando el idEstado (4 o 5)
                const estadoEncontrado = this.estados.find(e => e.id === registro.idEstado);
                incidencia.textoEstado = estadoEncontrado ? estadoEncontrado.nombre : 'Resuelta';
              } else {
                // Si el registro de historial viniera vacío por algún motivo, asumimos Resuelta 
                incidencia.textoEstado = 'Resuelta';
              }
              this.change.detectChanges();
            },
            error: () => {
              incidencia.textoEstado = 'Resuelta';
              this.change.detectChanges();
            }
          });
        });

        this.cargando = false;
        this.change.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.error = 'No se pudo cargar el histórico de incidencias.';
        this.cargando = false;
        this.change.detectChanges();
      }
    });
  }

  irDetalle(idIncidencia: number): void {
    this.router.navigate(['/detalle-incidencia', idIncidencia]);
  }

  irHome(): void {
    this.router.navigate(['/home']);
  }

  private obtenerUsuarioId(): number | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    try {
      const datos = localStorage.getItem('usuarioSesion');
      if (!datos) return null;
      const usuario = JSON.parse(datos) as { id?: number };
      return typeof usuario.id === 'number' ? usuario.id : null;
    } catch {
      return null;
    }
  }

  obtenerClaseEstado(textoEstado: string): string {
    if (!textoEstado) return '';
    const texto = textoEstado.toLowerCase();
    if (texto.includes('resuelta')) return 'estado-resuelta';
    if (texto.includes('rechazada')) return 'estado-rechazada';
    return '';
  }

  private obtenerTimestamp(fecha: string | undefined): number {
    if (!fecha) {
      return 0;
    }

    const timestamp = new Date(fecha).getTime();
    return Number.isNaN(timestamp) ? 0 : timestamp;
  }

}