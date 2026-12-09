export function colorDeTextoSobre(fondo: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(fondo.slice(i, i + 2), 16));
  const brillo = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return brillo > 0.65 ? "var(--negro-texto)" : "var(--blanco)";
}
