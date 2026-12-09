<script lang="ts">
  import { ACIERTOS_PARA_CORONA } from "../motor/constantes";
  import { puntoEn } from "./ruleta";

  // El medidor del original: medio círculo pegado al borde de abajo. Cada
  // acierto seguido pinta un tramo del arco; completo, el centro se pone
  // violeta y la corona toma color.

  interface Props {
    aciertos: number;
    /** El momento en que se completa: la corona salta. */
    llena: boolean;
  }
  let { aciertos, llena }: Props = $props();

  const completa = $derived(aciertos >= ACIERTOS_PARA_CORONA);

  // Tres tramos sobre la mitad de arriba (de -90° a 90°), con un hueco entre
  // ellos.
  const RADIO = 42;
  const HUECO = 4;
  const ANCHO = 180 / ACIERTOS_PARA_CORONA;
  const tramos = Array.from({ length: ACIERTOS_PARA_CORONA }, (_, i) => {
    const desde = puntoEn(-90 + i * ANCHO + (i > 0 ? HUECO / 2 : 0), RADIO);
    const hasta = puntoEn(
      -90 + (i + 1) * ANCHO - (i < ACIERTOS_PARA_CORONA - 1 ? HUECO / 2 : 0),
      RADIO,
    );
    return `M ${desde.x} ${desde.y} A ${RADIO} ${RADIO} 0 0 1 ${hasta.x} ${hasta.y}`;
  });

  $effect(() => {
    if (llena) navigator.vibrate?.(60);
  });
</script>

<div class="racha" class:completa class:llena>
  <svg viewBox="0 0 100 50">
    <circle class="fondo" cx="50" cy="50" r="49" />
    {#each tramos as d, i (i)}
      <path class="tramo" class:lleno={i < aciertos} {d} />
    {/each}
    <circle class="centro" cx="50" cy="50" r="34" />
  </svg>
  <span class="corona">👑</span>
</div>

<style>
  .racha {
    position: relative;
    width: var(--racha-ancho);
    aspect-ratio: 2 / 1;
    /* El glifo del emoji se pasa unos décimos de su caja: sin esto, la
       pantalla mide 1 px más que el alto y se puede scrollear. */
    overflow: clip;
  }

  svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  .fondo {
    fill: var(--color-racha-fondo);
  }

  .tramo {
    fill: none;
    stroke: var(--color-racha-vacia);
    stroke-width: 10;
    transition: stroke 0.3s ease;
  }
  .tramo.lleno {
    stroke: var(--amarillo);
  }

  .centro {
    fill: var(--gris-900);
    transition: fill 0.3s ease;
  }
  .completa .centro {
    fill: var(--violeta-corona);
  }

  .corona {
    position: absolute;
    left: 50%;
    bottom: 8%;
    translate: -50% 0;
    font-size: calc(var(--racha-ancho) * 0.26);
    line-height: 1;
    filter: grayscale(1);
    opacity: 0.3;
    transition:
      filter 0.3s ease,
      opacity 0.3s ease;
  }
  .completa .corona {
    filter: none;
    opacity: 1;
  }

  .llena .corona {
    animation: salto 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }

  @keyframes salto {
    0% {
      transform: scale(0.85);
    }
    50% {
      transform: scale(1.35);
    }
    100% {
      transform: scale(1);
    }
  }
</style>
