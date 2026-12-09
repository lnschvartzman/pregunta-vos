<script lang="ts">
  import {
    jugadorDelTurno,
    jugarPregunta,
    partida,
    puedeGirarDeNuevo,
    regirar,
  } from "../motor/partida.svelte";
  import { GIROS_EXTRA } from "../motor/constantes";
  import { colorDeTextoSobre } from "./color";
  import { sonar } from "./sonido";
  import { Textos } from "../textos";

  const categoria = $derived(partida.categorias[partida.categoria!]);
  const girosExtra = $derived(jugadorDelTurno().girosExtra);
</script>

<div
  class="tarjeta"
  style="--color-categoria: {categoria.color}; --color-texto-categoria: {colorDeTextoSobre(
    categoria.color,
  )}"
>
  <div class="aro">{categoria.icono}</div>
  <p class="tocó">{Textos.teToco}</p>
  <h2 class="nombre">{categoria.nombre}</h2>

  <button
    class="jugar"
    onclick={() => {
      sonar("clic");
      jugarPregunta();
    }}
  >
    {Textos.jugar}
  </button>

  <button
    class="regirar"
    disabled={!puedeGirarDeNuevo()}
    onclick={() => {
      sonar("clic");
      regirar();
    }}
  >
    {Textos.girarDeNuevo}
    <span class="puntos">
      {#each { length: GIROS_EXTRA }, i (i)}
        <span class="punto" class:lleno={i < girosExtra}></span>
      {/each}
    </span>
  </button>
</div>

<style>
  .tarjeta {
    background: var(--blanco);
    border-radius: var(--radio-lg);
    padding: var(--espacio-5) var(--espacio-4);
    text-align: center;
    box-shadow:
      0 0 0 4px var(--color-categoria),
      var(--sombra-lg);
    animation: zoomIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .aro {
    width: var(--aro-tarjeta);
    height: var(--aro-tarjeta);
    margin: 0 auto var(--espacio-3);
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    font-size: var(--icono-aro);
    background: color-mix(in srgb, var(--color-categoria) 16%, var(--blanco));
  }

  .tocó {
    color: var(--color-texto-suave);
    font-size: var(--texto-sm);
    font-weight: 700;
    letter-spacing: 0.1em;
    margin-bottom: var(--espacio-1);
  }

  .nombre {
    color: var(--color-texto-oscuro);
    font-size: var(--texto-lg);
    font-weight: 900;
    letter-spacing: 0.02em;
    text-transform: uppercase;
    margin-bottom: var(--espacio-4);
  }

  .jugar {
    width: 100%;
    min-height: 3.5rem;
    border: none;
    border-radius: var(--radio-md);
    padding: var(--espacio-3) 0;
    font-family: inherit;
    font-weight: 900;
    font-size: var(--texto-base);
    letter-spacing: 0.08em;
    color: var(--color-texto-categoria);
    background: var(--color-categoria);
    box-shadow:
      inset 0 -5px 0 var(--tinte-negro-18),
      0 4px 10px var(--tinte-negro-18);
    cursor: pointer;
    transition:
      transform 0.1s ease,
      box-shadow 0.1s ease;
  }
  .jugar:active {
    transform: translateY(2px);
    box-shadow:
      inset 0 -2px 0 var(--tinte-negro-18),
      0 2px 6px var(--tinte-negro-18);
  }

  .regirar {
    width: 100%;
    min-height: 2.875rem;
    margin-top: var(--espacio-2);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    border: 2px solid var(--color-borde-claro);
    border-radius: var(--radio-md);
    background: var(--blanco);
    color: var(--color-texto-oscuro);
    font-family: inherit;
    font-size: var(--texto-sm);
    font-weight: 800;
    cursor: pointer;
    transition: transform 0.1s ease;
  }
  .regirar:active:not(:disabled) {
    transform: scale(0.98);
  }
  .regirar:disabled {
    color: var(--color-texto-tenue);
    cursor: default;
  }

  .puntos {
    display: inline-flex;
    gap: 0.3rem;
  }
  .punto {
    width: var(--punto-regiro);
    height: var(--punto-regiro);
    border-radius: 50%;
    box-shadow: inset 0 0 0 2px var(--color-punto-vacio);
    transition: background 0.2s ease;
  }
  .punto.lleno {
    background: var(--color-categoria);
    box-shadow: none;
  }

  @keyframes zoomIn {
    from {
      opacity: 0;
      transform: scale(0.85);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
</style>
