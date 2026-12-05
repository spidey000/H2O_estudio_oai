# H2O Estudio

Para crear o editar asignaturas, lecciones, actividades, ejercicios, pistas, respuestas, narraciones o ilustraciones de práctica, aplica primero el skill [ejercicios-stark](.agents/skills/ejercicios-stark/SKILL.md). Comprueba el recorrido en un teléfono y conserva los identificadores de los ejercicios publicados para que el historial de Hugo siga funcionando.

## Ruta de aprendizaje y medallas

- Usa la [especificación vigente de niveles y medallas](docs/design/variants/06-water-medals.md) y el [resumen de la ruta de aprendizaje](README.md#ruta-de-aprendizaje). Las fichas y capturas anteriores documentan versiones de su época. Resuelve los cambios nuevos en esta misma ruta.
- Comprueba la meta de seis preguntas distintas acertadas y dos rondas completas con algún acierto en cada una. La medalla de la lección exige la misma medalla en todos sus ejercicios. Las pantallas deben mostrar qué falta, el siguiente botón útil y el estado de completado.
- Reutiliza el historial y los selectores de `public/model.js` para el avance, las medallas y los colores. Ejecuta `node scripts/check-medals.mjs` y prueba el recorrido con un perfil aislado desde la primera ronda hasta la tercera medalla.

## Referencia visual para interfaces y contenido

Antes de crear o modificar una pantalla, lección o contenido visual, lee [docs/design/README.md](docs/design/README.md) y [STYLE_GUIDE.md](docs/design/STYLE_GUIDE.md). Abre la lámina maestra y la ficha de la familia correspondiente en [screens.json](docs/design/screens.json). Para revisar una interfaz existente, toma como referencia capturas reales de la versión vigente.

- Conserva la estética móvil Stark: cabecera HUGO, paleta y fuentes existentes, marcos finos, brillo contenido, controles de al menos 44 px CSS y teclado integrado donde corresponda.
- Cada nueva pantalla y contenido debe tener una imagen específica y una ficha usando [GENERATION.md](docs/design/GENERATION.md) y [SCREEN_TEMPLATE.md](docs/design/SCREEN_TEMPLATE.md), vinculadas en el manifiesto. Si no puedes generar la imagen, deja la referencia pendiente; no la declares terminada.
- Genera una ilustración temática para cada lección nueva y vincúlala al catálogo, la lección y sus prácticas. Usa la imagen junto al texto real de la app. Cada tabla lleva una pieza distinta del taller y las opciones ilustradas deben corresponder al objeto que nombran.
- La guía y los tokens prevalecen sobre variaciones accidentales de las maquetas. Datos, estados, evaluación y guardado provienen de los controladores reales, nunca de cifras dibujadas.
- Reutiliza `public/stark-ui.js`, `public/stark-ui.css` y los componentes de práctica existentes. Las imágenes de referencia no son interfaces funcionales ni deben servirse como páginas completas.
- Conserva las capturas y propuestas existentes. Añade nuevas versiones sin sobrescribir las anteriores. Actualiza ficha, manifiesto, galería e inventario de assets.
- Antes de cerrar el trabajo, ejecuta `node scripts/check-design.mjs` y `npm run check`; revisa visualmente la pantalla a 390 px y también en móvil estrecho cuando cambie su implementación. El validador comprueba referencias e integridad, no certifica fidelidad visual.

## Verificación en producción

Cuando se solicite publicar, comprueba el SHA del despliegue de Vercel, el dominio público y la carga del perfil. Usa un perfil aislado para las rondas de prueba y una lectura para verificar que funciona el perfil de Hugo. Registra el alcance de lo verificado y los bloqueos, siguiendo la [guía de verificación del proyecto](README.md#verificación-en-producción).

## Carrera de refuerzos

Consulta las [reglas vigentes y los criterios de aceptación](docs/H2O_STUDIO_JUEGOS_MULTIPLICACIONES.md) y la [ficha visual con capturas verificadas](docs/design/screens/18-carrera-refuerzos.md). Prueba la carrera con un perfil aislado o en modo Administrador. Si modificas la escena de Babylon.js o sus dependencias, reconstruye el bundle con `npm run build:runner`.
