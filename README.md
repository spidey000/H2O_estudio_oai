# h2o_estudio_oai

Centro de estudio de Hugo. La asignatura de Matemáticas incluye las tablas del 1 al 10, con práctica y repaso rápido en cada lección. En Práctica combinada se pueden seleccionar varias tablas para resolverlas en una misma ronda.

En Inglés, la lección inicial del verbo *to be* combina comprensión oral, mensajes con *am, is, are*, preguntas y un diálogo guiado. Cada actividad ofrece explicaciones breves y una ronda de repaso de errores. Los audios de las frases originales usan la voz sintética [LJSpeech de Piper](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/ljspeech/medium).

### Fuentes de la lección de Inglés

- Yuko Goto Butler (2026), revisión de la investigación sobre el aprendizaje de lenguas mediante tareas en la infancia. [Cambridge University Press](https://doi.org/10.1017/S026144482610113X)
- Haemin Kim y Zohreh R. Eslami (2026), síntesis de estudios de enseñanza mediante tareas hasta sexto de Primaria. [John Benjamins](https://doi.org/10.1075/tblt.21.05kim)
- Objetivos comunicativos del currículo español de Lengua Extranjera en Primaria. [Real Decreto 157/2022](https://www.boe.es/eli/es/rd/2022/03/01/157/con)
- Referencia de las formas del verbo *to be* para niños. [British Council, LearnEnglish Kids](https://learnenglishkids.britishcouncil.org/grammar-vocabulary/grammar-practice/present-simple-verb-be)

## Desarrollo

Requiere Node.js 24.

```bash
npm ci
npm run check
npm run dev
```

La web se abre en http://localhost:3000. Sin credenciales de almacenamiento, la práctica, el progreso en curso y las estadísticas funcionan con el almacenamiento del navegador.

## Producción

El proyecto se despliega en Vercel con archivos estáticos en `public/` y la función Node.js en `api/progress.js`. Conecta un almacén **privado** de Vercel Blob al proyecto y vuelve a desplegar. La función utiliza `BLOB_READ_WRITE_TOKEN` o las credenciales OIDC de Vercel y `BLOB_STORE_ID`.

Cada navegador genera un código de recuperación aleatorio. El servidor usa su hash como identificador de almacenamiento. El código permite abrir el mismo historial desde otro navegador y se debe conservar en privado. Los ajustes y la ronda en curso se conservan en el navegador; los resultados se sincronizan con la nube cuando hay conexión.
