# Crear misiones en H2O Estudio

Esta guía se aplica a Matemáticas, Ciencias, Lengua e Inglés. La ficha explica cómo se presenta el avance y la galería muestra el patrón en las cuatro asignaturas. [Ficha de niveles y medallas](design/variants/06-water-medals.md) · [Capturas vigentes](design/GALLERY.md#capturas-vigentes)

## Diseña la lección

1. **Elige qué va a aprender Hugo.** Define una habilidad que puedas comprobar. Por ejemplo, «decidir si el agua se derrite o se evapora» permite escribir preguntas concretas.
2. **Dale un motivo para practicar.** Escribe una escena corta del laboratorio Stark con un personaje, una tarea y un propósito. Por ejemplo, Shuri necesita identificar qué ocurrió con el agua para registrar los resultados de su ensayo.
3. **Prepara la explicación y la práctica.** En «Aprende», explica lo necesario con palabras que entienda un niño de ocho años. En «Ejemplo», muestra cómo se usa. Agrupa las preguntas en ejercicios con nombres que digan qué hará, como «Identifica el cambio» y «Resuelve en la estación». Usa «Tu misión» para proponer una aplicación breve de lo aprendido y muéstrala debajo de la meta, con los ejercicios visibles en la misma página. Las medallas se calculan con los intentos registrados de los ejercicios de la lección.
4. **Escribe el banco.** Prepara al menos seis preguntas diferentes **por ejercicio y por nivel**. Varía el dato, la situación o la pista que Hugo debe usar. Cambiar solo el orden de las opciones conserva la misma pregunta. Cuida que el enunciado tenga todos los datos, que la respuesta sea inequívoca y que la explicación muestre cómo encontrarla.

## Sube la dificultad por asignatura

Los tres niveles trabajan la misma habilidad. En Inicial, Hugo reconoce una pista clara. En Avanzado, aplica lo aprendido con un cambio de contexto. En Experto, combina pistas, interpreta una situación o elige entre alternativas cercanas.

| Asignatura y misión de ejemplo | Inicial | Avanzado | Experto |
|---|---|---|---|
| **Matemáticas. Preparar las cajas de baterías de Shuri.** | Calcula cuántas baterías hay en tres cajas de seis. | Reconoce la misma multiplicación con los factores en otro orden. | Lee una nota de almacén e identifica los grupos y las piezas por grupo antes de calcular el total. |
| **Ciencias. Completar el informe de la estación del agua.** | Identifica el estado de un cubito de hielo. | Nombra el cambio cuando el hielo se vuelve agua líquida en el taller. | Usa las pistas del vaso frío y del aire para explicar de dónde vienen las gotas del exterior. |
| **Lengua. Revisar una nota de Pepper.** | Localiza una palabra con tilde en una frase corta. | Elige dónde se escribe la tilde al completar un aviso. | Escribe una palabra o frase y aplica la regla de acentuación. |
| **Inglés. Ordenar el inventario del dormitorio.** | Reconoce `bed`, `desk` y `rug` en mensajes breves. | Usa una pista en castellano para elegir `on`, `under` o `next to`. | Escribe una frase que sitúe un objeto respecto a otros dos. |

En Inglés, las historias, lecturas largas, narraciones e instrucciones se escriben en castellano. Usa el inglés para palabras, frases y diálogos breves que Hugo pueda practicar. Locuta en inglés británico y a ritmo lento. Genera el audio desde el texto visible y léelo completo en la corrección, rellenando el hueco si lo hay. Las lecturas en castellano usan una voz de España. [Generación y comprobación de audios](#audios-de-inglés) En Ciencias, revisa los hechos y las inferencias. En Lengua, revisa la ortografía y los signos. En Matemáticas, comprueba los datos y la operación de cada problema.

## Aplica las mismas medallas en las cuatro asignaturas

- **Ejercicio.** Inicial, Avanzado y Experto tienen una medalla cada uno. Para ganar una, Hugo debe acertar seis preguntas diferentes de ese nivel y terminar al menos dos rondas completas con un acierto o más en cada una. Los aciertos se pueden acumular en varias rondas. Cada pregunta acertada cuenta una sola vez. En una tabla cuentan seis factores distintos dentro de cada ejercicio.
- **Lección o tema.** La medalla de un nivel se gana cuando todos los ejercicios de la lección han ganado la medalla de ese nivel. Por ejemplo, si uno de dos ejercicios ha ganado Inicial, la medalla de la lección muestra «1/2 ejercicios». Con las tres medallas, la lección queda «Completada».
- **Qué ve Hugo.** En el catálogo ve las lecciones pendientes. Al abrir una, encuentra la meta, las tres medallas de la lección y el botón del siguiente ejercicio en el mismo bloque. Cada tarjeta de ejercicio une sus medallas con líneas, resalta el nivel activo en cian y muestra los aciertos y rondas que faltan. Al completar un ejercicio desaparece su botón de jugar, y la lección terminada se puede abrir para leerla o ver las medallas.
- **Colores.** Azul para Inicial, dorado para Avanzado, violeta para Experto y verde para Completada. Usa siempre el nombre del nivel o el estado junto al color.

## Diseña tres opciones según el nivel

- **Inicial.** Usa tres respuestas que se puedan distinguir con facilidad. Los errores deben encajar en el ejercicio y dejar una única respuesta válida.
- **Avanzado.** Incluye un distractor cercano al modelo y otro más fácil de distinguir. El distractor cercano cambia un dato, una relación, una forma verbal o un paso del razonamiento.
- **Experto.** Construye tres respuestas próximas en contenido o forma. Puedes variar una palabra, la concordancia, una tilde o un signo cuando eso sea lo que se evalúa. En Ciencias, cambia un concepto o condición. En Matemáticas, acerca los resultados numéricos al valor correcto.

En los ajustes de una lección, «Tres opciones en Experto» activa la modalidad de selección en la próxima ronda de los ejercicios que usan opciones. La práctica escrita también está disponible. En Matemáticas, el ajuste se llama «Elegir entre tres resultados» y funciona en los tres niveles.

Usa `public/choice-revisions.js` para las excepciones revisadas por pregunta y `public/tiered-choices.js` para la selección general. Compara los tres pares de opciones entre sí, no solo cada distractor con la correcta. En ejercicios con respuestas cortas, valora la cercanía por lo que se practica (sonido, significado o función gramatical), no solo por las letras compartidas. Mantén una única respuesta correcta y no cambies el banco de una versión ya usada en intentos guardados. Ejecuta `node scripts/check-tiered-choices.mjs` para verificar el tamaño, la progresión y la compatibilidad con las rondas guardadas.

## Corrige respuestas escritas en Experto

- En la modalidad escrita, redacta la pregunta para que se entienda por sí sola. En Ciencias y Lengua, pide una respuesta concreta en castellano. En Inglés, pide una frase en inglés o las palabras del audio en una escucha. La transcripción de una escucha Experto aparece al corregir.
- La corrección usa la respuesta modelo y las variantes válidas registradas por ID de pregunta. Cada pregunta recibe de 1 a 100 y cuenta para la medalla desde 75. Un pequeño error de escritura puede bajar la nota sin suspender. Los distractores conocidos y los fallos en una grafía o signo que se evalúa quedan por debajo de 75. En Matemáticas, el resultado exacto vale 100 y un resultado incorrecto vale 1.
- Registra las formulaciones equivalentes en `public/written-alternatives.js` y los enunciados que deban cambiar al quitar las opciones. Ejecuta `node scripts/check-written-answers.mjs` para comprobar los modelos, alternativas y distractores.

## Integra el contenido y comprueba el recorrido

| Si cambias… | Usa… |
|---|---|
| Una lección o una práctica de Ciencias o Lengua | [El catálogo y las mini misiones](../public/curriculum.js) y [los bancos ampliados](../public/topic-questions.js). |
| Una unidad, preposición o práctica de Inglés | [El catálogo de unidades y audios](../public/english-units.js), [las preguntas ampliadas](../public/english-extra.js) y [las preposiciones](../public/english-positions.js). Para `to be`, usa [su catálogo](../public/english.js). |
| Una tabla de Matemáticas | [El generador de rondas y los ejercicios de cada tabla](../public/model.js). Las medallas de una tabla usan Práctica de multiplicar y Repaso rápido. La práctica combinada, la Carrera de refuerzos y los exámenes tienen sus propios recorridos. |
| La presentación del avance o de los requisitos | [El modelo compartido](../public/model.js), en particular `exerciseProgress` y `lessonProgress`. Incluye en `modes` los ejercicios que forman parte de la lección y calcula su estado con el historial. |

Conserva el ID, nivel y significado de las respuestas de las preguntas publicadas. El historial guarda selecciones por índice y órdenes de palabras, así que conserva el orden de las opciones y de los bloques de palabras en preguntas existentes. Para añadir variedad, agrega preguntas con IDs nuevos.

Ejecuta `npm run check` y `node scripts/check-design.mjs`. En móvil, usa un perfil aislado y comprueba tres momentos. Después de la primera ronda se ve lo que falta. Al ganar una medalla de ejercicio, ese ejercicio puede continuar en el siguiente nivel. Al ganar el mismo nivel en todos los ejercicios, aparece la medalla de la lección, y con la tercera queda completada. Comprueba también que se conserva el avance al abrir una sesión nueva. Usa [capturas reales de la app](design/variants/06-water-medals.md#capturas-reales-vigentes) para contrastar la presentación.


## Audios de Inglés

El catálogo contiene el texto que se oye. `node scripts/lesson-audio.mjs` comprueba la correspondencia de preguntas, transcripciones, soluciones y lecturas con sus MP3. En una pregunta de escucha, el modelo reproduce el mensaje original y la traducción explica su significado en castellano.

Para regenerar los clips, usa Piper y FFmpeg. Configura los modelos `en_GB-northern_english_male-medium` (OpenSLR 83, CC BY-SA 4.0) y `es_ES-davefx-medium` (CC0), cada uno con su fichero `.onnx.json`. [Modelo británico](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_GB/northern_english_male/medium) · [Modelo castellano](https://huggingface.co/rhasspy/piper-voices/tree/main/es/es_ES/davefx/medium)

```bash
python scripts/build-lesson-audio.py --british-model /ruta/voz-británica.onnx --spanish-model /ruta/voz-castellana.onnx --output /ruta/temporal/audio
```

Sustituye el conjunto de MP3 de `public/assets/english/` con la salida comprobada y actualiza la versión de su URL en `playEnglishAudio` cuando cambien los clips. Ejecuta `npm run check` y escucha ejemplos de pregunta, corrección y lectura en el navegador.
