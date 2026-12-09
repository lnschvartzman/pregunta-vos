// Reglas puras: sin estado, y con el azar reemplazable para poder probarlas.

export function barajar<T>(lista: readonly T[], azar = Math.random): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function elegirAlAzar(cantidad: number, azar = Math.random): number {
  return Math.floor(azar() * cantidad);
}

/** Las categorías (por posición) en las que el jugador todavía no tiene corona. */
export function categoriasSinCorona(
  cantidadDeCategorias: number,
  coronas: readonly number[],
): number[] {
  return Array.from({ length: cantidadDeCategorias }, (_, i) => i).filter(
    (i) => !coronas.includes(i),
  );
}
