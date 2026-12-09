import { expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Los recorridos usan un paquete propio, que se importa desde el taller como
// lo haría un usuario. Así no dependen del paquete base.
export const RUTA_DEL_PAQUETE = fileURLToPath(
  new URL("../datos/paquete-de-prueba.json", import.meta.url),
);
export const NOMBRE_DEL_PAQUETE = "Paquete de prueba";

interface PreguntaDePrueba {
  texto: string;
  correcta: string;
  incorrectas: string[];
}
const paquete = JSON.parse(readFileSync(RUTA_DEL_PAQUETE, "utf8")) as {
  categorias: { preguntas: PreguntaDePrueba[] }[];
};
const preguntas = paquete.categorias.flatMap(
  (categoria) => categoria.preguntas,
);

export const importarElPaqueteDePrueba = (page: Page) =>
  importar(page, RUTA_DEL_PAQUETE, NOMBRE_DEL_PAQUETE);

/** Desde el inicio: elige el paquete de prueba, escribe los nombres y juega. */
export async function empezarPartida(page: Page, jugador1 = "", jugador2 = "") {
  await page.getByRole("button", { name: "JUGAR" }).click();
  await page.getByText(NOMBRE_DEL_PAQUETE).click();
  await page.getByPlaceholder("Jugador 1").fill(jugador1);
  await page.getByPlaceholder("Jugador 2").fill(jugador2);
  await page.getByRole("button", { name: "JUGAR" }).click();
  await expect(botonGirar(page)).toBeVisible();
}

export const botonGirar = (page: Page) =>
  page.getByRole("button", { name: "GIRAR", exact: true });

const anuncioDeCategoria = (page: Page) => page.getByText("TE TOCÓ");
const eleccionDeCorona = (page: Page) => page.getByText("Elegí una categoría");
export const textoDeLaPregunta = (page: Page) =>
  page.getByRole("heading", { level: 2 });
export const segundos = (page: Page) => page.getByText(/^\d+s$/);

/** Gira y espera el resultado: el anuncio de una categoría o la corona. */
export async function girar(page: Page): Promise<"categoria" | "corona"> {
  await botonGirar(page).click();
  await expect(anuncioDeCategoria(page).or(eleccionDeCorona(page))).toBeVisible(
    { timeout: 10_000 },
  );
  return (await eleccionDeCorona(page).isVisible()) ? "corona" : "categoria";
}

/** Desde el resultado del giro hasta la pregunta en pantalla. */
export async function irALaPregunta(page: Page) {
  if (await eleccionDeCorona(page).isVisible()) {
    await page
      .locator("main button:not([disabled])")
      .filter({ hasNotText: /\w{3}/ })
      .first()
      .click();
  }
  await page.getByRole("button", { name: "JUGAR" }).click();
  await expect(textoDeLaPregunta(page)).toBeVisible();
}

function preguntaConTexto(texto: string): PreguntaDePrueba {
  const pregunta = preguntas.find((p) => p.texto === texto);
  if (!pregunta) throw new Error(`Pregunta desconocida: ${texto}`);
  return pregunta;
}

/** Responde la pregunta en pantalla tocando una opción, como el jugador. */
export async function responder(page: Page, bien: boolean) {
  const pregunta = preguntaConTexto(
    (await textoDeLaPregunta(page).innerText()).trim(),
  );
  const opcion = bien ? pregunta.correcta : pregunta.incorrectas[0];
  await page.getByRole("button", { name: opcion, exact: true }).click();
}

/** Responde y espera a que la partida siga (vuelve a la ruleta, o se abre la
    corona o la victoria). */
export async function responderYSeguir(page: Page, bien: boolean) {
  await responder(page, bien);
  await expect(textoDeLaPregunta(page)).toBeHidden({ timeout: 5_000 });
}

/** Juega hasta que se abre la elección de corona (girando y acertando). */
export async function llegarALaCorona(page: Page) {
  for (let intentos = 0; intentos < 10; intentos++) {
    if (await eleccionDeCorona(page).isVisible()) return;
    await expect(botonGirar(page)).toBeVisible({ timeout: 5_000 });
    if ((await girar(page)) === "corona") return;
    await irALaPregunta(page);
    await responderYSeguir(page, true);
    // Al tercer acierto, la ruleta muestra la racha llena un momento antes de
    // abrir la corona.
    await page.waitForTimeout(1_000);
  }
  throw new Error("No se llegó a la corona");
}

/** Con el panel de controles (tecla D): deja al jugador del turno con todas
    las coronas menos una. */
export async function dejarAUnPasoDeGanar(page: Page) {
  await page.keyboard.press("d");
  await page.getByRole("button", { name: "A un paso de ganar" }).click();
  await page.keyboard.press("d");
}

export const altoDeLaPagina = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollHeight);

export const RUTA_DEL_PAQUETE_CON_IMAGENES = fileURLToPath(
  new URL("../datos/paquete-con-imagenes.json", import.meta.url),
);

export async function importar(page: Page, ruta: string, nombre: string) {
  await page.goto("/");
  await page.getByRole("button", { name: "TALLER" }).click();
  const selector = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Importar" }).click();
  await (await selector).setFiles(ruta);
  await expect(page.getByText(nombre).first()).toBeVisible();
  await page.goto("/");
}

export const botonSalir = (page: Page) =>
  page.getByRole("button", { name: "SALIR", exact: true }).first();
export const confirmacion = (page: Page) => page.getByRole("dialog");

export const controlDeSonido = (page: Page) =>
  page.getByRole("checkbox", { name: "SONIDO" });
