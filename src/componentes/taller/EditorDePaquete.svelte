<script lang="ts">
  import { untrack } from "svelte";
  import type { Categoria, Paquete } from "../../motor/tipos";
  import {
    abrirTaller,
    buscarPaquete,
    guardarCambios,
  } from "../../motor/aplicacion.svelte";
  import { problemasDelPaquete, type Problema } from "../../motor/validacion";
  import { categoriaNueva } from "../../motor/edicion";
  import { pedirConfirmacion } from "../Confirmacion.svelte";
  import Icono from "../Icono.svelte";
  import MiniRuleta from "../MiniRuleta.svelte";
  import EditorCategoria from "./EditorCategoria.svelte";
  import { Textos } from "../../textos";

  interface Props {
    id: string;
  }
  let { id }: Props = $props();

  // Se edita una copia: lo guardado no cambia hasta tocar GUARDAR. App.svelte
  // vuelve a crear el editor para otro paquete, así que el id se lee una vez.
  const idDelPaquete = untrack(() => id);
  let borrador = $state<Paquete>(
    structuredClone($state.snapshot(buscarPaquete(idDelPaquete).paquete)),
  );

  // Se marca al editar (cualquier campo de texto avisa con su evento `input`)
  // en vez de comparar el paquete entero en cada tecla: con fotos, eso traba.
  let sinGuardar = $state(false);
  let guardando = $state(false);
  let errorAlGuardar = $state<string | null>(null);
  const marcarCambio = () => (sinGuardar = true);

  const problemas = $derived(problemasDelPaquete(borrador));
  const problemasDe = (c: number) => problemas.filter((p) => p.categoria === c);

  function estadoDe(categoria: Categoria, problemas: Problema[]) {
    const preguntasConProblemas = new Set(
      problemas.flatMap((p) => p.pregunta ?? []),
    ).size;
    if (problemas.length === 0)
      return Textos.cantidadDePreguntas(categoria.preguntas.length);
    if (categoria.preguntas.length === 0) return Textos.sinPreguntas;
    if (categoria.icono.trim() === "") return Textos.faltaElIcono;
    if (preguntasConProblemas > 0)
      return Textos.preguntasIncompletas(preguntasConProblemas);
    return Textos.categoriaIncompleta;
  }

  // En el celular, abrir una categoría reemplaza a la lista; en pantallas
  // anchas se ven las dos a la vez (lo resuelve el CSS).
  let abierta = $state<number | null>(null);
  let creando = $state(false);
  let nombreNuevo = $state("");

  function crearCategoria(evento: SubmitEvent) {
    evento.preventDefault();
    borrador.categorias.push(
      categoriaNueva(nombreNuevo.trim(), borrador.categorias.length),
    );
    abierta = borrador.categorias.length - 1;
    creando = false;
    nombreNuevo = "";
    marcarCambio();
  }

  function eliminarCategoria(c: number) {
    borrador.categorias.splice(c, 1);
    abierta = null;
    marcarCambio();
  }

  async function guardar() {
    guardando = true;
    errorAlGuardar = null;
    try {
      await guardarCambios(idDelPaquete, $state.snapshot(borrador));
      sinGuardar = false;
    } catch (falla) {
      errorAlGuardar = (falla as Error).message;
    }
    guardando = false;
  }

  async function volver() {
    const confirmado =
      !sinGuardar ||
      (await pedirConfirmacion({
        titulo: Textos.tituloSalirSinGuardar,
        mensaje: Textos.mensajeSalirSinGuardar,
        confirmar: Textos.salirSinGuardar,
        cancelar: Textos.seguirEditando,
      }));
    if (confirmado) abrirTaller();
  }
</script>

<div
  class="editor"
  class:con-categoria={abierta !== null}
  oninput={marcarCambio}
>
  <div class="barra">
    <button class="volver" onclick={volver}>
      <Icono nombre="volver" />
      {Textos.volverAMisPaquetes}
    </button>
    <button
      class="boton-principal guardar"
      onclick={guardar}
      disabled={!sinGuardar || guardando}
    >
      {guardando
        ? Textos.guardando
        : sinGuardar
          ? Textos.guardarCambios
          : Textos.guardado}
    </button>
    {#if errorAlGuardar}
      <p class="error-de-guardado">{errorAlGuardar}</p>
    {/if}
  </div>

  <div class="columnas">
    <section class="lista">
      <div class="identidad">
        <div class="ruleta">
          <MiniRuleta colores={borrador.categorias.map(({ color }) => color)} />
        </div>
        <label class="campo-nombre">
          <span>{Textos.campoNombreDelPaquete}</span>
          <input bind:value={borrador.nombre} />
        </label>
      </div>

      {#each problemas.filter((p) => p.categoria === undefined) as problema, i (i)}
        <p class="mensaje-general">{problema.mensaje}</p>
      {/each}

      <h2>{Textos.tituloCategorias(borrador.categorias.length)}</h2>

      <ul class="categorias">
        {#each borrador.categorias as categoria, c (c)}
          <li>
            <button
              class="categoria"
              class:abierta={abierta === c}
              style="--color-categoria: {categoria.color}"
              onclick={() => (abierta = c)}
            >
              <span class="icono" class:vacio={categoria.icono.trim() === ""}>
                {categoria.icono}
              </span>
              <span class="datos">
                <span class="nombre">{categoria.nombre}</span>
                <span
                  class="estado-categoria"
                  class:problema={problemasDe(c).length > 0}
                >
                  {estadoDe(categoria, problemasDe(c))}
                </span>
              </span>
            </button>
          </li>
        {/each}
      </ul>

      {#if creando}
        <form class="nueva" onsubmit={crearCategoria}>
          <!-- svelte-ignore a11y_autofocus -->
          <input
            bind:value={nombreNuevo}
            placeholder={Textos.nombreDeLaNuevaCategoria}
            oninput={(evento) => evento.stopPropagation()}
            autofocus
          />
          <div class="fila">
            <button
              type="button"
              class="boton-secundario"
              onclick={() => (creando = false)}
            >
              {Textos.cancelar}
            </button>
            <button
              type="submit"
              class="boton-principal"
              disabled={nombreNuevo.trim() === ""}
            >
              {Textos.crear}
            </button>
          </div>
        </form>
      {:else}
        <button class="agregar" onclick={() => (creando = true)}>
          <Icono nombre="mas" />
          {Textos.nuevaCategoria}
        </button>
      {/if}
    </section>

    <section class="detalle">
      {#if abierta !== null}
        {#key abierta}
          <EditorCategoria
            bind:categoria={borrador.categorias[abierta]}
            problemas={problemasDe(abierta)}
            alCambiar={marcarCambio}
            alVolver={() => (abierta = null)}
            alEliminar={() => eliminarCategoria(abierta!)}
          />
        {/key}
      {:else}
        <p class="vacio">{Textos.elegiUnaCategoriaParaEditar}</p>
      {/if}
    </section>
  </div>
</div>

<style>
  .editor {
    width: 100%;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: var(--espacio-3);
  }

  /* Abajo en el celular, a mano del pulgar; arriba en pantallas anchas. */
  .barra {
    order: 2;
    position: sticky;
    bottom: 0;
    z-index: 1;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espacio-2);
    padding: var(--espacio-2) 0;
    background: var(--color-fondo);
  }

  .volver {
    display: flex;
    align-items: center;
    gap: var(--espacio-1);
    padding: var(--espacio-2) 0;
    border: none;
    background: none;
    color: var(--color-texto);
    font-family: inherit;
    font-size: var(--texto-sm);
    font-weight: 800;
    cursor: pointer;
  }

  .guardar {
    margin-left: auto;
  }
  /* GUARDADO: no hay nada que guardar. Se apaga, pero se lee. */
  .barra .guardar:disabled {
    border: 2px solid var(--color-borde);
    background: none;
    color: var(--color-texto-suave);
    box-shadow: none;
    opacity: 1;
  }

  .error-de-guardado {
    flex-basis: 100%;
    color: var(--color-error);
    font-size: var(--texto-sm);
    font-weight: 800;
  }

  .columnas {
    order: 1;
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  .lista,
  .detalle {
    display: flex;
    flex-direction: column;
    gap: var(--espacio-3);
    min-width: 0;
  }

  .detalle,
  .con-categoria .lista {
    display: none;
  }
  .con-categoria .detalle {
    display: flex;
  }

  .vacio {
    margin: auto;
    padding: var(--espacio-5);
    color: var(--color-texto-suave);
    font-weight: 800;
    text-align: center;
  }

  @media (min-width: 56.25rem) {
    .barra {
      order: 0;
      top: 0;
      bottom: auto;
      padding: var(--espacio-3) 0;
      border-bottom: 1px solid var(--color-borde);
    }

    .columnas {
      display: grid;
      grid-template-columns: 20rem minmax(0, 1fr);
      gap: var(--espacio-5);
      align-items: start;
    }
    .lista,
    .detalle,
    .con-categoria .lista {
      display: flex;
    }
    .lista {
      position: sticky;
      /* Debajo de la barra pegada arriba (que mide ~5.5rem con su borde). */
      top: 6.5rem;
    }
  }

  .identidad {
    display: flex;
    align-items: flex-end;
    gap: var(--espacio-3);
  }
  .ruleta {
    flex-shrink: 0;
    width: 4rem;
  }

  .campo-nombre {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: var(--espacio-1);
    color: var(--color-texto-suave);
    font-size: var(--texto-sm);
    font-weight: 800;
  }
  .campo-nombre input {
    width: 100%;
    padding: var(--espacio-2) var(--espacio-3);
    border: 2px solid var(--color-borde);
    border-radius: var(--radio-sm);
    background: var(--tinte-blanco-05);
    color: var(--color-texto);
    font-family: inherit;
    font-size: var(--texto-lg);
    font-weight: 900;
  }

  h2 {
    font-size: var(--texto-sm);
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-texto-suave);
  }

  .mensaje-general {
    color: var(--color-error-claro);
    font-size: var(--texto-sm);
    font-weight: 800;
  }

  .categorias {
    display: flex;
    flex-direction: column;
    gap: var(--espacio-2);
    list-style: none;
  }

  .categoria {
    width: 100%;
    display: flex;
    align-items: center;
    gap: var(--espacio-3);
    padding: var(--espacio-2) var(--espacio-3);
    border: none;
    border-radius: var(--radio-md);
    background: var(--blanco);
    color: var(--color-texto-oscuro);
    font-family: inherit;
    font-size: var(--texto-base);
    text-align: left;
    cursor: pointer;
    box-shadow: var(--sombra-sm);
  }
  /* Solo tiene sentido marcarla cuando se ve al lado (pantallas anchas). */
  .categoria.abierta {
    box-shadow:
      0 0 0 3px var(--color-categoria),
      var(--sombra-sm);
  }

  .icono {
    flex-shrink: 0;
    width: 2.5rem;
    height: 2.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: color-mix(in srgb, var(--color-categoria) 16%, var(--blanco));
    font-size: 1.4rem;
  }
  /* Sin ícono: el aro queda punteado, sin relleno (nada de un emoji comodín). */
  .icono.vacio {
    box-sizing: border-box;
    border: 2px dashed var(--color-categoria);
    background: none;
  }

  .datos {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .nombre {
    overflow: hidden;
    font-weight: 900;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .estado-categoria {
    color: var(--color-texto-tenue);
    font-size: var(--texto-sm);
    font-weight: 800;
  }
  .estado-categoria.problema {
    color: var(--color-error);
  }

  .agregar {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--espacio-2);
    padding: var(--espacio-3);
    border: 2px dashed var(--color-borde);
    border-radius: var(--radio-md);
    background: none;
    color: var(--color-texto);
    font-family: inherit;
    font-weight: 900;
    font-size: var(--texto-sm);
    letter-spacing: 0.06em;
    cursor: pointer;
  }

  .nueva {
    display: flex;
    flex-direction: column;
    gap: var(--espacio-2);
    padding: var(--espacio-3);
    border-radius: var(--radio-md);
    background: var(--blanco);
  }
  .nueva input {
    width: 100%;
    padding: var(--espacio-2) var(--espacio-3);
    border: 2px solid var(--tinte-negro-15);
    border-radius: var(--radio-sm);
    background: var(--color-superficie-clara);
    color: var(--color-texto-oscuro);
    font-family: inherit;
    font-size: var(--texto-base);
  }

  .fila {
    display: flex;
    gap: var(--espacio-2);
  }
  .fila > button {
    flex: 1;
  }

  .guardar,
  .nueva button {
    padding: var(--espacio-2) var(--espacio-4);
    border-radius: var(--radio-md);
    font-size: var(--texto-sm);
  }
  .guardar {
    padding-block: var(--espacio-3);
  }
</style>
