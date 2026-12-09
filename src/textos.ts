// Todos los textos que ve el usuario.

export const Textos = {
  // Categoria
  teToco: "TE TOCÓ",
  jugar: "JUGAR",
  girarDeNuevo: "Girar de nuevo",

  // Corona
  elegiUnaCategoria: "Elegí una categoría",

  // Marcador
  versus: "VS",

  // Ruleta
  girar: "GIRAR",

  // Victoria
  felicitaciones: "¡FELICITACIONES!",
  nuevaPartida: "NUEVA PARTIDA",
  resultado: (ganadas: number, perdidas: number) =>
    `Ganó ${ganadas} a ${perdidas}`,

  // Jugadores (nombres por defecto)
  jugador: (numero: number) => `Jugador ${numero}`,

  // Pregunta
  sufijoSegundos: "s",

  // Inicio
  titulo: "Preguntá vos",
  irAlTaller: "TALLER",
  volverAlInicio: "Inicio",
  volverAlInicioDesdeLaVictoria: "Volver al inicio",

  // Barra de la partida
  sonido: "SONIDO",

  // Salir de la partida
  salir: "SALIR",
  tituloSalirDeLaPartida: "¿Salir de la partida?",
  mensajeSalirDeLaPartida: "Se pierde el progreso de los dos jugadores.",
  seguirJugando: "SEGUIR JUGANDO",

  // Elegir paquete
  elegiUnPaquete: "Elegí un paquete",
  todaviaNoSePuedeJugar: "Todavía no se puede jugar",
  quienesJuegan: "¿Quiénes juegan?",
  completar: "COMPLETAR",

  // Paquetes (nombres que pone el juego)
  nombreDePaqueteNuevo: "Paquete nuevo",
  nombreDeCopia: (nombre: string) => `${nombre} (copia)`,

  // Taller: mis paquetes
  taller: "Taller",
  nuevoPaquete: "NUEVO PAQUETE",
  editar: "EDITAR",
  duplicar: "Duplicar",
  duplicarElBase: "DUPLICAR",
  exportar: "Exportar",
  importar: "Importar",
  eliminar: "Eliminar",
  incompleto: "Incompleto",
  incluidoConElJuego: "Incluido con el juego",
  elBaseNoSeModifica: "No se puede modificar. Duplicalo para armar tu versión.",
  importacionFallida: "No se pudo importar el archivo:",
  tituloEliminarPaquete: (nombre: string) => `¿Eliminar "${nombre}"?`,
  noSePuedeDeshacer: "No se puede deshacer.",
  cancelarEnMayusculas: "CANCELAR",
  eliminarEnMayusculas: "ELIMINAR",

  // Taller: editor de un paquete
  volverAMisPaquetes: "Mis paquetes",
  campoNombreDelPaquete: "Nombre del paquete",
  guardarCambios: "GUARDAR CAMBIOS",
  guardando: "GUARDANDO",
  guardado: "GUARDADO",
  tituloSalirSinGuardar: "¿Salir sin guardar?",
  mensajeSalirSinGuardar: "Se pierden los cambios que hiciste.",
  seguirEditando: "SEGUIR EDITANDO",
  salirSinGuardar: "SALIR SIN GUARDAR",
  tituloCategorias: (cantidad: number) => `Categorías (${cantidad})`,
  elegiUnaCategoriaParaEditar: "Elegí una categoría de la lista para editarla.",
  nuevaCategoria: "NUEVA CATEGORÍA",
  nombreDeLaNuevaCategoria: "Nombre de la nueva categoría",
  crear: "CREAR",
  cancelar: "Cancelar",
  cantidadDePreguntas: (cantidad: number) =>
    cantidad === 1 ? "1 pregunta" : `${cantidad} preguntas`,

  // Taller: estado de una categoría en la lista (ver estadoDeCategoria)
  faltaElIcono: "Falta el ícono",
  sinPreguntas: "No tiene preguntas",
  preguntasIncompletas: (cantidad: number) =>
    cantidad === 1
      ? "1 pregunta incompleta"
      : `${cantidad} preguntas incompletas`,
  categoriaIncompleta: "Incompleta",

  // Taller: categoría
  volverACategorias: "Categorías",
  campoNombre: "Nombre",
  campoColor: "Color",
  campoIcono: "Ícono",
  escribiOtroEmoji: "O escribí otro emoji",
  otroColor: "Otro",
  eliminarCategoria: "Eliminar categoría",
  tituloEliminarCategoria: (nombre: string) => `¿Eliminar "${nombre}"?`,
  mensajeEliminarCategoria: "Se eliminan también todas sus preguntas.",
  tituloPreguntas: "Preguntas",
  nuevaPregunta: "NUEVA PREGUNTA",
  preguntaSinTexto: "(sin texto)",

  // Taller: pregunta
  campoPregunta: "Pregunta",
  campoCorrecta: "Respuesta correcta",
  campoIncorrectas: "Respuestas incorrectas",
  contadorDeCaracteres: (largo: number, maximo: number) =>
    `${largo} de ${maximo}`,
  campoImagen: "Imagen (opcional)",
  agregarImagen: "Agregar imagen",
  cambiarImagen: "Cambiar",
  quitar: "Quitar",
  procesandoImagen: "Procesando la imagen",
  imagenIlegible: "No se pudo leer la imagen. Probá con un JPG o un PNG.",
  preguntaIncompleta: "Incompleta",
  eliminarPregunta: "Eliminar pregunta",
  tituloEliminarPregunta: "¿Eliminar esta pregunta?",

  // Problemas de un paquete (importar, validar, guardar)
  problemas: {
    noEsJson: "El archivo no es un JSON válido.",
    noEsUnPaquete:
      'No es un paquete: le falta el "nombre" o la lista de "categorias".',
    categoriaMalFormada: (categoria: number) =>
      `La categoría ${categoria} no tiene "nombre", "color", "icono" o la lista de "preguntas".`,
    preguntaMalFormada: (categoria: number, pregunta: number) =>
      `La pregunta ${pregunta} de la categoría ${categoria} no tiene "texto", "correcta", tres "incorrectas" o una "imagen" válida.`,
    faltanCategorias: (cantidad: number, necesarias: number) =>
      `Tiene ${cantidad === 1 ? "1 categoría" : `${cantidad} categorías`} y hacen falta ${necesarias} para poder ganar.`,
    categoriaSinNombre: "La categoría no tiene nombre.",
    categoriaSinIcono: "La categoría no tiene ícono.",
    colorInvalido: "El color de la categoría no es válido.",
    categoriaSinPreguntas: "La categoría no tiene preguntas.",
    preguntaSinTexto: "La pregunta no tiene texto.",
    correctaVacia: "La respuesta correcta está vacía.",
    incorrectaVacia: "Hay una respuesta incorrecta vacía.",
    respuestasRepetidas: "Hay respuestas repetidas.",
    preguntaLarga: (maximo: number) =>
      `La pregunta tiene más de ${maximo} caracteres.`,
    respuestaLarga: (maximo: number) =>
      `Hay una respuesta de más de ${maximo} caracteres.`,
    sinEspacio:
      "No queda espacio para guardar. Probá sacando algunas imágenes.",
    noSePudoGuardar: "No se pudo guardar.",
  },
} as const;
