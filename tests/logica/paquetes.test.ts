import { describe, expect, it } from "vitest";
import type { Paquete, Pregunta } from "../../src/motor/tipos";
import {
  problemasDeForma,
  problemasDelPaquete,
} from "../../src/motor/validacion";
import {
  jsonAPaquete,
  nombreDeArchivo,
  paqueteAJson,
} from "../../src/motor/intercambio";
import { medidasAchicadas } from "../../src/motor/imagenes";

const pregunta = (): Pregunta => ({
  texto: "¿Pregunta?",
  correcta: "Sí",
  incorrectas: ["No", "Tal vez", "Nunca"],
});

const paqueteSano = (): Paquete => ({
  nombre: "Prueba",
  categorias: Array.from({ length: 6 }, (_, i) => ({
    nombre: `Categoría ${i}`,
    color: "#1675cf",
    icono: "🎲",
    preguntas: [pregunta()],
  })),
});

const mensajes = (paquete: Paquete) =>
  problemasDelPaquete(paquete).map((p) => p.mensaje);

describe("qué hace falta para jugar un paquete", () => {
  it("un paquete sano se puede jugar", () => {
    expect(problemasDelPaquete(paqueteSano())).toEqual([]);
  });

  it("hacen falta al menos 6 categorías", () => {
    const paquete = paqueteSano();
    paquete.categorias.pop();
    expect(mensajes(paquete)).toEqual([
      "Tiene 5 categorías y hacen falta 6 para poder ganar.",
    ]);
  });

  it("cada categoría tiene nombre, ícono, un color válido y alguna pregunta", () => {
    const paquete = paqueteSano();
    paquete.categorias[2] = {
      nombre: " ",
      icono: "",
      color: "azul",
      preguntas: [],
    };
    const problemas = problemasDelPaquete(paquete);
    expect(problemas).toHaveLength(4);
    expect(problemas.every((p) => p.categoria === 2)).toBe(true);
  });

  it("cada pregunta tiene texto y respuestas, sin vacías ni repetidas", () => {
    const paquete = paqueteSano();
    paquete.categorias[1].preguntas.push({
      texto: "",
      correcta: "",
      incorrectas: ["", "a", "a"],
    });
    const problemas = problemasDelPaquete(paquete);
    expect(problemas.map((p) => p.mensaje)).toEqual([
      "La pregunta no tiene texto.",
      "La respuesta correcta está vacía.",
      "Hay una respuesta incorrecta vacía.",
      "Hay respuestas repetidas.",
    ]);
    expect(problemas.every((p) => p.categoria === 1 && p.pregunta === 1)).toBe(
      true,
    );
  });

  it("la pregunta admite hasta 100 caracteres y cada respuesta hasta 30", () => {
    const paquete = paqueteSano();
    const [primera] = paquete.categorias[0].preguntas;
    primera.texto = "p".repeat(100);
    primera.correcta = "c".repeat(30);
    expect(problemasDelPaquete(paquete)).toEqual([]);
    primera.texto += "p";
    primera.incorrectas[0] = "i".repeat(31);
    expect(mensajes(paquete)).toEqual([
      "La pregunta tiene más de 100 caracteres.",
      "Hay una respuesta de más de 30 caracteres.",
    ]);
  });
});

describe("importar y exportar", () => {
  it("exportar y volver a importar da el mismo paquete", () => {
    const paquete = paqueteSano();
    expect(jsonAPaquete(paqueteAJson(paquete))).toEqual({ paquete });
  });

  it("un paquete incompleto se importa igual", () => {
    const paquete = paqueteSano();
    paquete.categorias[0].preguntas = [];
    expect(jsonAPaquete(paqueteAJson(paquete))).toEqual({ paquete });
  });

  it("un archivo que no es JSON se rechaza", () => {
    expect(jsonAPaquete("hola")).toEqual({
      problemas: ["El archivo no es un JSON válido."],
    });
  });

  it("algo que no tiene forma de paquete se rechaza, diciendo qué está mal", () => {
    expect(problemasDeForma({ hola: 1 })).toHaveLength(1);
    const paquete = paqueteSano() as unknown as {
      categorias: Record<string, unknown>[];
    };
    paquete.categorias[1] = { nombre: "Sin preguntas" };
    (paquete.categorias[3].preguntas as unknown[]).push({
      texto: "¿?",
      correcta: "a",
      incorrectas: ["b"],
    });
    expect(problemasDeForma(paquete)).toEqual([
      'La categoría 2 no tiene "nombre", "color", "icono" o la lista de "preguntas".',
      'La pregunta 2 de la categoría 4 no tiene "texto", "correcta", tres "incorrectas" o una "imagen" válida.',
    ]);
  });

  it("el archivo exportado se llama como el paquete", () => {
    expect(
      nombreDeArchivo({ nombre: "Historia Argentina", categorias: [] }),
    ).toBe("historia-argentina.json");
  });
});

describe("imágenes", () => {
  it("una foto se achica hasta 800 px de lado, conservando la proporción", () => {
    expect(medidasAchicadas(4000, 3000)).toEqual({ ancho: 800, alto: 600 });
    expect(medidasAchicadas(600, 1200)).toEqual({ ancho: 400, alto: 800 });
    expect(medidasAchicadas(300, 200)).toEqual({ ancho: 300, alto: 200 });
  });
});
