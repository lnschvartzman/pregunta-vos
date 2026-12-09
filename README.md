# Preguntá vos

Aplicación web para crear un Preguntados a medida, desarrollada como proyecto personal. El usuario define las categorías y las preguntas, y con ellas se genera un juego para dos jugadores en un mismo dispositivo.

La aplicación, implementada en Svelte y TypeScript, no requiere backend: se ejecuta en el navegador, almacena los paquetes de juego con IndexedDB y permite compartirlos como archivos. Se despliega en Vercel.

**[Jugar en línea](https://pregunta-vos.vercel.app/)**

<p align="center">
  <img src="docs/capturas/inicio.png" alt="Pantalla de inicio" width="240">
  <img src="docs/capturas/pregunta.jpg" alt="Pregunta con imagen durante una partida" width="240">
  <img src="docs/capturas/taller.png" alt="Editor de paquetes en el taller" width="240">
</p>

## Cómo se juega

- Dos jugadores se turnan en el mismo dispositivo. En cada turno se gira una ruleta con una porción por categoría y una porción de corona.
- La ruleta indica la categoría de la pregunta. Cada jugador puede girar de nuevo hasta tres veces por partida.
- Cada pregunta tiene cuatro opciones y 15 segundos para responder. Un acierto suma a la racha y mantiene el turno; un error o el tiempo agotado reinician la racha y pasan el turno.
- Con tres aciertos seguidos, o si la ruleta cae en la corona, el jugador elige una categoría que todavía no ganó y responde una pregunta por su corona.
- Gana quien junta seis coronas.
- Las preguntas de una categoría no se repiten hasta que salieron todas.

El detalle completo de las reglas, tal como lo verifican los tests, está en [`tests/Comportamiento.md`](tests/Comportamiento.md).

## Paquetes de juego

Un paquete es un conjunto de categorías con sus preguntas. Desde el **Taller** se pueden crear paquetes nuevos, editarlos, duplicarlos, eliminarlos, y exportarlos o importarlos como archivos `.json`.

Para que un paquete se pueda jugar debe cumplir estas condiciones:

| Elemento   | Requisito                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------- |
| Paquete    | Al menos 6 categorías                                                                                         |
| Categoría  | Nombre, ícono (normalmente un emoji), color en formato `#rrggbb` y al menos una pregunta                      |
| Pregunta   | Texto de hasta 100 caracteres                                                                                 |
| Respuestas | Una correcta y tres incorrectas, de hasta 30 caracteres cada una, sin respuestas vacías ni repetidas          |
| Imagen     | Opcional. Al cargarla desde el taller se reduce a un máximo de 800 px por lado y se guarda dentro del paquete |

Un paquete que todavía no cumple estas condiciones se puede guardar igual; el taller indica qué le falta.

### Paquete Base

La aplicación incluye el paquete **Base**: 150 preguntas de cultura general distribuidas en 6 categorías (Geografía, Ciencia, Historia, Deportes, Arte y Entretenimiento), 12 de ellas con imagen. No se puede modificar, pero se puede duplicar para crear una versión propia.

### Formato del archivo

Los paquetes se exportan e importan como archivos `.json` con esta estructura (el ejemplo muestra una sola categoría; un paquete jugable necesita al menos seis):

```json
{
  "nombre": "Mi paquete",
  "categorias": [
    {
      "nombre": "Geografía",
      "color": "#1675cf",
      "icono": "🌎",
      "preguntas": [
        {
          "texto": "¿Cuál es la capital de Australia?",
          "correcta": "Canberra",
          "incorrectas": ["Sídney", "Melbourne", "Perth"]
        }
      ]
    }
  ]
}
```

El campo `imagen` de una pregunta es opcional. Puede contener la ruta de un archivo publicado con la aplicación (como en el paquete Base) o la imagen misma codificada como data URL (como la guarda el taller).

## Dónde se guardan los datos

- Los paquetes se guardan en el navegador, con IndexedDB. No se sincronizan entre dispositivos ni entre navegadores, y se pierden si se borran los datos del sitio. Para conservarlos o compartirlos, conviene exportarlos.
- La aplicación también recuerda el último paquete jugado, los nombres de los jugadores y la preferencia de sonido.
- La aplicación puede agregarse a la pantalla de inicio del teléfono, pero necesita conexión para funcionar.

## Desarrollo

### Requisitos

- Node.js 20.19 o posterior (o 22.12 o posterior).
- Google Chrome, solo para los tests de recorrido.

### Instalación

```sh
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

### Scripts

| Script                    | Descripción                                     |
| ------------------------- | ----------------------------------------------- |
| `npm run dev`             | Servidor de desarrollo                          |
| `npm run build`           | Compilación para producción en `dist/`          |
| `npm run preview`         | Sirve localmente la compilación de producción   |
| `npm test`                | Todos los tests: lógica y recorridos            |
| `npm run test:logica`     | Tests de la lógica del juego, con Vitest        |
| `npm run test:recorridos` | Recorridos en el navegador, con Playwright      |
| `npm run formatear`       | Formatea el código con Prettier                 |
| `npm run revisar`         | Revisa formato, ESLint y tipos con svelte-check |

Los tests de recorrido usan el Google Chrome instalado en el sistema y levantan su propio servidor de desarrollo en el puerto 5174.

En modo desarrollo, durante una partida, la tecla **D** abre un panel con controles de prueba: acertar, fallar y quedar a una corona de ganar.

### Estructura del proyecto

```
src/
  motor/         Lógica del juego y de la aplicación, independiente de la interfaz
  componentes/   Pantallas y componentes de la interfaz (Svelte)
    taller/      Editor de paquetes
  paquetes/      Paquete Base incluido en la aplicación
  estilos/       Variables de diseño y estilos globales
  textos.ts      Todos los textos visibles de la interfaz
public/
  assets/        Efectos de sonido, fuentes e imágenes del paquete Base
tests/
  logica/        Tests de la lógica (Vitest)
  recorridos/    Tests en el navegador (Playwright)
```

## Despliegue

La aplicación se publica en Vercel como sitio estático:

- Comando de compilación: `npm run build`
- Directorio de salida: `dist`

Debe publicarse en la raíz del dominio, porque los recursos se cargan con rutas absolutas (`/assets/...`).

## Licencia y recursos

El código se distribuye bajo la licencia [GNU AGPL-3.0](LICENSE).

La tipografía Nunito se distribuye bajo la [SIL Open Font License 1.1](public/assets/fuentes/OFL.txt). Los efectos de sonido y las imágenes son de dominio público (CC0).

Preguntados es una marca de Etermax. Este proyecto no está afiliado a Etermax ni cuenta con su respaldo.
