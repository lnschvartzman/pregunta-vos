<script lang="ts" module>
  // Los íconos de la INTERFAZ: SVG de trazo, del color del texto y del tamaño
  // de la letra (1em). Regla del proyecto: el emoji es contenido del usuario
  // (el ícono de cada categoría), nunca adorno de la interfaz. Y un ícono de
  // la interfaz va siempre con su texto al lado.

  const TRAZOS = {
    volver: "M15 18l-6-6 6-6",
    mas: "M12 5v14M5 12h14",
    duplicar:
      "M8 8h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2zM16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2",
    exportar: "M12 4v11M7 10l5 5 5-5M5 20h14",
    importar: "M12 15V4M7 9l5-5 5 5M5 20h14",
    eliminar: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
    salir: "M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l-4 4 4 4M11 12h10",
    desplegar: "M6 9l6 6 6-6",
    tilde: "M5 12l5 5 9-10",
    sonido:
      "M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12",
    sinSonido: "M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5",
    controles:
      "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M14 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M8 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0M16 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
  } as const;

  export type NombreDeIcono = keyof typeof TRAZOS;
</script>

<script lang="ts">
  interface Props {
    nombre: NombreDeIcono;
  }
  let { nombre }: Props = $props();
</script>

<svg class="icono" viewBox="0 0 24 24" aria-hidden="true">
  <path d={TRAZOS[nombre]} />
</svg>

<style>
  .icono {
    flex-shrink: 0;
    width: 1.15em;
    height: 1.15em;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.3;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
</style>
