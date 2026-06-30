import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { RegistroIncidenciaService } from '../../services/registro.incidencia.service';
import { CategoriaDTO, EstadoDTO, IncidenciaDTO, IncidenciaRegistroDTO } from '../../models/incidencia.models';

// Interfaz para los comentarios de cada incidencia
// Interfaz que define como es una incidencia en la vista del admin
// Incluye el nombre del ciudadano que la creo, que el ciudadano no ve
interface Incidencia {
    id: number;
    categoria: string;
    ubicacion: string;
    descripcion: string;
    estado: string;
    fechaCreacion: string;
    nombreCiudadano: string;
    idEstadoActual: number | null;
}

@Component({
    selector: 'app-home-admin',
    templateUrl: './home-admin.html',
    styleUrls: ['./home-admin.css'],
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
    categorias: CategoriaDTO[] = [];
    estados: EstadoDTO[] = [];

    // Valores de los tres filtros
    // Por defecto mostramos ordenadas por mas reciente
    private readonly estadoInicialPorDefecto = 'pendiente';
    filtroEstado: 'todos' | number = 'todos';
    filtroCategoria: number | null = null;
    filtroOrden: 'reciente' | 'antigua' = 'reciente';


    cargando: boolean = false;
    error: string = '';

    constructor(
        private router: Router,
        private registroIncidenciaService: RegistroIncidenciaService,
        private cdr: ChangeDetectorRef,
    ) { }

    ngOnInit(): void {
        this.cargarCatalogos();
    }

    cargarCatalogos(): void {
        this.cargando = true;
        this.error = '';

        forkJoin({
            categorias: this.registroIncidenciaService.listarCategorias(),
            estados: this.registroIncidenciaService.listarEstados(),
        }).subscribe({
            next: ({ categorias, estados }) => {
                this.categorias = categorias;
                this.estados = estados;

                const idEstadoInicial = this.obtenerIdEstadoPorNombre(this.estadoInicialPorDefecto);
                this.filtroEstado = idEstadoInicial ?? 'todos';

                this.cdr.detectChanges();
                this.aplicarFiltros();
            },
            error: () => {
                this.error = 'No se pudieron cargar los catalogos de incidencias.';
                this.cargando = false;
                this.cdr.detectChanges();
            }
        });
    }

    // Filtra y ordena la lista segun los valores de los tres filtros
    aplicarFiltros(): void {
        this.cargando = true;
        this.error = '';

        const peticiones = this.construirPeticionesFiltro();

        forkJoin(peticiones).subscribe({
            next: (lotes) => {
                const incidenciasUnicas = new Map<number, IncidenciaDTO>();
                lotes.flat().forEach((incidencia) => incidenciasUnicas.set(incidencia.id, incidencia));

                const incidencias = Array.from(incidenciasUnicas.values());

                if (incidencias.length === 0) {
                    this.todasLasIncidencias = [];
                    this.incidenciasFiltradas = [];
                    this.cargando = false;
                    this.cdr.detectChanges();
                    return;
                }

                forkJoin(incidencias.map((incidencia) => this.registroIncidenciaService.obtenerUltimoRegistro(incidencia.id))).subscribe({
                    next: (ultimosRegistros) => {
                        this.todasLasIncidencias = this.mapearIncidencias(incidencias, ultimosRegistros);
                        this.incidenciasFiltradas = this.ordenarIncidencias(this.todasLasIncidencias);
                        this.cargando = false;
                        this.cdr.detectChanges();
                    },
                    error: () => {
                        this.error = 'No se pudieron cargar los estados actuales de las incidencias.';
                        this.cargando = false;
                        this.cdr.detectChanges();
                    }
                });
            },
            error: () => {
                this.error = 'No se pudieron cargar las incidencias.';
                this.cargando = false;
                this.cdr.detectChanges();
            }
        });
    }

    irDetalleIncidencia(id: number): void {
        this.router.navigate(['/detalle-incidencia', id]);
    }

    // Devuelve la clase CSS segun el estado de la incidencia
    obtenerClaseEstado(estado: string): string {
        const estadoNormalizado = estado.toLowerCase();

        if (estadoNormalizado.includes('resuelta') || estadoNormalizado.includes('solucionada')) {
            return 'estado-solucionada';
        }

        if (estadoNormalizado.includes('rechazada') || estadoNormalizado.includes('denegada') || estadoNormalizado.includes('cancelada')) {
            return 'estado-denegada';
        }

        if (estadoNormalizado.includes('trámite')) {
            return 'estado-en-tramite';
        }

        return 'estado-pendiente';
    }

    // Navega al perfil del admin
    irPerfil(): void {
        this.router.navigate(['/perfil-admin']);
    }

    // Alias por compatibilidad con plantillas antiguas
    irPerfilAdmin(): void {
        this.irPerfil();
    }

    private construirPeticionesFiltro() {
        if (this.filtroEstado === 'todos') {
            return [
                this.registroIncidenciaService.listarIncidenciasConFiltros(this.filtroCategoria ?? undefined, undefined, undefined, undefined, true),
                this.registroIncidenciaService.listarIncidenciasConFiltros(this.filtroCategoria ?? undefined, undefined, undefined, undefined, false),
            ];
        }

        const idEstadoSeleccionado = this.obtenerIdEstadoSeleccionado();
        const enTramiteSeleccionado = !this.esEstadoCerrado(idEstadoSeleccionado);

        return [
            this.registroIncidenciaService.listarIncidenciasConFiltros(
                this.filtroCategoria ?? undefined,
                idEstadoSeleccionado ?? undefined,
                undefined,
                undefined,
                enTramiteSeleccionado,
            ),
        ];
    }

    private mapearIncidencias(
        incidencias: IncidenciaDTO[],
        ultimosRegistros: Array<IncidenciaRegistroDTO | null>,
    ): Incidencia[] {
        const categoriasMap = new Map<number, string>();
        this.categorias.forEach((categoria) => categoriasMap.set(categoria.id, categoria.nombre));

        const estadosMap = new Map<number, string>();
        this.estados.forEach((estado) => estadosMap.set(estado.id, estado.nombre));

        return incidencias.map((incidencia, index) => {
            const ultimoRegistro = ultimosRegistros[index];
            return {
                id: incidencia.id,
                categoria: categoriasMap.get(incidencia.idCategoria) ?? 'Sin categoria',
                ubicacion: incidencia.ubicacion,
                descripcion: ultimoRegistro?.descripcion ?? 'Sin descripcion',
                estado: ultimoRegistro ? (estadosMap.get(ultimoRegistro.idEstado) ?? 'Sin estado') : 'Sin estado',
                fechaCreacion: ultimoRegistro?.fecha ?? '',
                nombreCiudadano: `Usuario #${incidencia.idUsuarioCreacion}`,
                idEstadoActual: ultimoRegistro?.idEstado ?? null,
            };
        });
    }

    private ordenarIncidencias(incidencias: Incidencia[]): Incidencia[] {
        const resultado = [...incidencias];
        resultado.sort((a, b) => {
            const fechaA = a.fechaCreacion ? new Date(a.fechaCreacion).getTime() : 0;
            const fechaB = b.fechaCreacion ? new Date(b.fechaCreacion).getTime() : 0;
            return this.filtroOrden === 'reciente' ? fechaB - fechaA : fechaA - fechaB;
        });
        return resultado;
    }

    private obtenerIdEstadoSeleccionado(): number | null {
        if (typeof this.filtroEstado === 'number') {
            return this.filtroEstado;
        }
        return null;
    }

    private obtenerIdEstadoPorNombre(nombre: string): number | null {
        const nombreObjetivo = this.normalizarEstadoNombre(nombre);
        const estado = this.estados.find((item) => this.normalizarEstadoNombre(item.nombre) === nombreObjetivo);
        return estado ? estado.id : null;
    }

    private esEstadoCerrado(idEstado: number | null): boolean {
        if (idEstado == null) {
            return false;
        }

        const estado = this.estados.find((item) => item.id === idEstado);
        if (!estado) {
            return false;
        }

        const nombreNormalizado = this.normalizarEstadoNombre(estado.nombre);
        return nombreNormalizado === 'resuelta' || nombreNormalizado === 'rechazada';
    }

    private normalizarEstadoNombre(nombre: string): string {
        return nombre
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase();
    }

}