<script lang="ts">
  import {
    abrirTaller,
    aplicacion,
    jugar,
    mostrar,
    todosLosPaquetes,
  } from "../motor/aplicacion.svelte";
  import {
    cantidadDePreguntas,
    idAMarcar,
    ordenParaElegir,
  } from "../motor/paquetes";
  import { esJugable } from "../motor/validacion";
  import { LARGO_MAXIMO_NOMBRE } from "../motor/constantes";
  import { inicialDe } from "./jugadores";
  import Icono from "./Icono.svelte";
  import { sonar } from "./sonido";
  import { Textos } from "../textos";

  // Se elige un paquete y se toca JUGAR. El último jugado viene primero y ya
  // marcado: repetirlo es un solo toque.
  const lista = $derived(
    ordenParaElegir(todosLosPaquetes(), aplicacion.idDelUltimoJugado),
  );
  let elegido = $state(
    idAMarcar(todosLosPaquetes(), aplicacion.idDelUltimoJugado),
  );
</script>

<div class="elegir">
  <button class="volver" onclick={() => mostrar("inicio")}>
    <Icono nombre="volver" />
    {Textos.volverAlInicio}
  </button>
  <h1>{Textos.elegiUnPaquete}</h1>

  <div class="lista">
    {#each lista as { id, paquete } (id)}
      {#if esJugable(paquete)}
        <label class="paquete" class:elegido={elegido === id}>
          <input type="radio" name="paquete" value={id} bind:group={elegido} />
          <span class="cabecera">
            <span class="marca"><Icono nombre="tilde" /></span>
            <span class="nombre">{paquete.nombre}</span>
            <span class="cantidad">
              {Textos.cantidadDePreguntas(cantidadDePreguntas(paquete))}
            </span>
          </span>
          <span class="iconos">
            {#each paquete.categorias as categoria, i (i)}
              <span class="icono" style="--color-categoria: {categoria.color}">
                {categoria.icono}
              </span>
            {/each}
          </span>
        </label>
      {:else}
        <div class="paquete inhabilitado">
          <span class="datos">
            <span class="nombre">{paquete.nombre}</span>
            <span class="motivo">{Textos.todaviaNoSePuedeJugar}</span>
          </span>
          <button class="completar" onclick={() => abrirTaller(id)}>
            {Textos.completar}
          </button>
        </div>
      {/if}
    {/each}
  </div>

  <section class="jugadores">
    <h2>{Textos.quienesJuegan}</h2>
    <div class="nombres">
      {#each aplicacion.nombres as _, i (i)}
        <div class="nombre-jugador">
          <span class="inicial">{inicialDe(aplicacion.nombres[i], i)}</span>
          <input
            bind:value={aplicacion.nombres[i]}
            placeholder={Textos.jugador(i + 1)}
            maxlength={LARGO_MAXIMO_NOMBRE}
            autocomplete="off"
          />
        </div>
      {/each}
    </div>
  </section>

  <button
    class="boton-principal jugar"
    onclick={() => {
      sonar("clic");
      jugar(elegido);
    }}
  >
    {Textos.jugar}
  </button>
</div>

<style>
  .elegir {
    flex: 1;
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: var(--espacio-3);
  }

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

  h1 {
    font-size: var(--texto-lg);
    font-weight: 900;
  }

  .lista {
    display: flex;
    flex-direction: column;
    gap: var(--espacio-3);
  }

  .paquete {
    width: 100%;
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--espacio-2);
    padding: var(--espacio-3);
    border: none;
    border-radius: var(--radio-lg);
    background: var(--blanco);
    color: var(--color-texto-oscuro);
    font-family: inherit;
    font-size: var(--texto-base);
    text-align: left;
    cursor: pointer;
    box-shadow: var(--sombra-sm);
    transition: box-shadow 0.15s ease;
  }
  /* La elección es un radio nativo: se ve la tarjeta, no el círculo. */
  .paquete input {
    position: absolute;
    opacity: 0;
  }
  .paquete:has(input:focus-visible) {
    outline: 2px solid var(--color-texto);
  }

  .paquete.elegido {
    box-shadow:
      0 0 0 4px var(--color-acierto),
      var(--sombra-md);
  }

  .cabecera {
    display: flex;
    align-items: center;
    gap: var(--espacio-2);
  }

  .marca {
    flex-shrink: 0;
    width: 1.5rem;
    height: 1.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px solid var(--color-punto-vacio);
    border-radius: 50%;
    color: transparent;
    font-size: 0.85rem;
  }
  .elegido .marca {
    border-color: var(--color-acierto);
    background: var(--color-acierto);
    color: var(--blanco);
  }

  .nombre {
    flex: 1;
    min-width: 0;
    font-weight: 900;
  }

  .cantidad {
    flex-shrink: 0;
    color: var(--color-texto-tenue);
    font-size: var(--texto-sm);
    font-weight: 800;
  }

  .iconos {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espacio-1);
  }

  .icono {
    width: 2.25rem;
    height: 2.25rem;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: color-mix(in srgb, var(--color-categoria) 18%, var(--blanco));
    font-size: 1.1rem;
  }

  .inhabilitado {
    flex-direction: row;
    align-items: center;
    gap: var(--espacio-3);
    border: 2px dashed var(--color-borde);
    background: var(--tinte-blanco-05);
    color: var(--color-texto);
    box-shadow: none;
    cursor: default;
  }

  .datos {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }

  .motivo {
    color: var(--color-error-claro);
    font-size: var(--texto-sm);
    font-weight: 800;
  }

  .completar {
    flex-shrink: 0;
    padding: var(--espacio-2) var(--espacio-3);
    border: 2px solid var(--color-borde-fuerte);
    border-radius: var(--radio-md);
    background: none;
    color: var(--color-texto);
    font-family: inherit;
    font-size: var(--texto-sm);
    font-weight: 900;
    letter-spacing: 0.06em;
    cursor: pointer;
  }

  .jugadores {
    display: flex;
    flex-direction: column;
    gap: var(--espacio-2);
    margin-top: auto;
    padding: var(--espacio-3);
    border: 1px solid var(--color-borde);
    border-radius: var(--radio-lg);
    background: var(--tinte-blanco-05);
  }
  .jugadores h2 {
    font-size: var(--texto-base);
    font-weight: 900;
  }

  .nombres {
    display: flex;
    gap: var(--espacio-2);
  }

  .nombre-jugador {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: var(--espacio-2);
  }

  .inicial {
    flex-shrink: 0;
    width: 2.5rem;
    height: 2.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--radio-sm);
    background: var(--gris-900);
    font-size: var(--texto-base);
    font-weight: 900;
  }

  .nombre-jugador input {
    width: 100%;
    min-width: 0;
    padding: var(--espacio-2);
    border: 2px solid var(--color-borde);
    border-radius: var(--radio-sm);
    background: var(--tinte-blanco-05);
    color: var(--color-texto);
    font-family: inherit;
    font-size: var(--texto-base);
    font-weight: 800;
  }
  .nombre-jugador input::placeholder {
    color: var(--color-texto-suave);
    font-weight: 700;
  }

  /* Pegado abajo: con muchos paquetes, JUGAR queda siempre a mano. */
  .jugar {
    position: sticky;
    bottom: var(--espacio-3);
    padding: var(--espacio-4) 0;
    border-radius: var(--radio-lg);
    font-size: var(--texto-lg);
  }
</style>
