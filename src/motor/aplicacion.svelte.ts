// El estado de la aplicación, por encima de la partida: en qué pantalla se
// está, qué paquetes hay y qué se recuerda entre visitas.

import type { Paquete } from "./tipos";
import base from "../paquetes/base.json";
import {
  eliminarPaquete as borrarDelAlmacen,
  guardarPaquete,
  guardarPreferencia,
  leerPreferencia,
  listarPaquetes,
  type Preferencia,
} from "./almacen";
import { nuevoId, paqueteNuevo } from "./edicion";
import {
  ID_DEL_BASE,
  esRegistroValido,
  ordenarPorModificacion,
  type PaqueteGuardado,
} from "./paquetes";
import { abandonarPartida, empezarPartida } from "./partida.svelte";
import { Textos } from "../textos";

export type Pantalla = "inicio" | "elegir" | "partida" | "taller";

interface Aplicacion {
  cargando: boolean;
  pantalla: Pantalla;
  /** Los del usuario, los más recientes primero (sin el paquete base). */
  paquetes: PaqueteGuardado[];
  idDelUltimoJugado: string | null;
  /** El paquete abierto en el editor; null es la lista del taller. */
  idEnEdicion: string | null;
  nombres: string[];
  sonido: boolean;
}

export const aplicacion = $state<Aplicacion>({
  cargando: true,
  pantalla: "inicio",
  paquetes: [],
  idDelUltimoJugado: null,
  idEnEdicion: null,
  nombres: ["", ""],
  sonido: true,
});

export const BASE: PaqueteGuardado = {
  id: ID_DEL_BASE,
  paquete: base,
  modificado: 0,
};

export const todosLosPaquetes = () => [...aplicacion.paquetes, BASE];

export const buscarPaquete = (id: string) =>
  todosLosPaquetes().find((registro) => registro.id === id)!;

/** Si no se puede recordar una preferencia, el usuario no pierde nada. */
function recordar(clave: Preferencia, valor: unknown) {
  guardarPreferencia(clave, valor).catch(() => {});
}

export async function inicializar() {
  try {
    const guardados = await listarPaquetes();
    aplicacion.paquetes = ordenarPorModificacion(
      guardados.filter(esRegistroValido),
    );
    const ultimo = await leerPreferencia("ultimoPaqueteJugado");
    if (typeof ultimo === "string") aplicacion.idDelUltimoJugado = ultimo;
    const nombres = await leerPreferencia("nombres");
    if (Array.isArray(nombres)) aplicacion.nombres = nombres;
    const sonido = await leerPreferencia("sonido");
    if (typeof sonido === "boolean") aplicacion.sonido = sonido;
  } finally {
    aplicacion.cargando = false;
  }
}

export function mostrar(pantalla: Pantalla) {
  aplicacion.pantalla = pantalla;
}

export function abrirTaller(idEnEdicion: string | null = null) {
  aplicacion.idEnEdicion = idEnEdicion;
  aplicacion.pantalla = "taller";
}

export function jugar(id: string) {
  const { paquete } = $state.snapshot(buscarPaquete(id));
  empezarPartida(paquete.categorias, $state.snapshot(aplicacion.nombres));
  aplicacion.idDelUltimoJugado = id;
  recordar("ultimoPaqueteJugado", id);
  recordar("nombres", $state.snapshot(aplicacion.nombres));
  aplicacion.pantalla = "partida";
}

export function salirDeLaPartida() {
  abandonarPartida();
  aplicacion.pantalla = "inicio";
}

export function alternarSonido() {
  aplicacion.sonido = !aplicacion.sonido;
  recordar("sonido", aplicacion.sonido);
}

// Las operaciones del taller guardan primero y cambian la lista después: si
// guardar falla, la lista sigue diciendo la verdad. Si falla, el error llega a
// la pantalla con un mensaje para el usuario.

async function agregar(paquete: Paquete): Promise<string> {
  const registro = { id: nuevoId(), paquete, modificado: Date.now() };
  await guardarPaquete(registro);
  aplicacion.paquetes = [registro, ...aplicacion.paquetes];
  return registro.id;
}

export const crearPaquete = () =>
  agregar(paqueteNuevo(Textos.nombreDePaqueteNuevo));

export const importarPaquete = (paquete: Paquete) => agregar(paquete);

export function duplicarPaquete(id: string) {
  const { paquete } = $state.snapshot(buscarPaquete(id));
  return agregar({ ...paquete, nombre: Textos.nombreDeCopia(paquete.nombre) });
}

export async function guardarCambios(id: string, paquete: Paquete) {
  const registro = { id, paquete, modificado: Date.now() };
  await guardarPaquete(registro);
  aplicacion.paquetes = [
    registro,
    ...aplicacion.paquetes.filter((p) => p.id !== id),
  ];
}

export async function eliminarPaquete(id: string) {
  await borrarDelAlmacen(id);
  aplicacion.paquetes = aplicacion.paquetes.filter((p) => p.id !== id);
}
