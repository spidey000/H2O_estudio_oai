# H2O Studio · Juegos de multiplicaciones

**Referencia vigente · 5 de diciembre de 2026**

**Público:** Hugo, 8 años, con las tablas del 1 al 10 que seleccione en Matemáticas.

Carrera de refuerzos está publicada en Babylon.js con cinco tipos de reto, modos Misión y Sin fin, y una vista simplificada para dispositivos sin WebGL 2. La ficha reúne la composición móvil y las capturas verificadas. [Abrir el juego](https://h2oestudiooai.vercel.app/#/matematicas/escudron?tabla=6) · [Ficha visual](design/screens/18-carrera-refuerzos.md)

## Alcance

La primera entrega conserva dos juegos: **Carrera de refuerzos**, la misión urbana descrita aquí, y **Parejas de multiplicaciones**, con cartas de operación y resultado. Tenis, Rally por turnos, Taller, Conquista y Defensa quedan fuera de esta entrega.

La referencia de ritmo y controles es *Count Control Legends*, de Jungle Tavern. H2O usa avance automático, control lateral, obstáculos, crecimiento del grupo y combates con una ciudad, recorridos y reglas educativas propios. Hugo abre los portales al elegir el resultado de una multiplicación durante la carrera. [Ficha de Count Control Legends en Poki](https://poki.com/en/g/count-control-legends)

## 1. Carrera de refuerzos

J.A.R.V.I.S. guía a un escuadrón de Iron Man por una ciudad dañada por los drones de Ultrón. El objetivo es cruzar las avenidas entre rascacielos, rescatar refuerzos de los pods y llegar con suficientes soldados para desactivar un núcleo de Ultrón.

- **Cinco cruces en Inicial, ocho en Avanzado y once en Experto.** Cada cruce tiene **dos portales físicos**, uno a cada lado. Hugo elige uno por cruce y resuelve una multiplicación.
- Inicial tiene una patrulla, Avanzado dos y Experto tres. Cada misión termina contra el núcleo de Ultrón. La carrera empieza con 12 armaduras. El reactor luminoso del control inferior dirige la formación.
- El grupo avanza solo. El arrastre horizontal, el reactor inferior y las flechas mueven la formación de forma continua por seis carriles.
- La cámara se coloca detrás y por encima del grupo. El dial superior muestra los puntos y el avance. **Próxima batalla** indica en rojo cuántos drones vienen. Los enemigos y su contador en la calzada aparecen al empezar el combate.
- El recorrido acorta la distancia entre obstáculos para mantener el ritmo con más cruces. Entre cruces hay decisiones de conducción y recogidas.

## 2. Retos matemáticos en marcha

El escuadrón avanza durante la pregunta en los tres niveles. En Inicial y Experto, tocar un portal confirma su opción de inmediato. Si Hugo elige conduciendo, el portal se confirma en el cruce. Pasar por el centro registra «Cruce sin portal» sin crear un intento matemático. En Avanzado, Hugo escribe la respuesta con el teclado integrado o físico. Puede enviarla antes del cruce. Si llega con un número escrito, se comprueba ese número. Con el campo vacío se registra «Tiempo agotado».

Una respuesta incorrecta confirmada detiene la carrera **4 segundos** y muestra el valor correcto y la operación resuelta a pantalla completa. Si el reto compara productos, se muestran las dos multiplicaciones. La cuenta atrás continúa solo mientras la página está visible y la carrera se reanuda automáticamente. Los aciertos, el tiempo agotado y los cruces sin portal siguen el flujo normal de avance. [Portal incorrecto a 390 px](design/captures/deploy-47c5033/18-correccion-pantalla-completa-390.jpg) · [Respuesta escrita a 320 px](design/captures/deploy-47c5033/18-correccion-pantalla-completa-320.jpg)

| Reto | Ejemplo | Efecto |
| --- | --- | --- |
| Portal de resultado | 3 × 4 con 12 y 15 | El acierto abre pods con 12 soldados. El error aplica la penalización del nivel. |
| Factor desaparecido | 7 × ? = 42 con 6 y 8 | El acierto añade 42 soldados. En Inicial se habilita tras tres portales de resultado acertados en una partida o cinco operaciones dominadas en el historial. En Experto el hueco puede cambiar de lado. |
| Fabricación Stark | Cuatro cápsulas con tres armaduras en cada una | En Inicial se dibuja cada grupo con fichas que se pueden contar. Avanzado y Experto muestran el número de pods y armaduras. Los modelos de los cofres se abren al acertar. |
| Superioridad numérica | 4 × 8 frente a 5 × 7 | Cada portal aporta su producto. El mayor cuenta como acierto. En Experto se eligen productos próximos y se muestran ambos cálculos después del cruce. |
| Escudo de Ultrón | Una operación por capa | Cada acierto desactiva una capa. Las capas restantes reducen la eficacia del ataque al núcleo. |

| Parámetro | Inicial | Avanzado | Experto |
| --- | --- | --- | --- |
| Cruces | 5 | 8 | 11 |
| Patrullas antes del núcleo | 1 | 2 | 3 |
| Tiempo por cruce por defecto | 5 s | 5 s | 5 s |
| Velocidad base de conducción | ×0,7 | ×1 | ×1,2 |
| Penalización en un portal incorrecto | 0% | 10% | 20% |
| Capas de escudo | 1 | 2 | 3 |
| Protección por capa | 20% | 25% | 30% |

El generador toma únicamente tablas habilitadas y factores del 1 al 10. Genera distractores con el factor vecino y distribuye el lado correcto por semilla. Los cuatro retos de calle tienen pesos 65/5/30/0, 40/20/20/20 y 30/30/10/30. En Inicial los retos de factor bloqueados se convierten en portales de resultado. El escudo reserva los últimos cruces de la ruta.

La ficha de dominio se congela al comenzar la partida y usa pesos 50/30/20 para operaciones que requieren repaso, se están aprendiendo y ya se dominan. Un error programa la misma operación de dos a cuatro cruces después si queda un hueco. En una nueva partida, los errores recientes y las operaciones con cuatro días sin repasar vuelven a tener prioridad. Los cruces son continuos y el progreso exacto se conserva al abrir ajustes, cambiar de pestaña o reanudar.

En Ajustes → Carrera de refuerzos se elige de 1 a 30 segundos por cruce para cada nivel, además de la inclinación, el zoom inicial y la velocidad. Los tiempos y la velocidad se fijan al iniciar la partida.

## 3. Pods y obstáculos de la avenida

- **Pods de portal.** El ejemplo de 3 × 4 libera tres pods con cuatro armaduras cada uno. La animación, el texto **+12** y el contador muestran el mismo total. En Inicial se pueden representar los grupos antes de elegir. Los refuerzos ganados salen de los pods y se incorporan a la formación mientras avanza.
- **Pods de calle.** Algunas cápsulas con **+2**, **+3** o **+5** están en carriles concretos. Al recogerlas se incorporan los soldados indicados. Cada pod se recoge una vez, sin otra pregunta ni recompensa duplicada por retroceder o reanudar.
- **Roturas de calzada y obras.** Los propulsores permiten saltar las roturas de la avenida. La señal anuncia qué carriles estarán cerrados al aterrizar. Las obras se reconocen por conos y vallas. El pod de **+10** queda entre barreras y el de **+3** en un paso abierto.
- **Escombros y vehículos siniestrados.** Un coche oxidado o una pila de hormigón ocupa parte de la calle. Las carrocerías alternan entre coche de policía, taxi, todoterreno, furgoneta y ambulancia. Hay pilas de vehículos junto a algunas aceras. Hugo puede esquivar los obstáculos con maniobras cortas. Una colisión descuenta una cantidad pequeña, visible en el contador. Una señal previa distingue los objetos con colisión del decorado. Cada objeto descuenta una vez por paso y permanece en su sitio hasta quedar fuera de cámara.
- **Trampas de Ultrón.** Una cuadrícula de energía marca el suelo antes de activarse. La franja peligrosa se ilumina con un patrón y un aviso de J.A.R.V.I.S. Un impacto resta soldados. Siempre queda un carril seguro y se reserva una salida despejada tras cada portal. Las pérdidas se representan con armaduras que se apagan y se retiran.
- **Clonador ×2 (propuesta).** Un acierto habilitaría un multiplicador adicional del escuadrón. El rótulo distinguiría la operación resuelta del premio.

## 4. Batallas y equilibrio

La semilla, el nivel y el tramo fijan la fuerza de los drones en partidas nuevas. El aviso superior muestra esa cifra durante la carretera, la corrección dentro de la escena, la preparación y el desvío de rescate. Al entrar en combate, el aviso cede el sitio al contador sobre la formación enemiga. Ambos ejércitos pierden unidades de manera gradual y sus contadores bajan con las bajas. [Aviso de 55 drones](design/captures/deploy-284e033/18-aviso-patrulla-390.jpg) · [Formación en combate](design/captures/deploy-284e033/18-patrulla-en-combate-390.jpg)

Cada dron de patrulla neutraliza a un aliado. Las capas activas del escudo aumentan las bajas aliadas contra Ultrón. Incluso ante Ultrón, las bajas se producen al entrar en contacto las dos formaciones. Si el escuadrón necesita refuerzos, J.A.R.V.I.S. toma antes el desvío de rescate. Al perder la última armadura, se muestra el resumen y la opción de volver a jugar.

| Situación | Resultado esperado |
| --- | --- |
| Hugo acierta el portal anterior al combate y esquiva los obstáculos | Puede elegir el paso directo con margen. |
| Hugo falla el portal anterior y tiene pocos soldados | J.A.R.V.I.S. avisa. Un desvío de rescate con un pod antes de la batalla puede darle justo lo necesario si esquiva bien. |
| Hugo llega con fuerza insuficiente y pierde la batalla | Pantalla de derrota y opción de iniciar otra partida. Se conservan las respuestas registradas. |
| Hugo acierta y reúne muchos soldados | Llega con más supervivientes. |

La semilla y las decisiones reproducen el recorrido y la fuerza de las patrullas al reanudar. En tablas con productos pequeños, un premio de +1 o +2 puede decidir un combate. Para cada recorrido publicado, verificar al menos una ruta ganadora con un error previo y conducción limpia. La configuración debe poner en riesgo el paso directo cuando se pierde un premio importante. Un buen escuadrón puede absorber errores de conducción ocasionales.

El **Registro de combates**, bajo los controles y en el resumen final, muestra la entrada de ambos bandos, el escudo, las bajas durante el choque y los supervivientes. Si quedan capas, el mínimo para ganar al contacto es `ceil(drones × 100 / (100 − protección)) + 1`. Al reanudar, el registro se reconstruye a partir de los eventos guardados. Las bajas a distancia de versiones anteriores figuran en el registro histórico. Si quedó un combate antiguo pendiente, la siguiente fase es el choque con los supervivientes. Los récords anteriores permiten iniciar una partida con la misma semilla bajo las reglas actuales.

El guardado permite retomar la carrera en el tramo actual. Las respuestas ya confirmadas se conservan en el historial y una reconexión nunca registra de nuevo el mismo evento.

## 5. Ejemplo histórico de equilibrio · Avenida de la torre Stark

Prototipo de cuatro cruces con las tablas 2, 3, 4 y 5. La tabla conserva el ejemplo de cálculo que se utilizó para diseñar el desvío de rescate.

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
| Inicial | Portales de elección y grupos visibles en Fabricación Stark. | Cinco cruces y una patrulla antes de Ultrón. |
| Avanzado | Respuesta escrita sin mostrar opciones numéricas en los portales. | Ocho cruces y dos patrullas antes de Ultrón. |
| Experto | Portales de elección, comparación de productos próximos y factor ausente en cualquiera de las dos posiciones. | Once cruces y tres patrullas antes de Ultrón. |

El nivel se elige al iniciar la partida y respeta las tablas habilitadas. Invertir los factores conserva la tabla asociada al reto. Mezclar operaciones nuevas y de repaso ayuda a variar las rondas. Repetir un recorrido para depurar usa una semilla fija. Las repeticiones normales alternan disposiciones y operaciones.

## 7. Arte en producción y referencias del prototipo

Babylon.js monta las armaduras articuladas roja y gris, los pods y drones de Sci-Fi Essentials Kit y los vehículos dañados del Car Kit. Las formaciones grandes comparten poses y usan mallas simplificadas en las filas lejanas. Cada figura conserva su posición y contabiliza un soldado. [Créditos de recursos y audio](../public/assets/runner/CREDITS.md)

Referencias recopiladas para el prototipo:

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
- Al abrir Ajustes, el menú o cambiar de pestaña, la simulación se pausa. Una interrupción del gesto limpia el arrastre activo. Mantener controles de al menos 44 × 44 px y permitir movimiento reducido.

### Misión, Sin fin y clasificación familiar

Misión termina al desactivar un núcleo de Ultrón. Sin fin enlaza tramos con jefes periódicos y conserva las armaduras supervivientes y la puntuación. Termina al perder el escuadrón o al pulsar «Terminar y guardar puntuación». El dial celebra las ganancias y compara el total con el récord objetivo. La barra indica los cruces que quedan hasta la meta o el jefe del tramo. [Dial y avance en móvil](design/captures/deploy-596800d/18-dial-stark-390.jpg)

| Evento | Puntos |
| --- | ---: |
| Acierto en un cruce | 100 |
| Pod de calle | 25 |
| Obstáculo puntuable esquivado | 10 |
| Patrulla vencida | 100 |
| Jefe derrotado | 250 |

Los pods de rescate entregan armaduras. Cada evento puntuable suma una vez. La clasificación compara tablas, dificultad, modalidad, tiempo, velocidad y versión del recorrido. Ordena por puntos y después por tramo. «Intentar batir este récord» conserva la semilla y la configuración. Dejar el nombre vacío juega como Hugo. Un nombre escrito crea una partida de invitado y sus respuestas quedan fuera del progreso de estudio de Hugo.

## 10. Verificación técnica

El comportamiento se reparte entre [reglas y persistencia de la carrera](../public/runner-model.js), [generación matemática](../public/runner-challenges.js), [interfaz y reloj de corrección](../public/runner-view.js), [escena 3D](../public/runner-scene.js) y [vista simplificada](../public/runner-fallback.js). Si cambia la escena o sus dependencias, reconstruir el bundle con `npm run build:runner`.

Ejecutar `npm run check` y `node scripts/check-design.mjs`. Con el servidor de desarrollo abierto, usar `python scripts/check-runner-browser.py http://localhost:3000 /tmp/h2o-runner-captures` para comprobar los recorridos con Chromium y Playwright. El script aísla el perfil y activa el modo Administrador. Para los casos específicos de abajo, guardar la semilla, la fase y el ancho. La ficha visual enlaza capturas de producción a 320 y 390 px.

### Plan inicial de entregas

1. **Probar el ciclo en gris.** Construir un cruce doble y una patrulla para comprobar lectura, elección, pods, pérdidas y recuperación. Completar un nivel de cuatro cruces y dos batallas antes de ampliar el catálogo.
2. **Vestir el nivel urbano.** Integrar rascacielos, coches, escombros, pods y siluetas diferenciadas. Revisar a 320, 360 y 390 px en vertical, con toque, teclado y movimiento reducido. Comprobar que la calle se puede leer y que los dos portales se ven con tiempo.
3. **Probar con Hugo.** Pedirle que explique qué multiplicó, por qué su escuadrón creció y qué haría si llega con pocos soldados. Observar si puede escoger un portal con comodidad, reconocer una trampa y remontar un fallo. Ajustar si pierde el control al mismo tiempo que lee o si el paso directo funciona igual aunque falle un portal.
4. **Verificar los recorridos de cinco, ocho y once cruces.** Repetir las pruebas de equilibrio con una sola tabla, incluida la del 1, con tablas mezcladas y con varias semillas. Mantener el ritmo y la ventaja de acertar.
5. **Revisar cada entrega y semanalmente tras la primera versión jugable.** Repetir la matriz de abajo en una copia de prueba o en modo Administrador. Registrar versión, dispositivo, semilla, pasos y resultado. Ante un fallo, reproducirlo, corregirlo y repetir la prueba afectada antes de dar la entrega por revisada.

| Prueba | Criterio de aceptación |
| --- | --- |
| Cruces | Cinco, ocho u once por misión o tramo. El escuadrón sigue en marcha durante la pregunta. Tocar el portal o enviar una respuesta escrita registra un intento inmediato. Conduciendo, la decisión se registra al cruzar. |
| Tiempo y corrección | Los relojes se detienen al ocultar la página. Un error confirmado ocupa toda la pantalla y detiene la carrera 4 segundos antes de reanudarla. Comprobar el resultado, la operación, el caso comparativo y que un acierto o una respuesta en blanco sigue la marcha habitual. |
| Conducción | El indicador de peligro coincide con la colisión, los escombros y coches se pueden esquivar y cada impacto se aplica una sola vez. |
| Batalla | El aviso rojo se conserva hasta que empieza el combate, incluidos el cruce y el rescate. La calzada muestra la formación y el contador enemigo desde el arranque de la batalla. Verificar el recuento inicial, las bajas graduales al contacto, la derrota y el siguiente aviso en 3D y en vista simplificada. Incluir un jefe en Misión, otro en Sin fin y la reanudación de un combate antiguo pendiente. |
| Puntuación | Comprobar un acierto, un pod de calle, una patrulla y un jefe. En Sin fin, el siguiente tramo conserva el total y reinicia el avance del tramo. Al reanudar, el dial recupera la cifra sin volver a celebrar. |
| Persistencia | Recargar al elegir un portal, abrir un pod y terminar una batalla conserva el conteo coherente. Reanudar desde otro dispositivo nunca suma un premio dos veces. El modo Administrador no altera el perfil real. |
| Parejas | Cualquier asociación matemáticamente válida encaja aunque haya productos duplicados. Las jugadas fallidas conservan su categoría de emparejamiento. |
