export interface IncidenciaDTO {
  id: number;
  idUsuarioCreacion: number;
  ubicacion: string;
  latitud?: number;
  longitud?: number;
  idCategoria: number;
  // NUEVOS CAMPOS OPTIONALS: Vienen del backend solo en el listado del histórico
  categoria?: string;
  descripcion?: string;
  estado?: string;
  fechaCreacion?: string; // El formato LocalDate de Java viaja como un String 
  esLeida?: boolean; // Indica si la incidencia ha sido leida por el usuario
}

export interface IncidenciaPostDTO {
  ubicacion: string;
  latitud?: number;
  longitud?: number;
  idCategoria: number;
}

export interface CreacionIncidenciaDTO {
  idUsuarioCreacion?: number;
  idCategoria: number;
  ubicacion: string;
  latitud?: number;
  longitud?: number;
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
  esLeida?: boolean;
}

export interface UsuarioDTO {
  id: number;
  dni: number;
  nombre: string;
  primerApellido: string;
  segundoApellido: string;
  correo: string;
  estadoCuenta: boolean;
  esAdmin: boolean;
  password: string;
  preguntaSeguridad: string;
  respuestaSeguridad: string;
}


