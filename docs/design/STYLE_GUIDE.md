# Sistema visual de Hugo: consola Stark

Esta es la guía canónica de presentación para **spidey000/H2O_estudio_oai**. Define cómo trasladar la identidad Iron Man/Stark a una aplicación de estudio clara para un niño de ocho años. Las dieciséis maquetas son **referencias de diseño**, no capturas de una implementación terminada ni constancias de aprobación.

Para presentación, prevalecen esta guía y [tokens.json](tokens.json); después se consultan la lámina maestra y la referencia de la familia de pantalla. [tokens.css](tokens.css) documenta variables y escalas de referencia; no se importa automáticamente a la aplicación. Para contenidos, estados e interacciones, prevalecen los datos y controladores reales del proyecto. Las [capturas originales](captures/) son evidencia histórica de contenido y estado, no un patrón de estilo. [screens.json](screens.json) relaciona cada pantalla con su referencia y alcance. Usa [SCREEN_TEMPLATE.md](SCREEN_TEMPLATE.md) para documentar trabajo nuevo.

## 1. Identidad y claridad

La sensación buscada es una consola del taller de Stark: grafito, paneles azul oscuro, armadura burdeos, líneas doradas y energía cian. El reactor es el emblema común. La tecnología acompaña a la tarea escolar; no compite con ella.

Cada pantalla debe permitir reconocer qué se estudia, qué hay que hacer y cuál es la siguiente acción. Prioriza una acción principal por tarea. Usa instrucciones breves, etiquetas explícitas e iconos familiares acompañados de texto cuando su significado pueda resultar ambiguo. Reserva las mayúsculas para HUGO y rótulos cortos. Evita jerga de consola, párrafos en mayúsculas y datos diminutos como decoración.

## 2. Paleta y significado

Reutiliza las variables existentes de [public/stark-ui.css](../../public/stark-ui.css). No crees una paleta independiente por asignatura.

| Variable existente | Valor canónico | Función |
|---|---|---|
| `--stark-bg` | `#0B1119` | Fondo general |
| `--stark-panel` | `#101B27` | Superficie de lectura |
| `--stark-wine` | `#5B0E1D` | Armadura y profundidad |
| `--stark-red` | `#A9112E` | Acción principal y acento de armadura |
| `--stark-gold` | `#D9AF58` | Contorno y acento secundario |
| `--stark-gold-light` | `#F7D77B` | Reflejo y aviso pendiente |
| `--stark-cyan` | `#55E7F5` | Reactor, foco, selección y posición actual |
| `--stark-text` | `#F5F7FB` | Texto principal |
| `--stark-muted` | `#AAB8C8` | Texto secundario |
| `--stark-success` | `#43D6A0` | Acierto o confirmación real |
| `--stark-error` | `#F16D6D` | Error o corrección |

El cian **no significa acierto**: una pregunta actual todavía puede estar sin responder. Selección, resultado y progreso son estados distintos. Acompaña los resultados con texto o iconos, nunca solo color. El rojo de una acción habilitada tampoco indica un error.

La sincronización utiliza el estado real: pendiente en dorado, confirmación en verde y fallo con el tratamiento de error. Conserva las etiquetas centralizadas por la aplicación; no fijes «Guardado», «En la nube» o «Guardando…» copiando un PNG. Los matices de ilustraciones, como el violeta de Ciencias, no cambian estos significados.

## 3. Tipografía y medidas

Las fuentes ya están alojadas y declaradas en [public/styles.css](../../public/styles.css): [Inter](../../public/assets/inter.woff2), variable de 100 a 900, y [Barlow Condensed](../../public/assets/barlow-condensed-800.woff2), peso 800. Reutiliza esas declaraciones; no añadas otra familia ni una descarga externa.

| Uso | Fuente y tamaño de referencia en CSS |
|---|---|
| Título de página | Barlow Condensed 800, 28–32 px |
| Título de sección | Barlow Condensed 800, 20–24 px |
| Tarjetas y botones | Inter 600–800, 16–18 px |
| Texto educativo | Inter 400–600, 16 px; interlineado 1,45–1,6 |
| Información secundaria | Inter, 14 px; rótulos decorativos breves, 12 px |
| Operación y cifras destacadas | Barlow Condensed 800, 56–80 px; métricas, 28–36 px |
| Teclas numéricas | Inter 700–800, 28–32 px |

Los títulos largos pueden ocupar varias líneas; no comprimas letras ni recortes el contenido académico. Usa cifras tabulares en temporizadores para evitar saltos. El texto blanco permanece nítido, sin resplandor. Mantén contraste suficiente en todas las superficies; el texto secundario debe seguir siendo cómodo de leer.

## 4. Composición móvil

La referencia de implementación es **390 × 844 px CSS**, comprobando anchos de **320 a 430 px**, alturas menores y zoom. Los píxeles de una imagen o su DPR no definen tamaños CSS. No escales proporcionalmente un PNG para fabricar la interfaz.

Usa una columna, margen lateral habitual de 16 px y 12 px cuando el ancho lo requiera. La escala de espacio es 4, 8, 12, 16, 24 y 32 px. Métricas o asignaturas pueden formar dos columnas si sus textos caben; permite pasar a una. En pantallas amplias, centra la práctica con un ancho de lectura contenido, aproximadamente 520 px, y conserva la navegación existente.

Apoya la altura en `min-height: 100dvh`, respeta `env(safe-area-inset-*)` y conserva desplazamiento vertical. En pantallas bajas, reduce primero adornos y espacios sobrantes. No reduzcas letras ni controles para encajar todo en una sola vista. La acción final, el teclado y el cierre de una hoja deben poder alcanzarse sin quedar tapados.

Todo objetivo táctil tiene **44 × 44 px CSS como mínimo; 48 × 48 px como objetivo habitual**. Incluye menú, cerrar, ajustes, pestañas, enlaces y borrar. Las teclas tendrán al menos 48 px de alto. Una ilustración pequeña no limita el área de su botón.

## 5. Cabecera y navegación únicas

Reutiliza `renderStarkHeader` y `reactor` de [public/stark-ui.js](../../public/stark-ui.js). La cabecera global contiene menú, reactor, **HUGO**, sincronización y el acceso de ajustes. Toma unos 56 px de altura como referencia, sin sacrificar el tamaño táctil.

El título de pantalla no sustituye HUGO. La ruta de regreso y un único título principal se sitúan debajo en móvil. El fondo de una hoja modal es la página actual atenuada, con la misma cabecera. No reconstruyas una portada diferente detrás del diálogo.

El botón de nube abre el perfil. El engranaje y «Ajustes» del menú lateral abren el mismo diálogo y seleccionan el ejercicio del contexto cuando corresponde. El indicador de Administrador activo también abre ese panel. Los interruptores muestran «Activado» en verde y «Desactivado» en rojo.

## 6. Paneles y controles

Las tarjetas habituales usan navy, borde de 1 px, radio cercano a 16 px y separación clara. Reserva el marco de armadura para el panel principal, una cabecera o una hoja: chaflán orientativo de 12 px, franja burdeos estrecha y línea dorada fina. Sitúa ornamentación en capas de borde sin bloquear clics ni recortar foco o texto.

Limita el brillo al reactor y, cuando ayude, al énfasis principal. Evita halos simultáneos en cada tarjeta y animación continua. Al navegar con teclado, los botones muestran un contorno dorado sólido. Los toques y clics conservan su apariencia normal aunque la aplicación mueva el foco al abrir o cerrar un panel.

La acción principal habilitada usa rojo y texto blanco. En misiones, lecciones y ejercicios, combina un reflejo superior con una sombra inferior para dar profundidad al acabado metalizado. La secundaria usa superficie oscura y contorno discreto. Un control desactivado conserva texto legible, pierde halo y borde luminoso, y no responde visualmente como disponible. Mantén un único «Comprobar» por actividad.

Las pestañas seleccionadas usan cian. La ruta de estudio usa azul para Inicial, dorado para Avanzado, violeta para Experto y verde para Completada. Presenta las medallas como una fila abierta con líneas de progresión. El resplandor cian identifica el nivel activo. Una marca indica la medalla ganada y la desaturación con candado indica la bloqueada. Usa `aria-current="step"` para el nivel activo y estados accesibles para los demás. Consulta la [ficha de la ruta de niveles](variants/06-water-medals.md).

La multiselección de tablas puede mantener la variante burdeos/dorado con marca de selección. Para respuestas, coloca la ilustración opcional al inicio, el texto y el radio al final. Toda la tarjeta activa la opción. Un módulo plegado sigue disponible para abrir.

## 7. Ejercicios, teclado y estados

La práctica matemática ya dispone de `renderMathPractice`, `updateMathProgress`, `updateMathEntry` y `updateMathCard` en [public/practice-view.js](../../public/practice-view.js), con estilos en [public/practice.css](../../public/practice.css). Reutiliza estos puntos y sus eventos; no crees otro teclado superpuesto.

Conserva la cuadrícula 1–3, 4–6, 7–9 y una última fila con 0 de doble ancho y borrar. El campo mantiene etiqueta, `inputmode="none"` y `readonly`, con entrada controlada. Comprueba que tocarlo no abre el teclado del sistema; evita autofocus que lo active. Mantén números, teclado numérico, Backspace y Enter mediante teclado físico, limitados al ejercicio activo. **0 es una respuesta; vacío es ausencia de respuesta.**

Representa los estados que implemente el controlador: vacío, respuesta preparada, corrección, acierto, error o fin, según corresponda. Evita registros y envíos duplicados. Conserva el mecanismo actual de avance, sin introducir avance automático ni modificar duraciones por razones visuales. «Siguiente» solo corresponde cuando la actividad ya lo utiliza. Al terminar, reutiliza el resumen existente si lo hay.

El tiempo visible, el tiempo de respuesta y la pausa conservan su semántica. No derives reglas de una captura. Los ejercicios de selección y escucha no reciben teclado numérico; los de texto mantienen el método de entrada pertinente.

## 8. Ajustes, perfil y accesibilidad

Presenta los diálogos existentes como hojas inferiores en móvil: fondo atenuado, título claro, cierre de 48 px, cuerpo desplazable y acción final accesible. Mantén los campos, validaciones y momento de aplicación reales. Abrir o cerrar no introduce guardado implícito. El perfil conserva identidad, información de persistencia y sincronización existente, sin añadir opciones de cuenta.

Gestiona foco inicial, recorrido dentro del diálogo y retorno al control de origen. Usa elementos semánticos, etiquetas asociadas, estados de selección y expansión accesibles. Conserva los anuncios útiles de corrección y guardado, evitando anunciar cada décima del temporizador. Respeta zoom y movimiento reducido. La ilustración decorativa no necesita descripción; una imagen informativa debe describirse sin revelar una respuesta que la actividad no muestra.

## 9. Contenido académico e ilustraciones

Preguntas, opciones, orden significativo, vocabulario, explicaciones, ejemplos y transcripciones proceden del catálogo real. Se pueden distribuir en bloques, pero no resumir cambiando el sentido ni corregir supuestos errores a partir de una imagen generada. Si el trabajo requiere editar contenido educativo, sigue el skill `ejercicios-stark` indicado por [AGENTS.md](../../AGENTS.md) y conserva los identificadores publicados.

Las ilustraciones ayudan a reconocer asignaturas u objetos y no desplazan la pregunta. Comprueba la correspondencia entre objeto y etiqueta, especialmente en idiomas. No destaques la solución antes de comprobar. Usa elementos reales para textos, ecuaciones y controles. Diagramas científicos precisos y gráficas de progreso deben construirse con datos y recursos controlables, nunca con imágenes generadas que aparenten exactitud.

Puntos, aciertos, hitos, fechas, selección, preguntas, bloqueos y sincronización son dinámicos. Las maquetas reflejan momentos distintos: no iguales sus cifras ni conviertas sus valores en constantes.

## 10. Aplicación a las dieciséis pantallas

La lámina [00-style-master.png](references/00-style-master.png) resume el lenguaje visual. Las referencias numeradas, desde [01-inicio.png](references/01-inicio.png) hasta [16-practica-matematicas.png](references/16-practica-matematicas.png), se consultan mediante el manifiesto.

| ID | Pantalla | Prioridad de composición |
|---|---|---|
| 01 | Inicio | Continuar, métricas, asignaturas y actividad reciente |
| 02 | Matemáticas | Combinada/una tabla, selección y reanudación |
| 03 | Ajustes | Ronda, factores y tiempo en grupos claros |
| 04 | Tabla del 6 | Niveles, ejercicios, referencia e historial separados |
| 05 | Ciencias | Catálogo vertical con ilustraciones pequeñas |
| 06 | Ciclo del agua | Lectura por bloques y acceso a ejercicios |
| 07 | Ejercicio de Ciencias | Pregunta dominante, ayuda y opciones equivalentes |
| 08 | Lengua | Cuatro lecciones distinguibles por icono |
| 09 | Inglés | Módulos desplegables y filas legibles |
| 10 | Bedroom | Aprendizaje, ejercicios y progreso diferenciados |
| 11 | Escucha | Reproducción, transcripción y selección separadas |
| 12 | Exámenes | Examen real, preparación y acción principal |
| 13 | Preparación | Ruta vertical con disponibilidad real |
| 14 | Progreso | Métricas, filtros, evolución e historial |
| 15 | Perfil | Hoja sobre la página actual y sincronización |
| 16 | Práctica matemática | Operación, respuesta, teclado y comprobación |

## 11. Normalización y entrega

No copies las variaciones accidentales: títulos dentro de la cabecera global, pendiente en verde, radios en lados alternos, pestañas con colores arbitrarios o botones vacíos con halo. Tampoco copies tamaños táctiles deducidos del escalado de las imágenes. Esta guía y los tokens resuelven esas diferencias.

Usa el validador para comprobar el paquete de referencias. Su opción `--write-assets` actualiza el inventario de activos; no aprueba la estética ni sustituye la revisión visual.

Antes de declarar una pantalla implementada, verifica contenido y estados reales, tamaños, desbordamiento, foco, entrada y navegación. Adjunta captura de la implementación con viewport, ruta y revisión del código, y documenta diferencias justificadas mediante la plantilla. Una imagen generada puede alcanzar `reference-ready`; solo una implementación comprobada con evidencia alcanza `implemented-verified`. Ninguno de esos estados sustituye una aprobación del usuario.
