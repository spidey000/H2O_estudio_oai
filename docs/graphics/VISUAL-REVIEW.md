# Revisión visual

## Combate final a 390 px

| Base 767c85e | Versión nueva en Media | ULTRA, captura nativa de 1170 px |
|---|---|---|
| ![Antes](../design/captures/cinematic-v2/00-baseline/combate.png) | ![Media](../design/captures/cinematic-v2/09-final/B-390-medium-1.png) | ![ULTRA](../design/captures/cinematic-v2/09-final/B-390-ultra-3.png) |

La referencia conceptual de la conversación tiene un encuadre más ancho que el teléfono de 390 × 844. Su dial muestra 865 puntos, 87 aliados y 66 drones en el cruce 5/5, con escudo del 20 % y mínimo de 84. La reproducción usa esos mismos datos, incluidos los soldados que caben en cada fila. La maqueta representa menos siluetas de drones que su contador. El juego conserva todas las unidades, por lo que la formación se ve más densa. El archivo conceptual no llegó como recurso descargable del proyecto. La primera columna es el juego anterior.

## Comparaciones

| Escena | Diferencia y causa | Ajuste y evidencia | Coste y decisión |
|---|---|---|---|
| D, Media | La repetición de dos texturas y escombros dificultaba leer la escala. | [Base](../design/captures/cinematic-v2/00-baseline/D.png) y [calle modular](../design/captures/cinematic-v2/02-city/D.png). Ocho variantes y mobiliario. | Geometría combinada por manzana. Se conserva la nueva calle. |
| D, Media | El brillo no indicaba qué se reflejaba. | [Atlas](../design/captures/cinematic-v2/03-road/D-atlas.png) frente a [espejo](../design/captures/cinematic-v2/03-road/D-mirror.png). | 262 frente a 385 ms en software. Se reserva el espejo para ULTRA. |
| D, ULTRA | Las sombras se teñían de rojo al activar el atlas de color plano. El defecto desaparecía al apagarlo. | [Ensayo rechazado](../design/captures/cinematic-v2/07-postprocessing/D-film.png) y [LUT 3D](../design/captures/cinematic-v2/07-postprocessing/D-fixed.png). | 16 KiB de datos de color. [SSAO2](../design/captures/cinematic-v2/07-postprocessing/D-fixedAO.png) apenas cambia los bordes a esta escala. Se deja opcional. |
| B, Media | Las filas de siete recortaban la retaguardia en combate. | [Antes](../design/captures/cinematic-v2/04-lighting/B.png), [original](../design/captures/cinematic-v2/06-camera/B-original.png), [próxima](../design/captures/cinematic-v2/06-camera/B-near.png) e [intermedia](../design/captures/cinematic-v2/06-camera/B-mid.png). | Se ensancha el frente y se elige la inclinación intermedia. Las pruebas anclan el estado, no la latencia táctil de un teléfono físico. |
| B, ULTRA | El azul dominaba el horizonte y el halo amarillo saturaba las lámparas. | [Primera toma integrada](../design/captures/cinematic-v2/08-hud/B-390-ultra-3.png) y [resultado](../design/captures/cinematic-v2/09-final/B-390-ultra-3.png). | Misma resolución, dos focos. Se reduce intensidad y se compensa el cielo después del mapeo tonal. |
| A, 320 | La altura fija dejaba parte del reactor fuera de pantalla. | [Recorte](../design/captures/cinematic-v2/08-hud/A-320-medium-1.png) y [corrección](../design/captures/cinematic-v2/09-final/A-320-medium-1.png). | El control acaba en 683 de 693 píxeles. La pista mantiene los dos pods. |

[Primer plano](../design/captures/cinematic-v2/09-final/E-last.png) · [Avenida](../design/captures/cinematic-v2/09-final/D-last.png) · [430 px](../design/captures/cinematic-v2/09-final/B-430-high-2.png)

En el primer plano se distinguen los polígonos del casco y las juntas. La referencia tiene árboles y oficinas más detallados, reflejos más finos y una fuente de luz por ventana. Añadir interiores con profundidad real, hojas individuales y más luces dinámicas elevaría el número de superficies y pases. El coste exacto de esas variantes no se ha medido. Se conservan las mallas aportadas, el atlas de interiores y los focos reutilizados.
