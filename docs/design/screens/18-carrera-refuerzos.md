# Carrera de refuerzos

**Ruta** [Matemáticas → Carrera de refuerzos](https://h2oestudiooai.vercel.app/#/matematicas/escudron)

**Entrada de una tabla** `#/matematicas/escudron?tabla=6`

**Referencia visual** [Cruce matemático](../references/18-carrera-refuerzos.png)

**Diseño del juego** [Plan de multiplicaciones](../../H2O_STUDIO_JUEGOS_MULTIPLICACIONES.md)

La cabecera común y el contador de soldados preceden a la ciudad. Los botones de carril y el desplazamiento sobre el escenario controlan el escuadrón. Los dos portales son botones activables por toque y teclado. El lienzo representa la avenida, las armaduras, los objetos y las batallas. Las preguntas, el contador, los avisos y los resultados son contenido de interfaz.

Cada cruce tiene una operación y dos resultados. El acierto abre un grupo de pods que suma el producto en armaduras. Un error conserva el escuadrón y muestra la solución. El nivel Inicial muestra apoyo de grupos con tiempo libre. El nivel Experto tiene cinco cruces. Las fuerzas enemigas se fijan al generar el recorrido y el desvío de rescate da una oportunidad si el paso directo resulta insuficiente.

La semilla y las decisiones guardadas permiten reconstruir la partida en otro dispositivo. El modo Administrador usa una partida de prueba. Los fallos de conducción y el tiempo agotado quedan en el estado del juego. Las respuestas elegidas aparecen en Mi progreso como selección de portales.

Los rascacielos y el vehículo incorporan recursos adaptados de Kenney. El fondo de la calle es una ilustración propia para H2O. [Créditos de recursos](../../../public/assets/runner/CREDITS.md)

[Captura del cruce en producción](../captures/deploy-545f9d7/18-carrera-refuerzos.jpg) a 390 px con datos de prueba.
