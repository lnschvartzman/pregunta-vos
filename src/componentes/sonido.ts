// Los efectos de sonido. Se usa Web Audio y no <audio> porque el tic de cada
// gajo tiene que sonar sin demora, varias veces por segundo.

const ARCHIVOS = {
  clic: "Clic",
  giro: "Giro",
  tic: "Tic",
  categoria: "Categoria",
  correcto: "Correcto",
  incorrecto: "Incorrecto",
  racha: "Racha",
  corona: "Corona",
  victoria: "Corona",
  pregunta: "Pregunta",
  cuentaRegresiva: "CuentaRegresiva",
  tiempoAgotado: "TiempoAgotado",
} as const;

export type Efecto = keyof typeof ARCHIVOS;

const contexto = new AudioContext();
const sonidos = new Map<Efecto, AudioBuffer>();
let silenciado = false;

export function cargarSonidos() {
  return Promise.all(
    Object.entries(ARCHIVOS).map(async ([efecto, archivo]) => {
      const respuesta = await fetch(`/assets/efectosDeSonido/${archivo}.mp3`);
      const datos = await respuesta.arrayBuffer();
      sonidos.set(efecto as Efecto, await contexto.decodeAudioData(datos));
    }),
  );
}

export function silenciar(valor: boolean) {
  silenciado = valor;
}

export function sonar(efecto: Efecto) {
  // El navegador deja sonar recién después de que el usuario tocó algo.
  if (contexto.state === "suspended") contexto.resume();
  const sonido = sonidos.get(efecto);
  if (silenciado || !sonido) return;
  const fuente = contexto.createBufferSource();
  fuente.buffer = sonido;
  fuente.connect(contexto.destination);
  fuente.start();
}
