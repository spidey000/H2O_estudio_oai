# 11 · Ejercicio de escucha en Inglés

[Captura vigente](../captures/stark-aeace35/11-escucha.jpg) · [Galería actual](../GALLERY.md#capturas-vigentes)

| Campo | Valor |
| --- | --- |
| ID | 11 |
| Título | Ejercicio de escucha en Inglés |
| Ruta web observada | [https://h2oestudiooai.vercel.app/#/ingles/bedroom/bedroom-escucha](https://h2oestudiooai.vercel.app/#/ingles/bedroom/bedroom-escucha) |
| Tipo | exercise |
| Estado del catálogo | reference-ready |
| Datos de ejemplo | fixture_only: true |

![Referencia visual propuesta: Ejercicio de escucha en Inglés](../references/11-ejercicio-ingles.png)

**Captura original histórica:** [Ver la captura móvil real 11](../captures/11-ejercicio-ingles.jpg). El JPEG conserva evidencia del estado anterior; no determina el estilo a implementar. La propuesta anterior, la guía y los tokens definen la dirección visual, con prioridad para la guía canónica.

> La imagen es una referencia de diseño, no la interfaz implementada. Esta ficha describe el ejemplo observado y la reorganización propuesta. La guía canónica prevalece sobre la imagen y el prompt.

## Objetivo

Separar claramente escuchar, consultar la transcripción, escoger una respuesta y comprobarla.

## Orden de los bloques

1. Cabecera HUGO y regreso a Inglés · Bedroom.
2. Título Reconoce el inventario, contexto y posición en la ronda.
3. Panel de comunicación JARVIS con Escuchar mensaje.
4. Transcripción en inglés plegada.
5. Tres opciones de respuesta en columna.
6. Comprobar y Volver a la lección.

## Contenido y estado del snapshot: solo ejemplo

Estos valores pertenecen a un momento concreto de la web. No son constantes, requisitos de negocio nuevos ni datos que deban sembrarse en la aplicación.

- Pregunta 1 de 3; contexto Bedroom · vocabulario · Inicial.
- Opciones exactas, en orden: «Un despertador.», «Una guitarra.», «Un altavoz.».
- No hay opción seleccionada y Comprobar está visualmente deshabilitado.
- La transcripción está plegada; el contenido del audio y la solución no se inventan ni se revelan en la referencia.
- Estado observado: Guardando…. No hay cuenta atrás ni teclado en este ejercicio.

## Interacciones

### Ya existentes: conservar

- Reproducir Escuchar mensaje, abrir Leer la transcripción en inglés, seleccionar una respuesta, comprobar y volver a la lección.

### Propuestas de organización o presentación

- Dar más presencia al control de audio y convertir las opciones en tarjetas con ilustraciones equivalentes.
- Mantener un único lugar estable para Comprobar y eliminar títulos repetidos.

## Tres mejoras

1. El control de escucha se convierte en el centro visual de la actividad.
2. Las tres respuestas se muestran como tarjetas amplias con ilustraciones y selección clara.
3. La transcripción permanece accesible y plegada; Comprobar tiene una posición única y estable.

## Adaptaciones canónicas

- La autoridad de implementación es [STYLE_GUIDE.md](../STYLE_GUIDE.md). Si la imagen o el prompt heredado discrepan, prevalece la guía; las reglas de negocio y los datos reales siguen viniendo de la aplicación.
- Usar siempre la cabecera común HUGO, con una única jerarquía de navegación. El estado de nube debe reflejar el estado real: guardando, guardado u otra situación, sin fijarlo al texto del ejemplo.
- Diseñar los objetivos táctiles con 44–48 CSS px como mínimo operativo por control, priorizando 48 CSS px. Mantener tipografía legible y permitir desplazamiento antes de comprimir contenido para calcar el encuadre.
- Tomar la referencia de 390 × 844 CSS px como base móvil, no como una imagen de fondo ni como dimensiones rígidas. Adaptar columnas, saltos de línea, áreas seguras y altura al contenido y al dispositivo.
- No copiar literalmente resplandores, bordes gruesos, miniaturas o textos rasterizados. Aplicar los tokens y componentes de la guía; los adornos son secundarios y no transmiten por sí solos un estado.
- Leer perfil, métricas, catálogo, selección, preguntas, fechas y estados desde las fuentes reales. Todas las cifras y estados descritos en el snapshot son ejemplos de documentación; no se deben hardcodear ni cargar como datos iniciales.
- Usar el audio y la transcripción reales; no sustituirlos por texto inferido a partir de las opciones.
- El control de escucha debe exponer su acción y estado accesibles; todas las respuestas mantienen igual énfasis antes de contestar.

## Prompt heredado: trazabilidad de la referencia

Procedencia del texto: hugo_prompts_07_11.json, entrada 11. Se conserva el prompt original de esa entrada como ejemplo de la generación visual. El JSON de trabajo no forma parte de este catálogo; la captura real de origen queda enlazada al principio como evidencia histórica.

**Este prompt no es un contrato de implementación.** [STYLE_GUIDE.md](../STYLE_GUIDE.md) manda en caso de discrepancia. Las exigencias de encuadre, miniaturas, brillo y texto exacto del prompt describen aquella imagen; no justifican reducir controles, sustituir componentes por píxeles ni fijar datos dinámicos.

<details>
<summary>Ver prompt original heredado</summary>

```text
The source reference is a real mobile screenshot at 390 CSS pixels wide (DPR 2). Redesign the mobile interface itself. Create one attractive mobile redesign of the English listening exercise shown in the source screenshot, using the shared Stark armor design system. Preserve the first unanswered question and the three original choices. This is a listening and selection interface; it does not need a numeric keyboard or a text-entry keyboard.

Use the common compact header, but preserve the observed sync state as a small "Guardando…" indicator for this screen. Under it place a back breadcrumb "Inglés · Bedroom". Show the title "Reconoce el inventario" exactly once, in bold readable white type, with the small gold label "VOCABULARIO · INICIAL". Add a compact "Pregunta 1 de 3" line and three thin progress segments: first outlined cyan, remaining two subdued.

The main content card should resemble a communications panel in Iron Man's suit. Use the dark navy surface, burgundy armor rim and fine chamfered gold outline. At its top place a plaque labelled "J.A.R.V.I.S.". In the center, make the audio action highly recognizable: a large cyan circular play/speaker control with a subtle ring, and the exact prominent label "Escuchar mensaje". A quiet instruction can read "Escucha y elige el objeto." Include a separate smaller collapsed row "Leer la transcripción en inglés" with a document icon and chevron. Do not invent or reveal the transcript or audio answer.

Below the audio panel, put three spacious answer cards in a single vertical column, all unselected. Each includes a small vivid object illustration on the left, the original Spanish label, and an empty selection circle on the right. The exact options, in this order, are:
"Un despertador."
"Una guitarra."
"Un altavoz."
Use an alarm-clock illustration, red guitar, and small speaker respectively. Give all choices equal emphasis so none looks correct by default.

Place one full-width "Comprobar" button below the options, in muted crimson to reflect its disabled empty-selection state. Finish with the subtle gold text action "Volver a la lección". Maintain generous touch areas and visible separation between listening, optional transcript, answer selection and confirmation. No countdown, invented performance metrics, completion marks or duplicate titles. Keep the entire interaction readable within a single mobile portrait screenshot.
```

</details>

## Verificación en Vercel

[Captura del rediseño a 390 px CSS](../captures/deploy-f32408a/11-escucha.jpg) con datos de prueba.
