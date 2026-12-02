# H2O Estudio · Laboratorio Stark

**Web de Hugo en Vercel** · [h2oestudiooai.vercel.app](https://h2oestudiooai.vercel.app/)

El laboratorio de Iron Man tiene cuatro asignaturas para Hugo. El menú permite desplegar cada asignatura, lección y ejercicio.

- **Matemáticas** incluye las tablas del 1 al 10, práctica por tabla y una ronda combinada con las tablas que elija Hugo. Un acierto activa el fondo verde y avanza tras un segundo. Un error muestra la solución sobre fondo rojo hasta pulsar **Siguiente**.
- **Ciencias** incluye el ciclo del agua, plantas y su entorno, materiales y propiedades, y el cuerpo en movimiento.
- **Lengua** incluye B, V y H, acentos y tildes, lectura y comprensión, y construcción y análisis de frases.
- **Inglés** incluye el verbo *to be* con cuatro actividades, 100 ejercicios y 150 clips. Las voces se interpretan con Piper ([Northern English male](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_GB/northern_english_male/medium) y [Joe](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/joe/medium)).

Las ocho lecciones de Ciencias y Lengua contienen explicaciones, ejemplos, una mini misión y dos ejercicios con 144 preguntas en total. Cada ejercicio guarda su número de preguntas, orden, nivel, mezclado de opciones, cronómetro, ayudas y explicaciones. Inglés permite también ajustar la velocidad del audio.

Cada lección mantiene sus niveles Inicial, Avanzado y Experto. El **nivel global** se basa en los puntos acumulados por aciertos. Un acierto aporta 10, 15 o 20 puntos según el nivel del ejercicio. Las estadísticas incluyen precisión, aciertos, errores, puntos, rachas, días de práctica, mediana, mejor tiempo de un acierto y tiempo activo.

Las instrucciones para ampliar el contenido están en [AGENTS.md](AGENTS.md) y en el [skill de ejercicios Stark](.agents/skills/ejercicios-stark/SKILL.md).

Los audios de JARVIS usan la voz del conjunto [OpenSLR 83](https://www.openslr.org/83/), de Google y Demirsahin y colaboradores, bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Cómo se diseñó la lección de inglés

La enseñanza comunicativa mediante tareas da a Hugo un objetivo concreto en cada actividad, como entender un aviso o responder a JARVIS. La lección combina ese contexto con un modelo breve, ayudas, práctica de la forma y corrección inmediata. Empieza con *am, is, are* y oraciones cortas, introduce negaciones y preguntas, y termina con contracciones, preguntas abiertas y respuestas completas. El repaso intercala ejemplos nuevos y ya vistos entre sesiones.

- Yuko Goto Butler (2026), revisión de la enseñanza de lenguas mediante tareas con alumnado de 5 a 12 años. [Cambridge University Press](https://doi.org/10.1017/S026144482610113X)
- Haemin Kim y colaboradores (2026), estudio de intervención con aprendices jóvenes principiantes. [International Journal of Applied Linguistics](https://doi.org/10.1111/ijal.70332)
- Su Kyung Kim y Stuart Webb (2022), metaanálisis de la práctica espaciada en segundas lenguas. [Language Learning](https://doi.org/10.1111/lang.12479)
- Formas del verbo *to be* para niños. [British Council, LearnEnglish Kids](https://learnenglishkids.britishcouncil.org/grammar-vocabulary/grammar-practice/present-simple-verb-be)

## Perfil y progreso

El perfil de Hugo se carga automáticamente en todos los dispositivos, sin códigos ni enlaces de activación. La función de Vercel firma una cookie con el secreto del servidor y usa un único perfil en Vercel Blob. Al ser público el dominio, todas las personas que lo visiten pueden consultar y continuar el mismo progreso.

Vercel Blob guarda resultados, ajustes y rondas en curso. La barra superior indica si los cambios se han confirmado. El historial de la versión antigua también puede importarse desde el navegador original en **Perfil de Hugo**.

## Desarrollo y despliegue

Requiere Node.js 24.

```bash
npm ci
npm run check
npm run dev
```

La web se abre en http://localhost:3000. Para probar la carga automática y el guardado, configura un almacén **privado** de Vercel Blob para desarrollo. El servidor necesita `HUGO_ACCESS_CODE` y `BLOB_READ_WRITE_TOKEN`, o bien el identificador `BLOB_STORE_ID` y credenciales OIDC de Vercel. Usa un almacén de desarrollo separado de producción.

En producción, Vercel sirve los archivos de `public/` y ejecuta la función `api/progress.js`. El uso personal puede mantenerse dentro de las [cuotas de Vercel Blob Hobby](https://vercel.com/docs/vercel-blob/usage-and-pricing).
