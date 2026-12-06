# 20 · Escucha las posiciones

[Captura vigente](../captures/stark-aeace35/20-preposiciones-escucha.jpg) · [Galería actual](../GALLERY.md#capturas-vigentes)

| Campo | Valor |
|---|---|
| ID | 20 |
| Tipo | exercise |
| Ruta | [Escucha las posiciones](https://h2oestudiooai.vercel.app/#/ingles/preposiciones-de-lugar/preposiciones-de-lugar-escucha) |
| Objetivo | Entender una posición al escuchar un mensaje en inglés |
| Referencia | [Maqueta](../references/20-preposiciones-escucha.png) · [Escucha de Inglés](11-ejercicio-ingles.md) |

## Contenido y estados

La [lección](19-preposiciones.md) comparte el banco original de quince escenas entre «Escucha las posiciones», «Elige la preposición» y «Ordena y di la frase». Las cinco escenas de cada nivel dan paso de posiciones concretas a perspectiva, movimiento y diferencias de uso.

En escucha, la pantalla muestra «Escucha las posiciones», «Escuchar mensaje», «Leer la transcripción en inglés» y tres interpretaciones en español. En la primera pregunta de la ronda ordenada, el audio dice «The ball is on the box.» y las opciones describen la pelota apoyada en la tapa, dentro de la caja y al lado. El alumno puede escuchar el modelo, responder, comprobar y avanzar. El banco se encuentra en [english-positions.js](../../../public/english-positions.js). Las voces sintéticas SLT y RMS de Flite se reproducen con los controles de velocidad de Inglés.

Las otras prácticas reutilizan el mismo controlador. La selección de preposición muestra una pista y explica la elección después de comprobar. La práctica de ordenar incluye el modelo sonoro y pide repetir la frase en voz alta. Las transcripciones, la posición de la pregunta y la sincronización proceden de cada ronda.

**Capturas de implementación con un perfil de prueba a 390 px:** [Escucha](../captures/preposiciones/20-escucha-390.jpg) · [Corrección de una frase](../captures/preposiciones/20-correccion-390.jpg). La verificación móvil usa el controlador normal y una respuesta simulada del servicio de progreso. No había una captura previa de estas prácticas.

## Generación

ImageGen recibió, en orden, la lámina maestra y la referencia de escucha. Se pidió una maqueta móvil 390:844 con HUGO, «Escucha las posiciones», tres segmentos de progreso, reproducción, transcripción cerrada, tres opciones de interpretación y «Comprobar» desactivado. La maqueta muestra opciones ilustrativas y el marco de escucha. El banco y la ronda determinan las opciones reales.
