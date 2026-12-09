import { describe, expect, it } from "vitest";
import { barajar, elegirAlAzar } from "../../src/motor/reglas";
import { inicialDe, nombreDe } from "../../src/componentes/jugadores";
import { rotacionParaCaerEn } from "../../src/componentes/ruleta";

/** Un azar que devuelve los valores dados, en orden. */
const azarFijo =
  (...valores: number[]) =>
  () =>
    valores.shift()!;

describe("reglas", () => {
  it("cada gajo de la ruleta tiene la misma probabilidad", () => {
    const veces = Array(7).fill(0);
    for (let i = 0; i < 7_000; i++) veces[elegirAlAzar(7, () => i / 7_000)]++;
    expect(veces).toEqual(Array(7).fill(1_000));
  });

  it("barajar mezcla sin perder ni repetir elementos", () => {
    const mezcla = barajar([1, 2, 3, 4], azarFijo(0, 0, 0));
    expect(mezcla).toEqual([2, 3, 4, 1]);
  });

  it("un jugador sin nombre es Jugador 1 o 2, y su inicial es el número", () => {
    expect(nombreDe(" ", 1)).toBe("Jugador 2");
    expect(inicialDe("", 1)).toBe("2");
  });

  it("la inicial es la primera letra, entera aunque tenga tilde o sea un emoji", () => {
    expect(nombreDe("Juan", 0)).toBe("Juan");
    expect(inicialDe("juan", 0)).toBe("J");
    expect(inicialDe("ángel", 0)).toBe("Á");
    expect(inicialDe("👩‍🚀 Ana", 0)).toBe("👩‍🚀");
  });

  it("la ruleta se detiene en el gajo que decidió la lógica", () => {
    let rotacion = 0;
    for (const cantidad of [6, 7, 8]) {
      for (let gajo = 0; gajo < cantidad; gajo++) {
        rotacion = rotacionParaCaerEn(rotacion, gajo, cantidad);
        // El indicador está arriba: qué gajo quedó debajo después de girar.
        const angulo = (((-rotacion % 360) + 360) % 360) / (360 / cantidad);
        expect(Math.floor(angulo)).toBe(gajo);
      }
    }
  });
});
