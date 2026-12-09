import { test, expect } from "@playwright/test";
import {
  botonGirar,
  botonSalir,
  confirmacion,
  empezarPartida,
  girar,
  importarElPaqueteDePrueba,
  irALaPregunta,
  responderYSeguir,
  segundos,
} from "./ayudas";

test.beforeEach(async ({ page }) => {
  await importarElPaqueteDePrueba(page);
  await empezarPartida(page);
});

/** Un acierto: así hay progreso que se perdería al salir. */
async function ganarProgreso(page: import("@playwright/test").Page) {
  await girar(page);
  await irALaPregunta(page);
  await responderYSeguir(page, true);
}

test("sin progreso, SALIR vuelve al inicio sin preguntar", async ({ page }) => {
  await botonSalir(page).click();
  await expect(page.getByRole("button", { name: "TALLER" })).toBeVisible();
});

test("en plena pregunta, el reloj se congela mientras se confirma, y sigue al volver", async ({
  page,
}) => {
  await ganarProgreso(page);
  await girar(page);
  await irALaPregunta(page);
  await page.waitForTimeout(1_500);

  await botonSalir(page).click();
  await expect(confirmacion(page)).toBeVisible();
  await page.waitForTimeout(200);
  const antes = await segundos(page).innerText();
  await page.waitForTimeout(2_500);
  expect(await segundos(page).innerText()).toBe(antes);

  await confirmacion(page)
    .getByRole("button", { name: "SEGUIR JUGANDO" })
    .click();
  await expect(confirmacion(page)).toBeHidden();
  await page.waitForTimeout(1_600);
  expect(parseInt(await segundos(page).innerText())).toBeLessThan(
    parseInt(antes),
  );
});

test("si el giro termina mientras se confirma, la pantalla no cambia detrás", async ({
  page,
}) => {
  await ganarProgreso(page);
  await botonGirar(page).click();
  await botonSalir(page).click();
  await expect(confirmacion(page)).toBeVisible();
  await page.waitForTimeout(6_000);
  await expect(page.getByText("TE TOCÓ")).toBeHidden();
  await expect(page.getByText("Elegí una categoría")).toBeHidden();
  await confirmacion(page)
    .getByRole("button", { name: "SEGUIR JUGANDO" })
    .click();
  await expect(
    page.getByText("TE TOCÓ").or(page.getByText("Elegí una categoría")),
  ).toBeVisible({ timeout: 3_000 });
});

test("salir en pleno giro: la partida nueva no hereda nada", async ({
  page,
}) => {
  await ganarProgreso(page);
  await botonGirar(page).click();
  await botonSalir(page).click();
  await confirmacion(page).getByRole("button", { name: "SALIR" }).click();
  await expect(page.getByRole("button", { name: "TALLER" })).toBeVisible();

  await page.getByRole("button", { name: "JUGAR" }).click();
  await page.getByRole("button", { name: "JUGAR" }).click();
  await expect(botonGirar(page)).toBeVisible();
  await page.waitForTimeout(6_000);
  await expect(botonGirar(page)).toBeVisible();
  await expect(page.getByText("TE TOCÓ")).toBeHidden();
});

test("salir justo después de responder no deja nada en vuelo", async ({
  page,
}) => {
  await ganarProgreso(page);
  await girar(page);
  await irALaPregunta(page);
  await page
    .locator("main button:not([disabled])")
    .filter({ hasNotText: /SONIDO|SALIR/ })
    .first()
    .click();
  await botonSalir(page).click();
  await confirmacion(page).getByRole("button", { name: "SALIR" }).click();
  await page.waitForTimeout(2_500);
  await expect(page.getByRole("button", { name: "TALLER" })).toBeVisible();
});
