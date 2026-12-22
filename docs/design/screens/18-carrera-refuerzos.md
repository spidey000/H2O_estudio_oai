# Carrera de refuerzos

[Versión cinematográfica](../../graphics/MASTERPLAN.md) · [320 px](../captures/cinematic-v2/09-final/A-320-medium-1.png) · [390 px](../captures/cinematic-v2/09-final/A-390-medium-1.png) · [430 px](../captures/cinematic-v2/09-final/A-430-medium-1.png) · [Combate ULTRA](../captures/cinematic-v2/09-final/B-390-ultra-3.png)

Anterior avenida con WebGL 2 en [390 px](../captures/avenida-lluvia/390.png) y [320 px](../captures/avenida-lluvia/320.png). [Combate con 153 unidades](../captures/avenida-lluvia/combate.png). Capturas locales con datos aislados. [Versión anterior](../captures/avenida-nocturna/390.png).

Para repetir la vista, usar la tabla del 6 en Administrador con la semilla `12345678-1234-1234-1234-000000000022` y 24 pasos del reloj de pruebas de `check-runner-family-browser.py`. Deben verse las 12 armaduras, +3 y +10, y el aviso de 55 drones sin desplegar la patrulla antes de tiempo. El dial y la guía de conducción se dibujan fuera del búfer adaptativo.

La avenida comparte una textura de desgaste de 512 × 1024 con huellas, sombras de bordillo y rejillas. Se oculta junto con las líneas en las roturas de la calle. Las ventanas iluminadas y las zonas de sombra se generan una sola vez. De la geometría fija de cada manzana solo las luminarias participan en el pase de brillo.

[Combate anterior](../captures/deploy-d2b3c64/18-combate-cuerpo-a-cuerpo-390.jpg) · [Vista simplificada a 320 px](../captures/deploy-d2b3c64/18-combate-cuerpo-a-cuerpo-320.jpg)

**Ruta** [Matemáticas → Carrera de refuerzos](https://h2oestudiooai.vercel.app/#/matematicas/escudron)

**Entrada de una tabla** `#/matematicas/escudron?tabla=6`

**Reglas vigentes y criterios de aceptación** [Plan de multiplicaciones](../../H2O_STUDIO_JUEGOS_MULTIPLICACIONES.md)

La cabecera común y el progreso de los cruces preceden a la ciudad. Se dirige el escuadrón con un deslizamiento, un control continuo o las flechas del teclado. Los dos portales son botones activables por toque y teclado. La cámara elevada y retrasada sigue al escuadrón en Babylon.js sobre WebGL 2. La avenida tiene seis carriles y el movimiento lateral conserva posiciones intermedias. Tocar un portal o enviar una respuesta registra inmediatamente su tiempo. La corrección entra con una transición breve. Cuando se elige conduciendo, el resultado se registra al llegar a la línea del cruce. Las preguntas, los contadores, los avisos y los resultados son contenido de interfaz.

En pantallas bajas, los botones se separan hacia los lados para que las respuestas de hasta tres cifras y sus áreas táctiles queden diferenciadas.

Con hasta nueve soldados, la cámara centra la calzada y encuadra sus seis carriles a la altura de la formación. Se aleja a medida que llegan refuerzos y deja de cambiar a partir de 42 soldados. La transición se suaviza y el acercamiento se adapta al ancho de cada pantalla.

El gesto vertical sobre la escena desplaza la página antes de iniciar la carrera y al terminarla. Esto permite alcanzar la configuración, el inicio y el resumen desde la propia escena. La derrota usa el mismo panel de resultado con el encabezado rojo «Misión fallida», el cruce donde cayó el escuadrón, el recuento final y el botón «Reintentar misión».

Las partidas nuevas tienen 5, 8 y 11 cruces. Los cinco retos combinan resultado directo, factor desaparecido, fabricación, comparación de productos y escudo de Ultrón. Inicial ofrece fichas para contar las armaduras por cápsula. En Avanzado se escribe el valor que falta con el teclado numérico integrado o físico. En la comparación se muestran las dos multiplicaciones para escribir el producto mayor. El número se puede enviar antes del cruce. Si queda un número escrito, se comprueba al llegar. Un campo vacío se registra como tiempo agotado. El fallo matemático resta armaduras según el nivel y la comparación entrega el producto de la operación elegida si se escribe un producto válido.

El escuadrón avanza durante la pregunta, el desvío y el combate. Al confirmar una respuesta incorrecta, la carrera se detiene diez segundos y un diálogo ocupa toda la pantalla. Muestra el valor correcto y la operación resuelta. En una comparación muestra las dos multiplicaciones. La cuenta atrás reanuda la marcha automáticamente. El temporizador espera si se oculta la página. Los aciertos, los cruces sin portal y el tiempo agotado siguen su curso habitual. En Inicial y Experto, tocar el resultado orienta al grupo y el arrastre permite cambiar de lado hasta la línea de cruce. Pasar por el centro cuenta como cruce sin portal. En Avanzado, las opciones numéricas se ocultan también en los portales lejanos. J.A.R.V.I.S. toma el desvío de rescate si faltan armaduras. Los obstáculos, pods y portales permanecen en la calle hasta dejar el encuadre.

En las bifurcaciones, los dos rótulos indican qué multiplicación espera al final de cada ruta. Se puede tocar un rótulo o deslizar el escuadrón hacia su lado. La posición al atravesar la bifurcación fija el tramo siguiente. En el cruce del socavón, la calle lateral ofrece un recorrido más corto. La ruta de salto lleva a una multiplicación de mayor producto y encadena roturas de la calzada, cierres de obra y escombros. Los propulsores de los pies se encienden al despegar y las filas aterrizan antes del siguiente obstáculo. La ruta elegida forma parte del recorrido guardado.

Los pods de carretera y de rescate muestran encima la cantidad exacta que entregan. La calzada ofrece un pod seguro de +3 y un paso entre dos cierres de obra para recoger +10. El marcador superior indica en rojo cuántos drones tendrá la próxima batalla. La patrulla aparece en la calzada y muestra su contador sobre la formación al comenzar el combate. Los convoyes cambian de carril y las marcas ámbar anuncian la zona peligrosa. La incorporación de armaduras solapa su animación con la aproximación de la patrulla. Las batallas, incluida la de Ultrón, se resuelven al entrar en contacto las dos formaciones. Los aciertos contra Ultrón desactivan capas del escudo.

La configuración ofrece Misión y Sin fin, con el mismo selector de nivel y el mismo tiempo por cruce. El campo «Nombre para esta partida» se deja vacío para jugar como Hugo. Un nombre escrito crea una partida de invitado, aunque diga «Hugo». Su nombre aparece en la carrera, el resumen y la clasificación familiar, y sus respuestas quedan fuera del historial de estudio. La partida conserva la identidad, las tablas, el nivel, el tiempo, la semilla y las decisiones al reanudarla con el perfil familiar.

Sin fin encadena tramos con jefes periódicos. Se conservan las armaduras que sobreviven y la velocidad aumenta hasta un límite. Los puntos se calculan a partir de las decisiones guardadas. Se conceden 100 por acierto, 25 por pod de carretera, 10 por esquivar un obstáculo, 100 por vencer una patrulla y 250 por cada jefe. Los pods de rescate entregan solo armaduras. Al perder la última armadura o pulsar «Terminar y guardar puntuación» se registra un resultado por partida. El resumen móvil reduce la altura del escenario para dejar accesible el botón de volver a jugar.

La clasificación presenta el mejor resultado de cada jugador para las tablas, el nivel, la modalidad, el tiempo y la versión de reglas seleccionados. Ordena por puntos y usa el tramo como desempate. «Intentar batir este récord» conserva la semilla y la configuración del resultado elegido. El récord objetivo y los puntos actuales se muestran durante la carrera.

El control inferior usa el reactor luminoso de Iron Man como asa. Mantiene el gesto táctil y las flechas de teclado. La avenida está en hora azul, con asfalto pizarra, luz ámbar en las aceras y cian en el equipo Stark. Aliados y enemigos usan el 50% de la escala anterior. Los recorridos nuevos alternan roturas de la avenida, carriles cerrados con conos y vallas reflectantes, escombros, convoyes y trampas. Cada aviso identifica el carril afectado. Pasar por el centro de un carril abierto permite esquivar el peligro, incluso con un escuadrón grande. Los recorridos guardados y sus récords conservan sus obstáculos originales.

En los cruces nuevos, la cuenta atrás dura cinco segundos por defecto. En Ajustes → Carrera de refuerzos, «Segundos por cruce» permite elegir de 1 a 30 segundos, por separado para Inicial, Avanzado y Experto. La duración se fija al empezar una partida. Abrir el menú o Ajustes pausa la simulación. Al reanudar se recuperan el punto del cruce, las reglas y la respuesta escrita de la partida guardada.

Cada formación lleva su total encima, con cian para las armaduras aliadas y rojo para los drones. El marcador enemigo se ve desde la aproximación. Cada acierto contra Ultrón desactiva una capa del escudo. Las capas restantes modifican las bajas aliadas del combate final. Cuando hay refuerzos o bajas aparecen cifras flotantes, con un halo y chispas en la calzada. Durante el combate bajan ambos totales conforme salen las unidades de sus formaciones. Las armaduras aliadas tienen placas rojas y doradas con reactor cian. Los drones tienen placas metálicas, casco de puntas cortas y luces rojas.

En Babylon.js, el núcleo ocupa un punto fijo de la calle durante el combate final. Con la misión cumplida, permanece en ese punto con su luz apagada, incluso al volver a abrir el último resultado.

La semilla y las decisiones guardadas permiten reconstruir la partida en otro dispositivo. El modo Administrador usa una partida de prueba. Los fallos de conducción y el tiempo agotado quedan en el estado del juego. Las respuestas elegidas aparecen en Mi progreso como selección de portales.

Al reanudar un combate, los dos contadores parten del instante guardado y las cifras flotantes avisan de las bajas que ocurren desde ese momento. Las bajas aliadas y enemigas se muestran a lados opuestos cuando las formaciones se encuentran.

La calzada alterna cinco carrocerías de Kenney con óxido y daños. Las pilas de vehículos y piezas sueltas están junto a la acera, fuera del recorrido de colisión. Los pods usan el cofre animado de Sci-Fi Essentials Kit. Iron Man usa la armadura articulada aportada al proyecto y su variante gris aparece en las patrullas junto a EyeDrone, QuadShell y Trilobite. Las armaduras usan animaciones de la Universal Animation Library y los tres drones usan sus clips del kit Sci-Fi. En dispositivos sin WebGL 2, el juego ofrece una vista simplificada y la identifica en pantalla. [Créditos de recursos](../../../public/assets/runner/CREDITS.md)

Los efectos distinguen avisos de la calzada, colisiones, apertura de pods, incorporación de refuerzos, cruces, respuestas, impactos de combate y resultados. J.A.R.V.I.S. celebra cada tipo de acierto y el piloto anuncia el combate. Los efectos bajan de volumen durante la voz y el audio se detiene al abrir Ajustes, cambiar de pestaña o salir de la carrera. En Ajustes → Carrera de refuerzos se controlan las dos pistas por separado. [Créditos de audio](../../../public/assets/runner/CREDITS.md#audio)

Los halos usan `GlowLayer`, los impactos y refuerzos usan partículas de Babylon.js y el aviso en la calzada usa sus cajas de colisión. La evaluación del cruce y del impacto conserva un registro determinista para poder reanudarlo. La versión de ronda diferencia las partidas antiguas de las nuevas sin cambiar los identificadores de respuestas.

## Iluminación y materiales de la avenida

| Elemento | Valores aplicados |
| --- | --- |
| Cielo | Hemisférica `#82BCDC`, de 0,36 a 0,31 durante la aproximación. Rebote `#425770`. Direccional `#91C8FF` a 1,14. |
| Fondo | Niebla lineal `#486F8E` entre 26 y 94 unidades. |
| Focos | Dos focos reutilizados, `#FFB46B` con reflejo `#FFE0AE`, intensidad máxima 42 y alcance 6,9 unidades. Gradientes en acera y borde de calzada. |
| Energía | Cian `#1AD9F5` y núcleo `#C7FCFF`. GlowLayer apagado en Baja, a 0,46 en Media y 0,57 en Alta con resolución de 0,32 y filtro de 12. Reflejo en el suelo mediante una textura independiente. |
| Entorno de reflexión | `stark-studio.env` RGBD de Studio Small 03, 128 px por cara, ocho niveles prefiltrados e intensidad 0,84 en la avenida. |
| Armadura roja | `#A30D18`, metalicidad 0,75, rugosidad 0,22 y barniz 1 con rugosidad 0,12 solo en las placas carmín. |
| Piezas doradas | `#D9A441` sRGB, metalicidad 1, rugosidad 0,25. |
| Juntas de grafito | `#303844`, metalicidad 0,08, rugosidad 0,72. |
| Blindados enemigos | Acero pulido con metalicidad 0,93–0,97 y rugosidad 0,16–0,20. Juntas oscuras con rugosidad 0,67. |
| Drones | EyeDrone, QuadShell y Trilobite conservan sus atlas. Metalicidad 0,90 y rugosidad 0,30 con sensores emisivos. |
| Pods | Atlas de acero con emisión cian en las juntas, metalicidad 0,75 y rugosidad de 0,26 en cantos a 0,46 en caras. |
| Portales | Bastidor `#32445B`, metalicidad 0,71 y rugosidad 0,39. Cantos `#A5BAC6`, metalicidad 0,81 y rugosidad 0,28. |
| Asfalto | Asphalt 010 y Asphalt 012, metalicidad 0, rugosidad de 0,075 a 0,90 según la humedad. Sombras de contacto para armaduras, pods y vallas. |

Los blindados aliados y enemigos concentran sus acabados en texturas de tres o cuatro texeles sobre las mallas articuladas originales. Los reflejos se desplazan por sus superficies al correr y proceden del mapa prefiltrado compartido. El pod conserva su malla, textura UV y apertura. Los dos focos cercanos se reutilizan entre farolas. El resto de farolas se apoya en gradientes, sin mapas de sombras dinámicas. Se redujeron las partículas por impacto de 34 a 24.

La comparación usa la tabla del seis, nivel Inicial, semilla `12345678-1234-1234-1234-000000000022`, mismo encuadre y 2,4 s desde el inicio. La captura en movimiento se tomó a los 3,2 s. En cada ancho se observaron 3,2 s de movimiento. Las capturas conservan la patrulla de anticipo de aquella versión. Las capturas son de Chromium con tamaños móviles emulados.

## Saltos y combates graduales

Cada rotura de la avenida tiene dos carriles cerrados en el borde de llegada. Los propulsores se activan al alcanzar el borde. El control lateral sigue disponible en el aire y la colisión se resuelve en el carril de aterrizaje. Las vallas y las señales del suelo usan ámbar.

El avance se acelera con cada cruce de la misión. La dificultad y los tramos de Sin fin también aumentan la velocidad, hasta el límite de 1,48 veces la base. Los refuerzos salen de los pods individualmente y ocupan su fila. El contador de formación suma las unidades después de incorporarse. Durante el contacto, los dos bandos pierden figuras de manera gradual y los contadores muestran los supervivientes de ese instante. El combate final comienza con el avance de las dos formaciones hacia el punto de contacto. Las partidas guardadas reproducen su trazado original.

## Materiales PBR de la avenida

En la versión anterior se reprodujo la esfera de Clear Coat del Playground de Babylon.js. La prueba aislada usó una armadura, un pod y asfalto con una cámara baja y el mismo entorno, encuadre y luces. Se compararon el oro `#FFD891` y el oro `#CFA24F` con los mismos valores de metalicidad y rugosidad. Se eligió el primero para separar mejor las placas doradas del rojo. [Demo Clear Coat](https://playground.babylonjs.com/#FEEK7G#36) · [PBR avanzado](https://doc.babylonjs.com/features/featuresDeepDive/materials/using/masterPBR/) · [Filament](https://google.github.io/filament/main/materials.html)

| Archivo o familia | Mapas y valores |
| --- | --- |
| `armor-rig.glb` | Color por vértice, textura de cuatro acabados en G/B y máscara de barniz en R. Reactor cian original. |
| `sci-pod.glb` | Atlas Color y emisión; mapa de rugosidad en G y metalicidad en B sobre las UV originales. |
| `surfaces/asphalt-010-*.webp` | Color, NormalGL a 0,43 y ORM, repetición 3×4, entorno a 0,36. Base continua. |
| `surfaces/asphalt-012-*.webp` | Color, NormalGL a 0,44 y ORM, repetición 3×4, entorno a 0,19. Superficie y borde de las roturas. |
| `surfaces/concrete-034-*.webp` | Color, NormalGL a 0,30 y ORM, repetición 1×3, entorno a 0,22. Aceras, restos y piezas de fachada. |
| `surfaces/metal-plate-02-*.webp` | Color, NormalGL a 0,36 y ORM, repetición 1×1, entorno a 0,40. Bases de barrera y restos metálicos. |

Los mapas tienen 1.024 px por lado. Color usa sRGB; normales y ORM usan espacio lineal. ORM usa R para oclusión, G para rugosidad y B para metalizado. Las marcas de carril siguen siendo geometría y los reflejos cian y ámbar sobre el suelo conservan su caída local. [Créditos y origen de los mapas](../../../public/assets/runner/CREDITS.md)

## Ajustes de cámara

Al final de Ajustes → Carrera de refuerzos, «Cámara» acepta cualquier inclinación numérica finita, incluidos decimales y valores negativos, y un zoom inicial de 80% a 120%. Conserva el valor escrito y usa su inclinación equivalente sobre la calzada para orientar la cámara en el sentido de la carrera. Los valores de serie son 27° de ajuste (24° efectivos en el encuadre 3D, con corrección gradual de hasta 3° junto al ajuste central) y 100% del encuadre que se adapta al ancho de pantalla. Un zoom inicial mayor acerca el escuadrón. La cámara ajusta la distancia a medida que crece la formación y mantiene la inclinación elegida. En la vista simplificada, la inclinación ajusta el horizonte de la perspectiva dibujada.

En ese mismo bloque, «Velocidad (%)» ajusta el ritmo de desplazamiento entre 75% y 125%. El 100% conserva el ritmo propio del nivel. «Guardar ajustes» conserva los tres valores como preferencias del perfil. Cada partida fija su velocidad al empezar, incluidos los cambios de dispositivo al reanudar. Las clasificaciones comparan carreras a la misma velocidad.

## Rendimiento con formaciones grandes

El selector Calidad 3D es local a la vista. ULTRA fija el DPR en 3 salvo el límite de área o del dispositivo y habilita el espejo y las sombras de alta resolución. Baja, Media y Alta apuntan a 30, 30 y 60 FPS con límites de densidad de píxeles de 1, 1,45 y 2. Activan formación densa con 24, 48 y 64 unidades y conservan 1, 3 y 7 figuras detalladas por bando. Las demás comparten poses y sombras por instancias. Cada 45 fotogramas se ajusta la resolución del lienzo según el coste sostenido. En formación densa se aplica además un factor de 0,88 antes del mínimo de cada perfil.

La escena usa ACES con exposición y contraste de 1,08. En `runner-finish.js`, RainFilm combina dos escalas de `surfaces/rain.webp` de 512 × 512 en coordenadas de la calle para mantener los charcos en su sitio al reciclar la geometría. Las franjas de luz reflejada se simulan en el shader. BrushedPlate filtra el relieve de rugosidad según la huella de cada píxel y añade luz de contorno.

Prueba histórica de 767c85e en Chromium con WebGL 2 y SwiftShader a 390 × 844. Al reanudar con 87 aliados y 66 drones, la mediana de 13 pasos de render con lectura síncrona de un píxel fue de 132, 180 y 212 llamadas de dibujo y de 389, 483 y 467 ms para Baja, Media y Alta. El reloj de juego estaba controlado. Para validar los objetivos de FPS hace falta repetir en Android físico con reloj real.

En Chromium con SwiftShader a 390 px, se midieron 16 fotogramas de la misma batalla de 73 armaduras contra 55 drones forzando la finalización de WebGL en cada fotograma. La mediana bajó de 780 a 452 ms. Es una comparación con renderizado por software.

## Marcador de puntuación y avance

El dial superior reúne la puntuación y el recorrido. Los puntos aparecen en el centro y el arco cian se llena al acercarse al récord familiar, cuando hay uno. Cada suma muestra el valor ganado con una onda breve y destellos. La victoria contra Ultrón usa un pulso dorado. Con movimiento reducido se conserva la cifra y se omiten la onda y los destellos.

El carril dividido marca los cruces resueltos y señala el actual. El texto indica cuántos quedan hasta la meta en Misión, o hasta el siguiente jefe en Sin fin. Cuando se resuelve el último cruce, el aviso pasa al combate final. Las cifras se toman de la partida. Al reanudar, el marcador recupera los puntos sin repetir la celebración.

## Registro de combates

La sección desplegable «Registro de combates» aparece bajo los controles tras el primer encuentro y se abre al llegar al resumen. Ordena los encuentros del más reciente al más antiguo. Muestra entrada, escudo, mínimo de aliados al contacto, bajas en el choque y supervivientes. Las bajas a distancia ya registradas se conservan en las partidas antiguas. Si se reanuda una batalla antigua con ataques pendientes, el juego pasa al choque con las armaduras que quedaban.

Combate cuerpo a cuerpo contra Ultrón. [Partida nueva en 3D a 390 px](../captures/deploy-d2b3c64/18-combate-cuerpo-a-cuerpo-390.jpg) · [Partida anterior reanudada en vista simplificada a 320 px](../captures/deploy-d2b3c64/18-combate-cuerpo-a-cuerpo-320.jpg)
