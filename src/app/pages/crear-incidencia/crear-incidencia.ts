import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Categoria {
  id: number;
  nombre: string;
}

@Component({
  selector: 'app-crear-incidencia',
  templateUrl: './crear-incidencia.html',
  styleUrl: './crear-incidencia.scss',
  imports: [CommonModule, FormsModule]
})
export class CrearIncidenciaComponent implements OnInit {

  //Array de categorias para el desplegable
  categorias: Categoria[] = [];

  //Variables campos formulario
  categoriaSeleccionada: number | null = null;
  ubicacion: string = '';
  descripcion: string = '';

  imagenSeleccionada: String | null = null; // Para almacenar la imagen seleccionada

  errorFormulario: string = ''; // Mensaje error en el formulario
  constructor(private router: Router) { }

  ngOnInit(): void {
    // Datos de prueba para el desplegable de categorias
    // Mas adelante esto se sustituira por una llamada al backend para obtener las categorias reales
    this.categorias = [
      { id: 1, nombre: 'Via en mal estado' },
      { id: 2, nombre: 'Accidente' },
      { id: 3, nombre: 'Farola rota' },
      { id: 4, nombre: 'Basura' }
    ];
  }

  seleccionarImagen(event: Event): void {

    //Obtenemos el elemento input del evento
    //Hacemos un cast a HTMLInputElemnent para que TypeScript sepa que tiene files
    const input = event.target as HTMLInputElement

    //Comprobarmos archivos
    if (input.files && input.files.length > 0) {
      //guardamos el nombre del archivo para modificarlo en html
      this.imagenSeleccionada = input.files[0].name; // Guardamos el nombre de la imagen seleccionada
    }
  }

  crearIncidencia(): void {

    if (!this.categoriaSeleccionada) {
      this.errorFormulario = 'Selecciona una categoría.';
      return;
    }

    if (!this.ubicacion.trim()) {
      this.errorFormulario = 'Ubicacion obligatoria.';
      return;
    }

    if (!this.descripcion.trim()) {
      this.errorFormulario = 'Descripcion obligatoria.';
      return;
    }

    // Si todo esta correcto, limpiamos el error y mostramos los datos en consola
    // Aqui mas adelante llamaremos al backend para crear la incidencia real
    this.errorFormulario = '';
    console.log('Creando incidencia:', {
      categoria: this.categoriaSeleccionada,
      ubicacion: this.ubicacion,
      descripcion: this.descripcion,
      imagen: this.imagenSeleccionada
    });

this.router.navigate(['/home']);
  }

  irHome(): void {
    this.router.navigate(['/home']);
  }

}