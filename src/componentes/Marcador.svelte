<script lang="ts">
  import type { Categoria } from "../motor/tipos";
  import type { Jugador } from "../motor/partida.svelte";
  import { inicialDe, nombreDe } from "./jugadores";
  import { Textos } from "../textos";

  interface Props {
    jugadores: Jugador[];
    turno: number;
    categorias: Categoria[];
  }
  let { jugadores, turno, categorias }: Props = $props();
</script>

<header class="marcador">
  {#each jugadores as jugador, i (i)}
    <div class="perfil" class:activo={turno === i} class:alternado={i === 1}>
      <div class="identidad">
        <span class="foto">{inicialDe(jugador.nombre, i)}</span>
        <p class="nombre">{nombreDe(jugador.nombre, i)}</p>
      </div>
      <!-- Las coronas van en su propia fila, a todo el ancho de la mitad: en
           la fila del nombre, la última quedaría debajo del VS. -->
      <div class="coronas">
        {#each categorias as categoria, c (c)}
          <span class="corona" class:falta={!jugador.coronas.includes(c)}>
            {categoria.icono}
          </span>
        {/each}
      </div>
    </div>
  {/each}

  <div class="divisor">
    <div class="linea"></div>
    <div class="insignia"><span class="vs">{Textos.versus}</span></div>
  </div>
</header>

<style>
  .marcador {
    display: flex;
    position: relative;
    box-shadow: var(--sombra-md);
    border-radius: var(--radio-lg);
    background-color: var(--color-marcador-fondo);
    overflow: hidden;
  }

  /* Cada mitad deja libre, del lado del centro, el lugar del VS. */
  .perfil {
    container-type: inline-size;
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: var(--espacio-2);
    padding-block: var(--espacio-2);
    padding-inline: var(--marcador-margen)
      calc(var(--insignia) / 2 + var(--espacio-2));
    transition: background-color 0.5s ease;
  }

  .activo {
    background-color: var(--color-marcador-activo);
  }

  .alternado {
    padding-inline: calc(var(--insignia) / 2 + var(--espacio-2))
      var(--marcador-margen);
  }

  .identidad {
    display: flex;
    align-items: center;
    gap: var(--espacio-2);
    min-width: 0;
  }

  .alternado .identidad,
  .alternado .coronas {
    flex-direction: row-reverse;
  }

  .foto {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--radio-sm);
    background-color: var(--gris-900);
    color: var(--blanco);
    width: var(--marcador-inicial);
    height: var(--marcador-inicial);
    font-size: var(--texto-base);
    font-weight: 900;
    line-height: 1;
  }

  .nombre {
    min-width: 0;
    overflow: hidden;
    color: var(--blanco);
    font-weight: 900;
    font-size: var(--texto-sm);
    line-height: 1.2;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .activo .nombre {
    color: var(--verde-marca);
  }

  .coronas {
    display: flex;
    justify-content: space-between;
    gap: 1px;
  }

  .corona {
    font-size: var(--marcador-corona);
    line-height: 1;
  }

  .falta {
    filter: grayscale(1) opacity(0.3) brightness(0.5);
  }

  .divisor {
    display: flex;
    position: absolute;
    inset: 0;
    justify-content: center;
    align-items: center;
    pointer-events: none;
  }

  .linea {
    background-color: var(--color-divisor);
    width: 2px;
    height: 100%;
  }

  .insignia {
    display: flex;
    position: absolute;
    justify-content: center;
    align-items: center;
    box-shadow: var(--sombra-badge);
    border: 2px solid var(--blanco);
    border-radius: var(--radio-pill);
    background-color: var(--verde-marca);
    width: var(--insignia);
    height: var(--insignia);
  }

  .vs {
    color: var(--blanco);
    font-style: italic;
    font-weight: 900;
    font-size: var(--texto-insignia);
  }
</style>
