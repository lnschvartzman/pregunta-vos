<script module lang="ts">
  // Las confirmaciones del juego, con su estilo en lugar del confirm() del
  // navegador. Se usan igual: `if (await pedirConfirmacion({...}))`. El
  // componente está montado una sola vez, en App.svelte.

  export interface PedidoDeConfirmacion {
    titulo: string;
    mensaje: string;
    /** El botón de la acción que puede perder algo. */
    confirmar: string;
    /** El botón seguro: es el grande y el que tiene el foco. */
    cancelar: string;
  }

  const estado = $state<{ pedido: PedidoDeConfirmacion | null }>({
    pedido: null,
  });
  let alResponder: (confirmado: boolean) => void;

  export function pedirConfirmacion(pedido: PedidoDeConfirmacion) {
    estado.pedido = pedido;
    return new Promise<boolean>((resolver) => (alResponder = resolver));
  }

  function responder(confirmado: boolean) {
    estado.pedido = null;
    alResponder(confirmado);
  }
</script>

<script lang="ts">
  let dialogo = $state<HTMLDialogElement>();

  $effect(() => {
    if (estado.pedido) dialogo!.showModal();
    else dialogo!.close();
  });
</script>

<!-- El <dialog> ocupa lo mismo que la tarjeta: un clic sobre él mismo fue
     sobre el fondo oscuro, y cancela. -->
<dialog
  bind:this={dialogo}
  class="confirmacion"
  oncancel={(evento) => {
    evento.preventDefault();
    responder(false);
  }}
  onclick={(evento) => {
    if (evento.target === dialogo) responder(false);
  }}
>
  {#if estado.pedido}
    <div class="tarjeta">
      <h2>{estado.pedido.titulo}</h2>
      <p>{estado.pedido.mensaje}</p>
      <!-- svelte-ignore a11y_autofocus -->
      <button class="seguro" autofocus onclick={() => responder(false)}>
        {estado.pedido.cancelar}
      </button>
      <button class="peligro" onclick={() => responder(true)}>
        {estado.pedido.confirmar}
      </button>
    </div>
  {/if}
</dialog>

<style>
  .confirmacion {
    width: min(calc(100% - 2 * var(--espacio-4)), 22rem);
    /* global.css pone margin: 0 a todo; el <dialog> se centra con auto. */
    margin: auto;
    padding: 0;
    border: none;
    border-radius: var(--radio-xl);
    background: none;
    overflow: visible;
  }
  .confirmacion::backdrop {
    background: var(--velo-modal);
  }

  .tarjeta {
    display: flex;
    flex-direction: column;
    gap: var(--espacio-3);
    padding: var(--espacio-5) var(--espacio-4) var(--espacio-3);
    border-radius: var(--radio-xl);
    background: var(--blanco);
    color: var(--color-texto-oscuro);
    text-align: center;
    box-shadow: var(--sombra-lg);
  }

  h2 {
    font-size: var(--texto-lg);
    font-weight: 900;
  }

  p {
    color: var(--color-texto-tenue);
    font-weight: 700;
  }

  button {
    border: none;
    font-family: inherit;
    font-weight: 900;
    letter-spacing: 0.06em;
    cursor: pointer;
  }

  .seguro {
    margin-top: var(--espacio-2);
    padding: var(--espacio-3) 0;
    border-radius: var(--radio-md);
    background: var(--color-acierto);
    color: var(--blanco);
    font-size: var(--texto-base);
    box-shadow: var(--sombra-boton);
  }

  .peligro {
    padding: var(--espacio-3) 0;
    background: none;
    color: var(--color-error);
    font-size: var(--texto-sm);
  }
</style>
