"""Generate the performance table from the captured browser data."""
from pathlib import Path
import json
folder=Path('docs/design/captures/cinematic-v2')
report="""# Coste del render

Chromium 156.0.8078.79, Linux, WebGL 2 sobre ANGLE/Vulkan SwiftShader, entorno de cuatro CPU virtuales. No hay teléfono conectado. Escena C con 145 soldados y 110 máquinas, viewport 390 × 844 y canvas CSS 366 × 557. El DPR se fijó en 1 para comparar tratamientos a densidad inicial común. En Baja, Media y Alta se aplica después el factor de formación densa. ULTRA se midió a DPR 1 y se capturó aparte a DPR 3 en la escena B.

Se esperan los modelos y cuatro fotogramas de calentamiento. Se registran 20 pasos con la misma distancia por paso en requestAnimationFrame y performance.now. Cada muestra incluye una lectura síncrona de un píxel. La duración suma esos intervalos de trabajo, sin la espera entre callbacks. La mediana y el percentil 95 incluyen el coste de sincronización. No separan tiempo CPU y GPU. La medición directa de la escena excluye la interfaz y el ajuste por FPS.

| Prueba | Búfer | Duración | Mediana | P95 |
|---|---:|---:|---:|---:|
"""
for case in ['03-road/D-atlas','03-road/D-mirror']+['10-performance/C-'+name for name in ['low','medium','high','ultra']]:
    x=json.loads((folder/(case+'.json')).read_text())
    assert len(x['samples'])==20
    report+=f"| [{case.split('/')[-1]}](../design/captures/cinematic-v2/{case}.json) | {x['width']} × {x['height']} | {x['seconds']:.2f} s | {x['median']:.1f} ms | {x['p95']:.1f} ms |\n"
report+="""
D mide ambas técnicas en la calle vacía durante la fase de asfalto. El espejo costó un 47 % más en la mediana. Se deja el atlas en los tres perfiles móviles. Baja desactiva el halo y conserva una unidad de máximo detalle por bando. Media conserva tres y Alta siete. En ULTRA hay ocho, espejo planar, sombras y nitidez sin reducción de resolución por densidad. Los demás actores usan instancias con poses compartidas. Las tomas y datos de cada perfil se conservan en [10-performance](../design/captures/cinematic-v2/10-performance).

La prueba masiva en software queda lejos de los objetivos de 33,3 y 16,7 ms. No acredita rendimiento de Android. Falta medir en Moto G73 5G o equivalente con GPU física, sin lectura síncrona, incluida la estabilización térmica y la presión de memoria al alternar perfiles. No se recomienda seleccionar ULTRA en un móvil de gama media sin esa medición.
"""
Path('docs/graphics/PERFORMANCE.md').write_text(report)
