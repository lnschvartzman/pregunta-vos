// Las fotos de las preguntas se achican antes de guardarse: una foto de
// celular pesa megas, y achicada queda en unos 50-100 KB.

export const LADO_MAXIMO_DE_IMAGEN = 800;

/** Achica conservando la proporción hasta que el lado más largo mida
    `ladoMaximo`. Nunca agranda. */
export function medidasAchicadas(
  ancho: number,
  alto: number,
  ladoMaximo = LADO_MAXIMO_DE_IMAGEN,
) {
  const escala = Math.min(1, ladoMaximo / Math.max(ancho, alto));
  return { ancho: Math.round(ancho * escala), alto: Math.round(alto * escala) };
}

/** La foto, achicada, como texto (data URL) para guardarla en el paquete.
    Falla si el archivo no es una imagen que el navegador sepa leer. */
export async function achicarImagen(archivo: File): Promise<string> {
  const original = await createImageBitmap(archivo);
  const { ancho, alto } = medidasAchicadas(original.width, original.height);
  const lienzo = new OffscreenCanvas(ancho, alto);
  const contexto = lienzo.getContext("2d")!;
  // El JPEG no tiene transparencia: sin un fondo, lo transparente queda negro.
  contexto.fillStyle = "#ffffff";
  contexto.fillRect(0, 0, ancho, alto);
  contexto.drawImage(original, 0, 0, ancho, alto);
  original.close();
  const jpeg = await lienzo.convertToBlob({ type: "image/jpeg", quality: 0.8 });
  return new Promise((resolver) => {
    const lector = new FileReader();
    lector.onload = () => resolver(lector.result as string);
    lector.readAsDataURL(jpeg);
  });
}
