# Carrera de refuerzos · Unity

Variante experimental de Carrera de refuerzos. El escuadrón recorre una avenida de seis carriles en una ciudad dañada. Puedes detener el desplazamiento lateral entre dos marcas, rozar un obstáculo o pasar junto a él. El juego comprueba la posición real de la formación.

Desliza horizontalmente o mantén pulsadas las flechas. Solo la multiplicación detiene el avance. En el cruce puedes tocar un portal, deslizar hacia él o seleccionarlo con las flechas y confirmar con Enter. El portal correcto abre un pod con tantos refuerzos como el producto. Las compuertas se abren y cada recluta entra en la formación antes de sumarse al total. Los coches, escombros y trampas dejan señales de impacto. En las batallas ambos grupos pierden unidades progresivamente mientras sigue el avance. La ronda en curso se guarda en el navegador.

## Abrir en Unity

Abre esta carpeta con Unity **6000.0.67f1**. Desde **H2O → Abrir escena de Carrera de refuerzos**, abre la escena y pulsa Play. El proyecto prepara la ciudad y la interfaz durante el arranque. La exportación necesita **Web Build Support** y un Editor activado.

## Publicar en H2O Estudio

1. En Unity, usa **H2O → Exportar juego web**. El resultado queda en `BuildWeb`. La opción **Exportar juego web de prueba local** usa `BuildWebLocal` y sirve para probar con ambos personajes del usuario.
2. Desde la raíz de H2O, ejecuta `node unity/CarreraDeRefuerzos/Tools/stage-web.mjs`. Puedes pasarle la ruta de un `BuildWeb` exportado en otro ordenador. El script comprueba que estén los archivos del reproductor y los copia a `public/carrera-unity/`, el directorio estático que ya sirve Vercel.
3. Prueba `/carrera-unity/index.html?tabla=6` en el despliegue de previsualización de la rama. Comprueba en Chrome para Android y Safari para iPhone que el escuadrón se mueve al deslizar, los dos portales responden y la partida se recupera al recargar. La URL de producción prevista es `https://h2oestudiooai.vercel.app/carrera-unity/index.html?tabla=6`.

También se puede exportar y probar desde un terminal, dentro de este proyecto.

```bash
UNITY_EDITOR=/ruta/al/Editor/Unity ./build-web.sh
python3 -m http.server 3000 --directory BuildWeb
```

La variante guarda la ronda en `PlayerPrefs`, que Unity Web persiste en el navegador. La conexión con las estadísticas de Hugo queda pendiente para esta variante. [Requisitos de Unity Web](https://docs.unity.com/en-us/engine/6000.0/manual/platform-specific/webgl/intro/browsercompatibility) · [Despliegue de Unity Web](https://docs.unity.com/en-us/engine/6000.0/manual/platform-specific/webgl/building-distribution/deploying) · [Previsualizaciones de Vercel](https://vercel.com/docs/git/vercel-for-github)

## Modelos y créditos

- El GLB aportado de Iron Man identifica a Aneeq Ayounas y la licencia CC BY 4.0 en sus metadatos. `IronMan.fbx` y `IronManAlbedo.png` son la adaptación para Unity. Conservan el color del original e incorporan una malla simplificada y articulaciones para la animación de carrera. La atribución aparece también en la página del juego. [Low Poly Iron Man](https://sketchfab.com/3d-models/low-poly-iron-man-97ea1d796c1843579109b2d1db99dd56) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- `ULTRON.fbx`, aportado por el usuario, está preparado para la prueba local. Coincide en formato y tamaño con la ficha de reecejordan076, que indica licencia editorial. La exportación pública usa `Drone.fbx`, el dron original de H2O, mientras se confirma el permiso para el Ultrón aportado. [Ficha de Ultrón](https://www.cgtrader.com/free-3d-models/character/sci-fi-character/ultron-avengers) · [Condiciones de CGTrader, sección 22](https://www.cgtrader.com/pages/terms-and-conditions)
- El coche y las fachadas se adaptaron a FBX a partir de los modelos de Kenney que ya usa H2O. [Créditos y licencia CC0](../../public/assets/runner/CREDITS.md)

Si trabajas desde un nuevo checkout, puedes volver a preparar los dos archivos que aportó el usuario ejecutando esto dentro del proyecto Unity con Blender 4.3. La exportación local se selecciona con `./build-web.sh --local`.

```bash
blender -b -P Tools/prepare-models.py -- /ruta/low_poly_iron_man.glb /ruta/ULTRON.fbx
```

## Verificación

```bash
dotnet run --project Tools/RunnerChecks.csproj -c Release
```

Las pruebas simulan 2.640 misiones con las tablas, los tres niveles y semillas reproducibles. También comprueban un choque con un coche, la apertura e incorporación de un pod, la pausa al presentar la operación, un portal erróneo y la reanudación durante un cruce. La plantilla web se comprobó con datos de prueba a 320, 390 y 1280 px. La exportación de Unity y la verificación visual con el juego WebGL quedan pendientes de la activación del Editor.
