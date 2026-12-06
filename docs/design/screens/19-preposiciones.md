# 19 · Preposiciones de lugar

[Captura vigente](../captures/stark-aeace35/19-preposiciones.jpg) · [Galería actual](../GALLERY.md#capturas-vigentes)

| Campo | Valor |
|---|---|
| ID | 19 |
| Tipo | lesson |
| Ruta | [Inglés · Preposiciones de lugar](https://h2oestudiooai.vercel.app/#/ingles/preposiciones-de-lugar) |
| Catálogo | Inglés → Preposiciones |
| Objetivo | Preguntar y responder dónde está la pelota de prueba |
| Referencia | [Maqueta](../references/19-preposiciones.png) · [Lámina maestra](../references/00-style-master.png) · [Bedroom](10-leccion-ingles.md) |

## Contenido

La ficha de partida muestra una pelota con una o dos cajas. El [catálogo de la lección](../../../public/english-positions.js) contiene las diez posiciones con frases en inglés, su significado en español y las explicaciones completas. Los dibujos reproducen cada relación espacial.

1. Cabecera común HUGO y vuelta a Inglés.
2. «Preposiciones de lugar» y «Ayuda a JARVIS a encontrar la pelota de prueba.»
3. Niveles Inicial, Avanzado y Experto e hitos calculados con el historial.
4. Pestañas «Aprender», «Ejercicios · 3» y «Progreso».
5. «Las 10 posiciones»: on, in, under, over, above, below, next to, between, behind e in front of.
6. «Compara las posiciones»: contacto, recorrido, cobertura y comparación de altura. Cierra con «Tu misión», una práctica oral.
7. Acceso a empezar o continuar la escucha y a los tres ejercicios.

## Comportamiento y accesibilidad

Se reutilizan la cabecera HUGO, los paneles de JARVIS, las pestañas de Bedroom y el progreso de Inglés. Seis aciertos distintos y dos rondas completas con aciertos son los hitos de cada nivel según las reglas existentes. Las prácticas y su reanudación usan el progreso existente. La ilustración de la caja acompaña al catálogo, la lección y sus actividades. Cada tarjeta incluye un texto que describe el diagrama. Las pestañas son botones de 48 px con estado pulsado y foco visible.

La maqueta muestra el primer tramo. La implementación conserva la lectura vertical, muestra también las descripciones en español y permite desplazarse hasta las demás tarjetas. No había una captura previa de esta lección.

**Capturas de implementación con un perfil de prueba:** [390 px](../captures/preposiciones/19-leccion-390.jpg) · [320 px](../captures/preposiciones/19-leccion-320.jpg).

## Generación

ImageGen recibió, en orden, la lámina maestra y la referencia de Bedroom. Se pidió una maqueta móvil 390:844 con cabecera HUGO, título «Preposiciones de lugar», niveles, pestañas y cuatro primeras tarjetas de la lista, con una pelota apoyada, dentro, debajo o pasando por encima. Se pidió la paleta canónica, marcos finos, alto contraste y controles de 44 px como mínimo. La ilustración de la lección se generó aparte usando la lámina maestra y la descripción de una caja burdeos y dorada con una pelota cian en el laboratorio.
