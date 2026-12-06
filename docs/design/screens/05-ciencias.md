# 05 · Ciencias · Elegir lección

[Captura vigente](../captures/stark-aeace35/05-ciencias.jpg) · [Galería actual](../GALLERY.md#capturas-vigentes)

| Campo | Valor |
| --- | --- |
| ID | 05 |
| Título | Ciencias · Elegir lección |
| Ruta web observada | [https://h2oestudiooai.vercel.app/#/ciencias](https://h2oestudiooai.vercel.app/#/ciencias) |
| Tipo | catalog |
| Estado del catálogo | reference-ready |
| Datos de ejemplo | fixture_only: true |

![Referencia visual propuesta: Ciencias · Elegir lección](../references/05-ciencias.png)

**Captura original histórica:** [Ver la captura móvil real 05](../captures/05-ciencias.jpg). El JPEG conserva evidencia del estado anterior; no determina el estilo a implementar. La propuesta anterior, la guía y los tokens definen la dirección visual, con prioridad para la guía canónica.

> La imagen es una referencia de diseño, no la interfaz implementada. Esta ficha describe el ejemplo observado y la reorganización propuesta. La guía canónica prevalece sobre la imagen y el prompt.

## Objetivo

Presentar las cuatro lecciones de Ciencias como destinos fáciles de reconocer, con historias breves y estados de aprendizaje claros.

## Orden de los bloques

1. Cabecera común HUGO.
2. Título Ciencias y recuento de lecciones.
3. Lista vertical de cuatro tarjetas con icono, título, historia, nivel, ejercicios y acceso.

## Contenido y estado del snapshot: solo ejemplo

Estos valores pertenecen a un momento concreto de la web. No son constantes, requisitos de negocio nuevos ni datos que deban sembrarse en la aplicación.

- Las cuatro lecciones están en Inicial y cada una tiene 2 ejercicios.
- El ciclo del agua: «Shuri ha montado una estación meteorológica en la torre Stark.».
- Las plantas y su entorno: «Pepper y Groot cuidan el huerto de la torre Stark.».
- Materiales y sus propiedades: «Tony y Shuri eligen materiales para una misión de rescate.».
- El cuerpo en movimiento: «Shuri prepara una prueba de movimiento para una nueva armadura de rescate.».

## Interacciones

### Ya existentes: conservar

- Abrir cada lección desde su tarjeta y consultar nivel, ejercicios e historia.

### Propuestas de organización o presentación

- Dar a toda la tarjeta una superficie de entrada coherente y añadir iconos diferenciados por tema.
- Compactar la cabecera y ordenar el contenido interno de las cuatro tarjetas.

## Tres mejoras

1. Las cuatro lecciones mantienen una lista vertical y ganan iconos propios, jerarquía clara y superficies táctiles completas.
2. Cada tema gana un icono propio sin inventar porcentajes ni estados de aprendizaje.
3. Las historias, el nivel Inicial y los dos ejercicios por lección siguen visibles con mejor legibilidad.

## Adaptaciones canónicas

- La autoridad de implementación es [STYLE_GUIDE.md](../STYLE_GUIDE.md). Si la imagen o el prompt heredado discrepan, prevalece la guía; las reglas de negocio y los datos reales siguen viniendo de la aplicación.
- Usar siempre la cabecera común HUGO, con una única jerarquía de navegación. El estado de nube debe reflejar el estado real: guardando, guardado u otra situación, sin fijarlo al texto del ejemplo.
- Diseñar los objetivos táctiles con 44–48 CSS px como mínimo operativo por control, priorizando 48 CSS px. Mantener tipografía legible y permitir desplazamiento antes de comprimir contenido para calcar el encuadre.
- Tomar la referencia de 390 × 844 CSS px como base móvil, no como una imagen de fondo ni como dimensiones rígidas. Adaptar columnas, saltos de línea, áreas seguras y altura al contenido y al dispositivo.
- No copiar literalmente resplandores, bordes gruesos, miniaturas o textos rasterizados. Aplicar los tokens y componentes de la guía; los adornos son secundarios y no transmiten por sí solos un estado.
- Leer perfil, métricas, catálogo, selección, preguntas, fechas y estados desde las fuentes reales. Todas las cifras y estados descritos en el snapshot son ejemplos de documentación; no se deben hardcodear ni cargar como datos iniciales.
- Los iconos de agua, plantas, materiales y movimiento son decorativos; no son diagramas científicos.
- La primera tarjeta puede tener énfasis visual, pero no se presenta como recomendada, terminada o bloqueada sin datos que lo justifiquen.

## Prompt heredado: trazabilidad de la referencia

Procedencia del texto: hugo_prompts_01_06.json, entrada 05. Se conserva el prompt original de esa entrada como ejemplo de la generación visual. El JSON de trabajo no forma parte de este catálogo; la captura real de origen queda enlazada al principio como evidencia histórica.

**Este prompt no es un contrato de implementación.** [STYLE_GUIDE.md](../STYLE_GUIDE.md) manda en caso de discrepancia. Las exigencias de encuadre, miniaturas, brillo y texto exacto del prompt describen aquella imagen; no justifican reducir controles, sustituir componentes por píxeles ni fijar datos dinámicos.

<details>
<summary>Ver prompt original heredado</summary>

```text
Reimagine the attached real mobile science subject overview as an inviting, carefully balanced mobile mission list. Keep the shared app header and use a compact section hero with the large title ‘Ciencias’ and the small line ‘4 lecciones’. A modest holographic microscope or laboratory detail may appear at the hero's right edge. Use a little violet in the science illustrations while retaining the shared Iron Man armor system and cyan reactor accents. The page should feel like a science area within the same app, not an unrelated purple website.

Keep exactly four spacious lesson cards in a single column, but give each a distinctive visual identity and a more purposeful internal layout than the current plain text panels. Every card has a small distinct topic illustration on the left, its title and short original story on the right, a quiet ‘Inicial’ badge, the count ‘2 ejercicios’, and a clear forward chevron. The entire card is visibly tappable. All four cards should be equally accessible and sufficiently separated.

Card one is ‘El ciclo del agua’. Its story is exactly ‘Shuri ha montado una estación meteorológica en la torre Stark.’ Use a simple droplet and cloud emblem, not a labeled cycle diagram. Card two is ‘Las plantas y su entorno’. Its story is ‘Pepper y Groot cuidan el huerto de la torre Stark.’ Use a small glowing seedling or leaf. Card three is ‘Materiales y sus propiedades’. Its story is ‘Tony y Shuri eligen materiales para una misión de rescate.’ Use two or three simple material blocks as an emblem. Card four is ‘El cuerpo en movimiento’. Its story is ‘Shuri prepara una prueba de movimiento para una nueva armadura de rescate.’ Use a small motion or articulated-armor icon without anatomical claims.

Allow longer lesson titles to wrap naturally into two clean lines. The descriptions should remain readable, not compressed into tiny text. Keep all four current levels as ‘Inicial’ and all exercise counts at two. Do not invent a completion count, percentage, achievement, activity streak, or recommended lesson. The first card may receive a slightly brighter outline to suggest a clear starting point, but it must not appear completed or locked.

Keep navigation inside the shared menu and remove the duplicated ‘Ciencias’ label from the top app bar. Avoid giant background photographs, excessive blank space below the cards, repeated call-to-action buttons, charts, tabs with fabricated filters, and lower navigation that steals room. The result is one full mobile screen with calm spacing, exact Spanish labels, and a strong child-friendly invitation to choose a science lesson.
```

</details>

## Verificación en Vercel

[Captura del rediseño a 390 px CSS](../captures/deploy-f32408a/05-ciencias.jpg) con datos de prueba.

Ciencias durante la suspensión de Blob. El aviso «Práctica sin guardar» se muestra también en las demás asignaturas mientras la nube no responde. [390 px](../captures/deploy-9475790/05-ciencias-practica-temporal-390.jpg) · [320 px](../captures/deploy-9475790/05-ciencias-practica-temporal-320.jpg)
