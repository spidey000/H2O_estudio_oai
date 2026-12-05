# Carrera de refuerzos

**Ruta** [Matemáticas → Carrera de refuerzos](https://h2oestudiooai.vercel.app/#/matematicas/escudron)

**Entrada de una tabla** `#/matematicas/escudron?tabla=6`

**Referencia visual** [Cruce matemático](../references/18-carrera-refuerzos.png)

**Diseño del juego** [Plan de multiplicaciones](../../H2O_STUDIO_JUEGOS_MULTIPLICACIONES.md)

La cabecera común y el progreso de los cruces preceden a la ciudad. Se dirige el escuadrón con un deslizamiento, un control continuo o las flechas del teclado. Los dos portales son botones activables por toque y teclado. La cámara elevada y retrasada sigue al escuadrón en una escena Babylon.js sobre WebGL 2 y permite anticipar el siguiente cruce en tramos sin combate. La avenida tiene seis carriles y el movimiento lateral conserva posiciones intermedias. Los obstáculos móviles usan la posición de la formación y el ancho efectivo del objeto. Los números de las puertas se proyectan desde las posiciones 3D al lienzo. Elegir un portal hace que la formación cruce físicamente la puerta antes de aplicar el resultado. Las preguntas, los contadores, los avisos y los resultados son contenido de interfaz.

En pantallas bajas, los botones se separan hacia los lados para que las respuestas de hasta tres cifras y sus áreas táctiles queden diferenciadas.

Con hasta nueve soldados, la cámara centra la calzada y encuadra sus seis carriles a la altura de la formación. Se aleja a medida que llegan refuerzos y deja de cambiar a partir de 42 soldados. La transición se suaviza y el acercamiento se adapta al ancho de cada pantalla.

El gesto vertical sobre la escena desplaza la página antes de iniciar la carrera y al terminarla. Esto permite alcanzar la configuración, el inicio y el resumen desde la propia escena. La derrota usa el mismo panel de resultado con el encabezado rojo «Misión fallida», el cruce donde cayó el escuadrón, el recuento final y el botón «Reintentar misión».

Las partidas nuevas tienen 5, 8 y 11 cruces. Los cinco retos combinan resultado directo, factor desaparecido, fabricación, comparación de productos y escudo de Ultrón. Inicial ofrece fichas para contar las armaduras por cápsula. En Avanzado se escribe el valor que falta con el teclado numérico integrado o físico. En la comparación se muestran las dos multiplicaciones para escribir el producto mayor. El número se puede enviar antes del cruce. Si queda un número escrito, se comprueba al llegar. Un campo vacío se registra como tiempo agotado. El fallo matemático resta armaduras según el nivel y la comparación entrega el producto de la operación elegida si se escribe un producto válido.

El escuadrón avanza durante la pregunta, la corrección, el desvío y el combate. En Inicial y Experto, tocar el resultado orienta al grupo y el arrastre permite cambiar de lado hasta la línea de cruce. Pasar por el centro cuenta como cruce sin portal. En Avanzado, las opciones numéricas se ocultan también en los portales lejanos. J.A.R.V.I.S. toma el desvío de rescate si faltan armaduras. Los obstáculos, pods y portales permanecen en la calle hasta dejar el encuadre.

En las bifurcaciones, los dos rótulos indican qué multiplicación espera al final de cada ruta. Se puede tocar un rótulo o deslizar el escuadrón hacia su lado. La posición al atravesar la bifurcación fija el tramo siguiente. En el cruce del socavón, la calle lateral ofrece un recorrido más corto. La ruta de salto lleva a una multiplicación de mayor producto y encadena parejas de coches en carriles alternos. Los propulsores de los pies se encienden al despegar y las filas aterrizan antes del siguiente obstáculo. La ruta elegida forma parte del recorrido guardado.

El control inferior usa el reactor luminoso de Iron Man como asa. Mantiene el gesto táctil y las flechas de teclado. La iluminación diurna y las fachadas azules y violetas dan más contraste a los efectos cian, dorados y rojos. Aliados y enemigos usan el 50% de la escala anterior. Las partidas nuevas intercalan más coches, escombros y trampas antes de los cruces.

En los cruces nuevos, la cuenta atrás dura cinco segundos por defecto. En Ajustes → Carrera de refuerzos, «Segundos por cruce» permite elegir de 1 a 30 segundos, por separado para Inicial, Avanzado y Experto. La duración se fija al empezar una partida. Abrir el menú o Ajustes pausa la simulación. Al reanudar se recuperan el punto del cruce, las reglas y la respuesta escrita de la partida guardada.

Cada formación lleva su total encima, con cian para las armaduras aliadas y rojo para los drones. El marcador enemigo se ve desde la aproximación. Cada acierto contra Ultrón desactiva una capa del escudo. Las capas restantes modifican las bajas aliadas del combate final. Cuando hay refuerzos o bajas aparecen cifras flotantes, con un halo y chispas en la calzada. Durante el combate bajan ambos totales conforme salen las unidades de sus formaciones. Las armaduras aliadas tienen placas rojas y doradas con reactor cian. Los drones tienen placas metálicas, casco de puntas cortas y luces rojas.

En Babylon.js, el núcleo ocupa un punto fijo de la calle durante el combate final. Con la misión cumplida, permanece en ese punto con su luz apagada, incluso al volver a abrir el último resultado.

La semilla y las decisiones guardadas permiten reconstruir la partida en otro dispositivo. El modo Administrador usa una partida de prueba. Los fallos de conducción y el tiempo agotado quedan en el estado del juego. Las respuestas elegidas aparecen en Mi progreso como selección de portales.

Al reanudar un combate, los dos contadores parten del instante guardado y las cifras flotantes avisan de las bajas que ocurren desde ese momento. Las bajas aliadas y enemigas se muestran a lados opuestos cuando las formaciones se encuentran.

La calzada alterna cinco carrocerías de Kenney con óxido y daños. Las pilas de vehículos y piezas sueltas están junto a la acera, fuera del recorrido de colisión. Los pods usan el cofre animado de Sci-Fi Essentials Kit. Iron Man usa la armadura articulada aportada al proyecto y su variante gris aparece en las patrullas junto a EyeDrone, QuadShell y Trilobite. Las armaduras usan animaciones de la Universal Animation Library y los tres drones usan sus clips del kit Sci-Fi. En dispositivos sin WebGL 2, el juego ofrece una vista simplificada y la identifica en pantalla. [Créditos de recursos](../../../public/assets/runner/CREDITS.md)

Los efectos distinguen avisos de la calzada, colisiones, apertura de pods, incorporación de refuerzos, cruces, respuestas, impactos de combate y resultados. J.A.R.V.I.S. celebra cada tipo de acierto y el piloto anuncia el combate. Los efectos bajan de volumen durante la voz y el audio se detiene al abrir Ajustes, cambiar de pestaña o salir de la carrera. En Ajustes → Carrera de refuerzos se controlan las dos pistas por separado. [Créditos de audio](../../../public/assets/runner/CREDITS.md#audio)

[Captura histórica de la primera versión](../captures/deploy-545f9d7/18-carrera-refuerzos.jpg) a 390 px con datos de prueba.

[Captura del cruce 3D en producción](../captures/deploy-6e9bb46/18-cruce-3d.jpg) y [captura del final de la patrulla](../captures/deploy-20e1564/18-batalla-3d.jpg) a 390 px con datos de prueba.

[Captura de la batalla durante la carrera continua](../captures/deploy-a77dc22/18-batalla-continua.jpg) a 390 px con datos de prueba.

[Pods al abrirse](../captures/deploy-87b2014/18-pods-apertura.jpg) y [refuerzos incorporándose](../captures/deploy-87b2014/18-refuerzos-incorporacion.jpg) en producción a 390 px con datos de prueba.

[Portales con la cámara elevada](../captures/deploy-5b962fb/18-portales-camara-elevada.jpg) y [combate con contadores y cifras de bajas](../captures/deploy-5b962fb/18-combate-marcadores.jpg) en producción a 390 px con datos de prueba.

Los halos usan `GlowLayer`, los impactos y refuerzos usan partículas de Babylon.js y el aviso en la calzada usa sus cajas de colisión. La evaluación del cruce y del impacto conserva un registro determinista para poder reanudarlo. La versión de ronda diferencia las partidas antiguas de las nuevas sin cambiar los identificadores de respuestas.

Capturas de Babylon.js en producción a 390 × 844 px, con un perfil de prueba. [Portales de multiplicación](../captures/deploy-7a66210/18-babylon-portales.jpg) · [Refuerzos](../captures/deploy-7a66210/18-babylon-refuerzos.jpg) · [Combate](../captures/deploy-7a66210/18-babylon-combate.jpg)

Encuadre ampliado en producción a 390 × 844 px, con un perfil de prueba. [Dos cruces a la vista](../captures/deploy-8c5734b/18-camara-ampliada.jpg) · [Multiplicación y portales activos](../captures/deploy-8c5734b/18-cruce-ampliado.jpg)

Verificación del arrastre continuo en producción a 390 × 844 px, con datos aislados en modo Administrador. [Aproximación](../captures/deploy-cab2a56/18-aproximacion.jpg) · [Pods](../captures/deploy-cab2a56/18-pods.jpg) · [Combate](../captures/deploy-cab2a56/18-combate.jpg) · [Resumen](../captures/deploy-cab2a56/18-resultado.jpg)

Verificación del núcleo final en producción a 390 × 844 px, con datos aislados en modo Administrador. [Núcleo activo](../captures/deploy-2c514b6/18-nucleo-activo.jpg) · [Núcleo apagado y resumen completo](../captures/deploy-2c514b6/18-nucleo-apagado.jpg)

Verificación de gestos en producción, con datos aislados en modo Administrador. [Pregunta pendiente tras un gesto vertical a 390 × 844 px](../captures/deploy-e106caf/18-portales-tras-desplazar.jpg) · [Desplazamiento a 320 × 400 px](../captures/deploy-e106caf/18-portales-pantalla-baja.jpg) · [Resultado completo](../captures/deploy-e106caf/18-resultado.jpg)

Verificación de reanudación en producción a 390 × 844 px, con datos aislados en modo Administrador. [Contadores y bajas nuevas tras retomar el combate](../captures/deploy-992deb2/18-combate-reanudado.jpg) · [Resultado completo](../captures/deploy-992deb2/18-resultado.jpg)

Verificación del reloj en producción, con datos aislados en modo Administrador. [Tiempo restante al reanudar a 320 × 620 px](../captures/deploy-a0efa92/18-temporizador-reanudado.jpg) · [Resultado de la carrera completa a 390 × 844 px](../captures/deploy-a0efa92/18-resultado.jpg)

Verificación en pantallas bajas con los portales de 100 y 90. [Vertical a 320 × 400 px](../captures/deploy-e93770b/18-portales-vertical.jpg) · [Horizontal a 844 × 390 px](../captures/deploy-e93770b/18-portales-horizontal.jpg) · [Resultado de la carrera completa](../captures/deploy-e93770b/18-resultado.jpg)

Verificación del desplazamiento táctil en producción, con datos aislados en modo Administrador. [Inicio a 320 × 400 px](../captures/deploy-f650b48/18-inicio-desplazado.jpg) · [Resumen a 390 × 844 px](../captures/deploy-f650b48/18-resumen-desplazado.jpg) · [Resultado en página completa](../captures/deploy-f650b48/18-resultado.jpg)

Verificación en producción a 390 × 844 px, con datos aislados en modo Administrador. [Transporte de rescate Stark](../captures/deploy-6bfb3e1/18-transporte-stark.jpg) · [Multiplicación con el escuadrón en marcha](../captures/deploy-6bfb3e1/18-portales-en-marcha.jpg) · [Derrota y reintento](../captures/deploy-6bfb3e1/18-mision-fallida.jpg)

Verificación de los nuevos modelos en producción a 390 × 844 px. [Vehículos oxidados](../captures/deploy-75362d4/18-vehiculos-oxidados.jpg) · [Pods Sci-Fi y refuerzos](../captures/deploy-75362d4/18-pods-scifi.jpg) · [Patrulla mixta en combate](../captures/deploy-75362d4/18-patrulla-mixta.jpg)

Verificación de los cruces continuos en producción a 390 × 844 px. [Control reactor y coches](../captures/deploy-321a1f5/18-control-reactor.jpg) · [Fabricación Stark](../captures/deploy-321a1f5/18-fabricacion-stark.jpg) · [Factor desaparecido](../captures/deploy-321a1f5/18-factor-desaparecido.jpg) · [Superioridad numérica](../captures/deploy-321a1f5/18-superioridad-numerica.jpg) · [Escudo de Ultrón](../captures/deploy-321a1f5/18-escudo-ultron.jpg)

Verificación de cámara y audio en producción a 390 × 844 px, con datos aislados en modo Administrador. [Ocho soldados](../captures/deploy-5832aea/18-escuadron-pequeno.jpg) · [38 soldados tras los refuerzos](../captures/deploy-5832aea/18-refuerzos.jpg) · [Combate con 60 soldados y 55 drones](../captures/deploy-5832aea/18-batalla-voz.jpg) · [Controles de efectos y voces](../captures/deploy-5832aea/18-ajustes-audio.jpg)

Verificación de la respuesta escrita en producción con datos aislados. [Teclado y cuenta atrás a 390 × 844 px](../captures/deploy-1fb170c/18-respuesta-escrita.jpg) · [Teclado a 320 × 620 px](../captures/deploy-1fb170c/18-respuesta-escrita-estrecha.jpg) · [Tiempos de prueba independientes](../captures/deploy-1fb170c/18-ajustes-tiempos.jpg)

Verificación en producción con un punto de control de prueba en modo Administrador. [Elección de multiplicación y ruta](../captures/deploy-85b567b/18-bifurcacion-salto.jpg) · [Salto y coches alternos a 390 × 844 px](../captures/deploy-85b567b/18-salto-socavon.jpg) · [Salto a 320 × 620 px](../captures/deploy-85b567b/18-salto-socavon-estrecho.jpg)
