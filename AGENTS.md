# H2O Estudio

Para crear o editar asignaturas, lecciones, actividades, ejercicios, pistas, respuestas, narraciones o ilustraciones de práctica, aplica primero el skill [ejercicios-stark](.agents/skills/ejercicios-stark/SKILL.md). Comprueba el recorrido en un teléfono y conserva los identificadores de los ejercicios publicados para que el historial de Hugo siga funcionando.

## Misiones, niveles y medallas

- Para crear o ampliar contenido en cualquier asignatura, sigue la [guía común de misiones Stark](docs/CREAR_MISIONES_STARK.md). Usa la [ficha visual de niveles y medallas](docs/design/variants/06-water-medals.md) para revisar la interfaz con capturas reales.
- Comprueba la meta de seis preguntas distintas acertadas y dos rondas completas con algún acierto en cada una. La medalla de la lección exige la misma medalla en todos sus ejercicios. Las pantallas deben mostrar qué falta, el siguiente botón útil y el estado de completado.
- Reutiliza el historial y los selectores de `public/model.js` para el avance, las medallas y los colores. Ejecuta `node scripts/check-medals.mjs` y prueba el recorrido con un perfil aislado desde la primera ronda hasta la tercera medalla.

## Referencia visual para interfaces y contenido

Antes de crear o modificar una pantalla, lección o contenido visual, lee [docs/design/README.md](docs/design/README.md) y [STYLE_GUIDE.md](docs/design/STYLE_GUIDE.md). Abre la lámina maestra y la ficha de la familia correspondiente en [screens.json](docs/design/screens.json). Para revisar una interfaz existente, consulta `current_capture` y la [galería de capturas reales vigentes](docs/design/GALLERY.md#capturas-vigentes).

- Conserva la estética móvil Stark: cabecera HUGO, paleta y fuentes existentes, marcos finos, brillo contenido, controles de al menos 44 px CSS y teclado integrado donde corresponda.
- Cada nueva pantalla y contenido debe tener una imagen específica y una ficha usando [GENERATION.md](docs/design/GENERATION.md) y [SCREEN_TEMPLATE.md](docs/design/SCREEN_TEMPLATE.md), vinculadas en el manifiesto. Si no puedes generar la imagen, deja la referencia pendiente; no la declares terminada.
- Genera una ilustración temática para cada lección nueva y vincúlala al catálogo, la lección y sus prácticas. Usa la imagen junto al texto real de la app. Cada tabla lleva una pieza distinta del taller y las opciones ilustradas deben corresponder al objeto que nombran.
- La guía y los tokens prevalecen sobre variaciones accidentales de las maquetas. Datos, estados, evaluación y guardado provienen de los controladores reales, nunca de cifras dibujadas.
- Reutiliza `public/stark-ui.js`, `public/stark-ui.css` y los componentes de práctica existentes. Las imágenes de referencia no son interfaces funcionales ni deben servirse como páginas completas.
- Mantén en la guía las referencias y capturas vigentes. Al sustituir una imagen, elimina el archivo sustituido y actualiza la ficha, el manifiesto, la galería y el inventario de assets.
- Antes de cerrar el trabajo, ejecuta `node scripts/check-design.mjs` y `npm run check`; revisa visualmente la pantalla a 390 px y también en móvil estrecho cuando cambie su implementación. El validador comprueba referencias e integridad, no certifica fidelidad visual.

## Verificación en producción

Cuando se solicite publicar, comprueba el SHA del despliegue de Vercel, el dominio público y la carga del perfil. Usa un perfil aislado para las rondas de prueba y una lectura para verificar que funciona el perfil de Hugo. Registra el alcance de lo verificado y los bloqueos, siguiendo la [guía de verificación del proyecto](README.md#verificación-en-producción).

## Carrera de refuerzos

Consulta las [reglas vigentes y los criterios de aceptación](docs/H2O_STUDIO_JUEGOS_MULTIPLICACIONES.md) y la [ficha visual con capturas verificadas](docs/design/screens/18-carrera-refuerzos.md). Prueba la carrera con un perfil aislado o en modo Administrador. Si modificas la escena de Babylon.js o sus dependencias, reconstruye el bundle con `npm run build:runner`.

## Persistencia y sincronización

Todos los juegos y ejercicios deben usar el [contrato común de persistencia](docs/PERSISTENCE_AND_SYNC.md). Ningún controlador puede escribir directamente en Blob, llamar a la API de progreso por su cuenta ni crear su propio temporizador de sincronización. Registra las respuestas y los hitos desde los controladores y deja al gestor la agrupación, los reintentos y el presupuesto. Las rondas de administrador y las pruebas usan datos aislados. El editor de medallas guarda cambios explícitos mediante `SyncManager.saveMedalEdit`. Conserva los identificadores publicados y la ruta del perfil original.
