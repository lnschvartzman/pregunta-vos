<script lang="ts">
  import type { Categoria } from "../../motor/tipos";
  import type { Problema } from "../../motor/validacion";
  import {
    COLORES_DE_CATEGORIA,
    EMOJIS_DE_CATEGORIA,
    preguntaNueva,
  } from "../../motor/edicion";
  import { pedirConfirmacion } from "../Confirmacion.svelte";
  import Icono from "../Icono.svelte";
  import EditorPregunta from "./EditorPregunta.svelte";
  import { Textos } from "../../textos";

  interface Props {
    categoria: Categoria;
    /** Los de esta categoría y sus preguntas. */
    problemas: Problema[];
    alCambiar: () => void;
    alVolver: () => void;
    alEliminar: () => void;
  }
  let {
    categoria = $bindable(),
    problemas,
    alCambiar,
    alVolver,
    alEliminar,
  }: Props = $props();

  const colorPropio = $derived(
    !COLORES_DE_CATEGORIA.some(
      ({ color }) => color === categoria.color.toLowerCase(),
    ),
  );

  // Una sola pregunta abierta a la vez: con varias, en un celular la pantalla
  // se vuelve inmanejable.
  let abierta = $state<number | null>(null);

  function agregarPregunta() {
    categoria.preguntas.push(preguntaNueva());
    abierta = categoria.preguntas.length - 1;
    alCambiar();
  }

  async function eliminarPregunta(p: number) {
    const confirmado = await pedirConfirmacion({
      titulo: Textos.tituloEliminarPregunta,
      mensaje: Textos.noSePuedeDeshacer,
      confirmar: Textos.eliminarEnMayusculas,
      cancelar: Textos.cancelarEnMayusculas,
    });
    if (!confirmado) return;
    categoria.preguntas.splice(p, 1);
    abierta = null;
    alCambiar();
  }

  async function eliminarCategoria() {
    const confirmado = await pedirConfirmacion({
      titulo: Textos.tituloEliminarCategoria(categoria.nombre),
      mensaje: Textos.mensajeEliminarCategoria,
      confirmar: Textos.eliminarEnMayusculas,
      cancelar: Textos.cancelarEnMayusculas,
    });
    if (confirmado) alEliminar();
  }
</script>

<button class="volver" onclick={alVolver}>
  <Icono nombre="volver" />
  {Textos.volverACategorias}
</button>

<section class="tarjeta" style="--color-categoria: {categoria.color}">
  <div class="aro" class:vacio={categoria.icono.trim() === ""}>
    {categoria.icono}
  </div>

  <label class="campo">
    <span>{Textos.campoNombre}</span>
    <input bind:value={categoria.nombre} />
  </label>

  <fieldset class="campo">
    <legend>{Textos.campoColor}</legend>
    <div class="muestras">
      {#each COLORES_DE_CATEGORIA as { color, nombre } (color)}
        <label class="muestra" style="--muestra: {color}">
          <input
            type="radio"
            name="color"
            aria-label={nombre}
            checked={categoria.color.toLowerCase() === color}
            onchange={() => (categoria.color = color)}
          />
        </label>
      {/each}
      <label class="otro" class:elegido={colorPropio}>
        {#if colorPropio}
          <span class="punto" style="--muestra: {categoria.color}"></span>
        {:else}
          <Icono nombre="mas" />
        {/if}
        {Textos.otroColor}
        <input type="color" bind:value={categoria.color} />
      </label>
    </div>
  </fieldset>

  <fieldset class="campo">
    <legend>{Textos.campoIcono}</legend>
    <div class="emojis">
      {#each EMOJIS_DE_CATEGORIA as emoji (emoji)}
        <label class="opcion-emoji">
          <input
            type="radio"
            name="icono"
            value={emoji}
            bind:group={categoria.icono}
          />
          {emoji}
        </label>
      {/each}
    </div>
    <input
      class="emoji"
      bind:value={categoria.icono}
      placeholder={Textos.escribiOtroEmoji}
    />
  </fieldset>

  {#each problemas.filter((p) => p.pregunta === undefined) as problema, i (i)}
    <p class="problema">{problema.mensaje}</p>
  {/each}

  <button class="eliminar" onclick={eliminarCategoria}>
    {Textos.eliminarCategoria}
  </button>
</section>

<h2 class="titulo">
  {Textos.tituloPreguntas} ({categoria.preguntas.length})
</h2>

<div class="preguntas">
  {#each categoria.preguntas, p (p)}
    <EditorPregunta
      bind:pregunta={categoria.preguntas[p]}
      numero={p + 1}
      abierta={abierta === p}
      problemas={problemas.filter((problema) => problema.pregunta === p)}
      {alCambiar}
      alAlternar={() => (abierta = abierta === p ? null : p)}
      alEliminar={() => eliminarPregunta(p)}
    />
  {/each}
</div>

<button class="agregar" onclick={agregarPregunta}>
  <Icono nombre="mas" />
  {Textos.nuevaPregunta}
</button>

<style>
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

  /* En pantallas anchas la lista de categorías está siempre a la vista, al
     costado: volver a ella no hace falta (mismo corte que EditorDePaquete).
     Va DESPUÉS de la regla base: si no, su `display: flex` lo pisa. */
  @media (min-width: 56.25rem) {
    .volver {
      display: none;
    }
  }

  .tarjeta {
    display: flex;
    flex-direction: column;
    gap: var(--espacio-3);
    padding: var(--espacio-4);
    border-radius: var(--radio-lg);
    background: var(--blanco);
    color: var(--color-texto-oscuro);
    box-shadow:
      0 0 0 4px var(--color-categoria),
      var(--sombra-lg);
  }

  .aro {
    width: var(--aro-tarjeta);
    height: var(--aro-tarjeta);
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: color-mix(in srgb, var(--color-categoria) 16%, var(--blanco));
    font-size: var(--icono-aro);
  }
  /* Sin ícono: el aro queda punteado, sin relleno (nada de un emoji comodín). */
  .aro.vacio {
    box-sizing: border-box;
    border: 3px dashed var(--color-categoria);
    background: none;
  }

  .campo {
    display: flex;
    flex-direction: column;
    gap: var(--espacio-1);
    min-width: 0;
    margin: 0;
    padding: 0;
    border: none;
    font-size: var(--texto-sm);
    font-weight: 800;
    color: var(--color-texto-tenue);
  }

  .campo legend {
    margin-bottom: var(--espacio-1);
    padding: 0;
  }

  .campo input {
    width: 100%;
    padding: var(--espacio-2) var(--espacio-3);
    border: 2px solid var(--tinte-negro-15);
    border-radius: var(--radio-sm);
    background: var(--color-superficie-clara);
    color: var(--color-texto-oscuro);
    font-family: inherit;
    font-size: var(--texto-base);
    font-weight: 700;
  }

  .campo .emoji {
    font-weight: 700;
  }

  /* ---- Color: muestras de la paleta + "Otro" ---- */
  .muestras {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espacio-2);
  }

  .muestra {
    position: relative;
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    background: var(--muestra);
    cursor: pointer;
  }
  /* Colores e íconos son radios nativos: se ven las muestras, no los círculos. */
  .muestra input,
  .opcion-emoji input,
  .otro input {
    position: absolute;
    opacity: 0;
  }
  .muestra:has(:focus-visible),
  .opcion-emoji:has(:focus-visible) {
    outline: 2px solid var(--color-texto-oscuro);
  }
  .muestra:has(:checked),
  .otro.elegido {
    box-shadow:
      0 0 0 3px var(--blanco),
      0 0 0 5px var(--color-texto-oscuro);
  }

  .otro {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--espacio-1);
    height: 2rem;
    padding: 0 var(--espacio-3);
    border: 2px solid var(--tinte-negro-15);
    border-radius: var(--radio-pill);
    color: var(--color-texto-oscuro);
    font-size: var(--texto-sm);
    font-weight: 800;
    cursor: pointer;
  }
  .punto {
    width: 0.9rem;
    height: 0.9rem;
    border-radius: 50%;
    background: var(--muestra);
  }
  /* ---- Ícono: grilla de emojis sugeridos ---- */
  /* Tantas columnas como entren: 8 en un celular, más en una computadora
     (así los botones no quedan separados por huecos). */
  .emojis {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(2rem, 1fr));
    gap: var(--espacio-1);
  }

  .opcion-emoji {
    position: relative;
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    border-radius: var(--radio-sm);
    background: var(--color-superficie-clara);
    font-size: 1.25rem;
    cursor: pointer;
  }
  .opcion-emoji:has(:checked) {
    background: color-mix(in srgb, var(--color-categoria) 22%, var(--blanco));
    box-shadow: inset 0 0 0 2px var(--color-categoria);
  }

  .problema {
    color: var(--color-error);
    font-size: var(--texto-sm);
    font-weight: 700;
  }

  .eliminar {
    align-self: center;
    padding: var(--espacio-1) var(--espacio-3);
    border: none;
    background: none;
    color: var(--color-error);
    font-family: inherit;
    font-size: var(--texto-sm);
    font-weight: 800;
    cursor: pointer;
  }

  .titulo {
    margin-top: var(--espacio-2);
    font-size: var(--texto-base);
    font-weight: 900;
  }

  .preguntas {
    display: flex;
    flex-direction: column;
    gap: var(--espacio-2);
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
</style>
