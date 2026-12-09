// Qué tiene que cumplir un paquete. Se revisa solo lo que rompería el juego.

import type { Categoria, Paquete, Pregunta } from "./tipos";
import {
  CORONAS_PARA_GANAR,
  LARGO_MAXIMO_PREGUNTA,
  LARGO_MAXIMO_RESPUESTA,
} from "./constantes";
import { Textos } from "../textos";

export interface Problema {
  mensaje: string;
  /** Dónde está, para que el editor lo muestre en su lugar. */
  categoria?: number;
  pregunta?: number;
}

const esTexto = (valor: unknown): valor is string => typeof valor === "string";
const esObjeto = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === "object" && valor !== null && !Array.isArray(valor);

const esPregunta = (dato: unknown) =>
  esObjeto(dato) &&
  esTexto(dato.texto) &&
  esTexto(dato.correcta) &&
  Array.isArray(dato.incorrectas) &&
  dato.incorrectas.length === 3 &&
  dato.incorrectas.every(esTexto) &&
  (dato.imagen === undefined || esTexto(dato.imagen));

const esCategoria = (dato: unknown) =>
  esObjeto(dato) &&
  esTexto(dato.nombre) &&
  esTexto(dato.color) &&
  esTexto(dato.icono) &&
  Array.isArray(dato.preguntas);

/** ¿El dato tiene la forma de un paquete? Devuelve qué está mal; vacío si la
    tiene. Es lo que se revisa al importar un archivo. */
export function problemasDeForma(dato: unknown): string[] {
  if (
    !esObjeto(dato) ||
    !esTexto(dato.nombre) ||
    !Array.isArray(dato.categorias)
  ) {
    return [Textos.problemas.noEsUnPaquete];
  }
  const problemas: string[] = [];
  dato.categorias.forEach((categoria, c) => {
    if (!esCategoria(categoria)) {
      problemas.push(Textos.problemas.categoriaMalFormada(c + 1));
      return;
    }
    (categoria.preguntas as unknown[]).forEach((pregunta, p) => {
      if (!esPregunta(pregunta)) {
        problemas.push(Textos.problemas.preguntaMalFormada(c + 1, p + 1));
      }
    });
  });
  return problemas;
}

const vacio = (texto: string) => texto.trim() === "";
export const largoDe = (texto: string) => texto.trim().length;

function problemasDeLaPregunta(pregunta: Pregunta): string[] {
  const problemas: string[] = [];
  const respuestas = [pregunta.correcta, ...pregunta.incorrectas];
  if (vacio(pregunta.texto)) problemas.push(Textos.problemas.preguntaSinTexto);
  if (vacio(pregunta.correcta)) problemas.push(Textos.problemas.correctaVacia);
  if (pregunta.incorrectas.some(vacio))
    problemas.push(Textos.problemas.incorrectaVacia);
  if (new Set(respuestas.map((r) => r.trim())).size < respuestas.length) {
    problemas.push(Textos.problemas.respuestasRepetidas);
  }
  if (largoDe(pregunta.texto) > LARGO_MAXIMO_PREGUNTA) {
    problemas.push(Textos.problemas.preguntaLarga(LARGO_MAXIMO_PREGUNTA));
  }
  if (respuestas.some((r) => largoDe(r) > LARGO_MAXIMO_RESPUESTA)) {
    problemas.push(Textos.problemas.respuestaLarga(LARGO_MAXIMO_RESPUESTA));
  }
  return problemas;
}

function problemasDeLaCategoria(categoria: Categoria): string[] {
  const problemas: string[] = [];
  if (vacio(categoria.nombre))
    problemas.push(Textos.problemas.categoriaSinNombre);
  if (vacio(categoria.icono))
    problemas.push(Textos.problemas.categoriaSinIcono);
  if (!/^#[0-9a-f]{6}$/i.test(categoria.color)) {
    problemas.push(Textos.problemas.colorInvalido);
  }
  if (categoria.preguntas.length === 0) {
    problemas.push(Textos.problemas.categoriaSinPreguntas);
  }
  return problemas;
}

/** Todo lo que le impide a un paquete jugarse. Vacío si se puede jugar. */
export function problemasDelPaquete(paquete: Paquete): Problema[] {
  const problemas: Problema[] = [];
  if (paquete.categorias.length < CORONAS_PARA_GANAR) {
    problemas.push({
      mensaje: Textos.problemas.faltanCategorias(
        paquete.categorias.length,
        CORONAS_PARA_GANAR,
      ),
    });
  }
  paquete.categorias.forEach((categoria, c) => {
    for (const mensaje of problemasDeLaCategoria(categoria)) {
      problemas.push({ mensaje, categoria: c });
    }
    categoria.preguntas.forEach((pregunta, p) => {
      for (const mensaje of problemasDeLaPregunta(pregunta)) {
        problemas.push({ mensaje, categoria: c, pregunta: p });
      }
    });
  });
  return problemas;
}

export const esJugable = (paquete: Paquete) =>
  problemasDelPaquete(paquete).length === 0;
