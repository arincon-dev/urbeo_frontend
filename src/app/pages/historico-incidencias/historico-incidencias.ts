import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

// Interfaz que define como es una incidencia en el historico
interface Incidencia {
  id: number;
  categoria: string;
  ubicacion: string;
  estado: string;
  // Date es el tipo de dato de JavaScript para fechas
  fechaCreacion: Date;
}

@Component({
  selector: 'app-historico-incidencias',
  templateUrl: './historico-incidencias.html',
  styleUrl: './historico-incidencias.css',
  imports: [CommonModule]
})
export class HistoricoIncidenciasComponent implements OnInit {

  // Array que contiene las incidencias pasadas del usuario
  incidencias: Incidencia[] = [];

  constructor(private router: Router) {}

  ngOnInit(): void {
    // Datos de prueba ordenados de mas nueva a mas antigua
    // Mas adelante estos datos vendran del backend
    this.incidencias = [
      {
        id: 1,
        categoria: 'Bache',
        ubicacion: 'Calle Mayor 5',
        estado: 'Solucionada',
        // new Date() crea un objeto de fecha con el valor que le pasamos
        fechaCreacion: new Date('2025-04-10')
      },
      {
        id: 2,
        categoria: 'Farola rota',
        ubicacion: 'Av. Principal 12',
        estado: 'Denegada',
        fechaCreacion: new Date('2025-03-22')
      },
      {
        id: 3,
        categoria: 'Basura',
        ubicacion: 'Plaza Central',
        estado: 'Solucionada',
        fechaCreacion: new Date('2025-02-15')
      }
    ];
  }

  // Devuelve el nombre de la clase CSS segun el estado de la incidencia
  // Esto nos permite colorear el estado de forma diferente segun su valor
  // El semaforo que menciona el documento lo haremos con estas clases en el CSS
  obtenerClaseEstado(estado: string): string {
    switch (estado) {
      case 'Solucionada':
        // Verde
        return 'estado-solucionada';
      case 'Denegada':
        // Rojo
        return 'estado-denegada';
      case 'En tramite':
        // Amarillo
        return 'estado-en-tramite';
      default:
        // Gris para estados desconocidos o pendientes
        return 'estado-pendiente';
    }
  }

  // Navega al detalle de una incidencia concreta pasando su id en la URL
  irDetalleIncidencia(id: number): void {
    this.router.navigate(['/detalle-incidencia', id]);
  }

  // Vuelve al home del ciudadano
  irHome(): void {
    this.router.navigate(['/home']);
  }

}