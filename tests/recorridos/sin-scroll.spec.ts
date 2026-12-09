import { test, expect } from "@playwright/test";
import {
  RUTA_DEL_PAQUETE_CON_IMAGENES,
  altoDeLaPagina,
  empezarPartida,
  girar,
  importar,
  importarElPaqueteDePrueba,
  irALaPregunta,
} from "./ayudas";

test("la ruleta entra sin scroll en un celular de 360 × 640", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await importarElPaqueteDePrueba(page);
  await empezarPartida(page);
  expect(await altoDeLaPagina(page)).toBeLessThanOrEqual(640);
});

test("la ruleta entra sin scroll en una computadora de 1280 × 650", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 650 });
  await importarElPaqueteDePrueba(page);
  await empezarPartida(page);
  expect(await altoDeLaPagina(page)).toBeLessThanOrEqual(650);
});

// Con una pregunta corta: una larga con imagen puede scrollear un poco en
// celulares de 360 de ancho, y eso se aceptó.
test("una pregunta corta con imagen entra sin scroll en un celular de 360 × 640", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await importar(page, RUTA_DEL_PAQUETE_CON_IMAGENES, "Paquete con imágenes");
  await page.getByRole("button", { name: "JUGAR" }).click();
  await page.getByText("Paquete con imágenes").click();
  await page.getByRole("button", { name: "JUGAR" }).click();
  await girar(page);
  await irALaPregunta(page);
  await page.waitForFunction(() =>
    [...document.images].every((imagen) => imagen.complete),
  );
  await page.waitForTimeout(1_000);
  expect(await altoDeLaPagina(page)).toBeLessThanOrEqual(640);
});
