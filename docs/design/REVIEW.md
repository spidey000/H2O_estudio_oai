# Revisión de consistencia — sistema móvil de Hugo

Revisión visual de las 16 propuestas. Son referencias de composición, identidad y jerarquía; las reglas de este documento normalizan sus variaciones al convertirlas en componentes. Las propuestas de pantalla se conservan sin retocar; sus variaciones quedan normalizadas por la guía y los tokens.

## Decisiones canónicas

1. **Una cabecera de aplicación.** la cabecera común (`renderStarkHeader`) contiene menú, reactor, **HUGO**, estado del guardado y ajustes cuando exista una acción pertinente. Altura de referencia: 56 px CSS. El nombre de la pantalla aparece una sola vez en el `h1` del contenido. Una ruta breve de regreso puede identificar la asignatura o lección superior. La cabecera no cambia HUGO por «Lengua», «Inglés» o el título de un ejercicio.

2. **Estados de sincronización consistentes y reales.** Usar «Guardado» para una confirmación recibida y «Guardando…» durante una escritura pendiente, con un tratamiento verde suave y ámbar respectivamente. «En la nube» queda como explicación en el perfil, no como una tercera variante de la misma confirmación. El componente se alimenta del estado real mediante `statusText(banner)` de `public/app.js` y conserva las situaciones de carga, error y desconexión existentes. Nunca fijar el mensaje que aparece en la imagen.

3. **Dos intensidades de panel.** Las tarjetas normales usan fondo navy, borde de 1 px y radio de 16 px. el patrón de panel de armadura reserva los chaflanes de aproximadamente 12 px y el acento burdeos/dorado para el panel principal, un encabezado o una hoja modal. Máximo orientativo: banda decorativa de 4–6 px y línea dorada de 1 px; evitar varios marcos concéntricos. Los adornos deben estar en una capa decorativa que no recorte contenido, foco ni áreas táctiles.

4. **Brillo con jerarquía.** El estado normal de una tarjeta no lleva halo. El reactor, la selección activa y la acción principal pueden tener un brillo contenido; el texto no. Evitar que todos los bordes resplandezcan simultáneamente. El foco de teclado se identifica mediante un contorno sólido de 2 px con separación, no solo mediante glow. La capa decorativa no necesita animación continua.

5. **Paleta y significado.** Base grafito `#0B1119`, panel navy `#101B27`, blanco para lectura; burdeos y rojo para identidad y acciones principales; dorado para títulos auxiliares y acentos; cian para reactor, foco y navegación seleccionada. Reservar verde y rojo de resultado para acierto y error, acompañados de texto o icono. Las tablas multiselección pueden conservar su variante roja/dorada con check de la pantalla 02; los niveles y pestañas usan una variante común cian. No alternar arbitrariamente variantes del mismo componente entre asignaturas.

6. **Tipos y espacio repetibles.** Conservar las fuentes existentes que está documentando el sistema: Inter para cuerpo, controles y cifras de interfaz; Barlow Condensed 800 para títulos, operaciones y cifras grandes. Títulos de página de 28–32 px, títulos de sección de 20–24 px, cuerpo de 16 px, etiquetas secundarias de 14 px y acciones de 16–18 px. Usar mayúsculas solo para HUGO y etiquetas cortas. Espaciado basado en 4 px, con pasos habituales de 8, 12, 16 y 24 px; margen lateral móvil de 16 px. Normalizar la etiqueta del asistente a **JARVIS**; las imágenes alternan «JARVIS» y «J. A. R. V. I. S.».

7. **Tamaño táctil en CSS, independiente de la imagen.** Objetivo habitual de 48 × 48 px; mínimo de 44 × 44 px para cualquier control, incluidos menú, cerrar, ajustes, pestañas, enlaces de navegación, opciones y borrar. Teclas numéricas de al menos 48 px de alto. Una ilustración pequeña no limita el área de pulsación de su botón. Medir a 390 px CSS y comprobar también pantallas estrechas y bajas, sin reducir controles para forzar una sola vista.

8. **Botones con estados compartidos.** La acción principal habilitada usa rojo, texto blanco e icono opcional. La secundaria usa fondo navy y borde discreto. Un botón desactivado se ve claramente inactivo: sin halo, sin borde dorado luminoso y sin respuesta visual de pulsación; mantiene una etiqueta legible. En ejercicios, «Comprobar» está desactivado hasta que hay respuesta. El valor numérico `0` no se confunde con entrada vacía. Mantener el comportamiento de corrección, avance y registro existente.

9. **Bloqueo de etapas separado de una acción.** «Bloqueada» con candado es una insignia de estado, no un botón secundario que parezca disponible. Las tarjetas bloqueadas no prometen navegación ni una acción que no exista. La etapa disponible recibe el énfasis; no colorear todos los bloqueos en rojo. Mantener los objetivos y reglas reales de desbloqueo. Un módulo de catálogo plegado no está bloqueado.

10. **Componentes de selección y navegación comunes.** Unificar los patrones de pestañas, niveles, opciones, acordeones y botones de icono; estos nombres describen patrones, no nuevas funciones ya existentes en el código. Para opciones de respuesta, usar ilustración o icono al inicio, texto en el centro e indicador de selección al final; toda la tarjeta es el objetivo táctil. El estado incluye indicador y color. En los acordeones, el chevron refleja abierto/cerrado. Separar visualmente pestañas de contenido y selector de nivel; no cambiar su función por su apariencia.

11. **Composición móvil flexible.** Una columna; los pares de métricas o asignaturas pueden usar dos columnas. Respetar zonas seguras y permitir desplazamiento vertical. Conservar en el flujo el teclado integrado y la acción de la pantalla 16. Compactar primero decoración y márgenes en pantallas bajas; nunca usar altura fija y recorte para imitar la proporción de las imágenes. Los textos largos y el zoom deben ampliar la altura, no invadir otros controles.

12. **La maqueta no determina los datos ni crea funciones.** Preguntas, cifras, fechas, selección, puntos, progreso, audio, bloqueos y sincronización proceden de la aplicación. Los botones de ajustes abren funciones pertinentes existentes. Las imágenes de enseñanza sirven de apoyo; el texto, las ecuaciones y los controles se implementan como elementos reales. Preservar el guardado en la nube y la lógica de aprendizaje sin deducir reglas de los adornos.

## Referencias maestras recomendadas

Los enlaces identifican las propuestas conservadas en el repositorio con nombres estables; el manifiesto las relaciona con sus fichas y capturas originales. Las normas escritas prevalecen sobre los detalles inconsistentes de las imágenes.

| Referencia | Uso canónico | Ruta |
| --- | --- | --- |
| **02 · Matemáticas** | Cabecera HUGO, acciones primaria/secundaria y selección múltiple | [Abrir referencia](references/02-matematicas.png) |
| **04 · Tabla del 6** | Jerarquía de lección, niveles, tarjetas de ejercicio, métricas y referencia plegable | [Abrir referencia](references/04-leccion-tabla6.png) |
| **16 · Práctica matemática** | Operación, respuesta y teclado integrado con cero de doble ancho | [Abrir referencia](references/16-practica-matematicas.png) |
| 03 · Ajustes | Hoja modal, grupos de formulario, interruptores y acción final | [Abrir referencia](references/03-ajustes-ejercicio.png) |
| 05 · Ciencias | Catálogo mediante tarjetas ilustradas; adaptar el mismo patrón a Lengua | [Abrir referencia](references/05-ciencias.png) |
| 06 · El ciclo del agua | Contenido educativo por pestañas y bloques de lectura | [Abrir referencia](references/06-leccion-ciencias.png) |
| 11 · Escucha | Acción de audio, transcripción plegable y opciones de respuesta | [Abrir referencia](references/11-ejercicio-ingles.png) |
| 13 · Preparación del examen | Etapa disponible, ruta y estados bloqueados | [Abrir referencia](references/13-preparacion-examen.png) |
| 14 · Mi progreso | Métricas, filtros, pestañas y datos para repasar | [Abrir referencia](references/14-progreso.png) |

**Las tres primeras son las maestras principales.** Las demás resuelven familias específicas, sin crear nuevos sistemas de botones, cabeceras o bordes. El inicio 01 reutiliza cabecera y métricas; el perfil 15 reutiliza la hoja modal de 03.

## Desviaciones que no deben copiarse

| Observación en las imágenes | Regla para la implementación |
| --- | --- |
| 03 muestra «Matemáticas» en la cabecera de fondo; 07 repite «Identifica el cambio»; 08 y 09 repiten la asignatura; 15 recupera «Panel de control» detrás de la hoja. | Mantener siempre la cabecera HUGO y un único título de página fuera de ella. El fondo de un modal es la página actual, no una reconstrucción distinta. |
| Hay alternancia entre «En la nube», «Guardado» y «Guardando…»; en 12 el pendiente conserva un color verde. | Estados y colores comunes: confirmación verde, pendiente ámbar; datos reales, sin mensajes fijados en la maqueta. |
| 02, 05 y 08 usan bordes/halos muy marcados; 04 resalta además el panel y el selector. | Reducir la decoración al componente canónico y reservar los énfasis para la jerarquía y el estado. No copiar los brillos píxel por píxel. |
| «Comprobar» sin respuesta en 16 conserva un borde dorado y un halo que sugieren disponibilidad. | Usar la variante desactivada sin halo ni borde luminoso, como estado funcional diferenciado. |
| 07 coloca el radio a la izquierda; 11 lo sitúa a la derecha tras una ilustración. | Unificar la plantilla de opciones con indicador al final; ilustración opcional al inicio. |
| Pestañas de 06 son rojas/doradas; las de 10 son cian; 14 usa subrayado. | Definir una variante base cian por función y reutilizarla. La variante de subrayado puede reservarse a filtros de datos, con regla explícita. |
| En 13 las insignias «Bloqueada» pueden parecer pequeños botones. | Presentarlas como estado no interactivo; no añadir navegación falsa ni modificar las reglas de desbloqueo. |
| Engranajes, selectores y acciones compactas de 04, 10 y 14 resultan pequeños al llevar literalmente la imagen a móvil. | Implementar áreas táctiles reales de 44–48 px CSS y permitir que crezcan tarjetas y página. |

Las imágenes comprobadas son de **887 × 1774 px**. A 390 px de anchura, un elemento de 80 px en la imagen equivale a unos **35,2 px CSS**; por eso su tamaño visual no acredita un área táctil suficiente. Una superficie de 44 px CSS ocupa unos 100 px en esa imagen, y una de 48 px ocupa unos 109 px. Esta conversión es una comprobación de escala, no una instrucción para rasterizar la interfaz.

## Variaciones aceptables

- Ilustración de asignatura: laboratorio, libro, dormitorio, materiales o reactor, manteniendo el mismo marco y los mismos controles.
- Acentos secundarios de las ilustraciones: violeta en Ciencias, dorado en Lengua, cian en Matemáticas e Inglés; no deben redefinir colores funcionales.
- Una ilustración de mayor tamaño en una portada o un examen, siempre que no desplace la acción útil más allá de lo razonable en móvil.
- Contenido en pestañas, acordeones o listas según su función; deben reutilizar las familias definidas, admitir contenido variable y mantener acceso a la información existente.
- Cifras diferentes entre referencias: corresponden a momentos distintos de uso. No se igualan ni se convierten en constantes.

## Aplicación al trabajo de Codex

Una entrada breve y visible desde las instrucciones raíz del repositorio debe dirigir al índice del sistema visual. El índice enlaza las reglas normativas, los tokens/componentes y las referencias numeradas por pantalla. Cada referencia conserva una nota de qué copiar y qué normalizar. No obligar a Codex a inferir el sistema leyendo dieciséis PNG ni tratar cada captura como una implementación independiente.

## Alcance del criterio

La [guía](STYLE_GUIDE.md) y [tokens.json](tokens.json) fijan las reglas actuales. La nueva [lámina maestra](references/00-style-master.png) muestra la familia de componentes. Los símbolos de implementación reales están documentados en la guía; esta revisión no exige una nueva arquitectura de componentes.
