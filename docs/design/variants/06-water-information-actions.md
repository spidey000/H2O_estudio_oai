# 06 · El ciclo del agua: información y acciones

[Índice de diseño](../README.md) · [Galería](../GALLERY.md) · [Ficha canónica 06](../screens/06-leccion-ciencias.md) · [Guía](../STYLE_GUIDE.md)

## Alcance y estado

Comparación solicitada el **3 de diciembre de 2026** para `/#/ciencias/agua`, sobre la base de código `7c93706`. Se presentan dos propuestas para distinguir la información de los controles. **Ninguna está aprobada ni implementada.** La recomendación de este documento no representa una elección del usuario.

Se conservan la imagen canónica y el estado de la pantalla 06 en el manifiesto. Estas variantes no modifican la guía global ni las reglas de aprendizaje; se registran como propuestas `draft` en `visual_variants`.

- [Captura aportada por el usuario](../captures/06-water-affordance-user-2026-12-03.png): evidencia del contenido y del aspecto que motivó la comparación.
- [Prompts completos y referencias de generación](06-water-information-actions.prompts.json).
- [Referencia canónica anterior](../references/06-leccion-ciencias.png): se conserva para trazabilidad.

Las previews se centran en el cuerpo de la lección. En una implementación posterior se conservarán la cabecera global y todos los ejercicios, aunque queden fuera del encuadre comparado.

## Qué informa y qué se puede pulsar

La clasificación procede de [public/app.js](../../../public/app.js), no de la apariencia de la captura. `renderLevels` produce una lista ordenada con elementos `li`; el nivel actual lleva `aria-current="step"`. Los contadores son `span`. `renderTopic` presenta la teoría en elementos `article` y crea los botones de las tres vistas.

| Elemento | Función real | Tratamiento que debe conservarse |
|---|---|---|
| Inicial / Avanzado / Experto | Información de progreso; el nivel avanza automáticamente según las reglas existentes | Sin acción de selección ni apariencia de radio |
| 0/6 preguntas acertadas y 0/2 rondas completas | Contadores informativos | Texto de estado; no controles |
| Estados del agua, Evaporación, Condensación y lluvia | Artículos de teoría | Lectura, sin interacción añadida |
| Ciencias | Enlace de regreso | Navegación reconocible en azul/cian |
| Aprende / Ejemplo / Tu misión | Botones que cambian el contenido visible | Forma de control, estado actual explícito y azul/cian |
| Ver progreso | Enlace al progreso de la lección | Enlace reconocible en azul/cian |
| Practicar | Enlace para iniciar el ejercicio | Acción principal en rojo/burdeos, como en la aplicación actual |

Los datos 0/6 y 0/2 son el estado de ejemplo de esta comparación. Una implementación obtiene niveles, hitos y etiquetas de la aplicación; no fija esos valores ni convierte la progresión automática en un selector manual.

## A · Información en dorado suave y controles azules

![Variante A: información en paneles cálidos y controles azules](../references/variants/06-water-info-gold.png)

La variante A conserva las cápsulas de niveles, los contenedores de hitos y las tarjetas de teoría. Les aplica tintes cálidos mates y acentos dorados suaves para separarlos de la navegación azul/cian. El nivel actual se identifica también con texto. Los controles conservan su forma y «Practicar» sigue siendo rojo/burdeos.

**Ventaja:** conserva una composición cercana a la pantalla actual y diferencia las familias por tono. **Límite:** las cápsulas, los contornos y las tarjetas pueden seguir sugiriendo que se pulsan. El color ayuda, pero no resuelve por sí solo esa ambigüedad. Esta observación es una valoración de diseño, no el resultado de una prueba de usuarios.

## B · Información como texto, sin forma de botón

![Variante B: niveles, hitos y teoría como texto sin cajas](../references/variants/06-water-info-text.png)

La variante B muestra «Nivel actual: Inicial» y los niveles siguientes como texto. Los contadores se leen como cifras con sus etiquetas, sin cápsulas. La teoría utiliza títulos, párrafos, espacio y separadores; elimina las cajas individuales, iconos de opción y sombras. La descripción del ejercicio también queda fuera de una tarjeta con apariencia pulsable.

Se conserva el marco general de JARVIS y su rótulo como ornamentación. El azul/cian identifica la navegación; las pestañas mantienen su forma de control y «Practicar» continúa como acción principal roja/burdeos. El dorado de títulos y cifras es un acento complementario, no una indicación de que sean botones.

## Contenido educativo idéntico

Ambas propuestas conservan estos textos de la aplicación:

- **Estados del agua:** «El agua puede estar en estado sólido (hielo), líquido o gaseoso (vapor).»
- **Evaporación:** «El calor favorece que el agua líquida se evapore.»
- **Condensación y lluvia:** «Al enfriarse, el vapor puede condensarse en gotas. Si las gotas crecen, caen como lluvia. Parte del agua vuelve a ríos y mares.»

Se mantienen el título de la lección, su contexto narrativo, «Identifica el cambio», su descripción y la acción «Practicar». Cambiar la presentación no autoriza a eliminar contenido, variar objetivos, preguntas o respuestas, modificar el cálculo de nivel ni alterar el guardado.

## Recomendación para comparar

**Se recomienda la variante B** porque diferencia información y acciones mediante la forma y la composición: el contenido se lee como texto y los controles conservan señales de interacción. Esta es una recomendación pendiente de elección, no una variante aprobada.

La explicación de [WCAG 2.2, criterio 1.4.1: uso del color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color) indica que el color no debe ser el único medio visual para comunicar información o una acción; propone señales adicionales, como forma o texto. La preferencia por B aplica ese principio al problema observado. El criterio no prescribe esta paleta ni obliga a eliminar todas las tarjetas, y estas previews no constituyen una certificación de accesibilidad.

## Antes de una implementación futura

1. **Abre y revisa la imagen de la variante que se vaya a aplicar**, junto con esta ficha, la captura y la guía canónica; no implementes solo a partir del nombre de archivo o del prompt.
2. Registra qué variante se ha elegido y el alcance encargado. Conserva el resto de referencias y su condición histórica.
3. Mantén la semántica real: niveles y contadores informativos, teoría como contenido y botones/enlaces solo donde existe una acción. Evita añadir `tabindex`, `role="button"` o eventos a la información para imitar una forma dibujada.
4. Comprueba contenido idéntico, progreso dinámico, navegación, áreas táctiles de 44–48 px CSS y foco de los controles. Revisa a 390 px y también en móvil estrecho, permitiendo desplazamiento.
5. Guarda una captura de la implementación y documenta sus diferencias. La existencia de estas dos imágenes no acredita cambios en la web ni aprobación visual.
