<script lang="ts">
  import { partida, reiniciarPartida } from "../motor/partida.svelte";
  import { mostrar } from "../motor/aplicacion.svelte";
  import { nombreDe } from "./jugadores";
  import { sonar } from "./sonido";
  import { Textos } from "../textos";

  // La partida se gana en el turno de quien junta la última corona. Se
  // muestran los dos: el ganador primero.
  const ganador = $derived(partida.turno);
  const orden = $derived([ganador, 1 - ganador]);
  const coronas = (i: number) => partida.jugadores[i].coronas.length;
</script>

<div class="victoria">
  <div class="confeti">
    {#each { length: 24 }, i (i)}
      <span class="papel" style="--i: {i}"></span>
    {/each}
  </div>

  <div class="trofeo">🏆</div>
  <p class="felicitaciones">{Textos.felicitaciones}</p>
  <h1 class="ganador">
    {nombreDe(partida.jugadores[ganador].nombre, ganador)}
  </h1>
  <p class="resultado">
    {Textos.resultado(coronas(ganador), coronas(1 - ganador))}
  </p>

  <section class="tabla">
    {#each orden as i (i)}
      <div class="fila" class:gano={i === ganador}>
        <div class="cabecera">
          <span class="nombre">{nombreDe(partida.jugadores[i].nombre, i)}</span>
          <span class="cantidad">{coronas(i)}</span>
        </div>
        <div class="coronas">
          {#each partida.categorias as categoria, c (c)}
            <span
              class="aro"
              class:falta={!partida.jugadores[i].coronas.includes(c)}
              style="--color-categoria: {categoria.color}"
            >
              {categoria.icono}
            </span>
          {/each}
        </div>
      </div>
    {/each}
  </section>

  <div class="botones">
    <button
      class="boton-principal"
      onclick={() => {
        sonar("clic");
        reiniciarPartida();
      }}
    >
      {Textos.nuevaPartida}
    </button>
    <button
      class="boton-secundario chico"
      onclick={() => {
        sonar("clic");
        mostrar("inicio");
      }}
    >
      {Textos.volverAlInicioDesdeLaVictoria}
    </button>
  </div>
</div>

<style>
  .victoria {
    container-type: inline-size;
    position: relative;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--espacio-3);
    padding: var(--espacio-5) var(--espacio-4);
    overflow: hidden;
  }

  .trofeo {
    font-size: min(7rem, 24cqi);
    animation: trofeoPop 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;
  }

  .felicitaciones {
    opacity: 0;
    font-weight: 900;
    font-size: var(--texto-base);
    letter-spacing: 0.2em;
    color: var(--color-acierto);
    animation: aparecer 0.5s 0.5s forwards;
  }

  .ganador {
    opacity: 0;
    font-weight: 900;
    font-size: var(--texto-xl);
    text-align: center;
    animation: aparecer 0.5s 0.7s forwards;
  }

  .resultado {
    opacity: 0;
    margin-top: calc(-1 * var(--espacio-2));
    color: var(--color-texto-suave);
    font-weight: 800;
    font-size: var(--texto-base);
    animation: aparecer 0.5s 0.8s forwards;
  }

  .tabla {
    opacity: 0;
    width: 100%;
    max-width: 24rem;
    display: flex;
    flex-direction: column;
    padding: var(--espacio-3) var(--espacio-4);
    border-radius: var(--radio-lg);
    background: var(--blanco);
    color: var(--color-texto-oscuro);
    box-shadow: var(--sombra-lg);
    animation: aparecer 0.5s 0.9s forwards;
  }

  .fila {
    display: flex;
    flex-direction: column;
    gap: var(--espacio-2);
    padding: var(--espacio-2) 0;
  }
  .fila + .fila {
    border-top: 1px solid var(--tinte-negro-08);
  }

  .cabecera {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--espacio-2);
  }

  .nombre {
    overflow: hidden;
    font-weight: 900;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .gano .nombre {
    color: var(--color-acierto);
  }

  .cantidad {
    flex-shrink: 0;
    font-size: var(--texto-lg);
    font-weight: 900;
    color: var(--color-texto-tenue);
  }
  .gano .cantidad {
    color: var(--color-texto-oscuro);
  }

  .coronas {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espacio-1);
  }

  .aro {
    width: 2.25rem;
    height: 2.25rem;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: color-mix(in srgb, var(--color-categoria) 18%, var(--blanco));
    box-shadow: inset 0 0 0 2px var(--color-categoria);
    font-size: 1.1rem;
  }
  .aro.falta {
    background: var(--color-superficie-clara);
    box-shadow: none;
    filter: grayscale(1);
    opacity: 0.35;
  }

  .botones {
    opacity: 0;
    width: 100%;
    max-width: 24rem;
    display: flex;
    flex-direction: column;
    gap: var(--espacio-2);
    margin-top: var(--espacio-2);
    animation: aparecer 0.5s 1.1s forwards;
  }

  .botones button {
    padding: var(--espacio-3) 0;
    border-radius: var(--radio-lg);
    font-size: var(--texto-base);
  }
  .botones .chico {
    font-size: var(--texto-sm);
  }

  /* Por detrás del contenido: si no, tapa los botones y el texto. */
  .confeti {
    position: absolute;
    inset: 0;
    z-index: 0;
    pointer-events: none;
  }
  .victoria > :not(.confeti) {
    position: relative;
    z-index: 1;
  }
  .papel {
    position: absolute;
    top: -10%;
    left: calc((var(--i) / 24) * 100%);
    width: 0.5rem;
    height: 0.8rem;
    background: hsl(calc(var(--i) * 47), 80%, 60%);
    animation: caer 2.2s linear infinite;
    animation-delay: calc(var(--i) * 0.12s);
  }

  @keyframes trofeoPop {
    0% {
      transform: scale(0) rotate(-20deg);
      opacity: 0;
    }
    70% {
      transform: scale(1.2) rotate(10deg);
    }
    100% {
      transform: scale(1) rotate(0deg);
      opacity: 1;
    }
  }
  @keyframes aparecer {
    from {
      opacity: 0;
      transform: translateY(1rem);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  @keyframes caer {
    to {
      transform: translateY(120vh) rotate(540deg);
    }
  }
</style>
