import { Component, OnInit, PLATFORM_ID, inject, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RegistroIncidenciaService } from '../../services/registro.incidencia.service';
import { IncidenciaDTO } from '../../models/incidencia.models';

@Component({
  selector: 'app-historico-incidencias',
  templateUrl: './historico-incidencias.html',
  styleUrl: './historico-incidencias.css',
  standalone: true,
  imports: [CommonModule]
})
export class HistoricoIncidenciasComponent implements OnInit {

  // Ahora usamos directamente el tipo IncidenciaDTO que viene del backend
  incidencias: IncidenciaDTO[] = [];

  cargando: boolean = false;
  error: string = '';

  private readonly change = inject(ChangeDetectorRef);
  
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private readonly registroIncidenciaService = inject(RegistroIncidenciaService);

  ngOnInit(): void {
    this.cargarHistorico();
  }

  private cargarHistorico(): void {
    const idUsuario = this.obtenerUsuarioId();
    if (idUsuario === null) {
      this.error = 'No se pudo identificar el usuario. Vuelve a iniciar sesión.';
      return;
    }

    this.cargando = true;
    this.error = '';

    // Una única petición limpia al backend
    this.registroIncidenciaService.listarIncidenciasPorUsuario(idUsuario).subscribe({
      next: (data: IncidenciaDTO[]) => {
        this.incidencias = data.filter(i => {
          const estado = (i.estado ?? '').toLowerCase();
          return (
          estado.includes('resuelta') ||
          estado.includes('solucionada') ||
          estado.includes('rechazada') ||
          estado.includes('denegada')
          );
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

  obtenerClaseEstado(estado: string | undefined): string {
    if (!estado) return '';    

    const estadoNormalizado = estado.toLowerCase();

    if (estadoNormalizado.includes('resuelta') || estadoNormalizado.includes('solucionada')) {
      return 'estado-resuelta';
    }
    if (estadoNormalizado.includes('rechazada') || estadoNormalizado.includes('denegada')) {
      return 'estado-rechazada';
    }
    return '';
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
  
}