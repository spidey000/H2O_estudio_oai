# 15 · Perfil y sincronización

[Captura vigente](../captures/stark-aeace35/15-perfil.jpg) · [Galería actual](../GALLERY.md#capturas-vigentes)

| Campo | Valor |
| --- | --- |
| ID | 15 |
| Título | Perfil y sincronización |
| Ruta web observada | [https://h2oestudiooai.vercel.app/#/](https://h2oestudiooai.vercel.app/#/) |
| Tipo | dialog |
| Estado del catálogo | reference-ready |
| Datos de ejemplo | fixture_only: true |

Diálogo de perfil abierto sobre Inicio; no tiene una ruta web independiente.

![Referencia visual propuesta: Perfil y sincronización](../references/15-perfil.png)

**Captura original histórica:** [Ver la captura móvil real 15](../captures/15-perfil.jpg). El JPEG conserva evidencia del estado anterior; no determina el estilo a implementar. La propuesta anterior, la guía y los tokens definen la dirección visual, con prioridad para la guía canónica.

> La imagen es una referencia de diseño, no la interfaz implementada. Esta ficha describe el ejemplo observado y la reorganización propuesta. La guía canónica prevalece sobre la imagen y el prompt.

## Objetivo

Separar identidad, estado del guardado y sincronización manual dentro de una hoja móvil clara.

## Orden de los bloques

1. Inicio atenuado con la cabecera canónica HUGO al fondo.
2. Hoja Perfil de Hugo con cierre.
3. Avatar e identidad del perfil.
4. Estado Progreso en la nube.
5. Explicación de lo guardado y conceptos Aciertos, Ajustes y Rondas en curso.
6. Sincronizar ahora y cierre secundario.

## Contenido y estado del snapshot: solo ejemplo

Estos valores pertenecen a un momento concreto de la web. No son constantes, requisitos de negocio nuevos ni datos que deban sembrarse en la aplicación.

- Perfil observado: Hugo. No se observa ni se necesita correo electrónico, contraseña u otra cuenta.
- Estado de guardado: En la nube.
- Texto existente: «JARVIS guarda tus aciertos, ajustes y rondas en curso en un único perfil.».
- Acción existente: Sincronizar ahora.
- La cabecera original del diálogo decía Progreso en Vercel; Progreso en la nube es la denominación de interfaz propuesta. No se atribuye una fecha al último guardado.

## Interacciones

### Ya existentes: conservar

- Abrir y cerrar el perfil, consultar el guardado y solicitar Sincronizar ahora.

### Propuestas de organización o presentación

- Presentar el diálogo como una hoja móvil y añadir avatar y resumen de los conceptos guardados.
- Reemplazar la mención de infraestructura por Progreso en la nube y separar visualmente identidad y sincronización.

## Tres mejoras

1. El perfil se transforma en un panel móvil con identidad, estado del guardado y sincronización claramente separados.
2. El texto explica qué se conserva en la nube sin exponer detalles de infraestructura al niño.
3. La acción Sincronizar ahora gana una posición cómoda y visible, sin añadir opciones de cuenta inexistentes.

## Adaptaciones canónicas

- La autoridad de implementación es [STYLE_GUIDE.md](../STYLE_GUIDE.md). Si la imagen o el prompt heredado discrepan, prevalece la guía; las reglas de negocio y los datos reales siguen viniendo de la aplicación.
- Usar siempre la cabecera común HUGO, con una única jerarquía de navegación. El estado de nube debe reflejar el estado real: guardando, guardado u otra situación, sin fijarlo al texto del ejemplo.
- Diseñar los objetivos táctiles con 44–48 CSS px como mínimo operativo por control, priorizando 48 CSS px. Mantener tipografía legible y permitir desplazamiento antes de comprimir contenido para calcar el encuadre.
- Tomar la referencia de 390 × 844 CSS px como base móvil, no como una imagen de fondo ni como dimensiones rígidas. Adaptar columnas, saltos de línea, áreas seguras y altura al contenido y al dispositivo.
- No copiar literalmente resplandores, bordes gruesos, miniaturas o textos rasterizados. Aplicar los tokens y componentes de la guía; los adornos son secundarios y no transmiten por sí solos un estado.
- Leer perfil, métricas, catálogo, selección, preguntas, fechas y estados desde las fuentes reales. Todas las cifras y estados descritos en el snapshot son ejemplos de documentación; no se deben hardcodear ni cargar como datos iniciales.
- La referencia muestra Panel de control en el fondo, pero la cabecera canónica debe ser HUGO también detrás del diálogo.
- Usar foco y cierre de diálogo accesibles. Sincronizar ahora debe reflejar su estado real y no ejecutarse solo por abrir el perfil o mostrar la referencia.

## Prompt heredado: trazabilidad de la referencia

Procedencia del texto: hugo_prompts_12_16.json, entrada 15. Se conserva el prompt original de esa entrada como ejemplo de la generación visual. El JSON de trabajo no forma parte de este catálogo; la captura real de origen queda enlazada al principio como evidencia histórica.

**Este prompt no es un contrato de implementación.** [STYLE_GUIDE.md](../STYLE_GUIDE.md) manda en caso de discrepancia. Las exigencias de encuadre, miniaturas, brillo y texto exacto del prompt describen aquella imagen; no justifican reducir controles, sustituir componentes por píxeles ni fijar datos dinámicos.

<details>
<summary>Ver prompt original heredado</summary>

```text
Redesign the real mobile profile dialog as an elegant mobile bottom sheet within the same Stark-themed app. This is a profile and synchronization view for the single existing user Hugo. Do not invent account fields, email addresses, password controls, subscriptions, additional users, timestamps or cloud-storage quotas.

The output is one portrait mobile app screenshot. Show a faint, dimmed glimpse of the redesigned home dashboard behind the sheet, matching the actual capture. Only soft hints of "¡Hola, Hugo!" and subject cards should be visible; avoid readable statistics or new data in the background. The foreground sheet should occupy most of the available height and width with comfortable margins. Use a deep graphite/navy surface, a burgundy upper frame with chamfered corners, a fine gold outline and a subtle cyan accent. At the top place a short drag handle, the title "Perfil de Hugo" on the left and a clear close X button on the right.

The sheet's main identity area contains a circular avatar with the letter "H", a tasteful red and gold rim, and a tiny cyan reactor detail. Beside or directly below the avatar, show "Hugo" in strong white type and "Perfil de estudio" in muted text. This should feel warm and personal while remaining visually compact.

Below, present the cloud status as one prominent but calm card: cloud-check icon, exact title "Progreso en la nube", and status "En la nube" in soft green. Use the short explanation "JARVIS guarda tus aciertos, ajustes y rondas en curso en un único perfil." Display three simple rows with matching small icons and labels "Aciertos", "Ajustes" and "Rondas en curso"; these clarify what is saved, without invented counters or completion claims.

Keep the meaningful action near the bottom of the sheet: one full-width crimson button with a small gold refresh icon and exact label "Sincronizar ahora". Under it, add only a discreet "Cerrar" text action if necessary for comfortable navigation. Do not add a second competing primary button. Do not include the hosting provider's name in the main child-facing UI; the useful information is that progress is saved in the cloud.

Use large touch targets, generous whitespace, subtle material layering and crisp readable Spanish copy. The foreground sheet must clearly separate the user's identity, cloud status and manual synchronization action. No browser chrome, phone frame or presentation annotations.
```

</details>

## Verificación en Vercel

[Captura del rediseño a 390 px CSS](../captures/deploy-f32408a/15-perfil.jpg) con datos de prueba.
