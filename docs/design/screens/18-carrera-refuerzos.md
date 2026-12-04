# Carrera de refuerzos

**Ruta** [Matemáticas → Carrera de refuerzos](https://h2oestudiooai.vercel.app/#/matematicas/escudron)

**Entrada de una tabla** `#/matematicas/escudron?tabla=6`

**Referencia visual** [Cruce matemático](../references/18-carrera-refuerzos.png)

**Diseño del juego** [Plan de multiplicaciones](../../H2O_STUDIO_JUEGOS_MULTIPLICACIONES.md)

La cabecera común y el progreso de los cruces preceden a la ciudad. Los botones de carril y el desplazamiento sobre el escenario controlan el escuadrón. Los dos portales son botones activables por toque y teclado. La cámara elevada sigue al escuadrón en una escena WebGL 2 con geometría, iluminación y profundidad. Los números de las puertas se proyectan desde las posiciones 3D al lienzo. Elegir un portal hace que la formación cruce físicamente la puerta antes de aplicar el resultado. Las preguntas, los contadores, los avisos y los resultados son contenido de interfaz.

Cada cruce tiene una operación y dos resultados. El acierto abre un grupo de pods que suma el producto en armaduras. Un error conserva el escuadrón y muestra la solución. El nivel Inicial muestra apoyo de grupos con tiempo libre. El nivel Experto tiene cinco cruces. Las fuerzas enemigas se fijan al generar el recorrido y el desvío de rescate da una oportunidad si el paso directo resulta insuficiente.

Los pods de calle y de portal abren las compuertas mientras el escuadrón avanza. Las armaduras salen en grupos y corren hasta ocupar plazas estables en la formación. El indicador «en camino» muestra los refuerzos que todavía no se han sumado al contador visible. El premio y su registro nacen del evento confirmado del juego.

El escuadrón avanza durante la corrección, el desvío y el combate. En partida, solo se detiene al mostrar la multiplicación. J.A.R.V.I.S. toma el desvío de rescate si faltan armaduras. Los obstáculos, pods y portales conservan su posición en la calle después de activar su efecto y salen de escena detrás de la cámara.

Cada formación lleva su total encima, con cian para las armaduras aliadas y rojo para los drones. El marcador enemigo se ve desde la aproximación. Cuando hay refuerzos o bajas aparecen cifras flotantes, con un halo y chispas en la calzada. Durante el combate bajan ambos totales conforme salen las unidades de sus formaciones. Las armaduras aliadas tienen placas rojas y doradas con reactor cian. Los drones tienen placas metálicas, casco de puntas cortas y luces rojas.

La semilla y las decisiones guardadas permiten reconstruir la partida en otro dispositivo. El modo Administrador usa una partida de prueba. Los fallos de conducción y el tiempo agotado quedan en el estado del juego. Las respuestas elegidas aparecen en Mi progreso como selección de portales.

Las construcciones bajas y el vehículo cargan modelos de Kenney. Los rascacielos, las armaduras y los obstáculos restantes usan geometría propia. En dispositivos sin WebGL 2, el juego ofrece una vista simplificada y la identifica en pantalla. [Créditos de recursos](../../../public/assets/runner/CREDITS.md)

[Captura histórica de la primera versión](../captures/deploy-545f9d7/18-carrera-refuerzos.jpg) a 390 px con datos de prueba.

[Captura del cruce 3D en producción](../captures/deploy-6e9bb46/18-cruce-3d.jpg) y [captura del final de la patrulla](../captures/deploy-20e1564/18-batalla-3d.jpg) a 390 px con datos de prueba.

[Captura de la batalla durante la carrera continua](../captures/deploy-a77dc22/18-batalla-continua.jpg) a 390 px con datos de prueba.

[Pods al abrirse](../captures/deploy-87b2014/18-pods-apertura.jpg) y [refuerzos incorporándose](../captures/deploy-87b2014/18-refuerzos-incorporacion.jpg) en producción a 390 px con datos de prueba.

[Portales con la cámara elevada](../captures/deploy-5b962fb/18-portales-camara-elevada.jpg) y [combate con contadores y cifras de bajas](../captures/deploy-5b962fb/18-combate-marcadores.jpg) en producción a 390 px con datos de prueba.

La [variante Unity](../../../unity/CarreraDeRefuerzos/README.md) reutiliza esta dirección visual con una avenida de seis carriles y dirección continua. Su cámara, ciudad 3D y lógica de partida se construyen en Unity. Conserva los dos portales por cruce, las cápsulas en movimiento, los totales sobre cada formación y las bajas animadas. La verificación en el navegador de una compilación real está pendiente de la activación del Editor.

La variante usa el Iron Man aportado, con texturas y articulaciones de carrera adaptadas a Unity. El Ultrón aportado se reserva para pruebas locales mientras se confirma su licencia de publicación. La compilación pública conserva el dron de H2O en ese papel. [Modelos y publicación WebGL](../../../unity/CarreraDeRefuerzos/README.md)
