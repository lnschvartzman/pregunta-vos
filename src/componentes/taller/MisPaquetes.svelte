<script lang="ts">
  import type { Paquete } from "../../motor/tipos";
  import {
    BASE,
    abrirTaller,
    aplicacion,
    crearPaquete,
    duplicarPaquete,
    eliminarPaquete,
    importarPaquete,
    mostrar,
  } from "../../motor/aplicacion.svelte";
  import { cantidadDePreguntas } from "../../motor/paquetes";
  import { esJugable } from "../../motor/validacion";
  import {
    jsonAPaquete,
    nombreDeArchivo,
    paqueteAJson,
  } from "../../motor/intercambio";
  import { pedirConfirmacion } from "../Confirmacion.svelte";
  import Icono from "../Icono.svelte";
  import MiniRuleta from "../MiniRuleta.svelte";
  import { Textos } from "../../textos";

  let error = $state<string | null>(null);
  let problemasDeImportacion = $state<string[]>([]);
  let elegirArchivo = $state<HTMLInputElement>();

  async function intentar(operacion: () => Promise<unknown>) {
    error = null;
    try {
      await operacion();
    } catch (falla) {
      error = (falla as Error).message;
    }
  }

  async function eliminar(id: string, paquete: Paquete) {
    const confirmado = await pedirConfirmacion({
      titulo: Textos.tituloEliminarPaquete(paquete.nombre),
      mensaje: Textos.noSePuedeDeshacer,
      confirmar: Textos.eliminarEnMayusculas,
      cancelar: Textos.cancelarEnMayusculas,
    });
    if (confirmado) await intentar(() => eliminarPaquete(id));
  }

  function exportar(paquete: Paquete) {
    const archivo = new Blob([paqueteAJson($state.snapshot(paquete))], {
      type: "application/json",
    });
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(archivo);
    enlace.download = nombreDeArchivo(paquete);
    enlace.click();
    URL.revokeObjectURL(enlace.href);
  }

  async function importar() {
    const archivo = elegirArchivo!.files![0];
    elegirArchivo!.value = ""; // para poder volver a elegir el mismo archivo
    const resultado = jsonAPaquete(await archivo.text());
    if ("problemas" in resultado) {
      problemasDeImportacion = resultado.problemas;
      return;
    }
    problemasDeImportacion = [];
    await intentar(() => importarPaquete(resultado.paquete));
  }
</script>

{#snippet cabecera(paquete: Paquete)}
  <div class="cabecera">
    <div class="ruleta">
      <MiniRuleta colores={paquete.categorias.map(({ color }) => color)} />
    </div>
    <div class="datos">
      <span class="nombre">{paquete.nombre}</span>
      <span class="cantidad">
        {Textos.cantidadDePreguntas(cantidadDePreguntas(paquete))}
      </span>
      {#if !esJugable(paquete)}
        <span class="incompleto">{Textos.incompleto}</span>
      {/if}
    </div>
  </div>
{/snippet}

<div class="mis-paquetes">
  <button class="volver" onclick={() => mostrar("inicio")}>
    <Icono nombre="volver" />
    {Textos.volverAlInicio}
  </button>
  <h1>{Textos.taller}</h1>

  <div class="acciones">
    <button
      class="boton-principal accion nuevo"
      onclick={() => intentar(async () => abrirTaller(await crearPaquete()))}
    >
      <Icono nombre="mas" />
      {Textos.nuevoPaquete}
    </button>
    <button
      class="boton-secundario accion"
      onclick={() => elegirArchivo!.click()}
    >
      <Icono nombre="importar" />
      {Textos.importar}
    </button>
  </div>

  {#if error}
    <p class="aviso-error">{error}</p>
  {/if}

  {#if problemasDeImportacion.length > 0}
    <div class="importacion-fallida">
      <p>{Textos.importacionFallida}</p>
      <ul>
        {#each problemasDeImportacion as problema, i (i)}
          <li>{problema}</li>
        {/each}
      </ul>
    </div>
  {/if}

  {#if aplicacion.paquetes.length > 0}
    <ul class="lista">
      {#each aplicacion.paquetes as { id, paquete } (id)}
        <li class="paquete">
          {@render cabecera(paquete)}
          <button class="editar" onclick={() => abrirTaller(id)}>
            {Textos.editar}
          </button>
          <div class="botones">
            <button onclick={() => intentar(() => duplicarPaquete(id))}>
              <Icono nombre="duplicar" />
              {Textos.duplicar}
            </button>
            <button onclick={() => exportar(paquete)}>
              <Icono nombre="exportar" />
              {Textos.exportar}
            </button>
            <button class="peligro" onclick={() => eliminar(id, paquete)}>
              <Icono nombre="eliminar" />
              {Textos.eliminar}
            </button>
          </div>
        </li>
      {/each}
    </ul>
  {/if}

  <section class="incluido">
    <h2>{Textos.incluidoConElJuego}</h2>
    <p>{Textos.elBaseNoSeModifica}</p>
    <div class="paquete base">
      {@render cabecera(BASE.paquete)}
      <div class="botones">
        <button
          class="duplicar-base"
          onclick={() =>
            intentar(async () => abrirTaller(await duplicarPaquete(BASE.id)))}
        >
          {Textos.duplicarElBase}
        </button>
        <button onclick={() => exportar(BASE.paquete)}>
          <Icono nombre="exportar" />
          {Textos.exportar}
        </button>
      </div>
    </div>
  </section>
</div>

<input
  class="oculto"
  type="file"
  accept=".json,application/json"
  bind:this={elegirArchivo}
  onchange={importar}
/>

<style>
  .mis-paquetes {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: var(--espacio-3);
  }

  .volver {
    align-self: flex-start;
    display: flex;
    align-items: center;
    gap: var(--espacio-1);
    padding: var(--espacio-1) 0;
    border: none;
    background: none;
    color: var(--color-texto);
    font-family: inherit;
    font-size: var(--texto-sm);
    font-weight: 800;
    cursor: pointer;
  }

  h1 {
    font-size: var(--texto-lg);
    font-weight: 900;
  }

  button {
    font-family: inherit;
    cursor: pointer;
  }

  .acciones {
    display: flex;
    gap: var(--espacio-2);
  }

  .accion {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--espacio-2);
    padding: var(--espacio-3) var(--espacio-4);
    border-radius: var(--radio-md);
    font-size: var(--texto-sm);
  }
  .nuevo {
    flex: 1;
    /* En el celular ocupa el ancho; en una pantalla ancha no hace falta tanto. */
    max-width: 22rem;
  }

  .aviso-error {
    color: var(--color-error-claro);
    font-size: var(--texto-sm);
    font-weight: 800;
  }

  .importacion-fallida {
    color: var(--color-error-claro);
    font-size: var(--texto-sm);
    font-weight: 700;
  }
  .importacion-fallida p {
    font-weight: 900;
    margin-bottom: var(--espacio-1);
  }
  .importacion-fallida ul {
    padding-left: var(--espacio-4);
  }

  .lista {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 21rem), 1fr));
    gap: var(--espacio-3);
    list-style: none;
  }

  .paquete {
    display: flex;
    flex-direction: column;
    gap: var(--espacio-3);
    padding: var(--espacio-4);
    border-radius: var(--radio-lg);
    background: var(--blanco);
    color: var(--color-texto-oscuro);
    box-shadow: var(--sombra-sm);
  }

  .cabecera {
    display: flex;
    align-items: center;
    gap: var(--espacio-3);
  }

  .ruleta {
    flex-shrink: 0;
    width: 3.25rem;
  }

  .datos {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }

  .nombre {
    overflow: hidden;
    font-size: var(--texto-base);
    font-weight: 900;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .cantidad {
    color: var(--color-texto-tenue);
    font-size: var(--texto-sm);
    font-weight: 800;
  }

  .incompleto {
    color: var(--color-error);
    font-size: var(--texto-sm);
    font-weight: 900;
  }

  .editar {
    padding: var(--espacio-3) 0;
    border: none;
    border-radius: var(--radio-md);
    background: var(--color-texto-oscuro);
    color: var(--blanco);
    font-size: var(--texto-sm);
    font-weight: 900;
    letter-spacing: 0.06em;
  }

  .botones {
    display: flex;
    gap: var(--espacio-1);
    margin-top: calc(-1 * var(--espacio-1));
  }
  .botones button {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--espacio-1);
    padding: var(--espacio-2) var(--espacio-1);
    border: none;
    border-radius: var(--radio-sm);
    background: none;
    color: inherit;
    font-size: var(--texto-sm);
    font-weight: 800;
  }
  .botones .peligro {
    color: var(--color-error);
  }

  .incluido {
    display: flex;
    flex-direction: column;
    gap: var(--espacio-2);
    margin-top: var(--espacio-3);
  }
  .incluido h2 {
    font-size: var(--texto-sm);
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-texto-suave);
  }
  .incluido p {
    color: var(--color-texto-suave);
    font-size: var(--texto-sm);
    font-weight: 700;
  }

  .base {
    max-width: 30rem;
    border: 1px solid var(--color-borde);
    background: var(--tinte-blanco-05);
    color: var(--color-texto);
    box-shadow: none;
  }
  .base .cantidad {
    color: var(--color-texto-suave);
  }
  .base .botones {
    margin-top: 0;
    gap: var(--espacio-2);
  }
  .base .duplicar-base {
    flex: 2;
    padding: var(--espacio-3) 0;
    border: 2px solid var(--color-borde-fuerte);
    border-radius: var(--radio-md);
    font-weight: 900;
    letter-spacing: 0.06em;
  }

  .oculto {
    display: none;
  }
</style>
