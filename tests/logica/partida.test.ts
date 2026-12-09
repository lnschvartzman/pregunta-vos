import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Categoria } from "../../src/motor/tipos";
import {
  DEMORA_TRAS_RESPONDER_MS,
  DURACION_DE_LA_RACHA_LLENA_MS,
  DURACION_DEL_GIRO_MS,
} from "../../src/motor/constantes";
import {
  abandonarPartida,
  coronasDisponibles,
  elegirCorona,
  empezarPartida,
  girar,
  jugadorDelTurno,
  jugarPregunta,
  partida,
  pausar,
  puedeGirar,
  reanudar,
  regirar,
  reiniciarPartida,
  responder,
} from "../../src/motor/partida.svelte";

const categoria = (nombre: string, cantidad = 3): Categoria => ({
  nombre,
  color: "#1675cf",
  icono: "🎲",
  preguntas: Array.from({ length: cantidad }, (_, i) => ({
    texto: `${nombre} ${i}`,
    correcta: "bien",
    incorrectas: ["mal 1", "mal 2", "mal 3"],
  })),
});
const CATEGORIAS = ["A", "B", "C", "D", "E", "F"].map((n) => categoria(n));

/** Hace caer la ruleta en el gajo `gajo` (el último es la corona). */
function girarHacia(gajo: number) {
  vi.spyOn(Math, "random").mockReturnValueOnce((gajo + 0.5) / 7);
  girar();
  vi.advanceTimersByTime(DURACION_DEL_GIRO_MS);
}

function contestar(bien: boolean) {
  responder(bien ? "bien" : "mal 1");
  vi.advanceTimersByTime(DEMORA_TRAS_RESPONDER_MS);
}

/** Gira hacia una categoría, juega la pregunta y la contesta. */
function jugarUnaPregunta(bien: boolean, gajo = 0) {
  girarHacia(gajo);
  jugarPregunta();
  contestar(bien);
}

beforeEach(() => {
  vi.useFakeTimers();
  empezarPartida(structuredClone(CATEGORIAS), ["Ana", ""]);
});
afterEach(() => {
  abandonarPartida();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("la partida", () => {
  it("arranca en la ruleta, con el turno del jugador 1 y sin nada ganado", () => {
    expect(partida.fase).toBe("ruleta");
    expect(partida.turno).toBe(0);
    for (const jugador of partida.jugadores) {
      expect(jugador).toMatchObject({ coronas: [], racha: 0, girosExtra: 3 });
    }
  });

  it("anuncia la categoría donde cae la ruleta", () => {
    girarHacia(4);
    expect(partida.fase).toBe("categoria");
    expect(partida.categoria).toBe(4);
  });

  it("abre la elección de corona si la ruleta cae en la corona", () => {
    girarHacia(6);
    expect(partida.fase).toBe("corona");
  });

  it("girar de nuevo gasta un giro extra", () => {
    girarHacia(0);
    regirar();
    expect(partida.fase).toBe("ruleta");
    expect(jugadorDelTurno().girosExtra).toBe(2);
  });

  it("sin giros extra no se puede girar de nuevo", () => {
    jugadorDelTurno().girosExtra = 0;
    girarHacia(0);
    regirar();
    expect(partida.fase).toBe("categoria");
    expect(jugadorDelTurno().girosExtra).toBe(0);
  });

  it("no se puede girar mientras la ruleta gira", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    girar();
    expect(puedeGirar()).toBe(false);
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    girar();
    vi.advanceTimersByTime(DURACION_DEL_GIRO_MS);
    expect(partida.fase).toBe("categoria");
    expect(partida.categoria).toBe(0);
  });

  it("no se puede girar mientras se llena la racha", () => {
    jugarUnaPregunta(true);
    jugarUnaPregunta(true);
    jugarUnaPregunta(true);
    expect(puedeGirar()).toBe(false);
    girar();
    expect(partida.giro).toBe(null);
  });

  it("una pregunta se responde una sola vez", () => {
    girarHacia(0);
    jugarPregunta();
    responder("mal 1");
    responder("bien");
    vi.advanceTimersByTime(DEMORA_TRAS_RESPONDER_MS);
    expect(partida.turno).toBe(1);
    expect(partida.jugadores[0].racha).toBe(0);
  });

  it("un acierto suma a la racha y el turno sigue", () => {
    jugarUnaPregunta(true);
    expect(jugadorDelTurno().racha).toBe(1);
    expect(partida.turno).toBe(0);
    expect(partida.fase).toBe("ruleta");
  });

  it("muestra la respuesta elegida un momento antes de seguir", () => {
    girarHacia(0);
    jugarPregunta();
    responder("mal 1");
    expect(partida.fase).toBe("pregunta");
    expect(partida.respuesta).toBe("mal 1");
    vi.advanceTimersByTime(DEMORA_TRAS_RESPONDER_MS);
    expect(partida.fase).toBe("ruleta");
  });

  it("un error reinicia la racha y pasa el turno", () => {
    jugarUnaPregunta(true);
    jugarUnaPregunta(false);
    expect(partida.jugadores[0].racha).toBe(0);
    expect(partida.turno).toBe(1);
  });

  it("quedarse sin tiempo cuenta como un error", () => {
    girarHacia(0);
    jugarPregunta();
    expect(partida.restanteMs).toBe(15_000);
    vi.advanceTimersByTime(15_000 + DEMORA_TRAS_RESPONDER_MS);
    expect(partida.turno).toBe(1);
  });

  it("al tercer acierto seguido se abre la elección de corona", () => {
    jugarUnaPregunta(true);
    jugarUnaPregunta(true);
    jugarUnaPregunta(true);
    expect(partida.rachaLlena).toBe(true);
    expect(partida.fase).toBe("ruleta");
    vi.advanceTimersByTime(DURACION_DE_LA_RACHA_LLENA_MS);
    expect(partida.fase).toBe("corona");
  });

  it("en la elección de corona aparecen solo las categorías sin corona", () => {
    jugadorDelTurno().coronas = [0, 2];
    expect(coronasDisponibles()).toEqual([1, 3, 4, 5]);
  });

  it("acertar la pregunta de corona da la corona y reinicia la racha", () => {
    jugadorDelTurno().racha = 3;
    elegirCorona(2);
    contestar(true);
    expect(jugadorDelTurno().coronas).toEqual([2]);
    expect(jugadorDelTurno().racha).toBe(0);
    expect(partida.turno).toBe(0);
  });

  it("fallar la pregunta de corona pasa el turno", () => {
    elegirCorona(2);
    contestar(false);
    expect(partida.jugadores[0].coronas).toEqual([]);
    expect(partida.turno).toBe(1);
  });

  it("con 6 coronas se gana", () => {
    jugadorDelTurno().coronas = [0, 1, 2, 3, 4];
    elegirCorona(5);
    contestar(true);
    expect(partida.fase).toBe("victoria");
  });

  it("una pregunta tiene 15 segundos que corren de a poco", () => {
    girarHacia(0);
    jugarPregunta();
    vi.advanceTimersByTime(5_000);
    expect(partida.restanteMs).toBe(10_000);
  });

  it("en pausa el tiempo no corre, y al reanudar sigue desde ahí", () => {
    girarHacia(0);
    jugarPregunta();
    vi.advanceTimersByTime(2_000);
    pausar();
    vi.advanceTimersByTime(5_000);
    expect(partida.restanteMs).toBe(13_000);
    reanudar();
    vi.advanceTimersByTime(1_000);
    expect(partida.restanteMs).toBe(12_000);
  });

  it("en pausa la partida no avanza: el giro termina recién al reanudar", () => {
    vi.spyOn(Math, "random").mockReturnValueOnce(0.5 / 7);
    girar();
    pausar();
    vi.advanceTimersByTime(DURACION_DEL_GIRO_MS * 2);
    expect(partida.fase).toBe("ruleta");
    reanudar();
    expect(partida.fase).toBe("categoria");
  });

  it("después de abandonar, nada de la partida vieja actúa sobre la nueva", () => {
    girar();
    abandonarPartida();
    empezarPartida(structuredClone(CATEGORIAS), ["Ana", ""]);
    vi.advanceTimersByTime(DURACION_DEL_GIRO_MS * 2);
    expect(partida.fase).toBe("ruleta");
    expect(partida.giro).toBe(null);
  });

  it("las preguntas de una categoría no se repiten hasta que salieron todas", () => {
    const vistas = new Set<string>();
    for (let i = 0; i < 3; i++) {
      girarHacia(0);
      jugarPregunta();
      vistas.add(partida.pregunta!.texto);
      contestar(true);
    }
    expect(vistas.size).toBe(3);
  });

  it("las opciones son la correcta y las tres incorrectas", () => {
    girarHacia(0);
    jugarPregunta();
    expect([...partida.pregunta!.opciones].sort()).toEqual([
      "bien",
      "mal 1",
      "mal 2",
      "mal 3",
    ]);
  });

  it("una partida nueva se juega con los mismos jugadores", () => {
    jugarUnaPregunta(true);
    reiniciarPartida();
    expect(partida.jugadores.map((j) => j.nombre)).toEqual(["Ana", ""]);
    expect(partida.jugadores[0].racha).toBe(0);
  });
});
