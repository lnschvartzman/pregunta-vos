<script lang="ts">
  import {
    jugadorDelTurno,
    partida,
    responder,
  } from "../../motor/partida.svelte";
  import { CORONAS_PARA_GANAR } from "../../motor/constantes";
  import Icono from "../Icono.svelte";

  // Para probar y para mostrar el juego rápido. Solo existe en modo
  // desarrollo. Se abre y se cierra con la tecla D.

  let abierto = $state(false);
  const enPregunta = $derived(
    partida.fase === "pregunta" && partida.respuesta === null,
  );

  function alternar(evento: KeyboardEvent) {
    const escribiendo = (evento.target as HTMLElement).closest(
      "input, textarea",
    );
    if (evento.key.toLowerCase() === "d" && !escribiendo) abierto = !abierto;
  }
</script>

<svelte:window onkeydown={alternar} />

{#if abierto}
  <aside class="depurador">
    <button
      disabled={!enPregunta}
      onclick={() => responder(partida.pregunta!.correcta)}
    >
      Acertar
    </button>
    <button
      disabled={!enPregunta}
      onclick={() => responder(partida.pregunta!.incorrectas[0])}
    >
      Fallar
    </button>
    <button
      onclick={() =>
        (jugadorDelTurno().coronas = Array.from(
          { length: CORONAS_PARA_GANAR - 1 },
          (_, i) => i,
        ))}
    >
      A un paso de ganar
    </button>
  </aside>
{:else}
  <button
    class="abrir"
    aria-label="Abrir controles"
    onclick={() => (abierto = true)}
  >
    <Icono nombre="controles" />
  </button>
{/if}

<style>
  .depurador,
  .abrir {
    position: fixed;
    right: var(--espacio-3);
    bottom: var(--espacio-3);
    z-index: 1;
  }

  .depurador {
    display: flex;
    flex-direction: column;
    gap: var(--espacio-2);
    padding: var(--espacio-3);
    border-radius: var(--radio-md);
    background: var(--depurador-fondo);
    box-shadow: var(--sombra-lg);
  }

  button {
    padding: var(--espacio-2) var(--espacio-3);
    border: 1px solid var(--color-borde);
    border-radius: var(--radio-sm);
    background: var(--tinte-blanco-05);
    color: var(--color-texto);
    font-family: var(--fuente-mono);
    font-size: var(--texto-sm);
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.3;
    cursor: default;
  }

  .abrir {
    display: flex;
    padding: var(--espacio-3);
    background: var(--depurador-fondo);
    font-size: var(--texto-base);
  }
</style>
