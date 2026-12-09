# Sistema visual de Hugo: consola Stark

Esta es la guía canónica de presentación para **spidey000/H2O_estudio_oai**. Define cómo trasladar la identidad Iron Man/Stark a una aplicación de estudio clara para un niño de ocho años.

Para presentación, aplica esta guía y los tokens. Usa la lámina maestra para los componentes y la galería vigente para ver cómo se combinan en la aplicación. Para contenidos, estados e interacciones, consulta los datos y controladores reales del proyecto. El manifiesto enlaza la captura vigente y la ficha de cada pantalla. [Tokens](tokens.json) · [Capturas vigentes](GALLERY.md#capturas-vigentes) · [Manifiesto](screens.json) · [Plantilla](SCREEN_TEMPLATE.md)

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

### Misiones, lecciones y niveles

- En Inicio y en el catálogo, indica cuántas lecciones quedan y cuál puede continuar Hugo. Matemáticas abre en «Una tabla» y cada tabla muestra su nivel y cuántas medallas lleva. Ciencias, Lengua e Inglés comparten la ruta de lección y sus estados.
- En la parte superior de cada lección, reúne «Tu meta es la medalla…», las tres medallas de la lección, los ejercicios que faltan y el único botón para continuar. La misión, la teoría y los ejercicios se consultan debajo.
- Haz que cada tarjeta de ejercicio sea compacta. Muestra las tres medallas grandes sobre una línea horizontal, sin cajas individuales. Pon los requisitos y lo que falta junto al nivel activo, con dos contadores para preguntas y rondas. Conserva los fondos con degradado sutil, un borde luminoso fino y el botón principal rojo metalizado. Los estados de las medallas y los requisitos indican cuándo avanzar.
- Para ganar una medalla de ejercicio, hay que acertar seis preguntas diferentes de ese nivel y completar al menos dos rondas con un acierto en cada una. La medalla de la lección se concede cuando la han ganado todos sus ejercicios. Comunica la medalla recién ganada y la próxima ronda al dar el resultado.
- Al terminar un ejercicio, muestra «Ejercicio completado» y sus tres medallas. Al reunir las tres de la lección, el bloque superior pasa a verde con «Completada». Retira las acciones de práctica terminadas y conserva el acceso a la lección, a su contenido y a las medallas.

[Ficha visual con capturas reales](variants/06-water-medals.md) · [Guía para crear misiones](../CREAR_MISIONES_STARK.md)

## 7. Ejercicios, teclado y estados

La práctica matemática ya dispone de `renderMathPractice`, `updateMathProgress`, `updateMathEntry` y `updateMathCard` en [public/practice-view.js](../../public/practice-view.js), con estilos en [public/practice.css](../../public/practice.css). Reutiliza estos puntos y sus eventos; no crees otro teclado superpuesto.

Conserva la cuadrícula 1–3, 4–6, 7–9 y una última fila con 0 de doble ancho y borrar. El campo mantiene etiqueta, `inputmode="none"` y `readonly`, con entrada controlada. Comprueba que tocarlo no abre el teclado del sistema; evita autofocus que lo active. Mantén números, teclado numérico, Backspace y Enter mediante teclado físico, limitados al ejercicio activo. **0 es una respuesta; vacío es ausencia de respuesta.**

Representa los estados que implemente el controlador: vacío, respuesta preparada, corrección, acierto, error o fin, según corresponda. Evita registros y envíos duplicados. Conserva el mecanismo actual de avance, sin introducir avance automático ni modificar duraciones por razones visuales. «Siguiente» solo corresponde cuando la actividad ya lo utiliza. Tras una respuesta incorrecta o una nota inferior a 100 en Experto, muestra la solución y bloquea el avance durante 10 segundos con la corrección visible. En los ejercicios con «Siguiente», muestra la cuenta atrás en el botón. Al terminar, reutiliza el resumen existente si lo hay.

En la modalidad escrita de Experto, muestra un campo de texto o el teclado numérico e indica que cada pregunta se aprueba con 75 de 100. La nota acompaña a la corrección y se guarda con el intento. En selección, usa tres controles del mismo tamaño y marca la respuesta escogida y la correcta con estados visuales y accesibles.

El tiempo visible, el tiempo de respuesta y la pausa conservan su semántica. No derives reglas de una captura. Los ejercicios de selección y escucha no reciben teclado numérico; los de texto mantienen el método de entrada pertinente.

## 8. Ajustes, perfil y accesibilidad

Presenta los diálogos existentes como hojas inferiores en móvil: fondo atenuado, título claro, cierre de 48 px, cuerpo desplazable y acción final accesible. Mantén los campos, validaciones y momento de aplicación reales. Abrir o cerrar no introduce guardado implícito. El perfil conserva identidad, información de persistencia y sincronización existente, sin añadir opciones de cuenta.

El estado de nube de la cabecera abre el perfil. Muestra el estado real con etiquetas como «Sincronizado», «Cambios pendientes» o «Nube en pausa». El perfil muestra la última sincronización, cambios pendientes, próximo intento y estado de la nube. Si el historial aún no está disponible, explica que se puede practicar y guardar en el dispositivo. Anuncia la sincronización cuando la nube confirme el guardado. [Contrato de persistencia y recuperación](../PERSISTENCE_AND_SYNC.md) · [Capturas del perfil y de la nube en pausa](GALLERY.md#perfil-y-sincronización)

Gestiona foco inicial, recorrido dentro del diálogo y retorno al control de origen. Usa elementos semánticos, etiquetas asociadas, estados de selección y expansión accesibles. Conserva los anuncios útiles de corrección y guardado, evitando anunciar cada décima del temporizador. Respeta zoom y movimiento reducido. La ilustración decorativa no necesita descripción; una imagen informativa debe describirse sin revelar una respuesta que la actividad no muestra.

## 9. Contenido académico e ilustraciones

Preguntas, opciones, orden significativo, vocabulario, explicaciones, ejemplos y transcripciones proceden del catálogo real. Se pueden distribuir en bloques, pero no resumir cambiando el sentido ni corregir supuestos errores a partir de una imagen generada. Si el trabajo requiere editar contenido educativo, sigue el skill `ejercicios-stark` indicado por [AGENTS.md](../../AGENTS.md) y conserva los identificadores publicados.

En Inglés, presenta las historias, explicaciones largas e instrucciones en castellano. Usa el inglés para el vocabulario, los ejemplos y la práctica del objetivo de la lección. En escucha, ofrece la transcripción del fragmento en inglés como ayuda desplegable y conserva el audio que corresponde a cada texto. [Lectura de Laguna y práctica de escucha](GALLERY.md#asignaturas-y-práctica)

Las ilustraciones ayudan a reconocer asignaturas u objetos y no desplazan la pregunta. Comprueba la correspondencia entre objeto y etiqueta, especialmente en idiomas. No destaques la solución antes de comprobar. Usa elementos reales para textos, ecuaciones y controles. Diagramas científicos precisos y gráficas de progreso deben construirse con datos y recursos controlables, nunca con imágenes generadas que aparenten exactitud.

Puntos, aciertos, hitos, fechas, selección, preguntas, bloqueos y sincronización son dinámicos. Los valores de las capturas ilustran el estado de cada sesión de prueba.

## 10. Patrones por pantalla

La lámina maestra resume el lenguaje visual. El manifiesto enlaza las fichas y capturas vigentes de las 20 pantallas. [Lámina maestra](references/00-style-master.png) · [Manifiesto](screens.json)

| ID | Pantalla | Prioridad de composición |
|---|---|---|
| 01 | Inicio | Continuar, métricas, asignaturas y actividad reciente |
| 02 | Matemáticas | «Una tabla» abierta, con nivel y medallas por tabla. Práctica combinada en su pestaña |
| 03 | Ajustes | Ronda, factores y tiempo en grupos claros |
| 04 | Tabla del 6 | Meta y medallas juntas arriba, seguidas de la misión y los ejercicios |
| 05 | Ciencias | Catálogo vertical con ilustraciones pequeñas |
| 06 | Ciclo del agua | Meta y medallas juntas, lectura por bloques y ejercicios compactos |
| 07 | Ejercicio de Ciencias | Pregunta dominante, ayuda y opciones equivalentes |
| 08 | Lengua | Cuatro lecciones distinguibles por icono |
| 09 | Inglés | Módulos desplegables y filas legibles |
| 10 | Bedroom | Meta y medallas juntas, teoría y práctica con instrucciones en castellano |
| 11 | Escucha | Reproducción, transcripción y selección separadas |
| 12 | Exámenes | Examen real, preparación y acción principal |
| 13 | Preparación | Ruta vertical con disponibilidad real |
| 14 | Progreso | Métricas, filtros, evolución e historial |
| 15 | Perfil | Hoja sobre la página actual y sincronización |
| 16 | Práctica matemática | Operación, respuesta, teclado y comprobación |
| 17 | Administrador | Interruptor explícito y aviso visible de modo activo |
| 18 | Carrera de refuerzos | Acción y controles de carrera, con referencias para vista 3D y simplificada |
| 19 | Preposiciones de lugar | Misión, meta y medallas, seguidas de ejemplos visuales |
| 20 | Escucha de preposiciones | Audio, escena y selección, con transcripción desplegable |

## 11. Normalización y entrega

No copies las variaciones accidentales: títulos dentro de la cabecera global, pendiente en verde, radios en lados alternos, pestañas con colores arbitrarios o botones vacíos con halo. Tampoco copies tamaños táctiles deducidos del escalado de las imágenes. Esta guía y los tokens resuelven esas diferencias.

Usa el validador para comprobar el paquete de referencias. Su opción `--write-assets` actualiza el inventario de activos; no aprueba la estética ni sustituye la revisión visual.

Antes de declarar una pantalla implementada, verifica contenido y estados reales, tamaños, desbordamiento, foco, entrada y navegación. Adjunta captura de la implementación con viewport, ruta y revisión del código, y documenta diferencias justificadas mediante la plantilla. Una imagen generada puede alcanzar `reference-ready`; solo una implementación comprobada con evidencia alcanza `implemented-verified`. Ninguno de esos estados sustituye una aprobación del usuario.
