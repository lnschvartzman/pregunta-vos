// Lo que el taller ofrece para armar un paquete.

import type { Categoria, Paquete, Pregunta } from "./tipos";

/** Los colores que se ofrecen para una categoría. Los seis primeros se
    proponen, en orden, para las categorías nuevas. */
export const COLORES_DE_CATEGORIA = [
  { color: "#1675cf", nombre: "Azul" },
  { color: "#1fc968", nombre: "Verde" },
  { color: "#f8de41", nombre: "Amarillo" },
  { color: "#ff9600", nombre: "Naranja" },
  { color: "#f52733", nombre: "Rojo" },
  { color: "#f453b0", nombre: "Rosa" },
  { color: "#8e45b8", nombre: "Violeta" },
  { color: "#14b8a6", nombre: "Turquesa" },
  { color: "#4a6fe3", nombre: "Índigo" },
  { color: "#e85d8f", nombre: "Frambuesa" },
  { color: "#a3522f", nombre: "Marrón" },
  { color: "#64748b", nombre: "Gris azulado" },
];

export const EMOJIS_DE_CATEGORIA = [
  "🌎",
  "🔬",
  "📜",
  "⚽",
  "🎨",
  "🍿",
  "🎵",
  "🎬",
  "📚",
  "🧠",
  "🍕",
  "🐶",
  "🐱",
  "🌿",
  "🚗",
  "✈️",
  "🏛️",
  "💻",
  "🎮",
  "🏆",
  "❤️",
  "🎂",
  "🌮",
  "☕",
  "🎭",
  "🧪",
  "🔭",
  "🗺️",
  "🎤",
  "📺",
  "🌙",
  "🎉",
];

export const paqueteNuevo = (nombre: string): Paquete => ({
  nombre,
  categorias: [],
});

/** La categoría número `indice` (desde 0) arranca con uno de los seis colores
    propuestos. */
export const categoriaNueva = (nombre: string, indice: number): Categoria => ({
  nombre,
  color: COLORES_DE_CATEGORIA[indice % 6].color,
  icono: "",
  preguntas: [],
});

export const preguntaNueva = (): Pregunta => ({
  texto: "",
  correcta: "",
  incorrectas: ["", "", ""],
});

/** `crypto.randomUUID` no existe si el juego se abre por la IP de la red local
    (por ejemplo, para probarlo en el celular): ahí hace falta la otra forma. */
export const nuevoId = (): string =>
  crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
