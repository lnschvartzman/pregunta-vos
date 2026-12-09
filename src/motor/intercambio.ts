// Un paquete como archivo .json, para exportarlo e importarlo.

import type { Paquete } from "./tipos";
import { problemasDeForma } from "./validacion";
import { Textos } from "../textos";

export const paqueteAJson = (paquete: Paquete) =>
  JSON.stringify(paquete, null, 2);

/** El texto de un archivo, convertido en paquete si tiene la forma de uno. */
export function jsonAPaquete(
  texto: string,
): { paquete: Paquete } | { problemas: string[] } {
  let dato: unknown;
  try {
    dato = JSON.parse(texto);
  } catch {
    return { problemas: [Textos.problemas.noEsJson] };
  }
  const problemas = problemasDeForma(dato);
  return problemas.length > 0 ? { problemas } : { paquete: dato as Paquete };
}

/** "Historia argentina" → "historia-argentina.json". */
export function nombreDeArchivo(paquete: Paquete): string {
  const base = paquete.nombre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${base || "paquete"}.json`;
}
