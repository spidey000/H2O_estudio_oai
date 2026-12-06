# 03 · Ajustes del ejercicio

[Captura vigente](../captures/stark-aeace35/03-ajustes.jpg) · [Galería actual](../GALLERY.md#capturas-vigentes)

| Campo | Valor |
| --- | --- |
| ID | 03 |
| Título | Ajustes del ejercicio |
| Ruta web observada | [https://h2oestudiooai.vercel.app/#/matematicas](https://h2oestudiooai.vercel.app/#/matematicas) |
| Tipo | dialog |
| Estado del catálogo | reference-ready |
| Datos de ejemplo | fixture_only: true |

Diálogo Ajustes del ejercicio abierto desde los ajustes de Práctica combinada; no tiene una ruta web independiente.

![Referencia visual propuesta: Ajustes del ejercicio](../references/03-ajustes-ejercicio.png)

**Captura original histórica:** [Ver la captura móvil real 03](../captures/03-ajustes-ejercicio.jpg). El JPEG conserva evidencia del estado anterior; no determina el estilo a implementar. La propuesta anterior, la guía y los tokens definen la dirección visual, con prioridad para la guía canónica.

> La imagen es una referencia de diseño, no la interfaz implementada. Esta ficha describe el ejemplo observado y la reorganización propuesta. La guía canónica prevalece sobre la imagen y el prompt.

## Objetivo

Editar la configuración de una futura ronda mediante un formulario móvil agrupado y legible.

## Orden de los bloques

1. Cabecera HUGO y página de Matemáticas atenuadas al fondo.
2. Hoja modal con título Ajustes del ejercicio, contexto Práctica combinada y cierre.
3. Grupo La ronda: número de preguntas y rango de factores.
4. Orden de los factores con su interruptor.
5. Tiempo: activación y segundos por pregunta.
6. Notas sobre distribución de tablas y aplicación de ajustes.
7. Guardar ajustes sobre el área segura inferior.

## Contenido y estado del snapshot: solo ejemplo

Estos valores pertenecen a un momento concreto de la web. No son constantes, requisitos de negocio nuevos ni datos que deban sembrarse en la aplicación.

- Número de preguntas: 10. Factores: desde 1 hasta 10.
- Alternar el orden de los factores está desactivado; Activar temporizador está activado.
- Límite observado: 10 segundos por pregunta.
- Notas existentes: «Cada tabla elegida aparece al menos una vez por ronda.» y «Estos ajustes se aplicarán al comenzar una ronda nueva.».

## Interacciones

### Ya existentes: conservar

- Editar número de preguntas, factores, alternancia y temporizador; guardar los ajustes y cerrar el diálogo.
- Mantener la aplicación de los cambios al comienzo de una ronda nueva, tal como informa el formulario original.

### Propuestas de organización o presentación

- Convertir el diálogo en una hoja móvil con los grupos La ronda, Orden de los factores y Tiempo.
- Hacer más grandes los controles y añadir el ejemplo explicativo «6 × 3 / 3 × 6», sin convertirlo en una opción adicional.

## Tres mejoras

1. Los ajustes se agrupan en ronda, factores y tiempo dentro de una hoja móvil fácil de recorrer.
2. Los valores 10 preguntas, factores del 1 al 10 y temporizador de 10 segundos conservan su estado real.
3. Los interruptores y Guardar ajustes crecen para facilitar el uso táctil sin perder las notas explicativas.

## Adaptaciones canónicas

- La autoridad de implementación es [STYLE_GUIDE.md](../STYLE_GUIDE.md). Si la imagen o el prompt heredado discrepan, prevalece la guía; las reglas de negocio y los datos reales siguen viniendo de la aplicación.
- Usar siempre la cabecera común HUGO, con una única jerarquía de navegación. El estado de nube debe reflejar el estado real: guardando, guardado u otra situación, sin fijarlo al texto del ejemplo.
- Diseñar los objetivos táctiles con 44–48 CSS px como mínimo operativo por control, priorizando 48 CSS px. Mantener tipografía legible y permitir desplazamiento antes de comprimir contenido para calcar el encuadre.
- Tomar la referencia de 390 × 844 CSS px como base móvil, no como una imagen de fondo ni como dimensiones rígidas. Adaptar columnas, saltos de línea, áreas seguras y altura al contenido y al dispositivo.
- No copiar literalmente resplandores, bordes gruesos, miniaturas o textos rasterizados. Aplicar los tokens y componentes de la guía; los adornos son secundarios y no transmiten por sí solos un estado.
- Leer perfil, métricas, catálogo, selección, preguntas, fechas y estados desde las fuentes reales. Todas las cifras y estados descritos en el snapshot son ejemplos de documentación; no se deben hardcodear ni cargar como datos iniciales.
- Usar semántica de diálogo, foco inicial, recorrido de foco contenido, cierre con Escape cuando corresponda y devolución del foco al control de apertura.
- No reducir el tamaño del formulario para imitar la imagen: permitir desplazamiento vertical y mantener accesible Guardar ajustes.

## Prompt heredado: trazabilidad de la referencia

Procedencia del texto: hugo_prompts_01_06.json, entrada 03. Se conserva el prompt original de esa entrada como ejemplo de la generación visual. El JSON de trabajo no forma parte de este catálogo; la captura real de origen queda enlazada al principio como evidencia histórica.

**Este prompt no es un contrato de implementación.** [STYLE_GUIDE.md](../STYLE_GUIDE.md) manda en caso de discrepancia. Las exigencias de encuadre, miniaturas, brillo y texto exacto del prompt describen aquella imagen; no justifican reducir controles, sustituir componentes por píxeles ni fijar datos dinámicos.

<details>
<summary>Ver prompt original heredado</summary>

```text
Redesign the exercise-settings modal from the real mobile screenshot as a premium, readable mobile bottom sheet filling most of one portrait screen. Leave only a small dimmed strip of the mathematics page and the shared app header visible behind it. The sheet has a subtle top handle, restrained chamfered armor edges, a clear title ‘Ajustes del ejercicio’, the subtitle ‘Práctica combinada’, and a large close icon at the upper right. Its content must be organized into three understandable groups rather than the current uneven two-column mobile form.

First group: ‘La ronda’. A full-width field labeled ‘Número de preguntas’ shows ‘10’ with a dropdown chevron. Under it, the group label ‘Factores’ introduces two equal, generous side-by-side selectors. Their labels are ‘Desde’ and ‘Hasta’, with current values ‘1’ and ‘10’. A small connecting dash may clarify the range, but the values must remain separate editable controls. Keep the hierarchy calm and the values large.

Second group: ‘Orden de los factores’. Show the exact setting ‘Alternar el orden de los factores’ with a large OFF toggle aligned right. Beneath the label, a small visual example ‘6 × 3 / 3 × 6’ may explain the behavior without becoming a scientific diagram or an extra option. The toggle is unmistakably inactive, with a subdued track and its thumb on the left.

Third group: ‘Tiempo’. Show ‘Activar temporizador’ with a large ON toggle, cyan track, thumb on the right, and an accessible visible state. Directly below it, a wide numeric field labeled ‘Segundos por pregunta’ shows ‘10 s’. Preserve the actual ten-second limit. Do not invent additional timer presets, difficulty modes, or question counts.

Near the bottom, use one understated information panel containing the exact source guidance: ‘Cada tabla elegida aparece al menos una vez por ronda.’ and ‘Estos ajustes se aplicarán al comenzar una ronda nueva.’ This note is secondary but readable. Anchor a single wide red action ‘Guardar ajustes’ above a comfortable bottom safe area. The sheet must remain visually scrollable if needed, rather than shrinking labels or controls.

Use generous vertical grouping, crisp Spanish typography, and touch targets of at least approximately forty-four CSS pixels. Avoid dense borders around every line. This screen is a settings form, so do not include a number keypad, success state, progress graph, extra confirm dialog, or decorative character taking up valuable form space. All visible values and switch states must match the source exactly.
```

</details>

## Verificación en Vercel

[Captura del rediseño a 390 px CSS](../captures/deploy-f32408a/03-ajustes.jpg) con datos de prueba.
