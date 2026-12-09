<script lang="ts">
  import { CENTRO, RADIO, caminoDelGajo } from "./ruleta";

  // Una ruleta en miniatura con los colores de un paquete, en orden. Es la
  // imagen de cada paquete y el logo del inicio.

  interface Props {
    colores: string[];
  }
  let { colores }: Props = $props();
</script>

<svg class="mini-ruleta" viewBox="0 0 100 100">
  {#if colores.length === 0}
    <circle class="vacia" cx={CENTRO} cy={CENTRO} r={RADIO} />
  {:else if colores.length === 1}
    <!-- Un gajo solo es el disco entero: un arco de 360° no se puede dibujar. -->
    <circle
      cx={CENTRO}
      cy={CENTRO}
      r={RADIO}
      style="--color-gajo: {colores[0]}"
    />
  {:else}
    {#each colores as color, i (i)}
      <path
        d={caminoDelGajo(i, colores.length)}
        style="--color-gajo: {color}"
      />
    {/each}
  {/if}
  <circle class="borde" cx={CENTRO} cy={CENTRO} r={RADIO} />
  <circle class="centro" cx={CENTRO} cy={CENTRO} r={RADIO * 0.3} />
</svg>

<style>
  .mini-ruleta {
    display: block;
    width: 100%;
    height: auto;
  }

  path,
  circle {
    fill: var(--color-gajo);
    stroke: var(--blanco);
    stroke-width: 1;
  }
  .vacia {
    fill: var(--color-punto-vacio);
  }
  .borde {
    fill: none;
    stroke-width: 4;
  }
  .centro {
    fill: var(--blanco);
    stroke: none;
  }
</style>
