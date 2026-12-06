# 16 · Práctica matemática con teclado integrado

[Captura vigente](../captures/stark-aeace35/16-multiplicar.jpg) · [Galería actual](../GALLERY.md#capturas-vigentes)

| Campo | Valor |
| --- | --- |
| ID | 16 |
| Título | Práctica matemática con teclado integrado |
| Ruta web observada | [https://h2oestudiooai.vercel.app/#/matematicas/combinadas](https://h2oestudiooai.vercel.app/#/matematicas/combinadas) |
| Tipo | exercise |
| Estado del catálogo | reference-ready |
| Datos de ejemplo | fixture_only: true |

![Referencia visual propuesta: Práctica matemática con teclado integrado](../references/16-practica-matematicas.png)

**Captura original histórica:** [Ver la captura móvil real 16](../captures/16-practica-matematicas.jpg). El JPEG conserva evidencia del estado anterior; no determina el estilo a implementar. La propuesta anterior, la guía y los tokens definen la dirección visual, con prioridad para la guía canónica.

> La imagen es una referencia de diseño, no la interfaz implementada. Esta ficha describe el ejemplo observado y la reorganización propuesta. La guía canónica prevalece sobre la imagen y el prompt.

## Objetivo

Afinar la práctica combinada con su teclado ya integrado y mantener operación, respuesta y confirmación próximas y legibles.

## Orden de los bloques

1. Cabecera común HUGO con estado de guardado.
2. Práctica combinada y tablas seleccionadas.
3. Pregunta actual, temporizador y posición en la ronda.
4. Panel JARVIS con operación y respuesta.
5. Teclado numérico integrado.
6. Comprobar y Elegir tablas.

## Contenido y estado del snapshot: solo ejemplo

Estos valores pertenecen a un momento concreto de la web. No son constantes, requisitos de negocio nuevos ni datos que deban sembrarse en la aplicación.

- Tablas seleccionadas: 6, 7 y 8. Pregunta 1 de 10.
- Operación visible: 8 × 10; respuesta vacía, representada por «?».
- Temporizador visible en la imagen: 7,9 s. El texto extraído antes del disparo indicaba 8,1 s; para esta referencia visual prevalece 7,9 s.
- La web ya mostraba cabecera HUGO, estado Guardado, panel J.A.R.V.I.S. y teclado integrado.
- Teclado: 1, 2, 3 / 4, 5, 6 / 7, 8, 9 / 0 ocupando dos columnas y borrar en la tercera.
- Comprobar aparece atenuado con respuesta vacía. Elegir tablas permanece como acción secundaria.

## Interacciones

### Ya existentes: conservar

- Introducir cifras con el teclado de pantalla o el teclado físico, borrar, comprobar con el botón o Intro y regresar a Elegir tablas.
- Mostrar progreso de la ronda, temporizador y estado de guardado.

### Propuestas de organización o presentación

- Refinar el teclado existente, sus separaciones y proporciones; no describirlo como una función añadida por esta referencia.
- Reducir el volumen de la cabecera y el espacio vacío del panel para acercar la operación, la respuesta y la confirmación.

## Tres mejoras

1. Se conserva el teclado integrado que ya aparece en la web y se ajustan sus proporciones, separación y relieve.
2. La cabecera y el panel se compactan para acercar la operación, la respuesta y la acción Comprobar.
3. El rediseño reproduce la captura móvil real: 8 × 10, pregunta 1 de 10, respuesta vacía y temporizador en 7,9 s.

## Adaptaciones canónicas

- La autoridad de implementación es [STYLE_GUIDE.md](../STYLE_GUIDE.md). Si la imagen o el prompt heredado discrepan, prevalece la guía; las reglas de negocio y los datos reales siguen viniendo de la aplicación.
- Usar siempre la cabecera común HUGO, con una única jerarquía de navegación. El estado de nube debe reflejar el estado real: guardando, guardado u otra situación, sin fijarlo al texto del ejemplo.
- Diseñar los objetivos táctiles con 44–48 CSS px como mínimo operativo por control, priorizando 48 CSS px. Mantener tipografía legible y permitir desplazamiento antes de comprimir contenido para calcar el encuadre.
- Tomar la referencia de 390 × 844 CSS px como base móvil, no como una imagen de fondo ni como dimensiones rígidas. Adaptar columnas, saltos de línea, áreas seguras y altura al contenido y al dispositivo.
- No copiar literalmente resplandores, bordes gruesos, miniaturas o textos rasterizados. Aplicar los tokens y componentes de la guía; los adornos son secundarios y no transmiten por sí solos un estado.
- Leer perfil, métricas, catálogo, selección, preguntas, fechas y estados desde las fuentes reales. Todas las cifras y estados descritos en el snapshot son ejemplos de documentación; no se deben hardcodear ni cargar como datos iniciales.
- Implementar la deshabilitación de Comprobar mientras no haya entrada válida y mantener el foco y la lectura accesible de la operación.
- El temporizador, la operación y la pregunta proceden de la sesión activa. Los diez segmentos representan posición, no diez aciertos; no fijar 7,9 s ni 8 × 10 en código.
- Conservar la matriz numérica sin teclas de decimal, signo o micrófono que esta actividad no necesita; usar texto e iconos reales, no la imagen como teclado.

## Prompt heredado: trazabilidad de la referencia

Procedencia del texto: hugo_prompts_12_16.json, entrada 16. Se conserva el prompt original de esa entrada como ejemplo de la generación visual. El JSON de trabajo no forma parte de este catálogo; la captura real de origen queda enlazada al principio como evidencia histórica.

**Este prompt no es un contrato de implementación.** [STYLE_GUIDE.md](../STYLE_GUIDE.md) manda en caso de discrepancia. Las exigencias de encuadre, miniaturas, brillo y texto exacto del prompt describen aquella imagen; no justifican reducir controles, sustituir componentes por píxeles ni fijar datos dinámicos.

<details>
<summary>Ver prompt original heredado</summary>

```text
Refine the real mobile multiplication screenshot into one polished portrait screen, approximately 1:2. This live page ALREADY has the HUGO header, J.A.R.V.I.S. panel and embedded keypad. Preserve these features and improve their proportions, spacing and visual consistency. Preserve the exact visible unanswered state: selected tables 6, 7 and 8, question 1 of 10, operation "8 × 10", empty answer, and remaining time "7,9 s". The screenshot's visible timer is authoritative, rather than the earlier text extraction. Do not show a result, earned points or success feedback.

Use the shared compact HUGO header with "Guardado". Beneath it put a restrained heading "Práctica combinada" and gold subtitle "TABLAS 6, 7 Y 8". Reduce the heavy title frame and oversized empty spaces. Next place "Pregunta 1 de 10" at left and a clock capsule "7,9 s" at right. Underneath show ten narrow segments: the first softly cyan as the current question, the remaining nine subdued; no completed checkmarks.

The central exercise card uses a navy interior, a thin burgundy armor frame, chamfered corners and fine gold edging. A compact plaque reads "J.A.R.V.I.S.". Below is "¡Carguemos el reactor!". The equation "8 × 10" remains the dominant element, with bold white numerals and a gold multiplication sign. Use only a faint reactor motif behind it. The wide response field below has one crisp cyan outline, label "TU RESPUESTA" and large gray "?" placeholder. Bring equation and answer closer together and remove excess space below the field.

Preserve the embedded keypad in three equal columns. Row one: 1, 2, 3. Row two: 4, 5, 6. Row three: 7, 8, 9. Row four: 0 spans two columns and backspace occupies the third. There are exactly ten numeral keys and one backspace key. Keys are navy with restrained bevels, crisp white numerals, consistent heights and comfortable gaps. No decimal, minus, microphone, predictive toolbar or native operating-system keyboard.

Below place a full-width crimson and gold "Comprobar" button, slightly muted because the answer is empty. Retain "Elegir tablas" as a quiet secondary text action. Keep the entire interaction within one mobile screen and easy thumb reach. Avoid duplicate controls, excessive glow, a competing bottom navigation bar or browser chrome.
```

</details>

## Verificación en Vercel

[Captura del rediseño a 390 px CSS](../captures/deploy-f32408a/16-multiplicar.jpg) con datos de prueba.
