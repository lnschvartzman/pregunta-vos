// Dónde viven los paquetes y las preferencias entre visitas: IndexedDB, que
// admite cientos de megas (localStorage admite unos 5 MB: pocas fotos).
// Lo que se guarda tiene que ser un objeto común, no uno de Svelte
// (`$state.snapshot`).

import type { PaqueteGuardado } from "./paquetes";
import { Textos } from "../textos";

const PAQUETES = "paquetes";
const PREFERENCIAS = "preferencias";

let base: Promise<IDBDatabase> | undefined;

function abrirBase(): Promise<IDBDatabase> {
  base ??= new Promise((resolver, rechazar) => {
    const pedido = indexedDB.open("pregunta-vos", 2);
    pedido.onupgradeneeded = () => {
      for (const almacen of [PAQUETES, PREFERENCIAS]) {
        if (!pedido.result.objectStoreNames.contains(almacen)) {
          pedido.result.createObjectStore(almacen);
        }
      }
    };
    pedido.onsuccess = () => resolver(pedido.result);
    pedido.onerror = () => rechazar(pedido.error);
  });
  return base;
}

/** Corre una operación y espera a que quede escrita de verdad. */
async function operar<T>(
  almacen: string,
  modo: IDBTransactionMode,
  operacion: (almacen: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await abrirBase();
  return new Promise((resolver, rechazar) => {
    const transaccion = db.transaction(almacen, modo);
    const pedido = operacion(transaccion.objectStore(almacen));
    transaccion.oncomplete = () => resolver(pedido.result);
    transaccion.onerror = transaccion.onabort = () =>
      rechazar(
        new Error(
          transaccion.error?.name === "QuotaExceededError"
            ? Textos.problemas.sinEspacio
            : Textos.problemas.noSePudoGuardar,
        ),
      );
  });
}

export const listarPaquetes = (): Promise<unknown[]> =>
  operar(PAQUETES, "readonly", (almacen) => almacen.getAll());

export const guardarPaquete = (registro: PaqueteGuardado) =>
  operar(PAQUETES, "readwrite", (almacen) =>
    almacen.put(registro, registro.id),
  );

export const eliminarPaquete = (id: string) =>
  operar(PAQUETES, "readwrite", (almacen) => almacen.delete(id));

export type Preferencia = "ultimoPaqueteJugado" | "nombres" | "sonido";

export const leerPreferencia = (clave: Preferencia): Promise<unknown> =>
  operar(PREFERENCIAS, "readonly", (almacen) => almacen.get(clave));

export const guardarPreferencia = (clave: Preferencia, valor: unknown) =>
  operar(PREFERENCIAS, "readwrite", (almacen) => almacen.put(valor, clave));
