# H2O Estudio · Laboratorio Stark

**Web de Hugo en Vercel** · [h2oestudiooai.vercel.app](https://h2oestudiooai.vercel.app/)

## Referencia de estilo para nuevas interfaces

**[Sistema visual de HUGO · Laboratorio Stark](docs/design/README.md)**. Antes de diseñar o modificar pantallas, consulta la guía, los tokens y la referencia de la misma familia.

- [Galería de capturas reales vigentes](docs/design/GALLERY.md).
- [Lámina maestra de componentes](docs/design/references/00-style-master.png).
- [Procedimiento para crear la imagen de cada nueva pantalla o contenido](docs/design/GENERATION.md) y [plantilla de ficha](docs/design/SCREEN_TEMPLATE.md).
- [Manifiesto para agentes](docs/design/screens.json) y `node scripts/check-design.mjs` para comprobar referencias, archivos y tokens.

Las imágenes se conservan en el repositorio y no dependen de enlaces del chat. Las reglas de [AGENTS.md](AGENTS.md) remiten a esta referencia al trabajar en la interfaz.

Para Carrera de refuerzos, consulta las reglas de Misión y Sin fin, las pruebas de la carrera y sus capturas móviles. [Plan de multiplicaciones](docs/H2O_STUDIO_JUEGOS_MULTIPLICACIONES.md) · [Ficha visual del juego](docs/design/screens/18-carrera-refuerzos.md)

El laboratorio de Iron Man tiene cuatro asignaturas para Hugo. El menú permite desplegar cada asignatura, lección y ejercicio.

- **Matemáticas** incluye las tablas del 1 al 10, práctica por tabla y una ronda combinada con las tablas que elija Hugo. La consola Stark permite responder con el teclado numérico integrado o con un teclado físico. El temporizador parte de siete segundos por pregunta y se puede desactivar o ajustar entre 1 y 120 segundos en los ajustes de cada ejercicio. Con el temporizador activo, al agotarse el tiempo se corrige lo que Hugo haya escrito y una pregunta en blanco cuenta como error. Un acierto activa el fondo verde y avanza tras un segundo. Un error muestra la solución sobre fondo rojo hasta pulsar **Siguiente**. [Captura de la consola en móvil](docs/capturas/consola-stark-movil.png)
- **Ciencias** incluye el ciclo del agua, plantas y su entorno, materiales y propiedades, y el cuerpo en movimiento.
- **Lengua** incluye B, V y H, acentos y tildes, lectura y comprensión, y construcción y análisis de frases.
- **Inglés** incluye el verbo *to be*, los módulos **Animals** y **Bedroom**, y una lección de preposiciones. Las historias y sus narraciones están en castellano. El vocabulario, los mensajes breves y las respuestas sirven para practicar inglés. Las voces de práctica se interpretan con Piper ([Northern English male](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_GB/northern_english_male/medium) y [Joe](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/joe/medium)).

Las ocho lecciones de Ciencias y Lengua contienen explicaciones, ejemplos, una mini misión y dos ejercicios con 288 preguntas en total. Cada ejercicio guarda su número de preguntas, orden, nivel, mezclado de opciones, cronómetro, ayudas y explicaciones. Inglés permite también ajustar la velocidad del audio.

## Ruta de aprendizaje

- **Inicio y catálogo.** Cada asignatura indica cuántas lecciones quedan. El inicio ofrece reanudar una ronda o abrir la próxima lección pendiente. Los colores y el texto identifican Inicial, Avanzado, Experto y Completada.
- **Lección.** El bloque superior reúne la meta, los ejercicios que faltan, las tres medallas de la lección y el botón del siguiente paso. Cada medalla se gana al conseguir la del mismo nivel en todos sus ejercicios.
- **Ejercicio.** Una medalla requiere acertar seis preguntas diferentes y terminar al menos dos rondas con algún acierto en cada una. Las barras y la explicación muestran lo que queda. Los ejercicios avanzan de forma independiente y el botón indica el nivel que se va a jugar.
- **Finalización.** Al conseguir las tres medallas, el ejercicio muestra su estado completado y desaparece el botón de jugar. Cuando se completan todos los ejercicios, la lección se pone en verde. Puedes abrirla para consultar su contenido y sus medallas.

El **nivel global** del perfil se basa en los puntos acumulados por aciertos. Un acierto aporta 10, 15 o 20 puntos según el nivel del ejercicio. El historial de intentos alimenta las medallas y las estadísticas.

La [guía común de misiones Stark](docs/CREAR_MISIONES_STARK.md) explica cómo ampliar el contenido y da ejemplos de los tres niveles de cada asignatura. Las instrucciones para agentes están en [AGENTS.md](AGENTS.md) y en el [skill de ejercicios Stark](.agents/skills/ejercicios-stark/SKILL.md).

La voz británica de las lecciones de Inglés se entrenó con el conjunto OpenSLR 83, de Google y Demirsahin y colaboradores, bajo CC BY-SA 4.0. [Conjunto de voz](https://www.openslr.org/83/) · [Licencia](https://creativecommons.org/licenses/by-sa/4.0/) · [Modelos y generación de audios](docs/CREAR_MISIONES_STARK.md#audios-de-inglés)

## Cómo se diseñó la lección de inglés

La práctica combina tareas comunicativas y repaso espaciado. Las unidades abren con un ejemplo breve y conectan la gramática con una misión, como interpretar un mensaje desde Laguna o seguir las pistas de un visitante de la torre. Los clips en inglés usan una voz británica y un ritmo lento por defecto. Los relatos en castellano usan una voz de España. El audio de cada pregunta, modelo o relato se genera desde el mismo texto que aparece en pantalla. Hugo puede escuchar, leer, responder, ordenar frases y usar el inglés en una mini misión oral o escrita.

Cada ejercicio ofrece corrección tras responder y permite repasar errores. Las rondas de Inglés tienen el cronómetro visual apagado por defecto. El historial programa repasos al cabo de 1, 3, 7 y 14 días. Los errores vuelven al primer intervalo y los aciertos adelantados no saltan etapas. Estos intervalos son una elección de diseño de la web. El metaanálisis respalda espaciar la práctica y encuentra resultados equivalentes, en promedio, para intervalos iguales y crecientes.

- Yuko Goto Butler (2026), revisión de la enseñanza de lenguas mediante tareas con alumnado de 5 a 12 años. [Cambridge University Press](https://www.cambridge.org/core/journals/language-teaching/article/teaching-additional-languages-to-young-learners-through-tasks/BEA4427F6A7A16D3EB971D37B2CEE6FE)
- Su Kyung Kim y Stuart Webb (2022), metaanálisis de la práctica espaciada en segundas lenguas. [Language Learning](https://doi.org/10.1111/lang.12479)
- Revisión sistemática y metaanálisis de intervenciones con narración oral en segundas lenguas (2025). [System](https://doi.org/10.1016/j.system.2025.103835)
- Recomendaciones sobre práctica y evaluación con tecnología en Primaria y Secundaria. [Education Endowment Foundation](https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/digital)

## Exámenes

El recorrido de **Bedroom, lección 2** prepara el examen del miércoles 9 de diciembre de 2026. Practica primero el singular y plural, después `my` y `our`, escucha el inventario de la torre y ordena frases. Cada etapa se abre con al menos 4 de 5 aciertos en la anterior. Para superar el simulacro se necesitan 8 de 10. Los errores muestran la solución durante 10 segundos antes de poder seguir. Al terminar se puede consultar la corrección completa.

El progreso se calcula con las rondas consolidadas y las respuestas guardadas en este dispositivo. Los recorridos se definen en `public/exams.js` y cada etapa tiene un identificador de ejercicio propio, de modo que varios exámenes pueden trabajar partes de la misma lección.

## Perfil y progreso

El perfil de Hugo se carga automáticamente en todos los dispositivos, sin códigos ni enlaces de activación. La función de Vercel firma una cookie con el secreto del servidor y usa un único perfil en Vercel Blob. Al ser público el dominio, todas las personas que lo visiten pueden consultar y continuar el mismo progreso.

Vercel Blob conserva el perfil consolidado. IndexedDB guarda las respuestas, ajustes y partidas antes de sincronizar. La nube agrupa los cambios cada cinco minutos y da prioridad a los finales de ronda o partida dentro del presupuesto. Al pulsar la nube puedes consultar el estado, solicitar una sincronización y exportar los cambios pendientes. También puedes importar el historial de versiones anteriores desde el navegador original.

Durante una caída puedes seguir practicando, incluso al cerrar y reabrir el navegador con la aplicación en caché. Si ese dispositivo aún no tiene el historial de Hugo, la web lo indica y conserva los resultados nuevos hasta que se puedan fusionar. Consulta el [contrato de persistencia, recuperación y pruebas](docs/PERSISTENCE_AND_SYNC.md).

## Desarrollo y despliegue

Requiere Node.js 24.

```bash
npm ci
npm run check
npm run dev
```

La web se abre en http://localhost:3000. Desarrollo y Preview usan un adaptador simulado en memoria con un presupuesto de 50 escrituras. El servidor local nunca usa las credenciales de Hugo. El perfil simulado se reinicia al reiniciar el servidor.

Solo el entorno Production de Vercel usa el almacén original. Necesita `HUGO_ACCESS_CODE` y `BLOB_READ_WRITE_TOKEN`, o `BLOB_STORE_ID` y OIDC. Vercel ejecuta `node scripts/build-offline.mjs` para versionar el caché de la aplicación.

### Verificación en producción

1. Confirma en Vercel que el despliegue de producción corresponde al commit publicado.
2. Abre el [dominio público](https://h2oestudiooai.vercel.app/) y comprueba la carga del perfil mediante una sola lectura `GET /api/progress?sync=1`. Una respuesta 200 con una lista `entries` confirma la lectura del historial.
3. Usa un perfil aislado para responder preguntas, ganar medallas y comprobar la recuperación del progreso. Conserva una captura real de la app y documenta el entorno en que se obtuvo.
4. Si el perfil devuelve 503, revisa los registros de la función y el estado del almacén privado existente. Intercepta la API en una sesión de prueba aislada y comprueba que la práctica guarda los cambios en IndexedDB al cerrar y reabrir. Simula la vuelta de la API y comprueba que se recupera el perfil original. Registra por separado el acceso a la web y la sincronización.

La [ficha de la ruta de niveles](docs/design/variants/06-water-medals.md#verificación) recoge la comprobación de la entrega.
