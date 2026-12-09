// La colección de paquetes: cómo se guardan y en qué orden se muestran.

import type { Paquete } from "./tipos";
import { esJugable, problemasDeForma } from "./validacion";

export interface PaqueteGuardado {
  id: string;
  paquete: Paquete;
  /** Cuándo cambió por última vez (Date.now()). */
  modificado: number;
}

/** El paquete que viene con el juego (el paquete base) no se guarda en el navegador. */
export const ID_DEL_BASE = "base";

/** Lo guardado pudo escribirlo una versión anterior del juego. */
export function esRegistroValido(dato: unknown): dato is PaqueteGuardado {
  const registro = dato as PaqueteGuardado;
  return (
    typeof registro?.id === "string" &&
    typeof registro.modificado === "number" &&
    problemasDeForma(registro.paquete).length === 0
  );
}

export const cantidadDePreguntas = (paquete: Paquete) =>
  paquete.categorias.reduce(
    (total, categoria) => total + categoria.preguntas.length,
    0,
  );

/** Los más recientes primero. */
export const ordenarPorModificacion = (paquetes: PaqueteGuardado[]) =>
  [...paquetes].sort((a, b) => b.modificado - a.modificado);

/** El último jugado primero; el resto, como venían. */
export function ordenParaElegir(
  paquetes: PaqueteGuardado[],
  idDelUltimoJugado: string | null,
): PaqueteGuardado[] {
  const ultimo = paquetes.find((p) => p.id === idDelUltimoJugado);
  return ultimo ? [ultimo, ...paquetes.filter((p) => p !== ultimo)] : paquetes;
}

/** El paquete que viene marcado en el selector: el último jugado, si se puede
    jugar; si no, el paquete base. */
export function idAMarcar(
  paquetes: PaqueteGuardado[],
  idDelUltimoJugado: string | null,
): string {
  const ultimo = paquetes.find((p) => p.id === idDelUltimoJugado);
  return ultimo && esJugable(ultimo.paquete) ? ultimo.id : ID_DEL_BASE;
}
