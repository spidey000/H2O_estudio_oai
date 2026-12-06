# 13 · Preparación del examen

[Captura vigente](../captures/stark-aeace35/13-recorrido.jpg) · [Galería actual](../GALLERY.md#capturas-vigentes)

| Campo | Valor |
| --- | --- |
| ID | 13 |
| Título | Preparación del examen |
| Ruta web observada | [https://h2oestudiooai.vercel.app/#/examenes/bedroom-leccion-2-2026-12-09](https://h2oestudiooai.vercel.app/#/examenes/bedroom-leccion-2-2026-12-09) |
| Tipo | exam |
| Estado del catálogo | reference-ready |
| Datos de ejemplo | fixture_only: true |

![Referencia visual propuesta: Preparación del examen](../references/13-preparacion-examen.png)

**Captura original histórica:** [Ver la captura móvil real 13](../captures/13-preparacion-examen.jpg). El JPEG conserva evidencia del estado anterior; no determina el estilo a implementar. La propuesta anterior, la guía y los tokens definen la dirección visual, con prioridad para la guía canónica.

> La imagen es una referencia de diseño, no la interfaz implementada. Esta ficha describe el ejemplo observado y la reorganización propuesta. La guía canónica prevalece sobre la imagen y el prompt.

## Objetivo

Mostrar las cinco etapas del examen, el objetivo de cada una y la única acción disponible en el estado observado.

## Orden de los bloques

1. Cabecera HUGO y regreso a Exámenes.
2. Bedroom · Lección 2, materia, fecha y descripción breve.
3. 0 de 5 etapas superadas.
4. Guía rápida de la lección plegable.
5. Ruta de cinco etapas: primera ampliada y cuatro posteriores compactas.
6. Nota sobre desbloqueo secuencial.

## Contenido y estado del snapshot: solo ejemplo

Estos valores pertenecen a un momento concreto de la web. No son constantes, requisitos de negocio nuevos ni datos que deban sembrarse en la aplicación.

- Examen de Inglés, Bedroom · Lección 2, 9 de diciembre de 2026; 0/5 etapas superadas.
- Etapa 1: Reconoce uno y varios; this is · these are; objetivo 4/5 aciertos; disponible con Empezar.
- Etapa 2: Decide de quién es; my · our; objetivo 4/5; bloqueada.
- Etapa 3: Escucha el inventario; escucha a JARVIS; objetivo 4/5; bloqueada.
- Etapa 4: Construye el mensaje; ordenar palabras; objetivo 4/5; bloqueada.
- Etapa 5: Simulacro; 10 preguntas; objetivo 8/10; bloqueada.
- La regla observada es superar una etapa para abrir la siguiente. Guardando… era el estado de nube de esta captura.

## Interacciones

### Ya existentes: conservar

- Volver al listado, abrir la guía y empezar la primera etapa.
- Bloquear las etapas posteriores conforme a las reglas de progresión existentes.

### Propuestas de organización o presentación

- Condensar las cuatro etapas bloqueadas y destacar la primera mediante tamaño, borde y acción.
- Sustituir párrafos repetidos por objetivos y etiquetas de estado; conservar el detalle donde lo requiera la actividad.

## Tres mejoras

1. El recorrido de cinco etapas se presenta como una ruta vertical compacta, con la primera misión claramente activa.
2. Los objetivos de aciertos y los bloqueos se leen de un vistazo sin repetir párrafos largos.
3. La guía queda accesible en un acordeón y la acción principal se concentra en la etapa disponible.

## Adaptaciones canónicas

- La autoridad de implementación es [STYLE_GUIDE.md](../STYLE_GUIDE.md). Si la imagen o el prompt heredado discrepan, prevalece la guía; las reglas de negocio y los datos reales siguen viniendo de la aplicación.
- Usar siempre la cabecera común HUGO, con una única jerarquía de navegación. El estado de nube debe reflejar el estado real: guardando, guardado u otra situación, sin fijarlo al texto del ejemplo.
- Diseñar los objetivos táctiles con 44–48 CSS px como mínimo operativo por control, priorizando 48 CSS px. Mantener tipografía legible y permitir desplazamiento antes de comprimir contenido para calcar el encuadre.
- Tomar la referencia de 390 × 844 CSS px como base móvil, no como una imagen de fondo ni como dimensiones rígidas. Adaptar columnas, saltos de línea, áreas seguras y altura al contenido y al dispositivo.
- No copiar literalmente resplandores, bordes gruesos, miniaturas o textos rasterizados. Aplicar los tokens y componentes de la guía; los adornos son secundarios y no transmiten por sí solos un estado.
- Leer perfil, métricas, catálogo, selección, preguntas, fechas y estados desde las fuentes reales. Todas las cifras y estados descritos en el snapshot son ejemplos de documentación; no se deben hardcodear ni cargar como datos iniciales.
- El nodo activo no representa una etapa terminada. No añadir marcas de acierto con 0/5 etapas superadas.
- Determinar bloqueos y objetivos desde la progresión real; el identificador de esta ruta es una instancia observada, no una plantilla fija para todos los exámenes.

## Prompt heredado: trazabilidad de la referencia

Procedencia del texto: hugo_prompts_12_16.json, entrada 13. Se conserva el prompt original de esa entrada como ejemplo de la generación visual. El JSON de trabajo no forma parte de este catálogo; la captura real de origen queda enlazada al principio como evidencia histórica.

**Este prompt no es un contrato de implementación.** [STYLE_GUIDE.md](../STYLE_GUIDE.md) manda en caso de discrepancia. Las exigencias de encuadre, miniaturas, brillo y texto exacto del prompt describen aquella imagen; no justifican reducir controles, sustituir componentes por píxeles ni fijar datos dinámicos.

<details>
<summary>Ver prompt original heredado</summary>

```text
Redesign the real mobile exam preparation capture as one complete mobile screen, approximately 1:2 in aspect ratio. Preserve its exact five-stage learning sequence and its current state: zero completed stages, the first available and the other four locked. Use the common compact HUGO header, with cloud status "Guardando…" matching this capture. Below it place a discreet back link "Exámenes", a small "INGLÉS" eyebrow, the heading "Bedroom · Lección 2" and the date "9 de diciembre de 2026". Use a short description: "Señala una cosa o varias y di de quién son."

Place a compact progress card underneath with the explicit text "0 de 5 etapas superadas". Represent the five stages using five unfilled markers, with only the first marker softly outlined cyan as the current available stage, not as completed. Include a slim collapsible row labelled "Guía rápida de la lección" with a book icon and chevron.

The central composition is a clear vertical mission path of FIVE connected cards. The first is expanded and highlighted with a warm gold border, a cyan active node and generous padding. Its exact heading is "Reconoce uno y varios". Supporting text is "this is · these are" and "Objetivo: 4/5 aciertos". Within this active card include the only strong crimson primary button, "Empezar".

The remaining four cards are compact, with muted navy surfaces, numbered nodes, small padlock icons and readable white headings. Their order and content must be exact: second "Decide de quién es", secondary "my · our", target "4/5 aciertos"; third "Escucha el inventario", secondary "Escucha a JARVIS", target "4/5 aciertos"; fourth "Construye el mensaje", secondary "Ordena las palabras", target "4/5 aciertos"; fifth "Simulacro", secondary "10 preguntas", target "8/10 aciertos". Label the locked cards "Bloqueada". Do not draw any check marks on the stage nodes and do not provide enabled start actions for locked stages.

Conclude with one small, reassuring line: "Supera una etapa para abrir la siguiente." The visual path should feel like a Stark training sequence while remaining practical, with restrained technical connectors and no invented rewards. Fit the full five-stage sequence into the mobile screen by shortening explanatory copy and avoiding oversized banners. Keep the date, stage names, goals and current state legible. Output a single polished app screenshot with no extra explanatory annotations.
```

</details>

## Verificación en Vercel

[Captura del rediseño a 390 px CSS](../captures/deploy-f32408a/13-recorrido.jpg) con datos de prueba.

[Captura del ejercicio «Rellena el espacio»](../captures/deploy-83c5bbc/13-rellena-el-espacio.jpg) a 390 px CSS en modo Administrador.

[Captura de la corrección con «Siguiente» visible](../captures/deploy-71eedac/13-correccion.jpg) a 390 px CSS en modo Administrador. El título de la etapa se muestra en el recorrido y el resumen. Durante las preguntas, se muestra el progreso al principio y la acción «Siguiente» queda al pie al corregir.
