# 14 · Mi progreso

[Captura vigente](../captures/stark-aeace35/14-progreso.jpg) · [Galería actual](../GALLERY.md#capturas-vigentes)

| Campo | Valor |
| --- | --- |
| ID | 14 |
| Título | Mi progreso |
| Ruta web observada | [https://h2oestudiooai.vercel.app/#/progreso](https://h2oestudiooai.vercel.app/#/progreso) |
| Tipo | progress |
| Estado del catálogo | reference-ready |
| Datos de ejemplo | fixture_only: true |

![Referencia visual propuesta: Mi progreso](../references/14-progreso.png)

**Captura original histórica:** [Ver la captura móvil real 14](../captures/14-progreso.jpg). El JPEG conserva evidencia del estado anterior; no determina el estilo a implementar. La propuesta anterior, la guía y los tokens definen la dirección visual, con prioridad para la guía canónica.

> La imagen es una referencia de diseño, no la interfaz implementada. Esta ficha describe el ejemplo observado y la reorganización propuesta. La guía canónica prevalece sobre la imagen y el prompt.

## Objetivo

Convertir una página de resultados muy larga en un resumen útil con acceso separado a evolución e historial y acciones de repaso.

## Orden de los bloques

1. Cabecera HUGO y título Mi progreso.
2. Resumen del filtro y acceso a Filtros.
3. Pestañas Resumen, Evolución e Historial.
4. Cuatro métricas principales.
5. Respuestas, rondas y puntos; acceso a más métricas.
6. Nivel global.
7. Operaciones para repasar.
8. Niveles por lección y acceso a todas.

## Contenido y estado del snapshot: solo ejemplo

Estos valores pertenecen a un momento concreto de la web. No son constantes, requisitos de negocio nuevos ni datos que deban sembrarse en la aplicación.

- Filtro de todas las asignaturas; también existen filtros por lección, ejercicio y nivel.
- Datos del momento: precisión 66 %, 33 aciertos, 17 errores y tiempo medio 13,8 s.
- 50 respuestas, 11 rondas con respuestas y 375 puntos.
- Nivel global 3; faltan 225 puntos para subir.
- Para repasar: 7 × 8, 6 errores; 6 × 9, 2; 7 × 7, 2; 6 × 6, 2; 6 × 5, 2. La referencia muestra las tres primeras y deja las dos restantes bajo Ver más.
- Ejemplos de niveles: Tabla del 6, Inicial; Tabla del 8, Avanzado.
- La vista Resumen y su reparto en pestañas son propuestas. Las diferencias respecto a las cifras de Inicio pertenecen a momentos distintos de una web activa.

## Interacciones

### Ya existentes: conservar

- Filtrar resultados, consultar todas las métricas, niveles por lección, evolución y registros del historial.
- Mostrar las operaciones para repasar a partir de los errores reales.

### Propuestas de organización o presentación

- Separar Resumen, Evolución e Historial y recoger los filtros en un panel compacto.
- Añadir Ver más métricas y Ver más para revelar el detalle sin perderlo.
- Ofrecer Repasar como acceso contextual al ejercicio correspondiente; no debe crear intentos al visualizar la lista.

## Tres mejoras

1. Las cifras actuales —66 %, 33 aciertos, 17 errores y 13,8 s— se ordenan en cuatro tarjetas fáciles de comparar.
2. Resumen, Evolución e Historial evitan una página interminable y conservan el acceso a filtros, gráficas y registros.
3. El nivel global y las operaciones para repasar ganan prioridad, con detalles secundarios disponibles bajo acciones claras.

## Adaptaciones canónicas

- La autoridad de implementación es [STYLE_GUIDE.md](../STYLE_GUIDE.md). Si la imagen o el prompt heredado discrepan, prevalece la guía; las reglas de negocio y los datos reales siguen viniendo de la aplicación.
- Usar siempre la cabecera común HUGO, con una única jerarquía de navegación. El estado de nube debe reflejar el estado real: guardando, guardado u otra situación, sin fijarlo al texto del ejemplo.
- Diseñar los objetivos táctiles con 44–48 CSS px como mínimo operativo por control, priorizando 48 CSS px. Mantener tipografía legible y permitir desplazamiento antes de comprimir contenido para calcar el encuadre.
- Tomar la referencia de 390 × 844 CSS px como base móvil, no como una imagen de fondo ni como dimensiones rígidas. Adaptar columnas, saltos de línea, áreas seguras y altura al contenido y al dispositivo.
- No copiar literalmente resplandores, bordes gruesos, miniaturas o textos rasterizados. Aplicar los tokens y componentes de la guía; los adornos son secundarios y no transmiten por sí solos un estado.
- Leer perfil, métricas, catálogo, selección, preguntas, fechas y estados desde las fuentes reales. Todas las cifras y estados descritos en el snapshot son ejemplos de documentación; no se deben hardcodear ni cargar como datos iniciales.
- No usar gráficos rasterizados o inventados de la referencia. La pestaña Evolución debe renderizar los datos reales mediante componentes de gráficos verificables.
- Conservar las definiciones de cada métrica, el alcance del filtro, fechas, paginación y estados vacíos; las cifras de ejemplo no se introducen como constantes.

## Prompt heredado: trazabilidad de la referencia

Procedencia del texto: hugo_prompts_12_16.json, entrada 14. Se conserva el prompt original de esa entrada como ejemplo de la generación visual. El JSON de trabajo no forma parte de este catálogo; la captura real de origen queda enlazada al principio como evidencia histórica.

**Este prompt no es un contrato de implementación.** [STYLE_GUIDE.md](../STYLE_GUIDE.md) manda en caso de discrepancia. Las exigencias de encuadre, miniaturas, brillo y texto exacto del prompt describen aquella imagen; no justifican reducir controles, sustituir componentes por píxeles ni fijar datos dinámicos.

<details>
<summary>Ver prompt original heredado</summary>

```text
Redesign the real, extremely long mobile progress capture as a focused portrait SUMMARY dashboard, approximately 1:2. Preserve actual observed values. Retain access to deeper analytics using tabs and compact disclosure controls. Do not draw quantitative charts, plotted data, invented trends, proportional rings or decorative graphs. This mockup consists of readable metric cards and lists.

Under the common compact HUGO header place the gold eyebrow "REGISTRO DE JARVIS" and title "Mi progreso". Add a compact filter row: "Todas las asignaturas" and a sliders button labelled "Filtros". The button exposes the existing subject, lesson, exercise and level filters. Below add three equal tabs: "Resumen" selected with a cyan underline, then "Evolución" and "Historial". The latter tabs retain access to the actual evolution charts and full response history without rendering charts in this mockup.

Create a clear 2-by-2 grid of four primary metric cards. Exact labels and values: "Precisión" with "66%", "Aciertos" with "33", "Errores" with "17", and "Tiempo medio" with "13,8 s". Use subtle icons and restrained accent colors. Below place a quieter summary strip with "50 respuestas", "11 rondas", and "375 puntos". Add a discreet "Ver más métricas" disclosure for the remaining original metrics, without inventing numbers.

An armor-framed level card should show a small reactor emblem, "Nivel global 3" and "Faltan 225 puntos para subir". Do not invent a completion percentage. Below present "Para repasar" as three clean horizontal rows: "7 × 8" with "6 errores", "6 × 9" with "2 errores", and "7 × 7" with "2 errores". Each has a small "Repasar" action. Add "Ver más" to retain access to the other observed operations, 6 × 6 and 6 × 5, each with two errors. Avoid filling this overview with every detail.

Finish with a compact "Niveles por lección" panel containing the real examples "Tabla del 6 — Inicial" and "Tabla del 8 — Avanzado", plus "Ver todas las lecciones". Maintain readable type, comfortable touch areas and clear spacing. Prioritize four understandable metrics and concrete next actions. Do not add performance claims, improvement percentages, new badges, extra points, streak bonuses or an invented date range. Output a single complete mobile app screenshot with no browser chrome, phone frame or explanatory annotations.
```

</details>

## Verificación en Vercel

[Captura del rediseño a 390 px CSS](../captures/deploy-f32408a/14-progreso.jpg) con datos de prueba.
