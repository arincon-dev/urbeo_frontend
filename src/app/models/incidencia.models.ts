export interface IncidenciaDTO {
  id: number;
  idUsuarioCreacion: number;
  ubicacion: string;
  idCategoria: number;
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

//interfaz para el mapa
export interface Incidencia {
  id?: number;
  titulo: string;
  descripcion: string;
  latitud: number;
  longitud: number;
  categoria: string;
  estado: string;
}
