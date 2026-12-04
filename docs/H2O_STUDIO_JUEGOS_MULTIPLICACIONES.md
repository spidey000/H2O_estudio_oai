# H2O Studio · Juegos de multiplicaciones

**Versión 3.0 · 3 de diciembre de 2026**

**Público:** Hugo, 8 años, con las tablas del 1 al 10 que seleccione en Matemáticas.

**Estado:** plan de diseño. Carrera de refuerzos está implementada en 3D en H2O. [Abrir el juego](https://h2oestudiooai.vercel.app/#/matematicas/escudron)

## Alcance

La primera entrega conserva dos juegos: **Carrera de refuerzos**, la misión urbana descrita aquí, y **Parejas de multiplicaciones**, con cartas de operación y resultado. Tenis, Rally por turnos, Taller, Conquista y Defensa quedan fuera de esta entrega.

La referencia de ritmo y controles es *Count Control Legends*, de Jungle Tavern. H2O usa avance automático, control lateral, obstáculos, crecimiento del grupo y combates con una ciudad, recorridos y reglas educativas propios. Hugo abre los portales al elegir el resultado de una multiplicación durante la carrera. [Ficha de Count Control Legends en Poki](https://poki.com/en/g/count-control-legends)

## 1. Carrera de refuerzos

J.A.R.V.I.S. guía a un escuadrón de Iron Man por una ciudad dañada por los drones de Ultrón. El objetivo es cruzar las avenidas entre rascacielos, rescatar refuerzos de los pods y llegar con suficientes soldados para desactivar un núcleo de Ultrón.

- **Cuatro cruces matemáticos por nivel estándar y cinco en niveles largos.** Cada cruce tiene **dos portales físicos**, uno a cada lado. Hugo elige uno por cruce y resuelve cuatro o cinco multiplicaciones por partida completa.
- Cuatro cruces permiten intercalar una patrulla tras el segundo y una batalla final tras el cuarto. La versión de cinco añade una avenida de recuperación y, si el ritmo lo permite en pruebas, una patrulla adicional.
- El grupo avanza solo. Arrastrar en horizontal mueve el escuadrón. En escritorio se puede usar el puntero o las flechas. Un control de dos botones grandes permite elegir el portal sin arrastrar. Todos los métodos aplican las mismas reglas.
- La cámara se coloca detrás y por encima del grupo. El contador visible muestra los soldados activos. **Próximo combate** anticipa el número de drones al salir del cruce anterior.
- Objetivo de ritmo para probar: unos dos minutos en un nivel de cuatro cruces, según el tiempo que Hugo dedique a responder. Entre cruces hay decisiones de conducción y recogidas.

## 2. Dos portales, una multiplicación

1. **Ver.** La misma operación aparece en una franja legible sobre ambos carriles. Cada portal muestra un resultado distinto en el mismo estilo. Por ejemplo, **3 × 4** arriba, **12** a un lado y **15** al otro.
2. **Elegir.** La aproximación se ralentiza. En Aprendizaje el grupo se detiene antes de la línea de elección y espera hasta que Hugo decida. En Reto se puede usar un límite configurable. La posición al comenzar el cruce nunca selecciona sola un portal y siempre hay tiempo para cambiar de lado tras leer ambos.
3. **Resolver.** Cruzar un portal, pulsar su botón o confirmarlo con teclado registra una sola elección y cierra las dos opciones. La solución cambia de lado a lo largo de la partida. Los números son legibles y distinguibles sin depender del color.
4. **Continuar.** Un acierto abre el depósito de pods y añade tantos soldados como indique el producto. Si Hugo falla, J.A.R.V.I.S. enseña **3 × 4 = 12** y puede mostrar tres grupos de cuatro. Conserva su escuadrón y sigue por un tramo despejado, sin los 12 refuerzos. Agotar el tiempo omite el refuerzo y se registra como «Tiempo agotado», sin una respuesta elegida.

El generador toma una tabla habilitada y un factor del 1 al 10. Crea un distractor distinto y plausible, por ejemplo el producto del mismo factor por el multiplicador vecino si sigue entre 1 y 10. Con **1 × 1** puede mostrar **1** y **2**. Distribuye las soluciones entre ambos lados con una semilla reproducible y un orden impredecible y evita asociar la solución sistemáticamente con el número mayor, el menor o un color.

**Aprendizaje** ofrece pausa sin límite y apoyo de grupos iguales. La primera elección queda registrada. La corrección se muestra mientras el escuadrón vuelve a avanzar. **Reto** puede usar 10 segundos como valor inicial ajustable. El cronómetro empieza con operación y opciones utilizables, se pausa si se interrumpe el juego y conserva el tiempo restante al reanudar. Las transiciones y correcciones no consumen el plazo. Las ayudas de grupos iguales se ofrecen en Aprendizaje. La elección entre dos puertas mide reconocimiento. Una prueba escrita opcional con el teclado integrado puede seguir disponible como actividad de repaso con su propia métrica.

## 3. Pods, coches y trampas

- **Pods de portal.** El ejemplo de 3 × 4 libera tres pods con cuatro armaduras cada uno. La animación, el texto **+12** y el contador muestran el mismo total. En Inicial se pueden representar los grupos antes de elegir. En Avanzado y Experto se reserva la animación completa para la corrección.
- **Pods de calle.** Algunas cápsulas con **+2**, **+3** o **+5** están en carriles concretos. Al recogerlas se incorporan los soldados indicados. Cada pod se recoge una vez, sin otra pregunta ni recompensa duplicada por retroceder o reanudar.
- **Escombros y coches.** Un coche atravesado o una pila de hormigón ocupa parte de la calle. Hugo puede esquivarlos con maniobras cortas. Una colisión descuenta una cantidad pequeña, visible en el contador. Una señal previa distingue los objetos con colisión del decorado. Cada objeto descuenta una vez por paso y permanece en su sitio hasta quedar fuera de cámara.
- **Trampas de Ultrón.** Una cuadrícula de energía marca el suelo antes de activarse. La franja peligrosa se ilumina con un patrón y un aviso de J.A.R.V.I.S. Un impacto resta soldados. Siempre queda un carril seguro y se reserva una salida despejada tras cada portal. Las pérdidas se representan con armaduras que se apagan y se retiran.
- **Clonador ×2.** Evento posterior al prototipo, como máximo una vez en un nivel. Si se incorpora, el acierto habilita el clonador. El rótulo distingue **3 × 4 = 12** de **Premio: ×2 a tu escuadrón**. El primer nivel usa los pods como recompensa habitual para que el resultado coincida con los refuerzos.

## 4. Batallas y equilibrio

La patrulla y el núcleo final tienen una fuerza fija para la configuración del nivel. Se anuncia antes de entrar. Para el prototipo, **cada dron desactiva a un soldado aliado al ser neutralizado**. Con 27 soldados ante 18 drones, el combate termina con 9 aliados. Si ambos bandos quedan a cero, el escuadrón se retira. Se muestran las filas reduciéndose, las dos cifras y el resultado. El combate comienza al llegar a la patrulla y se resuelve mientras avanza el escuadrón. Si hace falta un pod, J.A.R.V.I.S. toma el desvío de rescate durante la carrera.

| Situación | Resultado esperado |
| --- | --- |
| Hugo acierta el portal anterior al combate y esquiva los obstáculos | Puede elegir el paso directo con margen. |
| Hugo falla el portal anterior y tiene pocos soldados | J.A.R.V.I.S. avisa. Un desvío de rescate con un pod antes de la batalla puede darle justo lo necesario si esquiva bien. |
| Hugo llega con fuerza insuficiente | Retirada al punto de control o reinicio a elección. Se conserva el aprendizaje registrado. |
| Hugo acierta y reúne muchos soldados | Llega con más supervivientes. El juego conserva la ventaja frente a la misma patrulla. |

Las patrullas se eligen al generar el nivel según las tablas seleccionadas y la dificultad de conducción. Las mismas cantidades se conservan al reintentar ese recorrido. En tablas con productos pequeños, se ajusta la configuración inicial para que un premio de +1 o +2 siga pudiendo decidir un combate. Para cada recorrido publicado, verificar al menos una ruta ganadora con un error previo y conducción limpia. La configuración debe poner en riesgo el paso directo cuando se pierde un premio importante. Un buen escuadrón puede absorber errores de conducción ocasionales.

Un punto de control restaura el escuadrón según su estado inicial de tramo. Cada intento del tramo tiene sus propios objetos y eventos. Las respuestas ya confirmadas se conservan en el historial y un reinicio o una reconexión nunca registra de nuevo el mismo evento. Cualquier nueva respuesta tras reintentar se identifica como repaso.

## 5. Recorrido de ejemplo · Avenida de la torre Stark

Configuración de prueba con las tablas 2, 3, 4 y 5. Las cantidades sirven para verificar el equilibrio del primer recorrido.

| Paso | Operación o evento | Hugo acierta todos | Hugo falla el cruce 2 |
| --- | --- | ---: | ---: |
| Salida | 10 soldados | 10 | 10 |
| Cruce 1 | 2 × 4. Acierto: +8 | 18 | 18 |
| Calle estrecha | Roce con un escombro: −3 | 15 | 15 |
| Cruce 2 | 3 × 4. Acierto: +12 | 27 | 15 |
| Acceso a la patrulla | Paso directo / desvío con pod +5 | 27 | 20 |
| Primera batalla | 18 drones | 9 | 2 |
| Cruce 3 | 5 × 2. Acierto: +10 | 19 | 12 |
| Cruce 4 | 4 × 4. Acierto: +16 | 35 | 28 |
| Batalla final | 24 drones | **11** | **4** |

Si Hugo falla el cruce 2, con 15 soldados la patrulla de 18 lo superaría. J.A.R.V.I.S. toma el desvío durante la carrera. El desvío añade cinco soldados y le permite pasar, aunque un impacto adicional de dos o más en ese tramo agota el margen. La pantalla final muestra cruces acertados, refuerzos ganados, soldados recuperados en la calle y supervivientes.

## 6. Niveles y contenido

| Nivel | Matemáticas | Ciudad |
| --- | --- | --- |
| Inicial | Tablas elegidas, grupos iguales visibles y pausa hasta elegir. | Cuatro cruces, carril seguro amplio, patrulla y núcleo final. |
| Avanzado | Mezcla de tablas habilitadas, distractores cercanos y ayudas opcionales en Aprendizaje. | Cuatro cruces, bifurcación de rescate y trampas con aviso. |
| Experto | Factores en ambos órdenes, cinco cruces y límite opcional. | Cinco cruces, recorridos más estrechos y pod previo al combate como opción táctica. |

El nivel del juego usa el progreso existente y respeta las tablas habilitadas. Invertir los factores conserva la tabla asociada al reto. Mezclar operaciones nuevas y de repaso ayuda a variar las rondas. Repetir un recorrido para depurar usa una semilla fija. Las repeticiones normales alternan disposiciones y operaciones.

## 7. Recursos visuales para el prototipo

| Recurso en línea | Uso en la ciudad |
| --- | --- |
| [Kenney · City Kit (Roads)](https://kenney.nl/assets/city-kit-roads), CC0 | Avenidas, cruces, aceras, señalización y objetos urbanos. |
| [Kenney · City Kit (Commercial)](https://kenney.nl/assets/city-kit-commercial), CC0 | Rascacielos a ambos lados de la calle. Variar alturas y siluetas entre barrios. |
| [Kenney · Car Kit](https://kenney.nl/assets/car-kit), CC0 | Coches atravesados y piezas sueltas. Reutilizar geometrías para vehículos dañados. |
| [Quaternius · Simple Nature Pack](https://quaternius.com/packs/simplenature.html), CC0 | Rocas como base de los escombros, combinadas con fragmentos de fachada propios. |
| [Quaternius · Ultimate Modular Sci-Fi Pack](https://quaternius.com/packs/ultimatemodularscifi.html), CC0 | Marcos, paneles y bases de pods. Añadir una cápsula cian propia. |
| [Quaternius · Animated Robot Pack](https://quaternius.com/packs/animatedrobot.html) y [Sci-Fi Essentials Kit](https://quaternius.com/packs/scifiessentialskit.html), CC0 | Robots originales diferenciados por silueta y color para prototipar ambos bandos. |

Vestir la avenida como una evacuación del universo Stark, con fachadas partidas, polvo suave lejos de las opciones, señales de J.A.R.V.I.S. y cápsulas entre coches abandonados. Los soldados aliados llevan armaduras rojas y doradas con luz cian. Los drones rivales tienen siluetas grises y luces rojas. Usar modelos específicos de Iron Man y Ultrón cuando se disponga de recursos con permiso para distribuirlos en la web. Para el prototipo, los robots de los packs sirven con diseños propios. El catálogo incluye material etiquetado como fan art y modelos identificados por sus autores como extraídos de juegos comerciales. Tratar esas fichas como referencias visuales y registrar autor, procedencia y licencia de los archivos que se incorporen. [Licencias de Kenney](https://kenney.nl/support) · [Licencias de Quaternius](https://quaternius.com/faq.html)

Preparar un conjunto pequeño de objetos y robots para móvil. Reutilizar mallas y texturas, agrupar las instancias de soldados y cargar los recursos al abrir el juego. La cifra del escuadrón es el total real aunque se simplifique su representación visual. Los efectos de batalla, polvo y luces deben permitir leer los dos resultados a la vez.

## 8. Parejas de cartas

### Objetivo y regla principal

Encontrar todas las parejas del tablero. **Cada pareja está formada por una operación y su resultado:** 6 × 4 se empareja con 24.

En esta primera entrega se conserva esta regla en todos los niveles. Las parejas entre dos operaciones equivalentes quedan fuera del alcance inicial.

### Mecánicas

1. Se muestra una baraja distribuida boca abajo.
2. El jugador toca dos cartas.
3. Si una contiene una operación y otra su resultado, la pareja queda descubierta o se recoge.
4. Si no forman pareja, se muestran durante un momento y vuelven a ocultarse.
5. La partida termina al encontrar todas las parejas.

Puede añadirse un modo para dos personas en el mismo dispositivo. Encontrar una pareja puede permitir conservar el turno. La primera versión debe funcionar también de forma individual.

### Dificultad

- **Inicial:** pocas parejas y una tabla seleccionada.
- **Avanzado:** más parejas y mezcla de tablas habilitadas.
- **Experto:** mayor variedad de resultados y un tablero más exigente dentro de lo que permite leer y tocar cómodamente el móvil.

El tamaño de la baraja y los tiempos de las animaciones quedan abiertos al equipo. El modo principal no necesita un límite de tiempo.

### Coherencia de las parejas

Si aparecen 3 × 4, 2 × 6 y varias cartas 12, cualquier asociación matemáticamente válida debe aceptarse. También se pueden evitar productos duplicados al generar los primeros tableros.

Descubrir dos cartas del mismo tipo es una jugada sin pareja y no constituye una respuesta aritmética incorrecta.

### Estadísticas

Registrar partidas completadas, parejas encontradas, turnos y tiempo de partida. Una pareja fallida puede deberse a memoria espacial, por lo que no se convierte automáticamente en un error de multiplicación.

La asociación de una operación con su resultado se guarda como evidencia de emparejamiento, distinta de escribir una respuesta sin opciones.

## 9. Integración y guardado

- Ambos juegos parten de Matemáticas → Tablas de multiplicar. Retoman la selección de tablas y los niveles del perfil de Hugo. El modo Administrador usa datos de prueba sin escribir en sus estadísticas ni guardar su partida real.
- Persistir en la nube la semilla del nivel, el último punto de control estable, los conteos de soldados y las decisiones ya confirmadas. Al recargar o cambiar de dispositivo, restaurar la última transición confirmada. Una animación puede repetirse al reanudar y su premio se aplica una sola vez. Mantener el estado de sincronización de H2O.
- En cada cruce, registrar operación, tabla, elección exacta, primer intento, ayuda, tiempo de respuesta y resultado. Distinguir selección entre dos opciones, respuesta escrita y emparejamiento. Registrar por separado pérdidas por obstáculos, derrotas y supervivientes.
- Usar un identificador de evento estable por partida, intento de tramo y cruce. Las colisiones y los pods tienen sus propios identificadores. Si movimiento, toque y expiración coinciden, solo la primera acción válida dentro del plazo puede cerrar el cruce. Una respuesta confirmada antes del límite conserva el resultado aunque la animación se ejecute después.
- Al abrir ajustes, cambiar de pestaña o interrumpir una interacción táctil, pausar los relojes y limpiar el gesto activo al reanudar. Mantener controles de al menos 44 × 44 px y permitir movimiento reducido.

## 10. Entregas y revisiones

1. **Probar el ciclo en gris.** Construir un cruce doble y una patrulla para comprobar lectura, elección, pods, pérdidas y recuperación. Completar un nivel de cuatro cruces y dos batallas antes de ampliar el catálogo.
2. **Vestir el nivel urbano.** Integrar rascacielos, coches, escombros, pods y siluetas diferenciadas. Revisar a 320, 360 y 390 px en vertical, con toque, teclado y movimiento reducido. Comprobar que la calle se puede leer y que los dos portales se ven con tiempo.
3. **Probar con Hugo.** Pedirle que explique qué multiplicó, por qué su escuadrón creció y qué haría si llega con pocos soldados. Observar si puede escoger un portal con comodidad, reconocer una trampa y remontar un fallo. Ajustar si pierde el control al mismo tiempo que lee o si el paso directo funciona igual aunque falle un portal.
4. **Abrir los niveles de cinco cruces.** Repetir las pruebas de equilibrio con una sola tabla, incluida la del 1, con tablas mezcladas y con varias semillas. Mantener el ritmo y la ventaja de acertar.
5. **Revisar cada entrega y semanalmente tras la primera versión jugable.** Repetir la matriz de abajo en una copia de prueba o en modo Administrador. Registrar versión, dispositivo, semilla, pasos y resultado. Ante un fallo, reproducirlo, corregirlo y repetir la prueba afectada antes de dar la entrega por revisada.

| Prueba | Criterio de aceptación |
| --- | --- |
| Cruces | Cuatro o cinco según el nivel. Dos portales legibles por cruce y exactamente una opción correcta. Pasar por el centro, tocar dos veces o tocar en el último instante nunca duplica refuerzos. |
| Tiempo y ayudas | El reloj se pausa con la app. Cada corrección muestra la cuenta real. Un tiempo agotado conserva las tropas y queda identificado por separado. |
| Conducción | El indicador de peligro coincide con la colisión, los escombros y coches se pueden esquivar y cada impacto se aplica una sola vez. |
| Batalla | Con semilla fija, una patrulla conserva su fuerza. El ejemplo de avenida produce 11 supervivientes en el paso directo tras acertar y 4 tras fallar y recuperar el pod. Probar también igualdad, derrota y reinicio. |
| Persistencia | Recargar al elegir un portal, abrir un pod y terminar una batalla conserva el conteo coherente. Reanudar desde otro dispositivo nunca suma un premio dos veces. El modo Administrador no altera el perfil real. |
| Parejas | Cualquier asociación matemáticamente válida encaja aunque haya productos duplicados. Las jugadas fallidas conservan su categoría de emparejamiento. |
