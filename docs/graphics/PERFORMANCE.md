# Coste del render

Chromium 156.0.8078.79, Linux, WebGL 2 sobre ANGLE/Vulkan SwiftShader, entorno de cuatro CPU virtuales. No hay teléfono conectado. Escena C con 145 soldados y 110 máquinas, viewport 390 × 844 y canvas CSS 366 × 557. El DPR se fijó en 1 para comparar tratamientos a densidad inicial común. En Baja, Media y Alta se aplica después el factor de formación densa. ULTRA se midió a DPR 1 y se capturó aparte a DPR 3 en la escena B.

Se esperan los modelos y cuatro fotogramas de calentamiento. Se registran 20 pasos con la misma distancia por paso en requestAnimationFrame y performance.now. Cada muestra incluye una lectura síncrona de un píxel. La duración suma esos intervalos de trabajo, sin la espera entre callbacks. La mediana y el percentil 95 incluyen el coste de sincronización. No separan tiempo CPU y GPU. La medición directa de la escena excluye la interfaz y el ajuste por FPS.

| Prueba | Búfer | Duración | Mediana | P95 |
|---|---:|---:|---:|---:|
| [D-atlas](../design/captures/cinematic-v2/03-road/D-atlas.json) | 366 × 557 | 5.12 s | 261.6 ms | 281.0 ms |
| [D-mirror](../design/captures/cinematic-v2/03-road/D-mirror.json) | 366 × 557 | 7.64 s | 385.1 ms | 424.7 ms |
| [C-low](../design/captures/cinematic-v2/10-performance/C-low.json) | 322 × 490 | 19.43 s | 934.9 ms | 1206.0 ms |
| [C-medium](../design/captures/cinematic-v2/10-performance/C-medium.json) | 322 × 490 | 22.05 s | 1092.1 ms | 1206.3 ms |
| [C-high](../design/captures/cinematic-v2/10-performance/C-high.json) | 322 × 490 | 20.20 s | 989.4 ms | 1254.7 ms |
| [C-ultra](../design/captures/cinematic-v2/10-performance/C-ultra.json) | 366 × 557 | 17.26 s | 816.8 ms | 1042.8 ms |

D mide ambas técnicas en la calle vacía durante la fase de asfalto. El espejo costó un 47 % más en la mediana. Se deja el atlas en los tres perfiles móviles. Baja desactiva el halo y conserva una unidad de máximo detalle por bando. Media conserva tres y Alta siete. En ULTRA hay ocho, espejo planar, sombras y nitidez sin reducción de resolución por densidad. Los demás actores usan instancias con poses compartidas. Las tomas y datos de cada perfil se conservan en [10-performance](../design/captures/cinematic-v2/10-performance).

La prueba masiva en software queda lejos de los objetivos de 33,3 y 16,7 ms. No acredita rendimiento de Android. Falta medir en Moto G73 5G o equivalente con GPU física, sin lectura síncrona, incluida la estabilización térmica y la presión de memoria al alternar perfiles. No se recomienda seleccionar ULTRA en un móvil de gama media sin esa medición.
