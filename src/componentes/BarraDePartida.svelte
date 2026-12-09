<script lang="ts">
  import Icono from "./Icono.svelte";
  import { Textos } from "../textos";

  interface Props {
    sonido: boolean;
    alCambiarSonido: () => void;
    alSalir: () => void;
  }
  let { sonido, alCambiarSonido, alSalir }: Props = $props();
</script>

<nav class="barra">
  <label class="control">
    <input type="checkbox" checked={sonido} onchange={alCambiarSonido} />
    <Icono nombre={sonido ? "sonido" : "sinSonido"} />
    {Textos.sonido}
  </label>
  <button class="control" onclick={alSalir}>
    <Icono nombre="salir" />
    {Textos.salir}
  </button>
</nav>

<style>
  .barra {
    flex-shrink: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .control {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--espacio-1);
    padding: var(--espacio-2) var(--espacio-3);
    border: 2px solid var(--color-borde);
    border-radius: var(--radio-md);
    background: var(--gris-900);
    color: var(--color-texto);
    font-family: inherit;
    font-size: var(--texto-sm);
    font-weight: 900;
    letter-spacing: 0.04em;
    cursor: pointer;
    transition: transform 0.1s ease;
  }
  /* El sonido es una casilla (se prende y se apaga): se ve como botón. */
  .control input {
    position: absolute;
    opacity: 0;
  }
  .control:has(input:focus-visible) {
    outline: 2px solid var(--color-texto);
  }
  .control:active {
    transform: scale(0.96);
  }
</style>
