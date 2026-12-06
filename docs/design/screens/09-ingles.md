# 09 · Asignatura de Inglés

[Captura vigente](../captures/stark-aeace35/09-ingles.jpg) · [Galería actual](../GALLERY.md#capturas-vigentes)

| Campo | Valor |
| --- | --- |
| ID | 09 |
| Título | Asignatura de Inglés |
| Ruta web observada | [https://h2oestudiooai.vercel.app/#/ingles](https://h2oestudiooai.vercel.app/#/ingles) |
| Tipo | catalog |
| Estado del catálogo | reference-ready |
| Datos de ejemplo | fixture_only: true |

![Referencia visual propuesta: Asignatura de Inglés](../references/09-ingles.png)

**Captura original histórica:** [Ver la captura móvil real 09](../captures/09-ingles.jpg). El JPEG conserva evidencia del estado anterior; no determina el estilo a implementar. La propuesta anterior, la guía y los tokens definen la dirección visual, con prioridad para la guía canónica.

> La imagen es una referencia de diseño, no la interfaz implementada. Esta ficha describe el ejemplo observado y la reorganización propuesta. La guía canónica prevalece sobre la imagen y el prompt.

## Objetivo

Dar una jerarquía comprensible a las catorce lecciones de Inglés sin mostrar catorce grandes tarjetas simultáneas.

## Orden de los bloques

1. Cabecera común HUGO.
2. Título Inglés, contexto Comunicaciones Stark y recuento.
3. Módulo Verbo to be plegado.
4. Módulo Animals plegado.
5. Módulo Bedroom desplegado con cinco filas de lección.
6. Ayuda breve de navegación.

## Contenido y estado del snapshot: solo ejemplo

Estos valores pertenecen a un momento concreto de la web. No son constantes, requisitos de negocio nuevos ni datos que deban sembrarse en la aplicación.

- 14 lecciones observadas: una de Verbo to be, ocho de Animals y cinco de Bedroom.
- Verbo to be: 1 lección y 4 ejercicios.
- Bedroom · vocabulario: Inicial, 5 ejercicios.
- Gramática · this, these, my y our; Cultura · dónde dormimos; Historia · posiciones en el dormitorio; Gramática · is there, a y an: Inicial, 3 ejercicios cada una.
- El estado de guardado de este momento era Guardando…. Bedroom abierto y los otros módulos cerrados son una propuesta de organización, no bloqueos.

## Interacciones

### Ya existentes: conservar

- Entrar en las catorce lecciones y consultar sus niveles y recuentos de ejercicios.

### Propuestas de organización o presentación

- Reagrupar las lecciones existentes en tres acordeones: Verbo to be, Animals y Bedroom.
- Mostrar Bedroom desplegado en la referencia y mantener los otros módulos accesibles sin implicar restricciones.

## Tres mejoras

1. Las 14 lecciones se organizan en tres módulos desplegables.
2. La unidad Bedroom abierta muestra cinco filas claras sin repetir imágenes de fondo.
3. Los títulos, niveles y ejercicios mantienen su jerarquía y evitan una página móvil interminable.

## Adaptaciones canónicas

- La autoridad de implementación es [STYLE_GUIDE.md](../STYLE_GUIDE.md). Si la imagen o el prompt heredado discrepan, prevalece la guía; las reglas de negocio y los datos reales siguen viniendo de la aplicación.
- Usar siempre la cabecera común HUGO, con una única jerarquía de navegación. El estado de nube debe reflejar el estado real: guardando, guardado u otra situación, sin fijarlo al texto del ejemplo.
- Diseñar los objetivos táctiles con 44–48 CSS px como mínimo operativo por control, priorizando 48 CSS px. Mantener tipografía legible y permitir desplazamiento antes de comprimir contenido para calcar el encuadre.
- Tomar la referencia de 390 × 844 CSS px como base móvil, no como una imagen de fondo ni como dimensiones rígidas. Adaptar columnas, saltos de línea, áreas seguras y altura al contenido y al dispositivo.
- No copiar literalmente resplandores, bordes gruesos, miniaturas o textos rasterizados. Aplicar los tokens y componentes de la guía; los adornos son secundarios y no transmiten por sí solos un estado.
- Leer perfil, métricas, catálogo, selección, preguntas, fechas y estados desde las fuentes reales. Todas las cifras y estados descritos en el snapshot son ejemplos de documentación; no se deben hardcodear ni cargar como datos iniciales.
- Generar las agrupaciones a partir del catálogo vigente; no fijar catorce lecciones como una limitación del componente.
- El estado abierto o cerrado debe anunciarse con controles de acordeón accesibles y persistir solo si la aplicación lo contempla.

## Prompt heredado: trazabilidad de la referencia

Procedencia del texto: hugo_prompts_07_11.json, entrada 09. Se conserva el prompt original de esa entrada como ejemplo de la generación visual. El JSON de trabajo no forma parte de este catálogo; la captura real de origen queda enlazada al principio como evidencia histórica.

**Este prompt no es un contrato de implementación.** [STYLE_GUIDE.md](../STYLE_GUIDE.md) manda en caso de discrepancia. Las exigencias de encuadre, miniaturas, brillo y texto exacto del prompt describen aquella imagen; no justifican reducir controles, sustituir componentes por píxeles ni fijar datos dinámicos.

<details>
<summary>Ver prompt original heredado</summary>

```text
The source reference is a real mobile screenshot at 390 CSS pixels wide (DPR 2). Redesign the mobile interface itself. Redesign the existing English subject catalog as one coherent mobile portrait screen in the shared Stark armor visual system. The catalog contains exactly 14 lessons: one Verbo to be lesson, eight Animals lessons and five Bedroom lessons. Present these as three clearly grouped modules, using accordion hierarchy to avoid an overwhelming wall of fourteen cards.

Below the compact common header, put the large white heading "Inglés", a small gold eyebrow "COMUNICACIONES STARK", and the secondary line "14 lecciones · 3 módulos". A small cyan communications-ring emblem may sit at the right. Keep this heading compact.

Show three full-width module panels. The first is collapsed and reads "Verbo to be", with "1 lección · 4 ejercicios" and a simple speech-bubble icon. The second is collapsed and reads "Animals", with "8 lecciones" and a small stylized animal-paw icon. Both have a clear expansion chevron. The third, "Bedroom", is expanded, has "5 lecciones", a bed icon and a cyan-accented outline indicating the open section, not completed progress.

Inside the expanded Bedroom module, show five compact but thumb-friendly lesson rows, each with a small themed icon, the full title, a secondary level/exercise count and a right-facing chevron. Exact titles:
"Bedroom · vocabulario" — "Inicial · 5 ejercicios"
"Gramática · this, these, my y our" — "Inicial · 3 ejercicios"
"Cultura · dónde dormimos" — "Inicial · 3 ejercicios"
"Historia · posiciones en el dormitorio" — "Inicial · 3 ejercicios"
"Gramática · is there, a y an" — "Inicial · 3 ejercicios"

Let long titles wrap to two lines with clean spacing. Keep the navy content surfaces free of busy images; small distinct icon tiles provide visual recognition. The modules use burgundy plates with thin chamfered gold borders, consistent with the approved exercise screen.

Finish with a compact helper line "Abre un módulo y elige tu misión." No extra bottom navigation, search field or unrelated features are required. The hierarchy, all three modules and all five expanded Bedroom rows should fit this mobile frame with readable type. Do not fabricate completion badges, progress percentages, selected exercises or points. Do not imply that the closed Animals and grammar modules are locked. Preserve the observed small cloud sync status as "Guardando…", overriding a generic saved label in the shared header.
```

</details>

## Verificación en Vercel

[Captura del rediseño a 390 px CSS](../captures/deploy-f32408a/09-ingles.jpg) con datos de prueba.
