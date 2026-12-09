<script lang="ts">
  import {
    coronasDisponibles,
    elegirCorona,
    partida,
  } from "../motor/partida.svelte";
  import { sonar } from "./sonido";
  import { Textos } from "../textos";

  // Como en el original: solo las categorías que todavía se pueden ganar. Se
  // elige una y JUGAR la confirma, así un toque equivocado no manda a la
  // pregunta. Si queda una sola, ya viene elegida.
  const disponibles = $derived(coronasDisponibles());
  let elegida = $state<number | null>(null);
  const marcada = $derived(disponibles.length === 1 ? disponibles[0] : elegida);
</script>

<div class="corona">
  <h2 class="titulo">{Textos.elegiUnaCategoria}</h2>

  <div class="tarjetas">
    {#each disponibles as c, i (c)}
      <button
        class="tarjeta"
        class:elegida={marcada === c}
        style="--orden: {i}"
        onclick={() => {
          sonar("clic");
          elegida = c;
        }}
      >
        <span class="icono">{partida.categorias[c].icono}</span>
      </button>
    {/each}
  </div>

  <button
    class="boton-principal jugar"
    disabled={marcada === null}
    onclick={() => {
      sonar("clic");
      elegirCorona(marcada!);
    }}
  >
    {Textos.jugar}
  </button>
</div>

<style>
  .corona {
    container-type: inline-size;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--espacio-5);
  }

  .titulo {
    color: var(--color-texto);
    font-size: var(--texto-lg);
    font-weight: 900;
    text-align: center;
  }

  /* Filas de tres, centradas: con cinco disponibles quedan 3 + 2. */
  .tarjetas {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--tarjeta-corona-espacio);
    max-width: calc(
      3 * var(--tarjeta-corona-ancho) + 2 * var(--tarjeta-corona-espacio)
    );
  }

  .tarjeta {
    width: var(--tarjeta-corona-ancho);
    aspect-ratio: 4 / 5;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    border-radius: var(--radio-lg);
    background: var(--blanco);
    box-shadow:
      inset 0 -5px 0 var(--tinte-negro-08),
      0 6px 12px var(--tinte-negro-18);
    cursor: pointer;
    opacity: 0;
    animation: entrar 0.3s ease-out forwards;
    animation-delay: calc(var(--orden) * 60ms);
    transition:
      transform 0.15s ease,
      box-shadow 0.15s ease;
  }

  .tarjeta.elegida {
    transform: translateY(-4px);
    box-shadow:
      0 0 0 4px var(--verde-marca),
      inset 0 -5px 0 var(--tinte-negro-08),
      0 8px 16px var(--tinte-negro-25);
  }

  .icono {
    font-size: var(--tarjeta-corona-icono);
    line-height: 1;
  }

  .jugar {
    width: 100%;
    min-height: 3.5rem;
    border-radius: var(--radio-md);
    font-size: var(--texto-base);
    box-shadow:
      inset 0 -5px 0 var(--tinte-negro-18),
      var(--sombra-boton);
  }

  @keyframes entrar {
    from {
      opacity: 0;
      transform: translateY(0.5rem) scale(0.9);
    }
    /* Sin transform al final: así manda el de .elegida, también después de
       la entrada. */
    to {
      opacity: 1;
    }
  }
</style>
