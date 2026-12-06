# 02 · Matemáticas · Elegir tablas

[Captura vigente](../captures/stark-aeace35/02-matematicas.jpg) · [Galería actual](../GALLERY.md#capturas-vigentes)

| Campo | Valor |
| --- | --- |
| ID | 02 |
| Título | Matemáticas · Elegir tablas |
| Ruta web observada | [https://h2oestudiooai.vercel.app/#/matematicas](https://h2oestudiooai.vercel.app/#/matematicas) |
| Tipo | catalog |
| Estado del catálogo | reference-ready |
| Datos de ejemplo | fixture_only: true |

![Referencia visual propuesta: Matemáticas · Elegir tablas](../references/02-matematicas.png)

**Captura original histórica:** [Ver la captura móvil real 02](../captures/02-matematicas.jpg). El JPEG conserva evidencia del estado anterior; no determina el estilo a implementar. La propuesta anterior, la guía y los tokens definen la dirección visual, con prioridad para la guía canónica.

> La imagen es una referencia de diseño, no la interfaz implementada. Esta ficha describe el ejemplo observado y la reorganización propuesta. La guía canónica prevalece sobre la imagen y el prompt.

## Objetivo

Permitir elegir tablas y retomar una ronda pendiente con una jerarquía clara entre práctica combinada y práctica de una sola tabla.

## Orden de los bloques

1. Cabecera común HUGO.
2. Título Tablas de multiplicar y contexto Taller de robótica.
3. Selector de vistas Combinada / Una tabla.
4. Panel de Práctica combinada con acceso a sus ajustes.
5. Diez controles de selección de tablas, seguidos de Todas y Limpiar.
6. Resumen de configuración.
7. Continuar ronda como acción principal y Empezar ronda nueva como alternativa.

## Contenido y estado del snapshot: solo ejemplo

Estos valores pertenecen a un momento concreto de la web. No son constantes, requisitos de negocio nuevos ni datos que deban sembrarse en la aplicación.

- Hay diez tablas, del 1 al 10; únicamente 6, 7 y 8 están seleccionadas en este ejemplo.
- Configuración observada: 3 tablas, 10 preguntas y 10 segundos por pregunta.
- Existe una ronda pendiente; la fuente ofrece tanto Continuar ronda como Empezar ronda nueva.
- La fuente muestra también los accesos a cada tabla individual. La pestaña Combinada abierta es una propuesta de presentación, no una nueva modalidad de datos.

## Interacciones

### Ya existentes: conservar

- Seleccionar o deseleccionar tablas, seleccionar todas, limpiar la selección y abrir los ajustes del ejercicio.
- Continuar la ronda en curso, empezar una nueva y entrar en una lección de tabla individual.

### Propuestas de organización o presentación

- Separar las dos listas mediante Combinada y Una tabla; conservar los destinos existentes bajo ambas vistas.
- Mostrar las diez opciones en dos filas de cinco cuando el ancho y los objetivos táctiles lo permitan, y resumir la configuración junto a las acciones.

## Tres mejoras

1. Las pestañas Combinada y Una tabla eliminan la repetición de dos listas de tablas en la misma vista.
2. La selección de 6, 7 y 8 se distingue por color, borde y marca, con diez controles grandes.
3. Los ajustes se resumen junto a las acciones y Continuar ronda gana prioridad sobre empezar de nuevo.

## Adaptaciones canónicas

- La autoridad de implementación es [STYLE_GUIDE.md](../STYLE_GUIDE.md). Si la imagen o el prompt heredado discrepan, prevalece la guía; las reglas de negocio y los datos reales siguen viniendo de la aplicación.
- Usar siempre la cabecera común HUGO, con una única jerarquía de navegación. El estado de nube debe reflejar el estado real: guardando, guardado u otra situación, sin fijarlo al texto del ejemplo.
- Diseñar los objetivos táctiles con 44–48 CSS px como mínimo operativo por control, priorizando 48 CSS px. Mantener tipografía legible y permitir desplazamiento antes de comprimir contenido para calcar el encuadre.
- Tomar la referencia de 390 × 844 CSS px como base móvil, no como una imagen de fondo ni como dimensiones rígidas. Adaptar columnas, saltos de línea, áreas seguras y altura al contenido y al dispositivo.
- No copiar literalmente resplandores, bordes gruesos, miniaturas o textos rasterizados. Aplicar los tokens y componentes de la guía; los adornos son secundarios y no transmiten por sí solos un estado.
- Leer perfil, métricas, catálogo, selección, preguntas, fechas y estados desde las fuentes reales. Todas las cifras y estados descritos en el snapshot son ejemplos de documentación; no se deben hardcodear ni cargar como datos iniciales.
- La selección se expresa con marca, borde y estado accesible; no depende solo del rojo o del dorado.
- Una pestaña inactiva no significa una tabla bloqueada. Reorganizar la cuadrícula si no caben controles de 44–48 CSS px.

## Prompt heredado: trazabilidad de la referencia

Procedencia del texto: hugo_prompts_01_06.json, entrada 02. Se conserva el prompt original de esa entrada como ejemplo de la generación visual. El JSON de trabajo no forma parte de este catálogo; la captura real de origen queda enlazada al principio como evidencia histórica.

**Este prompt no es un contrato de implementación.** [STYLE_GUIDE.md](../STYLE_GUIDE.md) manda en caso de discrepancia. Las exigencias de encuadre, miniaturas, brillo y texto exacto del prompt describen aquella imagen; no justifican reducir controles, sustituir componentes por píxeles ni fijar datos dinámicos.

<details>
<summary>Ver prompt original heredado</summary>

```text
Transform the attached real mobile mathematics page into a carefully organized single mobile screen. Preserve the shared app header. Below it, use a small back breadcrumb ‘Matemáticas’, a strong two-line heading ‘Tablas de multiplicar’, and the tiny thematic label ‘Taller de robótica’. Keep decorative machinery limited to a modest reactor detail; selection controls must dominate. Remove the repeated subject title in the top bar and shorten the oversized mobile banner.

The principal improvement is a wide segmented switch with two clear choices: ‘Combinada’ selected and ‘Una tabla’ inactive. These two views replace the current duplicated grids: the combined view chooses several tables, while the other view retains access to individual table lessons. Display only the selected combined view in this image. Both tabs must be obvious, readable, and comfortably tappable.

Within a single substantial armor panel, show the heading ‘Práctica combinada’ and a settings icon aligned at the right. Under a short label ‘Elige tus tablas’, arrange exactly ten table buttons in two rows of five. Their labels are ‘×1’, ‘×2’, ‘×3’, ‘×4’, ‘×5’ on the first row and ‘×6’, ‘×7’, ‘×8’, ‘×9’, ‘×10’ on the second. Preserve the actual selection: only 6, 7, and 8 are active. Active tiles have an unmistakable golden border, warm red fill, and a small checkmark; inactive tiles are navy with clear white numerals. Each tile remains large enough for a child's finger.

Below the grid, place the compact secondary actions ‘Todas’ and ‘Limpiar’ at opposite ends of one quiet row. Then place three concise configuration pills: ‘3 tablas’, ‘10 preguntas’, ‘10 s por pregunta’. These are actual settings, not progress indicators. Provide a generous primary action ‘Continuar ronda’ and a separate quieter outlined action ‘Empezar ronda nueva’. Both actions existed on the source page; the new hierarchy favors resuming the active round.

A small footer within the panel may say ‘Tablas 6, 7 y 8’ to confirm the selection, with a minimalist reactor icon. Avoid fake rewards, streaks, or table completion percentages. Maintain sufficient empty space around the two actions. The final image should present a focused selection experience with coherent spacing, legible Spanish labels, and strong touch affordances. Do not show the inactive individual-table content simultaneously, and do not add a keypad on this selection screen.
```

</details>

## Verificación en Vercel

[Captura del rediseño a 390 px CSS](../captures/deploy-f32408a/02-matematicas.jpg) con datos de prueba.
