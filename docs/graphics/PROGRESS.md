# Carrera cinematográfica

Base 767c85e0d1f1897055ab5a1cc0985ae8a37eb465 en visuals/avenida-nocturna. Rama visuals/cinematic-v2. La imagen conceptual citada en el encargo no estaba adjunta.

0. Se verificaron los módulos y el paquete que importa runner-view. La escena usa dos fachadas, dos focos, contactos, un entorno RGBD prefiltrado de estudio y bandas ámbar en RainFilm. El modo denso reduce el búfer. Se guardaron A y B del mismo commit y C, D y E con tools/graphics/study.py. Siguiente paso, fijar resolución y aislar los efectos.

1. runner-quality, runner-diagnostics, runner-scene y runner-view añaden ULTRA, límites, panel y JSON. study.py confirmó 366 × 557 a DPR 1. Llegó la referencia visual de 865 puntos. Siguiente paso, generar la arquitectura y el mobiliario.
2. runner-avenue y furniture.py crean ocho variantes, ventanas, soportales y mobiliario GLB instanciado en Blender 4.3.2. La vista D confirma la continuidad de las aceras. Falta sustituir las franjas de luz.
3. RainFilm usa normales, mapa ORM, Fresnel y proyección del atlas de cada manzana o espejo recortado sin el suelo. D-atlas y D-mirror registran 20 muestras. La primera pasada resultó demasiado tenue en bordes. Siguiente paso, luz y contraste.
4. runner-lighting añade dos luces locales con temperatura configurable, doble hilera de farolas y mapa de sombra para figuras y objetos próximos. Se verificaron D y B. El cielo no coincidía con el extremo de niebla tras ACES, se igualó al color medido. Siguiente paso, mejorar las siluetas y la separación.
5. runner-world, runner-finish y runner-scene muestran una formación de combate más ancha. Se detectó el desplazamiento del último superviviente al lateral y se centró su fila. La toma E confirma metal, laca, juntas y sensor. Siguiente paso, comparar cámaras.
6. Las vistas B original, próxima e intermedia documentan ángulos de 27, 21 y 24 grados. Se adoptaron 24 grados en el ajuste de referencia y escala 1,28, sin el aumento de zoom para conservar los extremos. Se atenúa la corrección al personalizar el ángulo. Siguiente paso, tratamiento de color.
7. runner-post introduce LUT 3D, nitidez, partículas y SSAO2 opcional. Se rechazó el atlas de color 2D por artefactos rojos en las sombras. D-fixed y D-fixedAO muestran la corrección. La oclusión extra apenas se percibe y queda para diagnóstico. Siguiente paso, integrar el HUD.
8. El HUD, dial y reactor se compararon con la referencia recibida. mobile.py detectó 393 px de ancho de documento en 390 px con «Cambios pendientes». Se reajustó el espacio de la cabecera y el rótulo enemigo. Siguiente paso, repetir tres anchos.

9. Se inspeccionaron las capturas del combate a 320, 390 y 430 px. Se aumentó la nitidez de la formación de 153 unidades con factor de resolución 0,88 en lugar de 0,81. Se corrigió el recorte del control de 320 px en aproximación y se ajustó el color del horizonte después de aplicar ACES. Siguiente paso, medir el recorrido y publicar.
