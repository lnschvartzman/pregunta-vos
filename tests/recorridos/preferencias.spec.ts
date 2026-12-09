import { test, expect } from "@playwright/test";
import {
  NOMBRE_DEL_PAQUETE,
  botonSalir,
  controlDeSonido,
  empezarPartida,
  importarElPaqueteDePrueba,
} from "./ayudas";

test("se recuerdan el último paquete, los nombres y el sonido apagado", async ({
  page,
}) => {
  await importarElPaqueteDePrueba(page);
  await empezarPartida(page, "Juan", "Carlos");
  await expect(controlDeSonido(page)).toBeChecked();
  await controlDeSonido(page).click();
  await expect(controlDeSonido(page)).not.toBeChecked();
  await botonSalir(page).click();

  await page.reload();
  await page.getByRole("button", { name: "JUGAR" }).click();
  await expect(
    page.getByRole("radio", { name: new RegExp(NOMBRE_DEL_PAQUETE) }),
  ).toBeChecked();
  await expect(page.getByPlaceholder("Jugador 1")).toHaveValue("Juan");
  await expect(page.getByPlaceholder("Jugador 2")).toHaveValue("Carlos");
  await page.getByRole("button", { name: "JUGAR" }).click();
  await expect(controlDeSonido(page)).not.toBeChecked();
});
