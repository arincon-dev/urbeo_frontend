export interface IncidenciaDTO {
  id: number;
  idUsuarioCreacion: number;
  ubicacion: string;
  idCategoria: number;
  // NUEVOS CAMPOS OPTIONALS: Vienen del backend solo en el listado del histórico
  categoria?: string;
  descripcion?: string;
  estado?: string;
  fechaCreacion?: string; // El formato LocalDate de Java viaja como un String (YYYY-MM-DD)
}

export interface IncidenciaPostDTO {
  ubicacion: string;
  idCategoria: number;
}

export interface CreacionIncidenciaDTO {
  idUsuarioCreacion?: number;
  idCategoria: number;
  ubicacion: string;
  idEstado: number;
  descripcion: string;
  imagen: number[] | null;
}

export interface IncidenciaRegistroDTO {
  id?: number;
  idIncidencia: number;
  fecha?: string;
  idUsuario: number;
  idEstado: number;
  descripcion: string;
  imagen: number[] | null;
  comentarioAdmin: string | null;
}

export interface CategoriaDTO {
  id: number;
  nombre: string;
}

export interface EstadoDTO {
  id: number;
  nombre: string;
}

export interface Incidencia {
  id?: number;
  idUsuarioCreacion?: number;
  latitud: number;
  longitud: number;
  idCategoria?: number;
  titulo?: string;
  descripcion?: string;
  categoria?: string;
  estado?: string;
}


