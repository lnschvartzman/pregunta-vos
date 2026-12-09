<script lang="ts">
  import { untrack } from "svelte";
  import { girar, partida, puedeGirar } from "../motor/partida.svelte";
  import { DURACION_DEL_GIRO_MS } from "../motor/constantes";
  import {
    CENTRO,
    CURVA_DEL_GIRO,
    RADIO,
    caminoDelGajo,
    crearCurva,
    lugarDelIcono,
    rotacionParaCaerEn,
  } from "./ruleta";
  import { sonar } from "./sonido";
  import { Textos } from "../textos";

  // Los gajos: las categorías del paquete y, al final, la corona.
  const gajos = $derived([
    ...partida.categorias.map(({ color, icono }) => ({ color, icono })),
    { color: "var(--color-corona-sector)", icono: "👑" },
  ]);

  let rotacion = $state(0);
  const curva = crearCurva(...CURVA_DEL_GIRO);
  let cuadro = 0;
  // El giro tiene que durar y frenar exactamente como lo espera la lógica y
  // como lo sigue el tic: por eso la transición sale de las constantes y no
  // se escribe aparte en el CSS.
  const transicion = `transform ${DURACION_DEL_GIRO_MS}ms cubic-bezier(${CURVA_DEL_GIRO.join(", ")})`;

  // La lógica decide dónde cae; la ruleta gira hasta ahí y suena un tic cada
  // vez que el indicador pasa de un gajo al siguiente.
  $effect(() => {
    if (partida.giro === null) return;
    const desde = untrack(() => rotacion);
    const hasta = rotacionParaCaerEn(desde, partida.giro, gajos.length);
    const anchoDelGajo = 360 / gajos.length;
    const inicio = performance.now();
    let gajoAnterior = -1;
    rotacion = hasta;
    sonar("giro");

    function tic(ahora: number) {
      const avance = Math.min((ahora - inicio) / DURACION_DEL_GIRO_MS, 1);
      const gajo = Math.floor(
        (desde + (hasta - desde) * curva(avance)) / anchoDelGajo,
      );
      if (gajo !== gajoAnterior) sonar("tic");
      gajoAnterior = gajo;
      if (avance < 1) cuadro = requestAnimationFrame(tic);
    }
    cuadro = requestAnimationFrame(tic);
    return () => cancelAnimationFrame(cuadro);
  });
</script>

<div class="ruleta">
  <div class="indicador"></div>
  <svg viewBox="0 0 100 100">
    <g
      class="disco"
      style="transform: rotate({rotacion}deg); transition: {transicion}"
    >
      {#each gajos as gajo, i (i)}
        <path
          class="gajo"
          style="--color-gajo: {gajo.color}"
          d={caminoDelGajo(i, gajos.length)}
        />
      {/each}
      {#each gajos as gajo, i (i)}
        {@const lugar = lugarDelIcono(i, gajos.length)}
        <text
          class="icono"
          x={lugar.x}
          y={lugar.y}
          text-anchor="middle"
          dominant-baseline="central"
          transform="rotate({lugar.angulo}, {lugar.x}, {lugar.y})"
        >
          {gajo.icono}
        </text>
      {/each}
      <circle class="borde" cx={CENTRO} cy={CENTRO} r={RADIO} />
    </g>
  </svg>
  <button
    class="boton"
    disabled={!puedeGirar()}
    onclick={() => {
      sonar("clic");
      girar();
    }}
  >
    {Textos.girar}
  </button>
</div>

<style>
  /* El lado menor del espacio que le deja la pantalla (App.svelte mide el
     contenido como contenedor). */
  .ruleta {
    position: relative;
    width: min(100cqw, 100cqh);
    aspect-ratio: 1 / 1;
    margin-inline: auto;
  }

  svg {
    width: 100%;
    height: 100%;
  }

  .disco {
    transform-origin: 50% 50%;
  }

  .gajo {
    fill: var(--color-gajo);
    stroke: var(--blanco);
    stroke-width: 0.5;
    stroke-linejoin: round;
  }

  .icono {
    font-size: 9px;
  }

  .borde {
    fill: none;
    stroke: var(--blanco);
    stroke-width: 2;
  }

  .indicador {
    position: absolute;
    top: 0.5rem;
    left: 50%;
    translate: -50% 0;
    z-index: 2;
    border-left: 0.7rem solid transparent;
    border-right: 0.7rem solid transparent;
    border-top: 1rem solid var(--blanco);
    filter: drop-shadow(0 2px 3px var(--tinte-negro-30));
  }

  .boton {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 2;
    width: 26%;
    aspect-ratio: 1 / 1;
    border: none;
    border-radius: 50%;
    background: var(--blanco);
    color: var(--gris-900);
    font-family: inherit;
    font-weight: 900;
    font-size: var(--texto-lg);
    letter-spacing: 0.05em;
    cursor: pointer;
    box-shadow: var(--sombra-boton);
  }

  .boton:active:not(:disabled) {
    transform: translate(-50%, -50%) scale(0.95);
  }
</style>
