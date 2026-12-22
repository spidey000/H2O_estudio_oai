# Carrera de refuerzos · versión cinematográfica

Base de partida [767c85e](https://github.com/spidey000/H2O_estudio_oai/tree/767c85e). Prioridades de la avenida después del chaparrón, en orden de validación.

1. Reproducir la carretera A con 12 unidades, dos pods y aviso de 55 drones, y el combate B de 865 puntos con 87 aliados y 66 enemigos. Conservar los identificadores, las respuestas y la pista.
2. Aislar el coste con C (145 + 110), la calle D sin figuras y la pareja E. Estos tres casos usan el mismo motor y datos de render controlados. La prueba B reproduce eventos de una partida sintética desde el guardado.
3. Separar perfiles en runner-quality, diagnóstico en runner-diagnostics, arquitectura en runner-avenue y runner-world, superficies en runner-finish, espejo en runner-reflections, focos y sombras en runner-lighting y acabado en runner-post. La cámara y el ciclo de render permanecen en runner-scene. El navegador importa vendor/babylon-runner.js generado por scripts/build-babylon.mjs.
4. Comparar [arte](ART-DIRECTION.md), [capturas](VISUAL-REVIEW.md) y [mediciones](PERFORMANCE.md). Conservar los límites de memoria y el modo simplificado. Consultar [procedencia](ASSETS.md) y [registro de cambios](PROGRESS.md).

## Repetición local

Desde la raíz, con dependencias npm instaladas, Python con Playwright y Chromium en /usr/bin/chromium. Servir public en localhost:3127. Los scripts de captura interceptan el progreso o cargan directamente el render. No introducir el perfil familiar en pruebas.

```sh
npm run build:runner
npm run check
node scripts/check-design.mjs
python tools/graphics/mobile.py prueba B-390-ultra-3 B-320-medium-1 A-430-medium-1
python tools/graphics/study.py prueba 'D:medium:{}' 'E:medium:{"study":1}'
BENCH=1 python tools/graphics/study.py prueba C-low:low:{} C-medium:medium:{} C-high:high:{} 'C-ultra:ultra:{"dpr":1}'
```

La carpeta indicada se crea en docs/design/captures/cinematic-v2. Usar un nombre nuevo. A usa la tabla 6, UUID 12345678-1234-1234-1234-000000000022 y 24 pasos. B usa tools/graphics/battle.json y dos pasos en combate. C–E usan el kilómetro virtual 0,014 y reloj controlado en el render. Los JSON contiguos indican el tamaño interno. El recorrido de medida varía la distancia en pasos idénticos y mide tiempo real.
