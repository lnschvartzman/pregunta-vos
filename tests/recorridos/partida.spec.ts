import { test, expect } from "@playwright/test";
import {
  botonGirar,
  dejarAUnPasoDeGanar,
  empezarPartida,
  importarElPaqueteDePrueba,
  irALaPregunta,
  llegarALaCorona,
  responder,
  responderYSeguir,
} from "./ayudas";

test("una partida completa: girar, responder, ganar coronas y llegar a la victoria", async ({
  page,
}) => {
  await importarElPaqueteDePrueba(page);
  await empezarPartida(page, "Juan", "Carlos");
  await expect(page.getByText("Juan")).toBeVisible();
  await expect(page.getByText("Carlos")).toBeVisible();

  // Primera corona, jugando de verdad: aciertos hasta que se abre la corona.
  await llegarALaCorona(page);
  await irALaPregunta(page);
  await responderYSeguir(page, true);
  await expect(botonGirar(page)).toBeVisible();

  // La última corona: con el panel, a un paso de ganar.
  await dejarAUnPasoDeGanar(page);
  await llegarALaCorona(page);
  await irALaPregunta(page);
  await responder(page, true);
  await expect(page.getByText("¡FELICITACIONES!")).toBeVisible({
    timeout: 5_000,
  });
  await expect(page.getByText("Ganó 6 a 0")).toBeVisible();

  // Revancha con los mismos jugadores.
  await page.getByRole("button", { name: "NUEVA PARTIDA" }).click();
  await expect(botonGirar(page)).toBeVisible();
  await expect(page.getByText("Juan")).toBeVisible();
});

test("una respuesta muestra si estuvo bien antes de seguir", async ({
  page,
}) => {
  await importarElPaqueteDePrueba(page);
  await empezarPartida(page);
  await expect(page.getByText("Jugador 1")).toBeVisible();
  await botonGirar(page).click();
  await expect(
    page.getByText("TE TOCÓ").or(page.getByText("Elegí una categoría")),
  ).toBeVisible({ timeout: 10_000 });
  await irALaPregunta(page);
  await responder(page, false);
  // La pregunta queda a la vista un momento, con las opciones bloqueadas.
  await expect(page.getByRole("heading", { level: 2 })).toBeVisible();
  await expect(page.locator("main button:disabled").first()).toBeVisible();
  await expect(botonGirar(page)).toBeVisible({ timeout: 5_000 });
});
