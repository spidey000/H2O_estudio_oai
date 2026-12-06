# 01 · Inicio · Centro de misiones

[Captura vigente](../captures/stark-aeace35/01-inicio.jpg) · [Galería actual](../GALLERY.md#capturas-vigentes)

| Campo | Valor |
| --- | --- |
| ID | 01 |
| Título | Inicio · Centro de misiones |
| Ruta web observada | [https://h2oestudiooai.vercel.app/#/](https://h2oestudiooai.vercel.app/#/) |
| Tipo | dashboard |
| Estado del catálogo | reference-ready |
| Datos de ejemplo | fixture_only: true |

![Referencia visual propuesta: Inicio · Centro de misiones](../references/01-inicio.png)

**Captura original histórica:** [Ver la captura móvil real 01](../captures/01-inicio.jpg). El JPEG conserva evidencia del estado anterior; no determina el estilo a implementar. La propuesta anterior, la guía y los tokens definen la dirección visual, con prioridad para la guía canónica.

> La imagen es una referencia de diseño, no la interfaz implementada. Esta ficha describe el ejemplo observado y la reorganización propuesta. La guía canónica prevalece sobre la imagen y el prompt.

## Objetivo

Orientar la siguiente acción de estudio y mostrar de forma breve el estado actual del perfil, las asignaturas y el próximo examen.

## Orden de los bloques

1. Cabecera común HUGO con menú, estado real del guardado y ajustes.
2. Bienvenida personal y acción Continuar misión.
3. Cuatro indicadores compactos en una cuadrícula de dos columnas.
4. Tus asignaturas: cuatro accesos en cuadrícula.
5. Nivel global y puntos pendientes para el siguiente nivel.
6. Próximo examen.
7. Actividad reciente y acceso al progreso completo.

## Contenido y estado del snapshot: solo ejemplo

Estos valores pertenecen a un momento concreto de la web. No son constantes, requisitos de negocio nuevos ni datos que deban sembrarse en la aplicación.

- Identidad de ejemplo observada: Hugo. Los saludos propuestos son «¡Hola, Hugo!» y «Elige tu próxima misión».
- Indicadores del momento: precisión 65 %, 32 aciertos, tiempo medio 13,8 s y racha de estudio de 1 día.
- Catálogo observado: Matemáticas, 10 tablas; Ciencias, 4 lecciones; Lengua, 4 lecciones; Inglés, 14 lecciones.
- Nivel global 3, 365 puntos y 235 puntos pendientes para subir.
- Examen pendiente: Bedroom · Lección 2, 9 de diciembre de 2026, 0/5 etapas superadas.

## Interacciones

### Ya existentes: conservar

- Continuar la misión pendiente, entrar en cada asignatura, abrir el examen y consultar el progreso o la actividad.
- Mostrar estadísticas, nivel y datos del perfil obtenidos del estado real de la aplicación.

### Propuestas de organización o presentación

- Priorizar la continuación y agrupar indicadores y asignaturas en bloques de dos columnas.
- Recoger la actividad reciente en un desplegable y mantener Ver mi progreso como acceso explícito.

## Tres mejoras

1. La misión principal aparece primero y las cuatro asignaturas se convierten en accesos táctiles claros.
2. Las estadísticas y el nivel conservan los valores reales en bloques compactos y legibles.
3. El próximo examen mantiene su lugar y el historial queda accesible sin saturar el inicio.

## Adaptaciones canónicas

- La autoridad de implementación es [STYLE_GUIDE.md](../STYLE_GUIDE.md). Si la imagen o el prompt heredado discrepan, prevalece la guía; las reglas de negocio y los datos reales siguen viniendo de la aplicación.
- Usar siempre la cabecera común HUGO, con una única jerarquía de navegación. El estado de nube debe reflejar el estado real: guardando, guardado u otra situación, sin fijarlo al texto del ejemplo.
- Diseñar los objetivos táctiles con 44–48 CSS px como mínimo operativo por control, priorizando 48 CSS px. Mantener tipografía legible y permitir desplazamiento antes de comprimir contenido para calcar el encuadre.
- Tomar la referencia de 390 × 844 CSS px como base móvil, no como una imagen de fondo ni como dimensiones rígidas. Adaptar columnas, saltos de línea, áreas seguras y altura al contenido y al dispositivo.
- No copiar literalmente resplandores, bordes gruesos, miniaturas o textos rasterizados. Aplicar los tokens y componentes de la guía; los adornos son secundarios y no transmiten por sí solos un estado.
- Leer perfil, métricas, catálogo, selección, preguntas, fechas y estados desde las fuentes reales. Todas las cifras y estados descritos en el snapshot son ejemplos de documentación; no se deben hardcodear ni cargar como datos iniciales.
- La cantidad de tarjetas y sus cifras procede de los datos disponibles; las cifras de esta ficha no son valores por defecto.
- El casco y el reactor de la imagen son motivos opcionales y secundarios; nunca reemplazan el título, las métricas ni las etiquetas.

## Prompt heredado: trazabilidad de la referencia

Procedencia del texto: hugo_prompts_01_06.json, entrada 01. Se conserva el prompt original de esa entrada como ejemplo de la generación visual. El JSON de trabajo no forma parte de este catálogo; la captura real de origen queda enlazada al principio como evidencia histórica.

**Este prompt no es un contrato de implementación.** [STYLE_GUIDE.md](../STYLE_GUIDE.md) manda en caso de discrepancia. Las exigencias de encuadre, miniaturas, brillo y texto exacto del prompt describen aquella imagen; no justifican reducir controles, sustituir componentes por píxeles ni fijar datos dinámicos.

<details>
<summary>Ver prompt original heredado</summary>

```text
Redesign the attached real mobile home dashboard as one polished mobile home screen for Hugo's Iron Man learning app. Keep the shared mobile header, then use a compact welcoming hero instead of the oversized hero in the current mobile capture. The greeting is exactly ‘¡Hola, Hugo!’ with the smaller line ‘Elige tu próxima misión’. A small, beautifully rendered Iron Man helmet and reactor detail may occupy the right third of this hero, never cover text. Give ‘Continuar misión’ a clear red primary button beneath the greeting. The whole composition must feel inviting to a child and immediately useful.

Immediately below, organize the four real statistics into a balanced two-by-two set of quiet compact tiles: ‘Precisión’ ‘65%’, ‘Aciertos’ ‘32’, ‘Tiempo medio’ ‘13,8 s’, ‘Racha de estudio’ ‘1 día’. Numbers should be prominent but visually secondary to the main action. Each metric has a restrained relevant icon. Do not invent improved results.

Next introduce ‘Tus asignaturas’ and four generous subject tiles in a two-by-two grid. Use exact labels ‘Matemáticas’ with ‘10 tablas’, ‘Ciencias’ with ‘4 lecciones’, ‘Lengua’ with ‘4 lecciones’, and ‘Inglés’ with ‘14 lecciones’. Give them distinct small scientific, mathematical, book, and language motifs while preserving the common armor visual identity. Their entire surfaces look tappable.

Place one horizontal achievement panel below: trophy icon, ‘Nivel global 3’, ‘365 puntos’, and ‘Faltan 235 para subir’. Use a decorative reactor emblem, not a fabricated completion percentage. Follow with a compact upcoming-exam card: ‘Bedroom · Lección 2’, ‘9 dic 2026’, ‘0/5 etapas superadas’. This is a future exam, not a completed achievement. At the bottom, show an understated disclosure row ‘Actividad reciente’ and a ‘Ver mi progreso’ link. These preserve access to the existing detailed history without cramming every attempt into the home screen.

Keep navigation inside the shared menu and remove the redundant ‘Panel de control’ heading from the app bar. Prioritize readable spacing and large touch targets; no tiny dense lists, no browser chrome, no extra floating chat button. Use deliberate visual hierarchy: continuation, current statistics, subjects, level, next exam, history. Render all Spanish text clearly and exactly. This is a complete single mobile viewport, not a collage of screens.
```

</details>

## Verificación en Vercel

[Captura del rediseño a 390 px CSS](../captures/deploy-f32408a/01-inicio.jpg) con datos de prueba.
