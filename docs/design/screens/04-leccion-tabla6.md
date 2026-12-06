# 04 · Tabla del 6 · Lección y ejercicios

[Captura vigente](../captures/stark-aeace35/04-tabla-6.jpg) · [Galería actual](../GALLERY.md#capturas-vigentes)

| Campo | Valor |
| --- | --- |
| ID | 04 |
| Título | Tabla del 6 · Lección y ejercicios |
| Ruta web observada | [https://h2oestudiooai.vercel.app/#/matematicas/tabla-6](https://h2oestudiooai.vercel.app/#/matematicas/tabla-6) |
| Tipo | lesson |
| Estado del catálogo | reference-ready |
| Datos de ejemplo | fixture_only: true |

![Referencia visual propuesta: Tabla del 6 · Lección y ejercicios](../references/04-leccion-tabla6.png)

**Captura original histórica:** [Ver la captura móvil real 04](../captures/04-leccion-tabla6.jpg). El JPEG conserva evidencia del estado anterior; no determina el estilo a implementar. La propuesta anterior, la guía y los tokens definen la dirección visual, con prioridad para la guía canónica.

> La imagen es una referencia de diseño, no la interfaz implementada. Esta ficha describe el ejemplo observado y la reorganización propuesta. La guía canónica prevalece sobre la imagen y el prompt.

## Objetivo

Conectar el nivel y los hitos de la tabla del 6 con los dos ejercicios disponibles y conservar la referencia de multiplicaciones y el historial.

## Orden de los bloques

1. Cabecera HUGO y regreso a Matemáticas.
2. Título Tabla del 6 y contexto breve del taller.
3. Niveles Inicial, Avanzado y Experto.
4. Hitos del nivel actual.
5. Dos tarjetas de ejercicios, cada una con configuración y acción.
6. Tabla de referencia desplegable.
7. Resumen histórico y acceso al historial.

## Contenido y estado del snapshot: solo ejemplo

Estos valores pertenecen a un momento concreto de la web. No son constantes, requisitos de negocio nuevos ni datos que deban sembrarse en la aplicación.

- Lección observada: Tabla del 6; nivel Inicial seleccionado.
- Hitos: 4/8 factores acertados y 0/2 rondas completas.
- Ejercicios: Práctica de multiplicar, 10 preguntas; Repaso rápido, 5 preguntas.
- Historia de ejemplo: 4 aciertos, 5 errores, precisión 44 % y tiempo medio 14,8 s.
- La referencia conserva acceso a las diez multiplicaciones; sus resultados deben proceder del contenido de la lección.

## Interacciones

### Ya existentes: conservar

- Cambiar o consultar el nivel según las reglas vigentes, abrir ajustes y practicar cualquiera de los dos ejercicios.
- Consultar la tabla de referencia y el progreso de esta lección.

### Propuestas de organización o presentación

- Compactar las dos actividades y dar más presencia a la práctica principal.
- Plegar la tabla de referencia y separar los hitos del nivel de las métricas históricas.
- Mostrar Ver historial como acceso contextual al historial existente.

## Tres mejoras

1. El nivel y sus hitos preceden a dos ejercicios más compactos, con ajustes y acciones mejor colocados.
2. La tabla de referencia se recoge en un desplegable para conservarla sin desplazar las actividades.
3. Los cuatro datos históricos quedan separados de los hitos y mantienen exactamente sus valores.

## Adaptaciones canónicas

- La autoridad de implementación es [STYLE_GUIDE.md](../STYLE_GUIDE.md). Si la imagen o el prompt heredado discrepan, prevalece la guía; las reglas de negocio y los datos reales siguen viniendo de la aplicación.
- Usar siempre la cabecera común HUGO, con una única jerarquía de navegación. El estado de nube debe reflejar el estado real: guardando, guardado u otra situación, sin fijarlo al texto del ejemplo.
- Diseñar los objetivos táctiles con 44–48 CSS px como mínimo operativo por control, priorizando 48 CSS px. Mantener tipografía legible y permitir desplazamiento antes de comprimir contenido para calcar el encuadre.
- Tomar la referencia de 390 × 844 CSS px como base móvil, no como una imagen de fondo ni como dimensiones rígidas. Adaptar columnas, saltos de línea, áreas seguras y altura al contenido y al dispositivo.
- No copiar literalmente resplandores, bordes gruesos, miniaturas o textos rasterizados. Aplicar los tokens y componentes de la guía; los adornos son secundarios y no transmiten por sí solos un estado.
- Leer perfil, métricas, catálogo, selección, preguntas, fechas y estados desde las fuentes reales. Todas las cifras y estados descritos en el snapshot son ejemplos de documentación; no se deben hardcodear ni cargar como datos iniciales.
- Los hitos no equivalen a porcentajes de dominio ni a logros completados. Mantener el significado de ambos contadores.
- No generar ecuaciones decorativas: renderizar la referencia como texto o componentes con resultados exactos.

## Prompt heredado: trazabilidad de la referencia

Procedencia del texto: hugo_prompts_01_06.json, entrada 04. Se conserva el prompt original de esa entrada como ejemplo de la generación visual. El JSON de trabajo no forma parte de este catálogo; la captura real de origen queda enlazada al principio como evidencia histórica.

**Este prompt no es un contrato de implementación.** [STYLE_GUIDE.md](../STYLE_GUIDE.md) manda en caso de discrepancia. Las exigencias de encuadre, miniaturas, brillo y texto exacto del prompt describen aquella imagen; no justifican reducir controles, sustituir componentes por píxeles ni fijar datos dinámicos.

<details>
<summary>Ver prompt original heredado</summary>

```text
Create a reorganized mobile lesson overview from the real mobile ‘Tabla del 6’ screenshot. Reduce its excessive page length while preserving every learning entry point. Use the shared app header, a simple back label ‘Matemáticas’, and a compact hero with the title ‘Tabla del 6’. The supporting sentence is ‘Ayuda a los robots de Stark a organizar las piezas del taller.’ A large translucent numeral 6 or small mechanical arm can decorate the right edge, but the heading remains dominant. Keep the hero shallow so the learning controls appear immediately.

Below it, display a three-part level selector with ‘Inicial’ selected, then ‘Avanzado’ and ‘Experto’. These are learning levels, not three separate completion achievements. Follow with two compact milestone counters in one clearly labeled panel: ‘4/8 factores acertados’ and ‘0/2 rondas completas’. Preserve these values exactly. Do not show stars, completed levels, rewards, or invented mastery percentages. The counters may use simple icons instead of charts.

Make ‘Ejercicios’ the central section. Keep the two exercise cards stacked, but make them noticeably shorter than the source cards with concise left-aligned text and well-placed actions. The first is ‘Práctica de multiplicar’, with ‘Resuelve multiplicaciones a tu ritmo.’, a ‘10 preguntas’ badge, a small settings icon, and a wide primary button ‘Practicar’. Give this card the strongest visual emphasis. The second is ‘Repaso rápido’, with ‘Ponte a prueba con una ronda corta.’, ‘5 preguntas’, its own settings icon, and another clearly separated ‘Practicar’ action. Distinguish the two with a target and lightning icon, not oversized illustrations.

Below the exercise cards, show a compact expandable row ‘Tabla de referencia’ with ‘Ver las 10 multiplicaciones’ and a downward chevron. Its collapsed state preserves access to the full reference table without crowding this mobile overview. Do not put incorrect or partial multiplication equations into decorative artwork.

Finish with ‘Tu progreso en esta tabla’ and a small ‘Ver historial’ link. Arrange the four real metrics in a restrained two-by-two grid: ‘Aciertos’ ‘4’, ‘Errores’ ‘5’, ‘Precisión’ ‘44%’, and ‘Tiempo medio’ ‘14,8 s’. These are historical results, distinct from the current-level milestones above. Give the figures stable alignment and ample contrast.

The screen must feel like a coherent learning journey: lesson identity, selected level, next milestone, choice of exercise, optional reference, actual history. Avoid repeating the lesson title in the top app bar, huge banner imagery, duplicated navigation, fabricated progress bars, or extra lower navigation consuming space. Render a single complete mobile interface with comfortable touch targets and precisely legible Spanish text.
```

</details>

## Verificación en Vercel

[Captura del rediseño a 390 px CSS](../captures/deploy-f32408a/04-tabla-6.jpg) con datos de prueba.
