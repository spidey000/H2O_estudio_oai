# Plantilla de pantalla

Duplica esta plantilla para documentar una pantalla. Sustituye los campos entre corchetes y registra su relación en [screens.json](screens.json), siguiendo su estructura existente. No marques una comprobación pendiente como realizada. Las decisiones visuales siguen [STYLE_GUIDE.md](STYLE_GUIDE.md), [tokens.json](tokens.json) y [tokens.css](tokens.css).

Esta plantilla está en `docs/design/`. Al copiarla a `docs/design/screens/NN-nombre.md`, ajusta los enlaces de la nueva ficha a `../STYLE_GUIDE.md`, `../tokens.json`, `../tokens.css`, `../screens.json` y `../references/...`; revisa también las demás rutas relativas afectadas. Estos ejemplos corresponden a la ficha copiada: los enlaces de la plantilla original mantienen su base actual. Los paths del manifiesto siguen siendo relativos a `docs/design`, por ejemplo `references/NN-nombre.png`, aunque la ficha esté dentro de `screens/`.

## 1. Identificación y alcance

| Campo | Valor |
|---|---|
| ID estable | `[ID del manifiesto]` |
| Nombre | `[Nombre de pantalla]` |
| Ruta real | `[Ruta/hash existente; no deducida de la maqueta]` |
| Tipo de vista | `[dashboard / catalog / lesson / exercise / dialog / exam / progress]` |
| Objetivo del niño | `[Qué debe poder hacer en esta pantalla]` |
| Estado del trabajo | `draft` |
| Revisión del código | `[Commit inspeccionado]` |
| Referencia principal | `[references/NN-nombre.png]` |
| Referencia del sistema | `references/00-style-master.png` |
| Alcance | `[Presentación y reorganización; detallar cualquier alcance adicional autorizado]` |

## 2. Contenido exacto y procedencia

Incluye títulos, instrucciones, enunciado, opciones en su orden real, ejemplos, ayudas y nombres de acciones. Distingue contenido académico de texto de navegación. Conserva acentos, puntuación y vocabulario del idioma correspondiente.

| Elemento | Texto o dato exacto | Fuente real | Tratamiento visual |
|---|---|---|---|
| `[Título]` | `[Texto]` | `[Archivo/clave]` | `[Jerarquía]` |
| `[Pregunta/opciones]` | `[Contenido íntegro]` | `[ID/clave del catálogo]` | `[Distribución]` |
| `[Dato dinámico]` | `[Nombre del campo; valor observado aparte]` | `[Selector/controlador]` | `[Formato]` |

**Contenido que permanece accesible al reorganizar:** `[Secciones o controles desplazados a pestañas, acordeones o diálogo, con destino]`.

## 3. Estado representado

| Aspecto | Estado observado | Fuente y condición |
|---|---|---|
| Sesión y pregunta | `[Sin ronda / pendiente / índice y total observados]` | `[Fuente]` |
| Respuesta | `[Vacía / seleccionada / corregida]` | `[Fuente]` |
| Acción principal | `[Habilitada/desactivada y etiqueta]` | `[Condición existente]` |
| Nivel/progreso/bloqueos | `[Estado observado]` | `[Fuente]` |
| Guardado | `[Estado y etiqueta actuales]` | `[Fuente]` |
| Audio/temporizador | `[Solo si aplica]` | `[Semántica y controlador existentes]` |

**Valores de ejemplo:** `[Cifras, fechas y tiempos presentes en la referencia]`. Son muestras del estado, nunca constantes para producción. No interpretar cian como acierto ni acordeón cerrado como bloqueo.

## 4. Componentes reales y estructura propuesta

Registra únicamente funciones, selectores y archivos encontrados. Estos puntos existen en el proyecto; incluye solo los que utilice la pantalla:

| Punto existente | Uso en esta pantalla / cambio propuesto |
|---|---|
| `public/stark-ui.js`: `renderStarkHeader`, `reactor` | `[Uso]` |
| `public/stark-ui.js`: `renderSettingsButton` | `[Destino real: settings/choose-settings]` |
| `public/stark-ui.css`: variables `--stark-*` | `[Variables reutilizadas]` |
| `public/practice-view.js`: renderizado/actualización matemática | `[Solo si aplica; función concreta]` |
| `public/practice.css` | `[Solo si aplica]` |
| `[Otros símbolos inspeccionados]` | `[Uso y evidencia]` |

**Orden de contenido:** `[Cabecera HUGO → ruta/título → tarea → acción → información secundaria]`.

**Patrones de interfaz propuestos:** `[Tarjetas, pestañas, hoja, etc.]`. Son propuestas; no presentarlos como componentes ya implementados sin localizar su código.

## 5. Interacciones que se conservan

| Acción del usuario | Mecanismo existente | Resultado y persistencia esperados |
|---|---|---|
| `[Acción]` | `[Evento, handler y archivo]` | `[Comportamiento comprobado o pendiente de comprobar]` |

Documenta regreso, reanudación, cambios de vista, ayuda, cierre, comprobación y avance cuando apliquen. Conserva el funcionamiento actual; no añadas temporización, puntuación, desbloqueos ni guardado implícito. Evita envíos duplicados. En la última pregunta, reutiliza el resumen existente si lo hay.

Para teclado integrado: `[Entrada controlada; 0 válido; borrar; números/Backspace/Enter físicos; ausencia de teclado del sistema; comportamiento de foco]`. Omitirlo en ejercicios que no lo necesitan.

## 6. Accesibilidad y adaptación

- **390 × 844 px CSS:** `[Orden, tamaño y espacio de la tarea principal]`.
- **320–430 px y menor altura:** `[Saltos de línea, columnas y desplazamiento]`.
- **Toque:** `[Mínimo 44 × 44 px; objetivo 48 × 48; teclas de 48 px de alto]`.
- **Foco y teclado:** `[Recorrido, etiquetas, selección, diálogo y retorno]`.
- **Lectura:** `[Inter; Barlow Condensed 800 en títulos/cifras grandes; contraste y zoom]`.
- **Movimiento e imágenes:** `[Movimiento reducido, texto alternativo o decorativo]`.
- **Zona segura:** `[100dvh, safe areas y acceso a la acción final]`.

## 7. Referencia generada: prompt y parámetros

Para cerrar una nueva pantalla o contenido como `reference-ready`, es obligatorio crear y conservar su imagen específica de referencia. Si no está disponible la herramienta de generación, completa la ficha, conserva el estado `draft` e indica qué imagen falta. Una referencia visual no acredita implementación. Guarda el prompt exacto utilizado y los parámetros que la herramienta realmente acepte. No atribuyas a la herramienta una resolución o un resultado que no consten en su salida.

**Prompt reproducible:**

```text
Diseña la pantalla móvil [ID/nombre], siguiendo STYLE_GUIDE.md y los tokens canónicos.
Usa la referencia maestra y la captura real adjuntas. Solicita una composición vertical
[proporción, si procede]; el viewport de implementación es 390 × 844 px CSS y admite scroll.
Identidad: grafito/navy, armadura burdeos, bordes dorados finos, reactor cian, glow limitado.
Tipografía: Inter para cuerpo/controles; Barlow Condensed 800 para títulos y cifras grandes.
Cabecera global HUGO; ruta y título de pantalla debajo. Prioridad: [tarea/acción].
Contenido exacto: [pegar todos los textos necesarios]. Estado real: [describirlo].
Distribución: [orden de secciones y controles]. Ilustraciones: [objetos y función].
No inventes datos, resultados, bloqueos, controles ni comportamiento. No reveles soluciones.
No uses imágenes generadas para gráficas o diagramas que deban ser precisos.
Normaliza [variaciones de la referencia] según la guía. No rasterices la futura interfaz.
```

**Parámetros y archivos efectivos:** `[Herramienta, prompt, referencias locales exactas, fondo opaco, proporción solicitada y salida recibida]`.

**Archivo generado:** `[Ruta de referencia y relación con screens.json]`.

## 8. Implementación, captura y diferencias

| Evidencia | Registro |
|---|---|
| Archivos modificados | `[Rutas]` |
| Commit comprobado | `[SHA]` |
| Captura real de implementación | `[Ruta/archivo; no reutilizar la maqueta]` |
| Entorno y ruta | `[Local/preview, URL y ruta]` |
| Viewport y DPR | `[390 × 844 CSS, DPR observado]` |
| Estado reproducible | `[Cómo se obtuvo; datos reales o fixture explícita]` |
| Comprobaciones realizadas | `[Acciones y resultado observado]` |
| Pendientes o límites | `[Qué no se ha verificado]` |

| Diferencia respecto a la maqueta | Motivo | Evidencia o decisión |
|---|---|---|
| `[Diferencia]` | `[Accesibilidad, contenido real, componente existente, etc.]` | `[Referencia concreta]` |

## 9. Estado del trabajo

| Estado | Qué acredita |
|---|---|
| `draft` | Propuesta en elaboración; contenido, referencia o comprobaciones pendientes |
| `reference-ready` | Referencia y especificación revisadas frente a contenidos, estados y reglas; no acredita código ni aprobación del usuario |
| `implemented-verified` | Cambio presente en código y comprobado con captura real y evidencias registradas |

**Estado actual:** `draft`.

**Razón del estado y siguiente paso:** `[Concreto y verificable]`. No promover el estado porque exista un PNG, una rama o un despliegue. Una aprobación solo puede registrarse si ocurrió, con su alcance; no se deduce de estos estados.
