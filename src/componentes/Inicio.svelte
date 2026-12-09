<script lang="ts">
  import { abrirTaller, mostrar } from "../motor/aplicacion.svelte";
  import { COLORES_DE_CATEGORIA } from "../motor/edicion";
  import MiniRuleta from "./MiniRuleta.svelte";
  import { sonar } from "./sonido";
  import { Textos } from "../textos";

  // El logo: una ruleta en miniatura con los seis primeros colores y la corona.
  const colores = [
    ...COLORES_DE_CATEGORIA.slice(0, 6).map(({ color }) => color),
    "var(--color-corona-sector)",
  ];
</script>

<div class="inicio">
  <div class="marca">
    <div class="logo"><MiniRuleta {colores} /></div>
    <h1>{Textos.titulo}</h1>
  </div>

  <div class="botones">
    <button
      class="boton-principal grande"
      onclick={() => {
        sonar("clic");
        mostrar("elegir");
      }}
    >
      {Textos.jugar}
    </button>
    <button
      class="boton-secundario grande"
      onclick={() => {
        sonar("clic");
        abrirTaller();
      }}
    >
      {Textos.irAlTaller}
    </button>
  </div>
</div>

<style>
  .inicio {
    flex: 1;
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: var(--espacio-5);
  }

  .marca {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--espacio-4);
  }

  .logo {
    width: min(55%, 12rem);
    filter: drop-shadow(var(--sombra-lg));
  }
  h1 {
    font-size: var(--texto-titulo);
    font-weight: 900;
    letter-spacing: 0.01em;
  }

  .botones {
    display: flex;
    flex-direction: column;
    gap: var(--espacio-3);
  }

  .grande {
    padding: var(--espacio-4) 0;
    border-radius: var(--radio-lg);
    font-size: var(--texto-lg);
  }
</style>
