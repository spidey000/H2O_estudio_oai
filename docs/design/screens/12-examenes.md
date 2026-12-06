# 12 · Exámenes

[Captura vigente](../captures/stark-aeace35/12-examenes.jpg) · [Galería actual](../GALLERY.md#capturas-vigentes)

| Campo | Valor |
| --- | --- |
| ID | 12 |
| Título | Exámenes |
| Ruta web observada | [https://h2oestudiooai.vercel.app/#/examenes](https://h2oestudiooai.vercel.app/#/examenes) |
| Tipo | exam |
| Estado del catálogo | reference-ready |
| Datos de ejemplo | fixture_only: true |

![Referencia visual propuesta: Exámenes](../references/12-examenes.png)

**Captura original histórica:** [Ver la captura móvil real 12](../captures/12-examenes.jpg). El JPEG conserva evidencia del estado anterior; no determina el estilo a implementar. La propuesta anterior, la guía y los tokens definen la dirección visual, con prioridad para la guía canónica.

> La imagen es una referencia de diseño, no la interfaz implementada. Esta ficha describe el ejemplo observado y la reorganización propuesta. La guía canónica prevalece sobre la imagen y el prompt.

## Objetivo

Presentar el examen pendiente con fecha, avance y acción de preparación claramente separados.

## Orden de los bloques

1. Cabecera común HUGO.
2. Título Exámenes y contexto Centro de entrenamiento.
3. Única tarjeta de examen: materia, título y fecha.
4. Motivo discreto del dormitorio.
5. Avance de las cinco etapas y temas de estudio.
6. Preparar examen.
7. Guía breve de JARVIS y regreso a Inicio.

## Contenido y estado del snapshot: solo ejemplo

Estos valores pertenecen a un momento concreto de la web. No son constantes, requisitos de negocio nuevos ni datos que deban sembrarse en la aplicación.

- Hay un único examen: Bedroom · Lección 2, de Inglés.
- Fecha observada: miércoles, 9 de diciembre de 2026.
- 0 de 5 etapas superadas; ninguno de los cinco segmentos representa una etapa completada.
- Estado de guardado de esta captura: Guardando….
- Gramática, Escucha y Construcción de frases resumen contenidos de la preparación; no son exámenes adicionales.

## Interacciones

### Ya existentes: conservar

- Abrir el examen para preparar sus etapas.

### Propuestas de organización o presentación

- Hacer explícita la entrada mediante Preparar examen, en lugar de depender solo del chevrón de la tarjeta.
- Separar fecha y avance, añadir el resumen de contenidos y la guía «Practica paso a paso. El simulacro llega al final.».
- Ofrecer Volver al inicio como enlace secundario.

## Tres mejoras

1. El examen se convierte en una tarjeta principal con fecha, avance y acción claramente separados.
2. La ambientación del dormitorio sustituye la cabecera genérica de Ciencias y conecta con el contenido real.
3. Una guía breve explica la preparación sin añadir exámenes ni logros inexistentes.

## Adaptaciones canónicas

- La autoridad de implementación es [STYLE_GUIDE.md](../STYLE_GUIDE.md). Si la imagen o el prompt heredado discrepan, prevalece la guía; las reglas de negocio y los datos reales siguen viniendo de la aplicación.
- Usar siempre la cabecera común HUGO, con una única jerarquía de navegación. El estado de nube debe reflejar el estado real: guardando, guardado u otra situación, sin fijarlo al texto del ejemplo.
- Diseñar los objetivos táctiles con 44–48 CSS px como mínimo operativo por control, priorizando 48 CSS px. Mantener tipografía legible y permitir desplazamiento antes de comprimir contenido para calcar el encuadre.
- Tomar la referencia de 390 × 844 CSS px como base móvil, no como una imagen de fondo ni como dimensiones rígidas. Adaptar columnas, saltos de línea, áreas seguras y altura al contenido y al dispositivo.
- No copiar literalmente resplandores, bordes gruesos, miniaturas o textos rasterizados. Aplicar los tokens y componentes de la guía; los adornos son secundarios y no transmiten por sí solos un estado.
- Leer perfil, métricas, catálogo, selección, preguntas, fechas y estados desde las fuentes reales. Todas las cifras y estados descritos en el snapshot son ejemplos de documentación; no se deben hardcodear ni cargar como datos iniciales.
- No añadir exámenes de relleno, fechas futuras inventadas ni logros para equilibrar la composición.
- La fecha y el avance deben venir del examen actual; el texto de 2026 es únicamente el ejemplo de referencia.

## Prompt heredado: trazabilidad de la referencia

Procedencia del texto: hugo_prompts_12_16.json, entrada 12. Se conserva el prompt original de esa entrada como ejemplo de la generación visual. El JSON de trabajo no forma parte de este catálogo; la captura real de origen queda enlazada al principio como evidencia histórica.

**Este prompt no es un contrato de implementación.** [STYLE_GUIDE.md](../STYLE_GUIDE.md) manda en caso de discrepancia. Las exigencias de encuadre, miniaturas, brillo y texto exacto del prompt describen aquella imagen; no justifican reducir controles, sustituir componentes por píxeles ni fijar datos dinámicos.

<details>
<summary>Ver prompt original heredado</summary>

```text
Redesign the real mobile exams capture as one complete portrait mobile app screen, approximately 1:2 in aspect ratio. Preserve the fact that there is exactly ONE scheduled exam; do not invent extra exams, completed work, scores or calendar events. Replace the oversized generic science banner with a purposeful study-planning layout. Use the shared compact HUGO app header, retaining the cloud status "Guardando…" captured here, then the gold eyebrow "CENTRO DE ENTRENAMIENTO" and the white heading "Exámenes". Under it use one short introductory sentence: "Prepárate con misiones cortas y un simulacro."

The principal focal point is a beautifully crafted exam card with a deep navy interior, a burgundy armor frame and a thin chamfered gold outline. At its top show a modest trophy icon and a small "INGLÉS" label. Set the title "Bedroom · Lección 2" in large highly readable type. Give the date its own clearly separated row with a calendar icon and exact text "Miércoles, 9 de diciembre de 2026". An elegant small bedroom inventory illustration, such as a softly illuminated alarm clock and books, may occupy a shallow strip within the card, but it must not overwhelm the information.

Show "0 de 5 etapas superadas" as text and five unfilled, subdued progress segments. No segment is completed. Below, include three compact topic chips: "Gramática", "Escucha", "Construcción de frases". Place one full-width crimson and gold call to action, "Preparar examen", within the card.

Below the exam card, add a small J.A.R.V.I.S. guidance panel that explains the existing learning flow with the short text "Practica paso a paso. El simulacro llega al final." The panel should feel helpful and calm. Use a subtle arc-reactor emblem as decoration rather than filling the screen with a giant hero image. A discreet text link "Volver al inicio" can finish the page. Maintain generous breathing room around this single exam instead of fabricating content to fill space. The layout must look ready to implement, with crisp Spanish typography, comfortable touch targets and a clear separation between the exam title, date, progress and action. Output only the app screen, no device frame, browser toolbar, annotations or comparison collage.
```

</details>

## Verificación en Vercel

[Captura del rediseño a 390 px CSS](../captures/deploy-f32408a/12-examenes.jpg) con datos de prueba.
