# Carrera de refuerzos · Recursos

- `tower-a.webp` y `tower-b.webp` son renderizados adaptados de los modelos `building-small-a.glb` y `building-small-d.glb` del proyecto [Starter Kit: City Builder](https://github.com/KenneyNL/Starter-Kit-City-Builder/tree/4535092b740b378b700efd9df9e27a631815b84a) de Kenney.
- `wreck.webp` adapta el modelo `vehicle-truck-red.glb` de [Starter Kit: Racing](https://github.com/KenneyNL/Starter-Kit-Racing/tree/2f2e5f2646dda89cb21d4e8539bab60c6e955dc8) de Kenney.

La escena WebGL también carga los tres modelos GLB indicados arriba. La geometría de los rascacielos, la calzada, los portales, las armaduras, los pods y los efectos del juego es propia.

Los modelos 3D de ambos proyectos tienen licencia [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Los sprites de acceso y vista simplificada se prepararon con Blender.

`avenue.webp` es un fondo original generado para la vista simplificada en dispositivos sin WebGL 2.

Para el rediseño de las armaduras se revisaron dos referencias de fan art. La ficha de Iron Man indica CC BY para el modelo publicado. La publicación de Ultrón es una pieza de portafolio. Las mallas distribuidas en el juego se construyen en `runner-armor.js`. [Iron Man low-poly de Aneeq Ayounas](https://sketchfab.com/3d-models/low-poly-iron-man-97ea1d796c1843579109b2d1db99dd56) · [Ultrón de Hariz Hilmy](https://h4rizz.artstation.com/projects/1NaXbq)

El renderizador utiliza Three.js 0.180.0 y GLTFLoader, compilados juntos como módulo ESM. [Licencia MIT](../../vendor/three-LICENSE.txt) · [Código original](https://github.com/mrdoob/three.js/tree/r180)
