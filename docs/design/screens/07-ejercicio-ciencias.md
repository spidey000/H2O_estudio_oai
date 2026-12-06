# 07 · Ejercicio de Ciencias

[Captura vigente](../captures/stark-aeace35/07-pregunta-ciencias.jpg) · [Galería actual](../GALLERY.md#capturas-vigentes)

| Campo | Valor |
| --- | --- |
| ID | 07 |
| Título | Ejercicio de Ciencias |
| Ruta web observada | [https://h2oestudiooai.vercel.app/#/ciencias/agua/agua-identificar](https://h2oestudiooai.vercel.app/#/ciencias/agua/agua-identificar) |
| Tipo | exercise |
| Estado del catálogo | reference-ready |
| Datos de ejemplo | fixture_only: true |

![Referencia visual propuesta: Ejercicio de Ciencias](../references/07-ejercicio-ciencias.png)

**Captura original histórica:** [Ver la captura móvil real 07](../captures/07-ejercicio-ciencias.jpg). El JPEG conserva evidencia del estado anterior; no determina el estilo a implementar. La propuesta anterior, la guía y los tokens definen la dirección visual, con prioridad para la guía canónica.

> La imagen es una referencia de diseño, no la interfaz implementada. Esta ficha describe el ejemplo observado y la reorganización propuesta. La guía canónica prevalece sobre la imagen y el prompt.

## Objetivo

Dar prioridad a una pregunta de Ciencias, sus tres opciones y una confirmación inequívoca.

## Orden de los bloques

1. Cabecera HUGO y regreso al ciclo del agua.
2. Título Identifica el cambio, nivel Inicial y pregunta actual.
3. Panel JARVIS con pregunta y Ver ayuda plegado.
4. Tres respuestas de selección única en columna.
5. Comprobar y Volver a la lección.

## Contenido y estado del snapshot: solo ejemplo

Estos valores pertenecen a un momento concreto de la web. No son constantes, requisitos de negocio nuevos ni datos que deban sembrarse en la aplicación.

- Pregunta 1 de 3, sin responder.
- Pregunta exacta: «Tony saca hielo de un congelador. ¿En qué estado está?».
- Opciones en orden: Gaseoso, Sólido, Líquido. Todas están sin seleccionar.
- La ayuda está plegada y Comprobar se presenta deshabilitado hasta que exista una selección válida. No hay temporizador en esta pantalla.

## Interacciones

### Ya existentes: conservar

- Abrir la ayuda, seleccionar una respuesta, comprobarla y volver a la lección.

### Propuestas de organización o presentación

- Eliminar títulos repetidos, agrandar las opciones y agrupar pregunta y ayuda en un panel.
- Usar tres segmentos discretos para indicar posición; el primero identifica la pregunta actual, no un acierto.

## Tres mejoras

1. Pregunta única y dominante, sin repetir el título dentro de la tarjeta.
2. Opciones grandes en una columna, con estados de selección inequívocos.
3. Ayuda plegada y una sola acción principal al alcance del pulgar.

## Adaptaciones canónicas

- La autoridad de implementación es [STYLE_GUIDE.md](../STYLE_GUIDE.md). Si la imagen o el prompt heredado discrepan, prevalece la guía; las reglas de negocio y los datos reales siguen viniendo de la aplicación.
- Usar siempre la cabecera común HUGO, con una única jerarquía de navegación. El estado de nube debe reflejar el estado real: guardando, guardado u otra situación, sin fijarlo al texto del ejemplo.
- Diseñar los objetivos táctiles con 44–48 CSS px como mínimo operativo por control, priorizando 48 CSS px. Mantener tipografía legible y permitir desplazamiento antes de comprimir contenido para calcar el encuadre.
- Tomar la referencia de 390 × 844 CSS px como base móvil, no como una imagen de fondo ni como dimensiones rígidas. Adaptar columnas, saltos de línea, áreas seguras y altura al contenido y al dispositivo.
- No copiar literalmente resplandores, bordes gruesos, miniaturas o textos rasterizados. Aplicar los tokens y componentes de la guía; los adornos son secundarios y no transmiten por sí solos un estado.
- Leer perfil, métricas, catálogo, selección, preguntas, fechas y estados desde las fuentes reales. Todas las cifras y estados descritos en el snapshot son ejemplos de documentación; no se deben hardcodear ni cargar como datos iniciales.
- No revelar la respuesta correcta mediante color, ilustración o selección inicial.
- El grupo de opciones debe admitir teclado y anunciar su estado; Comprobar debe usar deshabilitación funcional, no solo una apariencia tenue.

## Prompt heredado: trazabilidad de la referencia

Procedencia del texto: hugo_prompts_07_11.json, entrada 07. Se conserva el prompt original de esa entrada como ejemplo de la generación visual. El JSON de trabajo no forma parte de este catálogo; la captura real de origen queda enlazada al principio como evidencia histórica.

**Este prompt no es un contrato de implementación.** [STYLE_GUIDE.md](../STYLE_GUIDE.md) manda en caso de discrepancia. Las exigencias de encuadre, miniaturas, brillo y texto exacto del prompt describen aquella imagen; no justifican reducir controles, sustituir componentes por píxeles ni fijar datos dinámicos.

<details>
<summary>Ver prompt original heredado</summary>

```text
The source reference is a real mobile screenshot at 390 CSS pixels wide (DPR 2). Redesign the mobile interface itself. Redesign this specific screen as one complete portrait mobile app UI, 1:2 aspect ratio. The reference is the existing science multiple-choice exercise. Preserve its content and unanswered state while using the shared Stark armor design system. This screen needs large answer choices, not a numeric keyboard.

Below the shared compact header, place a small back breadcrumb "Ciencias · El ciclo del agua". Show the exercise title once, "Identifica el cambio", with a small gold "INICIAL" label. On the next compact row put "Pregunta 1 de 3". Below it, three thin equal progress segments: the first outlined cyan for the current unanswered question, the other two dark. No completed checks or invented score.

Make the central question panel the focal point. It has a restrained burgundy armor rim, fine gold chamfered outline and dark navy interior. A small overlapping gold-edged plaque reads "J.A.R.V.I.S.". A small tasteful icy cube illustration can provide context above the question, but must remain secondary. Set this exact question in clear, generously sized white text over three short lines: "Tony saca hielo de un congelador. ¿En qué estado está?" Include a compact cyan lightbulb control labelled "Ver ayuda", collapsed.

Under the question, place three tall full-width answer cards in this exact order: "Gaseoso", "Sólido", "Líquido". Each has an empty radio-style circle at the left, its label centered vertically, a subtle blue border, and enough height for a thumb. All three are unselected and use exactly the same visual treatment. Do not mark the correct answer or reveal the solution.

Anchor one full-width "Comprobar" button below the choices, in visibly muted crimson because no answer is selected. Below it, a quiet gold text link "Volver a la lección". Fit the whole interaction comfortably on one mobile viewport. Favor the question and choices over decorative machinery; keep the reactor motif faint and the panel edges crisp. Do not repeat the title inside the question card, add a countdown, or introduce points, progress, keyboard or extra actions.
```

</details>

## Verificación en Vercel

[Captura del rediseño a 390 px CSS](../captures/deploy-f32408a/07-pregunta-ciencias.jpg) con datos de prueba.
