# 08 · Asignatura de Lengua

[Captura vigente](../captures/stark-aeace35/08-lengua.jpg) · [Galería actual](../GALLERY.md#capturas-vigentes)

| Campo | Valor |
| --- | --- |
| ID | 08 |
| Título | Asignatura de Lengua |
| Ruta web observada | [https://h2oestudiooai.vercel.app/#/lengua](https://h2oestudiooai.vercel.app/#/lengua) |
| Tipo | catalog |
| Estado del catálogo | reference-ready |
| Datos de ejemplo | fixture_only: true |

![Referencia visual propuesta: Asignatura de Lengua](../references/08-lengua.png)

**Captura original histórica:** [Ver la captura móvil real 08](../captures/08-lengua.jpg). El JPEG conserva evidencia del estado anterior; no determina el estilo a implementar. La propuesta anterior, la guía y los tokens definen la dirección visual, con prioridad para la guía canónica.

> La imagen es una referencia de diseño, no la interfaz implementada. Esta ficha describe el ejemplo observado y la reorganización propuesta. La guía canónica prevalece sobre la imagen y el prompt.

## Objetivo

Hacer reconocibles las cuatro lecciones de Lengua y facilitar la elección sin una cabecera desproporcionada.

## Orden de los bloques

1. Cabecera común HUGO.
2. Título Lengua y contexto Archivo de JARVIS.
3. Cuatro tarjetas verticales con icono, título, frase breve, nivel y ejercicios.
4. Consejo discreto para elegir una lección.

## Contenido y estado del snapshot: solo ejemplo

Estos valores pertenecen a un momento concreto de la web. No son constantes, requisitos de negocio nuevos ni datos que deban sembrarse en la aplicación.

- Cuatro lecciones, cada una en Inicial y con 2 ejercicios.
- Orden: Ortografía · B, V y H; Acentos y tildes; Lectura y comprensión; Construye y analiza frases.
- Las frases cortas sobre mensajes, tildes, pistas e instrucciones son una condensación editorial propuesta para esta referencia.
- No se observa una lección seleccionada, completada o bloqueada que deba destacarse en este catálogo.

## Interacciones

### Ya existentes: conservar

- Entrar en cada lección y conocer su nivel y número de ejercicios.

### Propuestas de organización o presentación

- Compactar las narraciones y distinguir las tarjetas mediante B/V/H, una Á, un libro con lupa y bloques de frase.
- Añadir el consejo «Elige una lección para empezar.» sin una segunda acción principal.

## Tres mejoras

1. Las cuatro tarjetas verticales se compactan y reciben iconos distintos para reconocer cada lección.
2. El texto narrativo se acorta y el nivel y número de ejercicios se leen de un vistazo.
3. La identidad de Lengua se apoya en el archivo de JARVIS y un libro holográfico, conservando el marco común.

## Adaptaciones canónicas

- La autoridad de implementación es [STYLE_GUIDE.md](../STYLE_GUIDE.md). Si la imagen o el prompt heredado discrepan, prevalece la guía; las reglas de negocio y los datos reales siguen viniendo de la aplicación.
- Usar siempre la cabecera común HUGO, con una única jerarquía de navegación. El estado de nube debe reflejar el estado real: guardando, guardado u otra situación, sin fijarlo al texto del ejemplo.
- Diseñar los objetivos táctiles con 44–48 CSS px como mínimo operativo por control, priorizando 48 CSS px. Mantener tipografía legible y permitir desplazamiento antes de comprimir contenido para calcar el encuadre.
- Tomar la referencia de 390 × 844 CSS px como base móvil, no como una imagen de fondo ni como dimensiones rígidas. Adaptar columnas, saltos de línea, áreas seguras y altura al contenido y al dispositivo.
- No copiar literalmente resplandores, bordes gruesos, miniaturas o textos rasterizados. Aplicar los tokens y componentes de la guía; los adornos son secundarios y no transmiten por sí solos un estado.
- Leer perfil, métricas, catálogo, selección, preguntas, fechas y estados desde las fuentes reales. Todas las cifras y estados descritos en el snapshot son ejemplos de documentación; no se deben hardcodear ni cargar como datos iniciales.
- Permitir que los títulos largos ocupen dos líneas; no truncar palabras esenciales.
- La diferenciación entre lecciones se apoya en etiquetas y formas, además del icono o el color.

## Prompt heredado: trazabilidad de la referencia

Procedencia del texto: hugo_prompts_07_11.json, entrada 08. Se conserva el prompt original de esa entrada como ejemplo de la generación visual. El JSON de trabajo no forma parte de este catálogo; la captura real de origen queda enlazada al principio como evidencia histórica.

**Este prompt no es un contrato de implementación.** [STYLE_GUIDE.md](../STYLE_GUIDE.md) manda en caso de discrepancia. Las exigencias de encuadre, miniaturas, brillo y texto exacto del prompt describen aquella imagen; no justifican reducir controles, sustituir componentes por píxeles ni fijar datos dinámicos.

<details>
<summary>Ver prompt original heredado</summary>

```text
Create one redesigned mobile portrait screen for the existing Lengua subject catalog. Use the shared premium Stark armor UI style and preserve the four real lessons, each at Inicial level with two exercises. The source is already a real mobile screenshot at 390 CSS pixels wide. Improve its oversized heading, repetitive tall cards and weak visual differentiation into a beautiful, easy-to-scan mission list for a child.

Beneath the shared compact header, show a small gold eyebrow "ARCHIVO DE J.A.R.V.I.S.", the large white title "Lengua", and the subtitle "4 lecciones para comunicarte mejor". Put a small luminous open-book emblem at the right of this compact heading. It should suggest a holographic gold book with cyan technical details without occupying a large hero banner.

Arrange the four lessons as vertically stacked spacious cards with consistent alignment. Each card has a navy interior, a thin gold chamfered outline and a narrow burgundy armor accent. Place a distinctive small icon in a square tile on the left, the lesson title and a single short contextual line in the middle, and a gold chevron at the right. Show a small clear footer on every card: "Inicial · 2 ejercicios".

Use these four exact lesson titles in order:
"Ortografía · B, V y H"
"Acentos y tildes"
"Lectura y comprensión"
"Construye y analiza frases"

Their short secondary descriptions may respectively read:
"Revisa los mensajes de la torre."
"Restaura las tildes de J.A.R.V.I.S."
"Encuentra las pistas de cada misión."
"Ordena instrucciones claras."

For their icons use a gold B/V/H tile, a clear accented Á, a book with magnifier, and aligned sentence blocks. Keep the typography highly legible and allow the last title to wrap cleanly if necessary. Use restrained variations in icon illustration while maintaining the same card geometry.

At the bottom place a quiet small J.A.R.V.I.S. tip panel reading "Elige una lección para empezar." Keep comfortable bottom padding. Each whole lesson card is the entry action, so do not add a competing giant start button or a misleading selected lesson. Do not invent completion percentages, rewards, dates, locks or achievements. No tiny body paragraphs, repeated photographic backgrounds or permanent desktop sidebar. All four lessons must be clearly visible in this single mobile screenshot.
```

</details>

## Verificación en Vercel

[Captura del rediseño a 390 px CSS](../captures/deploy-f32408a/08-lengua.jpg) con datos de prueba.

[Catálogo de Lengua con las cuatro ilustraciones a 390 px CSS](../captures/ilustraciones-2026-12-03/lengua.jpg) · [Ficha de cobertura](../ILLUSTRATIONS.md)
