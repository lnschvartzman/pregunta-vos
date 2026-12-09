<script lang="ts">
  import type { Pregunta } from "../../motor/tipos";
  import { largoDe, type Problema } from "../../motor/validacion";
  import { achicarImagen } from "../../motor/imagenes";
  import {
    LARGO_MAXIMO_PREGUNTA,
    LARGO_MAXIMO_RESPUESTA,
  } from "../../motor/constantes";
  import Icono from "../Icono.svelte";
  import { Textos } from "../../textos";

  interface Props {
    pregunta: Pregunta;
    numero: number;
    abierta: boolean;
    problemas: Problema[];
    alCambiar: () => void;
    alAlternar: () => void;
    alEliminar: () => void;
  }
  let {
    pregunta = $bindable(),
    numero,
    abierta,
    problemas,
    alCambiar,
    alAlternar,
    alEliminar,
  }: Props = $props();

  let elegirImagen = $state<HTMLInputElement>();
  let procesando = $state(false);
  let errorDeImagen = $state(false);

  async function cambiarImagen() {
    const archivo = elegirImagen!.files![0];
    elegirImagen!.value = "";
    procesando = true;
    errorDeImagen = false;
    try {
      pregunta.imagen = await achicarImagen(archivo);
      alCambiar();
    } catch {
      errorDeImagen = true;
    }
    procesando = false;
  }

  function quitarImagen() {
    delete pregunta.imagen;
    alCambiar();
  }
</script>

<!-- El campo no deja pasarse del largo; el contador aparece cuando falta poco,
     y en rojo si un paquete importado ya venía pasado. -->
{#snippet contador(texto: string, maximo: number)}
  {#if largoDe(texto) >= maximo * 0.8}
    <span class="contador" class:pasado={largoDe(texto) > maximo}>
      {Textos.contadorDeCaracteres(largoDe(texto), maximo)}
    </span>
  {/if}
{/snippet}

<article class="pregunta" class:abierta>
  <button class="resumen" onclick={alAlternar}>
    <span class="numero">{numero}</span>
    <span class="datos">
      <span class="texto">
        {pregunta.texto.trim() || Textos.preguntaSinTexto}
      </span>
      {#if problemas.length > 0}
        <span class="incompleta">{Textos.preguntaIncompleta}</span>
      {/if}
    </span>
    {#if pregunta.imagen}
      <img class="miniatura" src={pregunta.imagen} alt="" />
    {/if}
    <span class="flecha"><Icono nombre="desplegar" /></span>
  </button>

  {#if abierta}
    <div class="formulario">
      <label class="campo">
        <span class="etiqueta">
          {Textos.campoPregunta}
          {@render contador(pregunta.texto, LARGO_MAXIMO_PREGUNTA)}
        </span>
        <textarea
          bind:value={pregunta.texto}
          rows="3"
          maxlength={LARGO_MAXIMO_PREGUNTA}></textarea>
      </label>

      <label class="campo">
        <span class="etiqueta">
          {Textos.campoCorrecta}
          {@render contador(pregunta.correcta, LARGO_MAXIMO_RESPUESTA)}
        </span>
        <input
          class="correcta"
          bind:value={pregunta.correcta}
          maxlength={LARGO_MAXIMO_RESPUESTA}
        />
      </label>

      <fieldset class="campo">
        <legend>{Textos.campoIncorrectas}</legend>
        {#each pregunta.incorrectas, i (i)}
          <div class="incorrecta">
            <input
              class="mala"
              bind:value={pregunta.incorrectas[i]}
              maxlength={LARGO_MAXIMO_RESPUESTA}
            />
            {@render contador(pregunta.incorrectas[i], LARGO_MAXIMO_RESPUESTA)}
          </div>
        {/each}
      </fieldset>

      <div class="campo campo-imagen">
        <span>{Textos.campoImagen}</span>
        {#if pregunta.imagen}
          <img class="vista-previa" src={pregunta.imagen} alt="" />
        {/if}
        <div class="fila">
          <button
            class="boton-imagen"
            disabled={procesando}
            onclick={() => elegirImagen!.click()}
          >
            {pregunta.imagen ? Textos.cambiarImagen : Textos.agregarImagen}
          </button>
          {#if pregunta.imagen}
            <button
              class="boton-imagen"
              disabled={procesando}
              onclick={quitarImagen}
            >
              {Textos.quitar}
            </button>
          {/if}
        </div>
        {#if procesando}<p class="nota">{Textos.procesandoImagen}</p>{/if}
        {#if errorDeImagen}<p class="nota error">
            {Textos.imagenIlegible}
          </p>{/if}
        <input
          class="oculto"
          type="file"
          accept="image/*"
          bind:this={elegirImagen}
          onchange={cambiarImagen}
        />
      </div>

      {#each problemas as problema, i (i)}
        <p class="problema">{problema.mensaje}</p>
      {/each}

      <button class="eliminar" onclick={alEliminar}>
        {Textos.eliminarPregunta}
      </button>
    </div>
  {/if}
</article>

<style>
  .pregunta {
    border-radius: var(--radio-md);
    background: var(--blanco);
    color: var(--color-texto-oscuro);
    box-shadow: var(--sombra-sm);
    overflow: hidden;
  }

  .resumen {
    width: 100%;
    display: flex;
    align-items: center;
    gap: var(--espacio-2);
    padding: var(--espacio-3);
    border: none;
    background: none;
    color: inherit;
    font-family: inherit;
    font-size: var(--texto-sm);
    font-weight: 700;
    text-align: left;
    cursor: pointer;
  }

  .numero {
    flex-shrink: 0;
    color: var(--color-texto-tenue);
    font-weight: 900;
  }

  .datos {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }

  .texto {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .incompleta {
    color: var(--color-error);
    font-weight: 900;
  }

  .miniatura {
    flex-shrink: 0;
    width: 2.25rem;
    height: 2.25rem;
    object-fit: cover;
    border-radius: var(--radio-sm);
  }

  .flecha {
    flex-shrink: 0;
    display: flex;
    color: var(--color-texto-tenue);
    transition: transform 0.2s ease;
  }
  .abierta .flecha {
    transform: rotate(180deg);
  }

  .formulario {
    display: flex;
    flex-direction: column;
    gap: var(--espacio-3);
    padding: 0 var(--espacio-3) var(--espacio-3);
  }

  /* Mismo corte que EditorDePaquete. */
  @media (min-width: 56.25rem) {
    .formulario {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 14rem;
      column-gap: var(--espacio-4);
      align-items: start;
    }
    .formulario > * {
      grid-column: 1;
    }
    .formulario > .campo-imagen {
      grid-column: 2;
      grid-row: 1 / span 3;
    }
  }

  .campo {
    display: flex;
    flex-direction: column;
    gap: var(--espacio-1);
    min-width: 0;
    border: none;
    color: var(--color-texto-tenue);
    font-size: var(--texto-sm);
    font-weight: 800;
  }
  .campo legend {
    margin-bottom: var(--espacio-1);
  }

  .etiqueta {
    display: flex;
    justify-content: space-between;
    gap: var(--espacio-2);
  }

  .contador {
    flex-shrink: 0;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .incorrecta .contador {
    align-self: center;
  }
  .contador.pasado {
    color: var(--color-error);
  }

  .campo input,
  .campo textarea {
    width: 100%;
    padding: var(--espacio-2) var(--espacio-3);
    border: 2px solid var(--tinte-negro-15);
    border-radius: var(--radio-sm);
    background: var(--color-superficie-clara);
    color: var(--color-texto-oscuro);
    font-family: inherit;
    font-size: var(--texto-base);
    font-weight: 700;
    resize: vertical;
  }

  /* El borde izquierdo dice de qué lado está cada respuesta, igual que el
     verde/rojo del feedback en la pantalla de Pregunta. */
  .campo input.correcta {
    border-left: 6px solid var(--color-acierto);
  }
  .campo input.mala {
    border-left: 6px solid var(--color-error);
  }

  .incorrecta {
    display: flex;
    gap: var(--espacio-1);
  }
  .incorrecta + .incorrecta {
    margin-top: var(--espacio-1);
  }

  .vista-previa {
    display: block;
    max-width: 100%;
    max-height: 10rem;
    object-fit: contain;
    border-radius: var(--radio-sm);
    align-self: flex-start;
  }

  .fila {
    display: flex;
    gap: var(--espacio-2);
  }

  .boton-imagen {
    align-self: flex-start;
    padding: var(--espacio-2) var(--espacio-3);
    border: 2px solid var(--tinte-negro-15);
    border-radius: var(--radio-sm);
    background: var(--blanco);
    color: var(--color-texto-oscuro);
    font-family: inherit;
    font-size: var(--texto-sm);
    font-weight: 800;
    cursor: pointer;
  }
  .boton-imagen:disabled {
    opacity: 0.4;
    cursor: default;
  }

  .nota {
    font-weight: 700;
  }
  .nota.error,
  .problema {
    color: var(--color-error);
  }

  .problema {
    font-size: var(--texto-sm);
    font-weight: 700;
  }

  .eliminar {
    align-self: center;
    padding: var(--espacio-1) var(--espacio-3);
    border: none;
    background: none;
    color: var(--color-error);
    font-family: inherit;
    font-size: var(--texto-sm);
    font-weight: 800;
    cursor: pointer;
  }

  .oculto {
    display: none;
  }
</style>
