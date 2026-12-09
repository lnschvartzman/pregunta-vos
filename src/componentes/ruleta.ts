// La geometría de la ruleta, en un viewBox de 0 a 100. Los ángulos se miden
// en grados desde arriba, en sentido horario.

export const CENTRO = 50;
export const RADIO = 46;

/** La curva con la que frena el giro. La usan el CSS y el tic de cada gajo. */
export const CURVA_DEL_GIRO = [0.15, 0, 0.15, 1] as const;

export function puntoEn(angulo: number, radio = RADIO) {
  const radianes = ((angulo - 90) * Math.PI) / 180;
  return {
    x: CENTRO + radio * Math.cos(radianes),
    y: CENTRO + radio * Math.sin(radianes),
  };
}

export function caminoDelGajo(indice: number, cantidad: number): string {
  const ancho = 360 / cantidad;
  const inicio = puntoEn(indice * ancho);
  const fin = puntoEn((indice + 1) * ancho);
  const arcoGrande = ancho > 180 ? 1 : 0;
  return `M ${CENTRO} ${CENTRO} L ${inicio.x} ${inicio.y} A ${RADIO} ${RADIO} 0 ${arcoGrande} 1 ${fin.x} ${fin.y} Z`;
}

/** El centro del gajo, donde va su ícono, y el ángulo para que quede derecho. */
export function lugarDelIcono(indice: number, cantidad: number) {
  const angulo = (indice + 0.5) * (360 / cantidad);
  return { ...puntoEn(angulo, RADIO * 0.65), angulo };
}

/** La rotación (acumulada, con vueltas de adorno) que deja el gajo `indice`
    debajo del indicador. */
export function rotacionParaCaerEn(
  rotacionActual: number,
  indice: number,
  cantidad: number,
  vueltas = 5,
): number {
  const destino = 360 - (indice + 0.5) * (360 / cantidad);
  const faltan = (((destino - rotacionActual) % 360) + 360) % 360;
  return rotacionActual + vueltas * 360 + faltan;
}

/** La curva de CSS como función, para saber en qué gajo está la ruleta en
    cada momento del giro (y que el tic coincida con lo que se ve). */
export function crearCurva(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): (avance: number) => number {
  const a = (p1: number, p2: number) => 1 - 3 * p2 + 3 * p1;
  const b = (p1: number, p2: number) => 3 * p2 - 6 * p1;
  const c = (p1: number) => 3 * p1;
  const bezier = (t: number, p1: number, p2: number) =>
    ((a(p1, p2) * t + b(p1, p2)) * t + c(p1)) * t;
  const pendiente = (t: number, p1: number, p2: number) =>
    3 * a(p1, p2) * t * t + 2 * b(p1, p2) * t + c(p1);

  return (avance) => {
    let t = avance;
    for (let i = 0; i < 8; i++) {
      t -= (bezier(t, x1, x2) - avance) / pendiente(t, x1, x2);
    }
    return bezier(t, y1, y2);
  };
}
