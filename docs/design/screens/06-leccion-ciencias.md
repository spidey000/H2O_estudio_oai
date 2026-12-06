# 06 · El ciclo del agua · Aprender y practicar

[Captura vigente](../captures/stark-aeace35/06-agua.jpg) · [Galería actual](../GALLERY.md#capturas-vigentes)

| Campo | Valor |
| --- | --- |
| ID | 06 |
| Título | El ciclo del agua · Aprender y practicar |
| Ruta web observada | [https://h2oestudiooai.vercel.app/#/ciencias/agua](https://h2oestudiooai.vercel.app/#/ciencias/agua) |
| Tipo | lesson |
| Estado del catálogo | reference-ready |
| Datos de ejemplo | fixture_only: true |

![Referencia visual propuesta: El ciclo del agua · Aprender y practicar](../references/06-leccion-ciencias.png)

**Captura original histórica:** [Ver la captura móvil real 06](../captures/06-leccion-ciencias.jpg). El JPEG conserva evidencia del estado anterior; no determina el estilo a implementar. La propuesta anterior, la guía y los tokens definen la dirección visual, con prioridad para la guía canónica.

> La imagen es una referencia de diseño, no la interfaz implementada. Esta ficha describe el ejemplo observado y la reorganización propuesta. La guía canónica prevalece sobre la imagen y el prompt.

La [variante de medallas](../variants/06-water-medals.md) documenta el progreso por ejercicio y lección en la implementación actual.

## Variantes de información y acciones · 3 de diciembre de 2026

La [comparación A/B](../variants/06-water-information-actions.md) conserva esta imagen canónica y su estado de catálogo. A presenta información en tarjetas de dorado suave; B usa texto sin cajas para niveles, hitos y teoría. Ambas mantienen navegación azul/cian y «Practicar» en rojo/burdeos. **Son propuestas para comparar, sin aprobación ni implementación**; la recomendación de B en la ficha no implica una elección del usuario.

La nueva ficha enlaza la captura aportada por el usuario, ambas previews y sus prompts. Antes de implementar una variante, abre su imagen y revisa la semántica real: los niveles avanzan automáticamente y no son controles de selección.

## Objetivo

Dividir el material del ciclo del agua en secciones manejables y mantener visibles los ejercicios y los hitos reales.

## Orden de los bloques

1. Cabecera HUGO y regreso a Ciencias.
2. Título El ciclo del agua e historia de la estación meteorológica.
3. Niveles y dos hitos.
4. Pestañas Aprende, Ejemplo y Tu misión.
5. Tarjetas de explicación dentro de Aprende con JARVIS.
6. Ejercicios y acceso a Ver progreso.

## Contenido y estado del snapshot: solo ejemplo

Estos valores pertenecen a un momento concreto de la web. No son constantes, requisitos de negocio nuevos ni datos que deban sembrarse en la aplicación.

- Nivel Inicial; 0/6 preguntas acertadas y 0/2 rondas completas.
- Explicación: «El agua puede estar en estado sólido (hielo), líquido o gaseoso (vapor).».
- Explicación: «El calor favorece que el agua líquida se evapore.».
- Explicación: «Al enfriarse, el vapor puede condensarse en gotas. Si las gotas crecen, caen como lluvia. Parte del agua vuelve a ríos y mares.».
- Identifica el cambio tiene una ronda pendiente con 0/3 respondidas y la acción Continuar. Resuelve en la estación muestra 3 preguntas y Practicar.
- La selección Aprende y la separación en tres pestañas son estados propuestos de presentación; no representan progreso completado.

## Interacciones

### Ya existentes: conservar

- Consultar la explicación, el ejemplo, la misión y el estado de los niveles; acceder a ajustes de ejercicios y progreso. Inicial, Avanzado y Experto informan de la progresión automática, sin acción de selección.
- Continuar Identifica el cambio o practicar Resuelve en la estación.

### Propuestas de organización o presentación

- Repartir el contenido explicativo entre Aprende, Ejemplo y Tu misión, manteniendo acceso a las tres secciones originales.
- Separar las ideas científicas en tarjetas y reducir la altura de las actividades.

## Tres mejoras

1. Aprende, Ejemplo y Tu misión organizan el contenido en pestañas sin eliminar las actividades originales.
2. La explicación científica se divide en tarjetas breves con el texto correcto e iconos sencillos.
3. Los hitos reales y los dos ejercicios siguen visibles, incluido Continuar con 0 de 3 respuestas.

## Adaptaciones canónicas

- La autoridad de implementación es [STYLE_GUIDE.md](../STYLE_GUIDE.md). Si la imagen o el prompt heredado discrepan, prevalece la guía; las reglas de negocio y los datos reales siguen viniendo de la aplicación.
- Usar siempre la cabecera común HUGO, con una única jerarquía de navegación. El estado de nube debe reflejar el estado real: guardando, guardado u otra situación, sin fijarlo al texto del ejemplo.
- Diseñar los objetivos táctiles con 44–48 CSS px como mínimo operativo por control, priorizando 48 CSS px. Mantener tipografía legible y permitir desplazamiento antes de comprimir contenido para calcar el encuadre.
- Tomar la referencia de 390 × 844 CSS px como base móvil, no como una imagen de fondo ni como dimensiones rígidas. Adaptar columnas, saltos de línea, áreas seguras y altura al contenido y al dispositivo.
- No copiar literalmente resplandores, bordes gruesos, miniaturas o textos rasterizados. Aplicar los tokens y componentes de la guía; los adornos son secundarios y no transmiten por sí solos un estado.
- Leer perfil, métricas, catálogo, selección, preguntas, fechas y estados desde las fuentes reales. Todas las cifras y estados descritos en el snapshot son ejemplos de documentación; no se deben hardcodear ni cargar como datos iniciales.
- Mantener el contenido científico revisado y exacto. Los iconos son decorativos; cualquier diagrama didáctico requiere una representación precisa independiente de la imagen generada.
- Conservar el estado Continuar con cero respuestas cuando así lo indique la sesión pendiente.

## Prompt heredado: trazabilidad de la referencia

Procedencia del texto: hugo_prompts_01_06.json, entrada 06. Se conserva el prompt original de esa entrada como ejemplo de la generación visual. El JSON de trabajo no forma parte de este catálogo; la captura real de origen queda enlazada al principio como evidencia histórica.

**Este prompt no es un contrato de implementación.** [STYLE_GUIDE.md](../STYLE_GUIDE.md) manda en caso de discrepancia. Las exigencias de encuadre, miniaturas, brillo y texto exacto del prompt describen aquella imagen; no justifican reducir controles, sustituir componentes por píxeles ni fijar datos dinámicos.

<details>
<summary>Ver prompt original heredado</summary>

```text
Redesign the real mobile water-cycle lesson capture as one clear mobile learning screen. The source is excessively tall: regroup its content through tabs and compact sections, preserving the approved visual style. Keep the shared header, then a short back link ‘Ciencias’ and the title ‘El ciclo del agua’. The compact subtitle is ‘Shuri ha montado una estación meteorológica en la torre Stark.’ Use only a small atmospheric cloud or droplet illustration near the title; never draw a supposedly precise scientific cycle diagram.

Place the level strip directly below the title: ‘Inicial’ selected, ‘Avanzado’, ‘Experto’. Show the real milestone values underneath in compact chips: ‘0/6 preguntas acertadas’ and ‘0/2 rondas completas’. Both counters must remain zero; do not imply progress or completed work.

Organize the formerly long teaching panel into three substantial tabs: ‘Aprende’, ‘Ejemplo’, ‘Tu misión’. Display ‘Aprende’ as the active tab. The other tabs remain visible as access to the original practical example and drawing assignment, rather than removing those sections or rendering all their text simultaneously. Label the active teaching area ‘Aprende con JARVIS’. Inside it, use three compact text cards with tiny decorative icons. Card one heading ‘Estados del agua’ and exact text: ‘El agua puede estar en estado sólido (hielo), líquido o gaseoso (vapor).’ Card two heading ‘Evaporación’ and exact text: ‘El calor favorece que el agua líquida se evapore.’ Card three heading ‘Condensación y lluvia’ and exact text: ‘Al enfriarse, el vapor puede condensarse en gotas. Si las gotas crecen, caen como lluvia. Parte del agua vuelve a ríos y mares.’ Preserve these scientific statements word for word, with no misleading arrows or elaborate generated diagrams.

Below the learning area, introduce ‘Ejercicios’ with a small ‘Ver progreso’ link. Stack two clear, compact exercise cards. The first is ‘Identifica el cambio’, showing ‘0/3 respondidas’ and a prominent action ‘Continuar’. The second is ‘Resuelve en la estación’, showing ‘3 preguntas’ and the action ‘Practicar’. Each retains its small settings icon. Do not change the first action to a completed state: the source has an active exercise with zero answers.

Use strong hierarchy and economical spacing so the learning material is readable and the exercise choices remain visible. Keep decorative Iron Man elements peripheral. This is the lesson overview, not a question screen, so do not add a number keypad or multiple-choice answer buttons. Avoid redundant title bars, huge hero photograph, fake progress chart, fabricated scores, or tiny cramped body text. Produce one coherent mobile screen with exact Spanish labels.
```

</details>

## Verificación en Vercel

[Captura del rediseño a 390 px CSS](../captures/deploy-f32408a/06-agua.jpg) con datos de prueba.
