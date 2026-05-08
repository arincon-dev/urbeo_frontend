import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

// CommonModule es necesario para usar *ngIf y *ngFor en el HTML
import { CommonModule } from '@angular/common';

// Definimos como es una incidencia con una interfaz
// Una interfaz es como una plantilla que dice que campos tiene un objeto
// Esto nos ayuda a no equivocarnos al escribir los nombres de los campos
interface Incidencia {
  id: number;           // identificador unico de la incidencia
  tipo: string;         // tipo de incidencia (bache, farola rota, etc)
  descripcion: string;  // descripcion breve
  estado: string;       // estado actual (en revision, completada, etc)
}

@Component({
  selector: 'app-home-ciudadano',
  templateUrl: './home-ciudadano.html',
  styleUrl: './home-ciudadano.scss',
  imports: [CommonModule]  // necesario para *ngIf y *ngFor
})

// OnInit es una interfaz de Angular que nos obliga a definir el metodo ngOnInit
// ngOnInit se ejecuta automaticamente cuando el componente termina de cargarse
// Es el lugar correcto para cargar datos, no el constructor
export class HomeCiudadanoComponent implements OnInit {

  // Array que almacena las incidencias del usuario
  // Empieza vacio y se rellena cuando carga la pagina
  incidencias: Incidencia[] = [];

  constructor(private router: Router) { }

  // Este metodo se ejecuta automaticamente al cargar el componente
  // Aqui mas adelante llamaremos al backend para obtener las incidencias reales
  ngOnInit(): void {
    // Datos de prueba para ver que la lista funciona visualmente
    // Cuando conectemos el backend, esto se sustituira por una llamada a la API
    this.incidencias = [
      { id: 1, tipo: 'Via en mal estado', descripcion: 'Agujero en la calle', estado: 'En revision' },
      { id: 2, tipo: 'Accidente', descripcion: 'Coche estrellado en mi casa', estado: 'En revision' }
    ];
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