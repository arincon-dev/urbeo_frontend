import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Comentario {
  texto: string;
  fecha: Date;
}

interface Incidencia {
  id: number;
  categoria: string;
  ubicacion: string;
  descripcion: string;
  estado: string;
  fechaCreacion: Date;
  comentarios: Comentario[];
}

@Component({
  selector: 'app-historico-incidencias',
  templateUrl: './historico-incidencias.html',
  styleUrl: './historico-incidencias.css',
  imports: [CommonModule, FormsModule]
})
export class HistoricoIncidenciasComponent implements OnInit {

  // Lista completa de incidencias del historico
  incidencias: Incidencia[] = [];

  // Incidencia que se esta viendo en el modal en este momento
  // Es null cuando el modal esta cerrado
  incidenciaSeleccionada: Incidencia | null = null;

  // Controla si el modal de detalle esta abierto
  mostrarModalDetalle: boolean = false;

  // Controla si el modal de comentario esta abierto
  // Este modal se abre desde dentro del modal de detalle
  mostrarModalComentario: boolean = false;

  // Texto del nuevo comentario
  nuevoComentario: string = '';

  // Mensaje de error del formulario de comentario
  errorComentario: string = '';

  constructor(private router: Router) {}

  ngOnInit(): void {
    // Datos de prueba con comentarios incluidos
    // Mas adelante vendran del backend
    this.incidencias = [
      {
        id: 1,
        categoria: 'Bache',
        ubicacion: 'Calle Mayor 5',
        descripcion: 'Hay un bache grande en el carril derecho.',
        estado: 'Solucionada',
        fechaCreacion: new Date('2025-04-10'),
        comentarios: [
          { texto: 'Incidencia recibida y en revision.', fecha: new Date('2025-04-11') },
          { texto: 'Bache reparado por el equipo municipal.', fecha: new Date('2025-04-15') }
        ]
      },
      {
        id: 2,
        categoria: 'Farola rota',
        ubicacion: 'Av. Principal 12',
        descripcion: 'La farola lleva tres dias sin funcionar.',
        estado: 'Denegada',
        fechaCreacion: new Date('2025-03-22'),
        comentarios: [
          { texto: 'La farola pertenece a una comunidad privada, no al municipio.', fecha: new Date('2025-03-25') }
        ]
      },
      {
        id: 3,
        categoria: 'Basura',
        ubicacion: 'Plaza Central',
        descripcion: 'Contenedores llenos desde hace dias.',
        estado: 'Solucionada',
        fechaCreacion: new Date('2025-02-15'),
        comentarios: []
      }
    ];
  }

  // Abre el modal de detalle con la incidencia que se ha pulsado
  abrirDetalle(incidencia: Incidencia): void {
    // Guardamos la incidencia seleccionada para mostrarla en el modal
    this.incidenciaSeleccionada = incidencia;
    this.mostrarModalDetalle = true;
  }

  // Cierra el modal de detalle
  cerrarDetalle(): void {
    this.mostrarModalDetalle = false;
    // Limpiamos la incidencia seleccionada al cerrar
    this.incidenciaSeleccionada = null;
  }

  // Abre el modal de comentario desde dentro del modal de detalle
  abrirModalComentario(): void {
    this.nuevoComentario = '';
    this.errorComentario = '';
    this.mostrarModalComentario = true;
  }

  // Cierra el modal de comentario
  cerrarModalComentario(): void {
    this.mostrarModalComentario = false;
  }

  // Guarda el comentario en la incidencia seleccionada
  guardarComentario(): void {
    if (!this.nuevoComentario.trim()) {
      this.errorComentario = 'El comentario no puede estar vacio';
      return;
    }

    // Comprobamos que hay una incidencia seleccionada antes de añadir el comentario
    // El signo ? es el operador de encadenamiento opcional: si incidenciaSeleccionada
    // es null, no ejecuta el push y no da error
    this.incidenciaSeleccionada?.comentarios.push({ 
      texto: this.nuevoComentario,
      fecha: new Date()
    });

    this.cerrarModalComentario();
  }

  // Devuelve la clase CSS segun el estado de la incidencia
  obtenerClaseEstado(estado: string): string {
    switch (estado) {
      case 'Solucionada': return 'estado-solucionada';
      case 'Denegada': return 'estado-denegada';
      case 'En tramite': return 'estado-en-tramite';
      default: return 'estado-pendiente';
    }
  }

  // Vuelve al home del ciudadano
  irHome(): void {
    this.router.navigate(['/home']);
  }

}