import { Textos } from "../textos";

export const nombreDe = (nombre: string, indice: number) =>
  nombre.trim() || Textos.jugador(indice + 1);

/** La primera letra del nombre (entera aunque tenga tilde o sea un emoji), o
    el número del jugador si no tiene nombre. */
export function inicialDe(nombre: string, indice: number): string {
  if (nombre.trim() === "") return String(indice + 1);
  const [primera] = new Intl.Segmenter("es", {
    granularity: "grapheme",
  }).segment(nombre.trim());
  return primera.segment.toLocaleUpperCase("es");
}
