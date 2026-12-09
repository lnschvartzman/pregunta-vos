# Qué se prueba

Lo que el juego tiene que cumplir y se puede romper sin que se vea. Cada línea tiene al menos un test. Lo visual no está acá: se revisa mirando.

Los tests de la lógica están en `tests/logica/`; los recorridos en el navegador, en `tests/recorridos/`. Todo se corre con `npm test`.

## La partida

1. Una partida arranca en la ruleta, con el turno del jugador 1, sin coronas, sin racha y con 3 giros extra para cada jugador.
2. El resultado del giro lo decide la lógica: cae en una de las categorías o en la corona, y cada gajo tiene la misma probabilidad. La ruleta se detiene en el gajo que decidió la lógica.
3. Si cae en una categoría, se anuncia esa categoría. Si cae en la corona, se abre la elección de corona.
4. Girar de nuevo gasta un giro extra. Sin giros extra, no se puede.
5. No se puede girar mientras la ruleta gira ni mientras se llena la racha.
6. Acertar una pregunta suma uno a la racha y el turno sigue.
7. Fallar una pregunta, o quedarse sin tiempo, reinicia la racha y pasa el turno. Antes de seguir se ve un momento la respuesta, y una pregunta se responde una sola vez.
8. Al tercer acierto seguido se abre la elección de corona.
9. En la elección de corona aparecen solo las categorías que el jugador todavía no ganó.
10. Acertar la pregunta de corona da esa corona. Después de la pregunta de corona la racha vuelve a cero, se acierte o no.
11. Fallar la pregunta de corona pasa el turno.
12. Con 6 coronas se gana la partida.
13. Una pregunta tiene 15 segundos.
14. Mientras se pregunta si salir, el tiempo no corre y la partida no avanza. Al seguir, todo continúa desde donde estaba.
15. Después de salir, nada de la partida abandonada actúa sobre la siguiente.
16. Las preguntas de una categoría no se repiten hasta que salieron todas.
17. Las opciones de una pregunta son la correcta y las tres incorrectas, mezcladas.
18. Una partida nueva se juega con los mismos jugadores.
19. Un jugador sin nombre se llama "Jugador 1" o "Jugador 2", y su inicial es el número. Con nombre, la inicial es su primera letra.

## Los paquetes

20. Un paquete se puede jugar si tiene al menos 6 categorías, y cada categoría tiene nombre, ícono, un color válido y al menos una pregunta.
21. Cada pregunta tiene texto, una respuesta correcta y tres incorrectas, ninguna vacía ni repetida, y respeta los largos máximos (100 caracteres la pregunta, 30 cada respuesta).
22. Un archivo que no es un paquete se rechaza al importarlo, con un mensaje que dice qué está mal.
23. Un paquete importado que todavía no se puede jugar se guarda igual, y dice qué le falta.
24. Exportar un paquete y volver a importarlo da el mismo paquete.
25. Duplicar un paquete crea una copia independiente.
26. Una foto se achica a un máximo de 800 px de lado antes de guardarse.

## Lo que se recuerda

27. Un paquete guardado sigue ahí al volver a entrar.
28. Se recuerdan el último paquete jugado, los nombres de los jugadores y si el sonido está apagado.

## Los recorridos en el navegador

29. Se puede jugar una partida completa: elegir el paquete, girar, responder, ganar una corona y llegar a la victoria.
30. SALIR pide confirmación si hay algo que perder. "Seguir jugando" deja todo como estaba; "Salir" vuelve al inicio.
31. En el taller se puede importar, editar y guardar un paquete, exportarlo y eliminarlo (con confirmación).
32. El editor no deja escribir más de 100 caracteres en una pregunta ni más de 30 en una respuesta.
33. Sin scroll: la ruleta en un celular de 360 × 640 y en una computadora de 1280 × 650, y una pregunta con imagen en 360 × 640.
