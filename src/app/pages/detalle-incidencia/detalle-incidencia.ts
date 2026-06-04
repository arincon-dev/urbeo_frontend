import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RegistroIncidenciaService } from '../../services/registro.incidencia.service';
import { HttpClient } from '@angular/common/http';

export interface IncidenciaDTO {
  id: number;
  idUsuarioCreacion: number;
  ubicacion: string;
  idCategoria: number;
}

export interface IncidenciaRegistroDTO {
  id: number;
  idIncidencia: number;
  fecha: string; // viene como string desde Spring
  idUsuario: number;
  idEstado: number;
  descripcion: string;
  imagen: string | null; // byte[] → base64 string
  comentarioAdmin: string | null;
}

@Component({
  selector: 'app-detalle-incidencia',
  templateUrl: './detalle-incidencia.html',
  styleUrl: './detalle-incidencia.css',
  imports: [CommonModule, FormsModule]
})

export class DetalleIncidenciaComponent implements OnInit {

  incidencia!: IncidenciaDTO;

  estadoActual: IncidenciaRegistroDTO | null = null;

  historial: IncidenciaRegistroDTO[] = [];

  cargando = false;
  error = '';
  idIncidencia!: number;

  constructor(private router: Router, private route: ActivatedRoute, private registroSvc: RegistroIncidenciaService, private http: HttpClient) {
  }

  ngOnInit(): void {

    this.idIncidencia = Number(
      this.route.snapshot.paramMap.get('id')
    );

    if (!this.idIncidencia) {
      this.error = 'ID inválido';
      return;
    }

    this.cargarDatos(this.idIncidencia);
  }

  private cargarDatos(idIncidencia: number): void {
    this.cargando = true;

    this.registroSvc.obtenerIncidencia(idIncidencia).subscribe({
      next: (inc) => {
        this.incidencia = inc;
      }, 
      error: () => {
        this.error = 'Error cargando incidencia';
      }
    });

    this.registroSvc.obtenerRegistros(idIncidencia).subscribe({
      next: (regs) => {
        this.historial = regs;

        this.estadoActual = regs.length ? regs[0] : null;

        this.cargando = false;
      },

      error: () => {
        this.error = 'Error cargando registros';
        this.cargando = false;
      }
    });
  }

  irHome(): void {
    this.router.navigate(['/home']);
  }

  eliminarIncidencia(): void {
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