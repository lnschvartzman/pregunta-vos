import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import {
  NOMBRE_DEL_PAQUETE,
  RUTA_DEL_PAQUETE,
  confirmacion,
  importarElPaqueteDePrueba,
} from "./ayudas";

const tarjetaDelPaquete = (page: Page, nombre: string) =>
  page.getByRole("listitem").filter({ hasText: nombre });

async function abrirElEditor(page: Page) {
  await page.getByRole("button", { name: "TALLER" }).click();
  await tarjetaDelPaquete(page, NOMBRE_DEL_PAQUETE)
    .getByRole("button", { name: "EDITAR" })
    .click();
}

async function abrirPrimeraPregunta(page: Page) {
  await page.getByRole("button", { name: /Geografía/ }).click();
  await page.getByRole("button", { name: /¿Capital de Italia\?/ }).click();
}

test.beforeEach(async ({ page }) => {
  await importarElPaqueteDePrueba(page);
});

test("editar una pregunta, guardar, y que quede guardada al volver a entrar", async ({
  page,
}) => {
  await abrirElEditor(page);
  await abrirPrimeraPregunta(page);
  await page.getByLabel("Pregunta").fill("¿Capital de Francia?");
  await page.getByLabel("Respuesta correcta").fill("París");
  await page.getByRole("button", { name: "GUARDAR CAMBIOS" }).click();
  await expect(page.getByText("GUARDADO")).toBeVisible();

  await page.reload();
  await abrirElEditor(page);
  await page.getByRole("button", { name: /Geografía/ }).click();
  await expect(page.getByText("¿Capital de Francia?").first()).toBeVisible();
});

test("un paquete incompleto se guarda, dice qué le falta, y no se puede jugar", async ({
  page,
}) => {
  await abrirElEditor(page);
  await abrirPrimeraPregunta(page);
  await page.getByLabel("Respuesta correcta").fill("");
  await page.getByRole("button", { name: "GUARDAR CAMBIOS" }).click();
  await expect(page.getByText("GUARDADO")).toBeVisible();
  await expect(
    page.getByText(/respuesta correcta.*vacía/i).first(),
  ).toBeVisible();

  await page.getByRole("button", { name: "Mis paquetes" }).click();
  await expect(
    tarjetaDelPaquete(page, NOMBRE_DEL_PAQUETE).getByText("Incompleto"),
  ).toBeVisible();
  await page.goto("/");
  await page.getByRole("button", { name: "JUGAR" }).click();
  await expect(page.getByText("Todavía no se puede jugar")).toBeVisible();
});

test("un archivo que no es un paquete se rechaza con un mensaje", async ({
  page,
}) => {
  await page.getByRole("button", { name: "TALLER" }).click();
  const selector = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Importar" }).click();
  await (
    await selector
  ).setFiles({
    name: "roto.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"hola": 1}'),
  });
  await expect(page.getByText("No se pudo importar el archivo")).toBeVisible();
});

test("exportar y volver a importar da el mismo paquete", async ({ page }) => {
  await page.getByRole("button", { name: "TALLER" }).click();
  const descarga = page.waitForEvent("download");
  await tarjetaDelPaquete(page, NOMBRE_DEL_PAQUETE)
    .getByRole("button", { name: "Exportar" })
    .click();
  const archivo = await (await descarga).path();
  const exportado = JSON.parse(readFileSync(archivo, "utf8"));
  const original = JSON.parse(readFileSync(RUTA_DEL_PAQUETE, "utf8"));
  expect(exportado).toEqual(original);
});

test("duplicar crea una copia, y eliminar pide confirmación", async ({
  page,
}) => {
  await page.getByRole("button", { name: "TALLER" }).click();
  await tarjetaDelPaquete(page, NOMBRE_DEL_PAQUETE)
    .getByRole("button", { name: "Duplicar" })
    .click();
  const copia = tarjetaDelPaquete(page, `${NOMBRE_DEL_PAQUETE} (copia)`);
  await expect(copia).toBeVisible();

  await copia.getByRole("button", { name: "Eliminar" }).click();
  await confirmacion(page).getByRole("button", { name: "CANCELAR" }).click();
  await expect(copia).toBeVisible();
  await copia.getByRole("button", { name: "Eliminar" }).click();
  await confirmacion(page).getByRole("button", { name: "ELIMINAR" }).click();
  await expect(copia).toBeHidden();
  await expect(tarjetaDelPaquete(page, NOMBRE_DEL_PAQUETE)).toBeVisible();
});

test("el editor no deja pasarse de los largos máximos", async ({ page }) => {
  await abrirElEditor(page);
  await abrirPrimeraPregunta(page);
  const pregunta = page.getByLabel("Pregunta");
  await pregunta.fill("");
  await pregunta.pressSequentially("x".repeat(110));
  expect((await pregunta.inputValue()).length).toBe(100);
  const correcta = page.getByLabel("Respuesta correcta");
  await correcta.fill("");
  await correcta.pressSequentially("y".repeat(40));
  expect((await correcta.inputValue()).length).toBe(30);
});
