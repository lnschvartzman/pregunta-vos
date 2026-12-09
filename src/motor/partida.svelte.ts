// La partida: un único objeto de estado y las acciones que lo cambian.
// Toda decisión del juego (dónde cae la ruleta, el tiempo, qué pasa después
// de responder) se toma acá; las pantallas solo muestran el estado.

import type { Categoria, Pregunta } from "./tipos";
import {
  ACIERTOS_PARA_CORONA,
  CORONAS_PARA_GANAR,
  DEMORA_TRAS_RESPONDER_MS,
  DURACION_DE_LA_RACHA_LLENA_MS,
  DURACION_DEL_GIRO_MS,
  GIROS_EXTRA,
  SEGUNDOS_POR_PREGUNTA,
} from "./constantes";
import { barajar, categoriasSinCorona, elegirAlAzar } from "./reglas";

export type Fase = "ruleta" | "categoria" | "pregunta" | "corona" | "victoria";

export interface Jugador {
  nombre: string;
  coronas: number[];
  racha: number;
  girosExtra: number;
}

export interface PreguntaEnJuego extends Pregunta {
  opciones: string[];
}

export interface Partida {
  categorias: Categoria[];
  jugadores: Jugador[];
  turno: number;
  fase: Fase;
  /** El gajo donde va a caer la ruleta mientras gira; la corona es el último. */
  giro: number | null;
  categoria: number | null;
  esCorona: boolean;
  pregunta: PreguntaEnJuego | null;
  /** La opción elegida; vacía si se acabó el tiempo. */
  respuesta: string | null;
  restanteMs: number;
  rachaLlena: boolean;
  pausada: boolean;
  /** Las preguntas de cada categoría que todavía no salieron. */
  pendientes: Pregunta[][];
}

function partidaNueva(categorias: Categoria[], nombres: string[]): Partida {
  return {
    categorias,
    jugadores: nombres.map((nombre) => ({
      nombre,
      coronas: [],
      racha: 0,
      girosExtra: GIROS_EXTRA,
    })),
    turno: 0,
    fase: "ruleta",
    giro: null,
    categoria: null,
    esCorona: false,
    pregunta: null,
    respuesta: null,
    restanteMs: 0,
    rachaLlena: false,
    pausada: false,
    pendientes: categorias.map((categoria) => barajar(categoria.preguntas)),
  };
}

export const partida = $state<Partida>(partidaNueva([], ["", ""]));

// Lo que está programado para después. Nunca hay más de una cosa a la vez.
let temporizador: ReturnType<typeof setTimeout> | undefined;
let reloj: ReturnType<typeof setInterval> | undefined;
let alReanudar: (() => void) | null = null;

/** Hace `accion` dentro de `ms`; si en ese momento la partida está en pausa,
    la hace al reanudarse. */
function despues(ms: number, accion: () => void) {
  temporizador = setTimeout(() => {
    if (partida.pausada) alReanudar = accion;
    else accion();
  }, ms);
}

function arrancarReloj() {
  let anterior = Date.now();
  reloj = setInterval(() => {
    const ahora = Date.now();
    partida.restanteMs = Math.max(0, partida.restanteMs - (ahora - anterior));
    anterior = ahora;
    if (partida.restanteMs === 0) responder("");
  }, 100);
}

function frenarReloj() {
  clearInterval(reloj);
}

export const jugadorDelTurno = (): Jugador => partida.jugadores[partida.turno];

export const coronasDisponibles = (): number[] =>
  categoriasSinCorona(partida.categorias.length, jugadorDelTurno().coronas);

/** ¿Se pierde algo si se abandona la partida ahora? */
export function hayAlgoQuePerder(): boolean {
  if (partida.fase === "victoria") return false;
  return (
    partida.turno !== 0 ||
    partida.jugadores.some(
      (jugador) =>
        jugador.coronas.length > 0 ||
        jugador.racha > 0 ||
        jugador.girosExtra < GIROS_EXTRA,
    )
  );
}

export function empezarPartida(categorias: Categoria[], nombres: string[]) {
  abandonarPartida();
  Object.assign(partida, partidaNueva(categorias, nombres));
}

export function reiniciarPartida() {
  const { categorias, jugadores } = $state.snapshot(partida);
  empezarPartida(
    categorias,
    jugadores.map((jugador) => jugador.nombre),
  );
}

/** Corta todo lo que estaba programado, para que nada actúe sobre una partida
    que ya no está. */
export function abandonarPartida() {
  clearTimeout(temporizador);
  frenarReloj();
  alReanudar = null;
}

export function pausar() {
  partida.pausada = true;
  frenarReloj();
}

export function reanudar() {
  partida.pausada = false;
  if (partida.fase === "pregunta" && partida.respuesta === null) {
    arrancarReloj();
  }
  const accion = alReanudar;
  alReanudar = null;
  accion?.();
}

export const puedeGirar = () =>
  partida.fase === "ruleta" && partida.giro === null && !partida.rachaLlena;

export const puedeGirarDeNuevo = () => jugadorDelTurno().girosExtra > 0;

export function girar() {
  if (!puedeGirar()) return;
  const gajo = elegirAlAzar(partida.categorias.length + 1);
  partida.giro = gajo;
  despues(DURACION_DEL_GIRO_MS, () => {
    partida.giro = null;
    if (gajo === partida.categorias.length) {
      partida.fase = "corona";
    } else {
      partida.categoria = gajo;
      partida.esCorona = false;
      partida.fase = "categoria";
    }
  });
}

export function regirar() {
  if (!puedeGirarDeNuevo()) return;
  jugadorDelTurno().girosExtra -= 1;
  partida.fase = "ruleta";
}

export function jugarPregunta() {
  const indice = partida.categoria!;
  if (partida.pendientes[indice].length === 0) {
    partida.pendientes[indice] = barajar(partida.categorias[indice].preguntas);
  }
  const pregunta = partida.pendientes[indice].pop()!;
  partida.pregunta = {
    ...pregunta,
    opciones: barajar([pregunta.correcta, ...pregunta.incorrectas]),
  };
  partida.respuesta = null;
  partida.restanteMs = SEGUNDOS_POR_PREGUNTA * 1000;
  partida.fase = "pregunta";
  arrancarReloj();
}

export function elegirCorona(categoria: number) {
  partida.categoria = categoria;
  partida.esCorona = true;
  jugarPregunta();
}

/** La opción elegida, o "" si se acabó el tiempo. El resultado se ve un
    momento antes de que la partida siga. */
export function responder(opcion: string) {
  if (partida.respuesta !== null) return;
  frenarReloj();
  partida.respuesta = opcion;
  const acierto = opcion === partida.pregunta!.correcta;
  despues(DEMORA_TRAS_RESPONDER_MS, () => seguirDespuesDeResponder(acierto));
}

function seguirDespuesDeResponder(acierto: boolean) {
  const jugador = jugadorDelTurno();
  partida.pregunta = null;
  partida.respuesta = null;

  if (partida.esCorona) {
    if (acierto) jugador.coronas.push(partida.categoria!);
    jugador.racha = 0;
    if (jugador.coronas.length === CORONAS_PARA_GANAR) {
      partida.fase = "victoria";
      return;
    }
  } else if (acierto) {
    jugador.racha += 1;
    if (jugador.racha === ACIERTOS_PARA_CORONA) {
      partida.rachaLlena = true;
      partida.fase = "ruleta";
      despues(DURACION_DE_LA_RACHA_LLENA_MS, () => {
        partida.rachaLlena = false;
        partida.fase = "corona";
      });
      return;
    }
  } else {
    jugador.racha = 0;
  }

  if (!acierto) partida.turno = 1 - partida.turno;
  partida.fase = "ruleta";
}
