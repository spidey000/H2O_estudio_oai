# Materiales y procedencia

El [inventario de recursos](../../public/assets/runner/CREDITS.md) conserva autores, licencias y enlaces de las mallas aportadas, Quaternius, Kenney, ambientCG y Poly Haven. No se descargaron recursos comerciales adicionales.

| Archivo en public/assets/runner | Origen y uso |
|---|---|
| avenue.glb | Mobiliario original de esta revisión. Regenerar con `blender -b -t 2 -P tools/graphics/furniture.py`. Blender 4.3.2, colores de vértice, semilla 46, árbol en jardinera y banco instanciados. |
| armor-rig.glb, armor-guard.glb, sci-*.glb | Modelos articulados existentes. Atributos POSITION, NORMAL, TEXCOORD_0, JOINTS_0 y WEIGHTS_0. Las armaduras también usan COLOR_0. Se conservan el esqueleto, las UV, los clips y el atlas de acabados. |
| surfaces/rain.webp | Ruido periódico original de 512 px. scripts/build-runner-twilight.py genera el mapa y procesa las mallas originales. |
| surfaces/asphalt-010, asphalt-012, concrete-034 y metal-plate-02 | Mapas WebP Color, normal GL y ORM existentes. Se reservan los materiales oxidados para restos y barreras. |
| stark-studio.env | Entorno prefiltrado de estudio, 128 px por cara. Se conserva para iluminar los metales. La ciudad se refleja por separado en la carretera. |

Los módulos de fachada y el atlas de luz se construyen en Babylon al cargar la escena. El interior usa planos con sombras dibujadas, marcos físicos y persianas. No hay habitaciones completas detrás del cristal. Se mantienen los WebP y GLB del proyecto para evitar un transcodificador adicional en el arranque.
