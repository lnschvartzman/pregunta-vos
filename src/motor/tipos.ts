// La forma de los datos de un paquete: es también el formato del archivo
// .json que se exporta e importa.

export interface Pregunta {
  texto: string;
  correcta: string;
  incorrectas: string[];
  imagen?: string;
}

export interface Categoria {
  nombre: string;
  color: string;
  icono: string;
  preguntas: Pregunta[];
}

export interface Paquete {
  nombre: string;
  categorias: Categoria[];
}
