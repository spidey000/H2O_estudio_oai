# Carrera de refuerzos

**Ruta** [Matemáticas → Carrera de refuerzos](https://h2oestudiooai.vercel.app/#/matematicas/escudron)

**Entrada de una tabla** `#/matematicas/escudron?tabla=6`

**Referencia visual** [Cruce matemático](../references/18-carrera-refuerzos.png)

**Diseño del juego** [Plan de multiplicaciones](../../H2O_STUDIO_JUEGOS_MULTIPLICACIONES.md)

La cabecera común y el progreso de los cruces preceden a la ciudad. Se dirige el escuadrón con un deslizamiento, un control continuo o las flechas del teclado. Los dos portales son botones activables por toque y teclado. La cámara elevada y retrasada sigue al escuadrón en una escena Babylon.js sobre WebGL 2 y permite anticipar el siguiente cruce en tramos sin combate. La avenida tiene seis carriles y el movimiento lateral conserva posiciones intermedias. Los obstáculos móviles usan la posición de la formación y el ancho efectivo del objeto. Los números de las puertas se proyectan desde las posiciones 3D al lienzo. Elegir un portal hace que la formación cruce físicamente la puerta antes de aplicar el resultado. Las preguntas, los contadores, los avisos y los resultados son contenido de interfaz.

En pantallas bajas, los botones se separan hacia los lados para que las respuestas de hasta tres cifras y sus áreas táctiles queden diferenciadas.

El gesto vertical sobre la escena desplaza la página antes de iniciar la carrera y al terminarla. Esto permite alcanzar la configuración, el inicio y el resumen desde la propia escena. La derrota usa el mismo panel de resultado con el encabezado rojo «Misión fallida», el cruce donde cayó el escuadrón, el recuento final y el botón «Reintentar misión».

Cada cruce tiene una operación y dos resultados. El acierto abre un grupo de pods que suma el producto en armaduras. Un error conserva el escuadrón y muestra la solución. El nivel Inicial muestra apoyo de grupos con tiempo libre. Las partidas nuevas tienen 7, 8 o 9 cruces, 7, 15 o 18 trampas y 3, 4 o 4 batallas, respectivamente. Los tramos entre obstáculos son más cortos e incluyen más escombros. Las partidas guardadas se reanudan con la distribución de su versión. Las fuerzas enemigas parten de la semilla y se refuerzan si les espera un escuadrón numeroso. El desvío de rescate da una oportunidad si el paso directo resulta insuficiente.

Los pods de calle y de portal abren las compuertas mientras el escuadrón avanza. Las armaduras salen en grupos y corren hasta ocupar plazas estables en la formación. El indicador «en camino» muestra los refuerzos que todavía no se han sumado al contador visible. El premio y su registro nacen del evento confirmado del juego.

El escuadrón avanza durante la corrección, el desvío y el combate. Inicial y Experto se detienen al mostrar la multiplicación. En Avanzado los portales se acercan durante cinco segundos. Tocar el número apunta hacia su portal y el desplazamiento lateral permite cambiar la elección hasta la línea de cruce. Pasar por el centro se registra como «Cruce sin portal». J.A.R.V.I.S. toma el desvío de rescate si faltan armaduras. Los obstáculos, pods y portales conservan su posición en la calle después de activar su efecto y salen de escena detrás de la cámara.

El arrastre continúa al pasar de un tramo de conducción a la aproximación al portal. Cuando aparece la multiplicación, se puede tocar una respuesta o elegirla con un deslizamiento lateral iniciado durante la pregunta. Un gesto vertical desplaza la página y deja pendiente la respuesta.

En los cruces cronometrados, el límite se comprueba en el instante de elegir. Abrir el menú o Ajustes pausa el reloj. Al volver al mismo cruce se muestra el tiempo que quedaba.

Cada formación lleva su total encima, con cian para las armaduras aliadas y rojo para los drones. El marcador enemigo se ve desde la aproximación. Cuando hay refuerzos o bajas aparecen cifras flotantes, con un halo y chispas en la calzada. Durante el combate bajan ambos totales conforme salen las unidades de sus formaciones. Las armaduras aliadas tienen placas rojas y doradas con reactor cian. Los drones tienen placas metálicas, casco de puntas cortas y luces rojas.

En Babylon.js, el núcleo ocupa un punto fijo de la calle durante el combate final. Con la misión cumplida, permanece en ese punto con su luz apagada, incluso al volver a abrir el último resultado.

La semilla y las decisiones guardadas permiten reconstruir la partida en otro dispositivo. El modo Administrador usa una partida de prueba. Los fallos de conducción y el tiempo agotado quedan en el estado del juego. Las respuestas elegidas aparecen en Mi progreso como selección de portales.

Al reanudar un combate, los dos contadores parten del instante guardado y las cifras flotantes avisan de las bajas que ocurren desde ese momento. Las bajas aliadas y enemigas se muestran a lados opuestos cuando las formaciones se encuentran.

La calzada alterna cinco carrocerías de Kenney con óxido y daños. Las pilas de vehículos y piezas sueltas están junto a la acera, fuera del recorrido de colisión. Los pods usan el cofre animado de Sci-Fi Essentials Kit. Iron Man usa la armadura articulada aportada al proyecto y su variante gris aparece en las patrullas junto a EyeDrone, QuadShell y Trilobite. Las armaduras usan animaciones de la Universal Animation Library y los tres drones usan sus clips del kit Sci-Fi. En dispositivos sin WebGL 2, el juego ofrece una vista simplificada y la identifica en pantalla. [Créditos de recursos](../../../public/assets/runner/CREDITS.md)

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
