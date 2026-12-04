# Carrera de refuerzos · Unity

Variante experimental de Carrera de refuerzos. El escuadrón recorre una avenida de seis carriles en una ciudad dañada. Puedes detener el desplazamiento lateral entre dos marcas, rozar un obstáculo o pasar junto a él. El juego comprueba la posición real de la formación.

Desliza horizontalmente o mantén pulsadas las flechas. Solo la multiplicación detiene el avance. En el cruce puedes tocar un portal, deslizar hacia él o seleccionarlo con las flechas y confirmar con Enter. El portal correcto abre un pod con tantos refuerzos como el producto. Las compuertas se abren y cada recluta entra en la formación antes de sumarse al total. Los coches, escombros y trampas dejan señales de impacto. En las batallas ambos grupos pierden unidades progresivamente mientras sigue el avance. La ronda en curso se guarda en el navegador.

## Abrir en Unity

Abre esta carpeta con Unity **6000.0.67f1**. Desde el menú **H2O → Abrir escena de Carrera de refuerzos**, abre la escena y pulsa Play. El propio proyecto prepara la ciudad y la interfaz durante el arranque. La exportación **H2O → Exportar juego web** requiere el módulo **Web Build Support** de la misma instalación.

El archivo `build-web.sh` usa el Editor instalado y activado. El resultado web es estático y puede desplegarse bajo `/carrera-unity/`. Para probarlo en local, sirve la carpeta con un servidor HTTP. El acceso desde H2O puede añadir `?tabla=6` para preseleccionar una tabla.

```bash
UNITY_EDITOR=/ruta/al/Editor/Unity ./build-web.sh
python3 -m http.server 3000 --directory BuildWeb
```

La variante guarda la ronda en `PlayerPrefs`, que Unity Web persiste en el navegador. La conexión con las estadísticas de Hugo queda pendiente para esta variante. [Requisitos de Unity Web](https://docs.unity.com/en-us/engine/6000.0/manual/platform-specific/webgl/intro/browsercompatibility)

## Modelos y créditos

- El coche y las fachadas se adaptaron a FBX a partir de los modelos de Kenney que ya usa H2O. [Créditos y licencia CC0](../../public/assets/runner/CREDITS.md)
- `Stark.fbx` y `Drone.fbx` reutilizan las armaduras originales de H2O, con pivotes en brazos y piernas. Son las mallas provisionales de esta variante. Los modelos externos listos para incorporar se colocan como `IronMan.prefab` y `Ultron.prefab` en `Assets/Resources/RunnerModels/`. El frente del prefab corresponde al eje local `+Z`. Para animación se puede usar un `Animator` con bucle de carrera sin movimiento de raíz o los pivotes `ArmL`, `ArmR`, `LegL`, `LegR`.
- Para sustituirlos se localizaron dos modelos de autor. La descarga de Iron Man en Sketchfab pide una sesión autenticada. El Ultrón de CGTrader tiene descarga gratuita bajo las condiciones de esa ficha. [Iron Man de Aneeq Ayounas](https://sketchfab.com/3d-models/low-poly-iron-man-97ea1d796c1843579109b2d1db99dd56) · [Ultron Avengers](https://www.cgtrader.com/free-3d-models/character/sci-fi-character/ultron-avengers)

## Verificación

```bash
dotnet run --project Tools/RunnerChecks.csproj -c Release
```

Las pruebas simulan 2.640 misiones con las tablas, los tres niveles y semillas reproducibles. También comprueban un choque con un coche, la apertura e incorporación de un pod, la pausa al presentar la operación, un portal erróneo y la reanudación durante un cruce. La plantilla web se comprobó con datos de prueba a 320, 390 y 1280 px. La exportación de Unity y la verificación visual con el juego WebGL quedan pendientes de la activación del Editor.
