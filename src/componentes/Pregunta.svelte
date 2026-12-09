<script lang="ts">
  import { partida, responder } from "../motor/partida.svelte";
  import { SEGUNDOS_POR_PREGUNTA } from "../motor/constantes";
  import { colorDeTextoSobre } from "./color";
  import { sonar } from "./sonido";
  import { Textos } from "../textos";

  const SEGUNDOS_URGENTES = 5;
  const APARICION_DE_LAS_OPCIONES_MS = [300, 500, 700, 900];

  const categoria = $derived(partida.categorias[partida.categoria!]);
  const pregunta = $derived(partida.pregunta!);
  const respondida = $derived(partida.respuesta !== null);
  const segundos = $derived(Math.ceil(partida.restanteMs / 1000));
  const avance = $derived(partida.restanteMs / (SEGUNDOS_POR_PREGUNTA * 1000));

  // Las opciones aparecen de a una.
  let visibles = $state(0);
  $effect(() => {
    sonar("pregunta");
    const esperas = APARICION_DE_LAS_OPCIONES_MS.map((ms, i) =>
      setTimeout(() => (visibles = i + 1), ms),
    );
    return () => esperas.forEach(clearTimeout);
  });

  $effect(() => {
    if (segundos <= SEGUNDOS_URGENTES && segundos > 0 && !respondida) {
      sonar("cuentaRegresiva");
    }
  });

  $effect(() => {
    if (partida.respuesta === "") sonar("tiempoAgotado");
    else if (partida.respuesta !== null) {
      sonar(
        partida.respuesta === pregunta.correcta ? "correcto" : "incorrecto",
      );
    }
  });

  function estadoDe(opcion: string) {
    if (!respondida) return "";
    if (opcion === pregunta.correcta) return "correcta";
    if (opcion === partida.respuesta) return "incorrecta";
    return "apagada";
  }
</script>

<article
  class="tarjeta"
  style="--color-categoria: {categoria.color}; --color-texto-categoria: {colorDeTextoSobre(
    categoria.color,
  )}"
>
  <header
    class="franja"
    class:urgente={segundos <= SEGUNDOS_URGENTES}
    class:detenido={respondida || partida.pausada}
  >
    <span class="icono">{categoria.icono}</span>
    <span class="nombre">{categoria.nombre}</span>
    <span class="segundos">{segundos}{Textos.sufijoSegundos}</span>
    <span class="linea">
      <span class="progreso" style="--avance: {avance}"></span>
    </span>
  </header>

  {#if pregunta.imagen}
    <img class="imagen" src={pregunta.imagen} alt="" />
  {/if}

  <h2 class="texto">{pregunta.texto}</h2>

  <div class="opciones">
    {#each pregunta.opciones as opcion, i (opcion)}
      <button
        class="opcion {estadoDe(opcion)}"
        class:visible={i < visibles}
        disabled={respondida || i >= visibles}
        onclick={() => responder(opcion)}
      >
        {opcion}
      </button>
    {/each}
  </div>
</article>

<style>
  /* Mide lo que su contenido: sus piezas no se agrandan para llenar la
     pantalla (se probó, y queda un bloque blanco vacío o botones gigantes). */
  .tarjeta {
    width: 100%;
    overflow: hidden;
    background: var(--blanco);
    border-radius: var(--radio-lg);
    border-bottom: 8px solid var(--tinte-negro-08);
    box-shadow: var(--sombra-lg);
  }

  .franja {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--espacio-2);
    padding: 0.6rem var(--espacio-3) 0.75rem;
    background: var(--color-categoria);
    color: var(--color-texto-categoria);
    font-weight: 900;
  }

  .icono,
  .segundos {
    width: 2.5rem;
    flex-shrink: 0;
  }

  .icono {
    font-size: 1.35rem;
    line-height: 1;
  }

  .nombre {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    font-size: var(--texto-sm);
    letter-spacing: 0.1em;
    text-align: center;
    text-overflow: ellipsis;
    text-transform: uppercase;
    white-space: nowrap;
  }

  .segundos {
    font-size: var(--texto-base);
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  /* La línea toma el color del texto de la franja (blanco o casi negro según
     la categoría): se ve sobre cualquier color. */
  .linea {
    position: absolute;
    inset: auto 0 0 0;
    height: 4px;
    background: color-mix(in srgb, currentColor 25%, transparent);
  }

  .progreso {
    display: block;
    height: 100%;
    background: currentColor;
    opacity: 0.85;
    transform-origin: left;
    transform: scaleX(var(--avance));
    /* El tiempo cambia de a décimas: así la línea se vacía sin saltos. */
    transition: transform 0.1s linear;
  }

  /* Últimos segundos: el número late y la línea parpadea. Sin cambiar de
     color, para que funcione también sobre una franja roja. */
  .urgente .segundos {
    animation: latido 0.5s ease-in-out infinite alternate;
  }
  .urgente .linea {
    animation: parpadeo 0.5s ease-in-out infinite alternate;
  }
  .detenido .segundos,
  .detenido .linea {
    animation-play-state: paused;
  }

  .imagen {
    display: block;
    max-width: calc(100% - 2 * var(--espacio-3));
    max-height: min(
      13rem,
      max(
        5rem,
        100dvh - var(--pregunta-alto-fijo) - var(--pregunta-aire-arriba)
      )
    );
    margin: var(--espacio-3) auto 0;
    object-fit: contain;
    border-radius: var(--radio-md);
  }

  .texto {
    margin: var(--espacio-3);
    color: var(--color-texto-oscuro);
    font-weight: 900;
    font-size: var(--texto-lg);
    line-height: 1.2;
    text-align: center;
  }

  .opciones {
    display: flex;
    flex-direction: column;
    gap: var(--espacio-2);
    margin: 0 var(--espacio-3) var(--espacio-3);
  }

  .opcion {
    width: 100%;
    border: 2px solid var(--color-borde);
    border-radius: var(--radio-md);
    background: var(--color-superficie-clara);
    padding: 0.7rem var(--espacio-3);
    color: var(--color-texto-oscuro);
    font-family: inherit;
    font-weight: 700;
    font-size: var(--texto-base);
    text-align: left;
    cursor: pointer;
    opacity: 0;
    transform: translateY(1rem);
    transition:
      opacity 0.2s ease,
      transform 0.2s ease,
      background 0.2s ease,
      border-color 0.2s ease;
  }
  .opcion.visible {
    opacity: 1;
    transform: translateY(0);
  }
  .opcion:active {
    transform: scale(0.98);
  }
  .opcion.correcta {
    border-color: var(--color-acierto);
    background: var(--color-acierto);
    color: var(--blanco);
  }
  .opcion.incorrecta {
    border-color: var(--color-error);
    background: var(--color-error);
    color: var(--blanco);
  }
  .opcion.apagada {
    opacity: 0.35;
  }
  .opcion:disabled {
    cursor: default;
  }

  @keyframes latido {
    to {
      transform: scale(1.18);
    }
  }

  @keyframes parpadeo {
    to {
      opacity: 0.35;
    }
  }
</style>
