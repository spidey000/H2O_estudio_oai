# Crear una referencia para una pantalla o contenido nuevo

Este procedimiento conserva la estética aprobada cuando cambian la asignatura, la lección o la actividad. Se aplica a cada pantalla nueva y a cada nuevo contenido que se presente con ella. El registro inicial cubre las 16 vistas capturadas; no afirma que todas las combinaciones de ejercicios y estados de la aplicación estén ya representadas.

## 1. Preparar contenido y referencias

1. Lee [STYLE_GUIDE.md](STYLE_GUIDE.md) y [tokens.json](tokens.json). Revisa la lógica actual y el skill de contenido indicado en el `AGENTS.md` del proyecto.
2. Busca el patrón más próximo en [screens.json](screens.json). Abre su imagen, su ficha y [la lámina maestra](references/00-style-master.png). No basta con pasar nombres de archivo sin ver las imágenes.
3. Duplica [SCREEN_TEMPLATE.md](SCREEN_TEMPLATE.md) en `screens/NN-nombre.md`. Registra ruta, contenido exacto, estado, acción principal, componentes existentes y cambios propuestos. Para un contenido nuevo, identifica también su asignatura, lección o ID de contenido.
4. Si existe una pantalla anterior, captura la vista móvil y guárdala en `captures/`. Las capturas son evidencia de contenido y funcionamiento, no determinan el nuevo estilo. Para una pantalla nueva, indica que aún no existe captura anterior.

## 2. Generar la imagen específica

Usa una herramienta de generación de imágenes disponible y entrega como referencias, en este orden:

- **Imagen 1:** `references/00-style-master.png`, para identidad, materiales, colores y componentes.
- **Imagen 2:** la propuesta de la misma familia más cercana, para jerarquía y composición.
- **Imagen 3, si existe:** captura real de la pantalla objetivo, únicamente para contenido y estado.

La referencia nueva debe mostrar el contenido de esa pantalla. No basta con enlazar una maqueta de otra asignatura. Cada unidad de contenido incorporada debe quedar identificada en una ficha y vinculada a su imagen; pueden compartir los componentes y las reglas de presentación. Para estados que cambien la composición, como una respuesta corregida o un panel abierto, guarda una variante identificada.

Genera una interfaz vertical de móvil con proporción de referencia **390:844**. La resolución de imagen es independiente del tamaño CSS; no conviertas una imagen entera en la interfaz real. Si la página necesita más altura, presenta un primer tramo legible y documenta el resto, o genera una referencia larga. No comprimas texto ni controles para forzar todo dentro de una captura.

### Prompt base reutilizable

```text
Tipo: maqueta de interfaz móvil de alta fidelidad para HUGO, Laboratorio Stark.

REFERENCIAS
Imagen 1: sistema visual canónico. Conservar su estética.
Imagen 2: patrón de la familia [TIPO_DE_PANTALLA]. Conservar sus componentes.
Imagen 3: contenido y estado de la pantalla objetivo, si existe.

OBJETIVO
[QUÉ DEBE HACER EL NIÑO EN ESTA PANTALLA]
Asignatura / lección / contenido: [IDENTIFICADORES Y NOMBRES REALES]
Acción principal: [ETIQUETA EXACTA]

CONTENIDO EXACTO
[TÍTULO, INSTRUCCIONES, PREGUNTA, OPCIONES, ETIQUETAS, AYUDAS]
Estado representado: [RESPUESTA, NIVEL, SINCRONIZACIÓN, BLOQUEOS]
Datos dinámicos de ejemplo: [VALORES OBSERVADOS O ESTADO VACÍO EXPLÍCITO]
No inventar resultados, logros, opciones, cifras o controles nuevos.

COMPOSICIÓN
[ORDEN DE BLOQUES Y CONTENIDOS QUE QUEDAN EN PESTAÑAS O DESPLEGABLES]
Cabecera común con menú, reactor, HUGO, estado real y ajustes pertinentes.
Un solo título de página debajo de la cabecera. Una acción principal por tarea.
Diseñar para 390 × 844 CSS px, con controles de al menos 44 px y objetivo 48 px.
Los textos largos pueden aumentar la altura. Respetar zonas seguras.

ESTILO
Fondo #0B1119, panel #101B27, armadura #5B0E1D / #A9112E,
dorado #D9AF58 / #F7D77B, cian #55E7F5, texto #F5F7FB / #AAB8C8.
Inter para lectura y controles; Barlow Condensed 800 según la jerarquía del sistema.
Marcos finos, chaflanes discretos, brillo limitado al reactor y estados activos.
Rojo para acción principal, cian para foco/selección, verde para confirmación real.
Los botones desactivados no tienen halo ni borde luminoso.

RESTRICCIONES
No duplicar títulos, no cambiar HUGO por la asignatura en la cabecera.
No incluir navegador, marco de teléfono, anotaciones de presentación ni teclado del SO.
Usar teclado integrado solo en ejercicios que lo necesiten: 1–9 en tres columnas,
0 en dos columnas y borrar en la tercera; Comprobar debajo.
No usar una captura como interfaz funcional, ni generar gráficas de datos precisas.
No reproducir errores de texto o variaciones accidentales de las referencias.
Salida: una imagen nueva y legible de esta pantalla y este contenido concretos.
```

## 3. Revisar y conservar

Compara la imagen con la guía y con el contenido real: títulos, ortografía, cifras, estado vacío, controles activos, opciones, orden y legibilidad. Revisa la cabecera, los colores de guardado y la diferencia entre selección y acierto. Corrige el defecto concreto si hace falta.

Guarda el resultado en `references/NN-nombre.png`. **Conserva las imágenes existentes**: para una revisión usa `NN-nombre-v2.png`, `-v3.png`, etc., y registra cuál es la vigente. No borres la versión anterior como parte de una actualización de estilo. Conserva también el prompt y las entradas de referencia en la ficha.

Actualiza `screens.json`, la ficha, [GALLERY.md](GALLERY.md) y el índice. Registra la integridad con:

```bash
node scripts/check-design.mjs --write-assets
node scripts/check-design.mjs
```

El registro de hashes solo comprueba archivos; **no valida el estilo ni equivale a aprobación visual**. Si la herramienta de imagen no está disponible, completa ficha y contenido, deja el estado `draft` y explica qué imagen falta. No declares una referencia generada o una revisión terminada que no existe.

## 4. Implementar y comparar

Reutiliza `public/stark-ui.js`, `public/stark-ui.css` y los componentes de práctica existentes. Mantén textos, controles y datos como HTML/CSS/JavaScript accesibles. Usa ilustraciones como recursos de apoyo; las gráficas, ecuaciones y contenidos que requieren exactitud se construyen y validan de manera determinista.

Captura después la implementación a 390 px y comprueba también 320–430 px, alturas cortas y zoom. Conserva esa captura con un nombre que indique que es una implementación, no una propuesta. Comprueba los estados e interacciones afectados, el teclado y el guardado existente según el alcance. Registra diferencias justificadas y solo entonces utiliza `implemented-verified`.

No se requiere volver a generar las 16 referencias para añadir una lección: la nueva imagen usa la lámina maestra y el patrón apropiado y se incorpora al mismo sistema.
