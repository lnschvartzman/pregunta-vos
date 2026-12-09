<script lang="ts">
  import {
    alternarSonido,
    aplicacion,
    inicializar,
    salirDeLaPartida,
  } from "./motor/aplicacion.svelte";
  import {
    hayAlgoQuePerder,
    jugadorDelTurno,
    partida,
    pausar,
    reanudar,
    type Fase,
  } from "./motor/partida.svelte";
  import {
    cargarSonidos,
    silenciar,
    sonar,
    type Efecto,
  } from "./componentes/sonido";
  import { pedirConfirmacion } from "./componentes/Confirmacion.svelte";
  import Confirmacion from "./componentes/Confirmacion.svelte";
  import Inicio from "./componentes/Inicio.svelte";
  import ElegirPaquete from "./componentes/ElegirPaquete.svelte";
  import MisPaquetes from "./componentes/taller/MisPaquetes.svelte";
  import EditorDePaquete from "./componentes/taller/EditorDePaquete.svelte";
  import BarraDePartida from "./componentes/BarraDePartida.svelte";
  import Marcador from "./componentes/Marcador.svelte";
  import Racha from "./componentes/Racha.svelte";
  import Ruleta from "./componentes/Ruleta.svelte";
  import Categoria from "./componentes/Categoria.svelte";
  import Pregunta from "./componentes/Pregunta.svelte";
  import Corona from "./componentes/Corona.svelte";
  import Victoria from "./componentes/Victoria.svelte";
  import Depurador from "./componentes/desarrollo/Depurador.svelte";
  import { Textos } from "./textos";

  inicializar();
  cargarSonidos();

  $effect(() => silenciar(!aplicacion.sonido));

  // Los sonidos de la partida que no salen de un toque: al entrar a una fase
  // y cuando la racha crece.
  const sonidoAlEntrar: Partial<Record<Fase, Efecto>> = {
    categoria: "categoria",
    corona: "corona",
    victoria: "victoria",
  };
  $effect(() => {
    const efecto = sonidoAlEntrar[partida.fase];
    if (efecto) sonar(efecto);
  });
  let rachaAnterior = 0;
  $effect(() => {
    const racha = jugadorDelTurno().racha;
    if (racha > rachaAnterior) sonar("racha");
    rachaAnterior = racha;
  });

  function cambiarSonido() {
    alternarSonido();
    silenciar(!aplicacion.sonido);
    sonar("clic");
  }

  // Mientras se pregunta si salir, la partida queda en pausa.
  async function salir() {
    sonar("clic");
    if (hayAlgoQuePerder()) {
      pausar();
      const confirmado = await pedirConfirmacion({
        titulo: Textos.tituloSalirDeLaPartida,
        mensaje: Textos.mensajeSalirDeLaPartida,
        confirmar: Textos.salir,
        cancelar: Textos.seguirJugando,
      });
      if (!confirmado) {
        reanudar();
        return;
      }
    }
    salirDeLaPartida();
  }
</script>

{#if aplicacion.cargando}
  <main class="escenario"></main>
{:else if aplicacion.pantalla === "inicio"}
  <main class="escenario"><Inicio /></main>
{:else if aplicacion.pantalla === "elegir"}
  <main class="escenario"><ElegirPaquete /></main>
{:else if aplicacion.pantalla === "taller"}
  <main class="escenario taller">
    {#if aplicacion.idEnEdicion}
      {#key aplicacion.idEnEdicion}
        <EditorDePaquete id={aplicacion.idEnEdicion} />
      {/key}
    {:else}
      <MisPaquetes />
    {/if}
  </main>
{:else}
  <main class="escenario">
    {#if partida.fase !== "victoria"}
      <BarraDePartida
        sonido={aplicacion.sonido}
        alCambiarSonido={cambiarSonido}
        alSalir={salir}
      />
      <Marcador
        jugadores={partida.jugadores}
        turno={partida.turno}
        categorias={partida.categorias}
      />
    {/if}

    <section
      class="contenido"
      class:medido={partida.fase === "ruleta"}
      class:arriba={partida.fase === "pregunta"}
    >
      {#if partida.fase === "ruleta"}
        <!-- La ruleta toma el lado menor del lugar que queda (ver .lienzo). -->
        <div class="lienzo"><Ruleta /></div>
      {:else if partida.fase === "categoria"}
        <div class="anuncio"><Categoria /></div>
      {:else if partida.fase === "pregunta"}
        <Pregunta />
      {:else if partida.fase === "corona"}
        <Corona />
      {:else}
        <Victoria />
      {/if}
    </section>

    {#if partida.fase !== "pregunta" && partida.fase !== "victoria"}
      <div class="lugar-de-la-racha">
        <Racha aciertos={jugadorDelTurno().racha} llena={partida.rachaLlena} />
      </div>
    {/if}
  </main>
{/if}

{#if import.meta.env.DEV && aplicacion.pantalla === "partida"}
  <Depurador />
{/if}
<Confirmacion />

<style>
  .escenario {
    display: flex;
    flex-direction: column;
    width: 100%;
    max-width: var(--escenario-ancho-max);
    min-height: 100dvh;
    margin-inline: auto;
    padding: var(--espacio-4) var(--espacio-3);
    padding-top: max(var(--espacio-4), env(safe-area-inset-top));
    padding-bottom: max(var(--espacio-4), env(safe-area-inset-bottom));
    gap: var(--espacio-3);
  }
  .contenido {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  /* El lienzo ocupa exactamente el lugar que deja la pantalla y lo ofrece
     como contenedor. Tiene que ser absoluto: si no, su alto no está definido
     y la ruleta (que mide min(100cqw, 100cqh)) desaparece. */
  .contenido.medido {
    position: relative;
    min-height: 0;
  }
  .lienzo {
    position: absolute;
    inset: 0;
    container-type: size;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .anuncio {
    width: 85%;
  }

  /* La pregunta va arriba, con un aire que crece con el alto de la pantalla
     (no con la pregunta): así la franja con el tiempo no se mueve. */
  .contenido.arriba {
    align-items: flex-start;
    padding-top: var(--pregunta-aire-arriba);
  }

  /* La racha es medio círculo pegado al borde de abajo: anula el relleno
     inferior del escenario. */
  .lugar-de-la-racha {
    display: flex;
    justify-content: center;
    margin-bottom: calc(
      -1 * max(var(--espacio-4), env(safe-area-inset-bottom))
    );
  }

  .escenario.taller {
    max-width: var(--taller-ancho-max);
  }
</style>
