# H2O Estudio · Laboratorio Stark

**Web de Hugo en Vercel** · [h2oestudiooai.vercel.app](https://h2oestudiooai.vercel.app/)

El laboratorio de Iron Man reúne las tablas del 1 al 10, práctica combinada y la lección de inglés del verbo *to be*. Está pensado para teléfonos y tiene un menú de asignaturas en acordeón.

- **Matemáticas.** Ayuda a Tony Stark, JARVIS y los Vengadores con operaciones y problemas del taller.
- **Inglés.** 100 ejercicios en cuatro actividades de 25, con audios de preguntas y respuestas. Escucha un informe, completa un mensaje, ordena una pregunta o contesta por radio y practica la respuesta en voz alta. Las voces de los personajes se interpretan con síntesis Piper ([Northern English male](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_GB/northern_english_male/medium) y [Joe](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/joe/medium)).
- **Niveles.** Cada lección empieza en Inicial y pasa a Avanzado y Experto con aciertos distintos y al menos dos rondas completas por nivel. Las estadísticas muestran el nivel de cada lección y permiten filtrar el historial por nivel.
- **Repaso.** El banco prioriza preguntas nuevas y las que llevan más tiempo sin salir. En inglés se pueden repasar los errores de una ronda.
- **Temática.** Las instrucciones para ampliar el contenido están en [AGENTS.md](AGENTS.md) y en el [skill de ejercicios Stark](.agents/skills/ejercicios-stark/SKILL.md).

Los audios de JARVIS usan la voz del conjunto [OpenSLR 83](https://www.openslr.org/83/), de Google y Demirsahin y colaboradores, bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Las frases son originales y se han sintetizado a un ritmo más lento.

## Cómo se diseñó la lección de inglés

La enseñanza comunicativa mediante tareas da a Hugo un objetivo concreto en cada actividad, como entender un aviso o responder a JARVIS. La lección combina ese contexto con un modelo breve, ayudas, práctica de la forma y corrección inmediata. Empieza con *am, is, are* y oraciones cortas, introduce negaciones y preguntas, y termina con contracciones, preguntas abiertas y respuestas completas. El repaso intercala ejemplos nuevos y ya vistos entre sesiones.

- Yuko Goto Butler (2026), revisión de la enseñanza de lenguas mediante tareas con alumnado de 5 a 12 años. [Cambridge University Press](https://doi.org/10.1017/S026144482610113X)
- Haemin Kim y colaboradores (2026), estudio de intervención con aprendices jóvenes principiantes. [International Journal of Applied Linguistics](https://doi.org/10.1111/ijal.70332)
- Su Kyung Kim y Stuart Webb (2022), metaanálisis de la práctica espaciada en segundas lenguas. [Language Learning](https://doi.org/10.1111/lang.12479)
- Formas del verbo *to be* para niños. [British Council, LearnEnglish Kids](https://learnenglishkids.britishcouncil.org/grammar-vocabulary/grammar-practice/present-simple-verb-be)

## Perfil y progreso

La web abre directamente el perfil de Hugo en los dispositivos vinculados. Abre **Perfil de Hugo → Copiar enlace de acceso** desde un dispositivo vinculado y usa el enlace en el nuevo dentro de los siguientes 15 minutos. Vercel Blob guarda un único perfil privado con los resultados, ajustes y rondas en curso. El navegador conserva una cookie de sesión y mantiene los cambios pendientes en memoria hasta que el servidor confirma el guardado.

Para traer el historial anterior, abre **Perfil de Hugo → Importar progreso de este dispositivo** en el navegador original. Las importaciones son acumulativas y deduplican resultados.

Si necesitas vincular el primer dispositivo o recuperar el acceso de administrador, usa el código privado existente con la API. Envía `POST /api/progress` con `{"action":"login","code":"…"}` y luego, con la cookie devuelta, envía `{"action":"create-device-link"}`. Abre la web con el fragmento `#vincular=` seguido del valor `link` de la respuesta. El enlace concede acceso al perfil y caduca a los 15 minutos.

## Desarrollo y despliegue

Requiere Node.js 24.

```bash
npm ci
npm run check
npm run dev
```

La web se abre en http://localhost:3000. Para probar el inicio de sesión y el guardado, configura un almacén **privado** de Vercel Blob para desarrollo. El servidor necesita `HUGO_ACCESS_CODE` y `BLOB_READ_WRITE_TOKEN`, o bien el identificador `BLOB_STORE_ID` y credenciales OIDC de Vercel. Usa un almacén de desarrollo separado de producción.

En producción, Vercel sirve los archivos de `public/` y ejecuta la función `api/progress.js`. El uso personal puede mantenerse dentro de las [cuotas de Vercel Blob Hobby](https://vercel.com/docs/vercel-blob/usage-and-pricing).
