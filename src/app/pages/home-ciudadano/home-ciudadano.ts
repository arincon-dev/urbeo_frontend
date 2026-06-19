import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';

// CommonModule es necesario para usar *ngIf y *ngFor en el HTML
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RegistroIncidenciaService } from '../../services/registro.incidencia.service';
import { CategoriaDTO, EstadoDTO } from '../../models/incidencia.models';
import { PLATFORM_ID, inject } from '@angular/core';

// Definimos como es una incidencia con una interfaz
// Una interfaz es como una plantilla que dice que campos tiene un objeto
// Esto nos ayuda a no equivocarnos al escribir los nombres de los campos
interface Incidencia {
  id: number;           // identificador unico de la incidencia
  tipo: string;         // tipo de incidencia (bache, farola rota, etc)
  descripcion: string;  // descripcion breve
  estado: string;       // estado actual (en revision, completada, etc)
  fechaUltima: string;   // fecha del ultimo registro de la incidencia
  esLeida: boolean;       // indica si la incidencia es leida o no
}

@Component({
  selector: 'app-home-ciudadano',
  templateUrl: './home-ciudadano.html',
  styleUrl: './home-ciudadano.css',
  imports: [CommonModule]  // necesario para *ngIf y *ngFor
})

// OnInit es una interfaz de Angular que nos obliga a definir el metodo ngOnInit
// ngOnInit se ejecuta automaticamente cuando el componente termina de cargarse
// Es el lugar correcto para cargar datos, no el constructor
export class HomeCiudadanoComponent implements OnInit {

  // Array que almacena las incidencias del usuario
  // Empieza vacio y se rellena cuando carga la pagina
  incidencias: Incidencia[] = [];
  cargando: boolean = false;
  error: string = '';
  private readonly platformId = inject(PLATFORM_ID);

  constructor(private router: Router, private registroIncidenciaService: RegistroIncidenciaService, private cdr: ChangeDetectorRef) { }

  // Este metodo se ejecuta automaticamente al cargar el componente
  ngOnInit(): void {
    this.cargarIncidencias();
  }

  private cargarIncidencias(): void {
    const idUsuario = this.obtenerUsuarioId();
    if (idUsuario === null) {
      this.error = 'No se pudo identificar el usuario. Vuelve a iniciar sesion.';
      this.incidencias = [];
      return;
    }

    this.cargando = true;
    this.error = '';
    this.cdr.markForCheck();

    forkJoin({
      categorias: this.registroIncidenciaService.listarCategorias(),
      estados: this.registroIncidenciaService.listarEstados(),
      incidencias: this.registroIncidenciaService.listarIncidenciasPorUsuario(idUsuario)
    }).subscribe({
      next: ({ categorias, estados, incidencias }) => {
        
        if (incidencias.length === 0) {
          this.incidencias = [];
          this.cargando = false;
          this.cdr.markForCheck();
          return;
        }

        const registroObservables = incidencias.map((incidencia) => 
          this.registroIncidenciaService.obtenerUltimoRegistro(incidencia.id)
        );

        if (registroObservables.length === 0) {
          this.incidencias = [];
          this.cargando = false;
          this.cdr.markForCheck();
          return;
        }

        forkJoin(registroObservables).subscribe({
          next: (registros) => {
            const estadosMap = this.crearMapaEstados(estados);

            this.incidencias = incidencias.map((incidencia, index) => {
              const ultimoRegistro = registros[index];
              return {
                id: incidencia.id,
                tipo: incidencia.categoria ?? 'Sin categoria',
                descripcion: ultimoRegistro?.descripcion ?? 'Sin descripcion',
                estado: ultimoRegistro ? (estadosMap.get(ultimoRegistro.idEstado) ?? 'Pendiente') : 'Pendiente',
                fechaUltima: ultimoRegistro?.fecha ?? 'Sin fecha',
                esLeida: incidencia.esLeida ?? false,
              };
            }).filter((incidencia) => !incidencia.esLeida)
              .sort((a, b) => this.obtenerTimestamp(b.fechaUltima) - this.obtenerTimestamp(a.fechaUltima));

            console.log('Incidencias procesadas:', this.incidencias.length);
            this.cargando = false;
            this.cdr.markForCheck();
          },
          error: (err) => {
            console.error('Error cargando registros:', err);
            this.error = 'No se pudieron cargar los registros de las incidencias.';
            this.cargando = false;
            this.cdr.markForCheck();
          }
        });
      },
      error: (err) => {
        console.error('Error cargando incidencias:', err);
        this.error = 'No se pudieron cargar tus incidencias.';
        this.cargando = false;
        this.cdr.markForCheck();
      }
    });
  }

  archivarIncidencia(idIncidencia: number):void {
    this.cargando = true;
    this.cdr.markForCheck();

    this.registroIncidenciaService.marcarComoLeida(idIncidencia).subscribe({
      next: () => {
        console.log(`Incidencia ${idIncidencia} marcada como leida.`);
        this.incidencias = this.incidencias.filter(inc => inc.id !== idIncidencia);
        this.cargando = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error(`Error marcando incidencia ${idIncidencia} como leida:`, err);
        this.cargando = false;
        this.cdr.markForCheck();
      }
    });
  }

  private crearMapaEstados(estados: EstadoDTO[]): Map<number, string> {
    const map = new Map<number, string>();
    estados.forEach((estado) => map.set(estado.id, estado.nombre));
    return map;
  }

  private esIncidenciaActiva(estado: string): boolean {
    const estadoNormalizado = estado.trim().toLowerCase();
    return estadoNormalizado !== 'resuelta' && estadoNormalizado !== 'rechazada';
  }

  private obtenerTimestamp(fecha: string | undefined): number {
    if (!fecha) {
      return 0;
    }

    const timestamp = new Date(fecha).getTime();
    return Number.isNaN(timestamp) ? 0 : timestamp;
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

  // Navega a la pagina de perfil del ciudadano
  irPerfil(): void {
    this.router.navigate(['/perfil']);
  }

  // Navega a la pagina de detalle de una incidencia concreta
  // Recibe el id de la incidencia para saber cual mostrar
  irDetalleIncidencia(id: number): void {
    this.router.navigate(['/detalle-incidencia', id]);
  }

  // Navega a la pagina de crear incidencia
  irCrearIncidencia(): void {
    this.router.navigate(['/crear-incidencia']);
  }

  // Navega a la pagina del historico de incidencias
  irHistoricoIncidencias(): void {
    this.router.navigate(['/historico-incidencias']);
  }

}