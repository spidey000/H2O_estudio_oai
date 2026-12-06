# 06 · Ruta de niveles y medallas

Para crear lecciones o ejercicios en cualquiera de las cuatro asignaturas, sigue la [guía común de misiones Stark](../../CREAR_MISIONES_STARK.md).

La referencia de trabajo es una [captura real de la versión anterior](../captures/06-water-medals-partial.jpg) en `#/ciencias/agua`. La [lámina maestra](../references/00-style-master.png) aporta los componentes Stark y la [propuesta visual anterior](../references/variants/06-water-medals.png) queda archivada.

| Lugar | Qué ve Hugo |
|---|---|
| Inicio y asignatura | Cuántas lecciones quedan y cuál puede hacer ahora |
| Cabecera | Nivel Inicial en azul, Avanzado en dorado, Experto en violeta y Completada en verde |
| Bloque superior de la lección | La meta, los ejercicios que faltan, las tres medallas con sus contadores y el botón del siguiente paso |
| Tarjeta del ejercicio | Tres medallas grandes conectadas por líneas, requisitos en dos barras y el próximo botón de práctica |
| Resultado | Medallas ganadas y el nombre del nivel de la próxima ronda |
| Lección completada | Las tres medallas ganadas arriba, bajo el título «Medallas de la lección» |

Las cuatro asignaturas muestran «Tu misión» debajo de la meta y mantienen los ejercicios y sus medallas visibles en la misma página. Las pestañas «Aprende» y «Ejemplo» cambian la explicación en las lecciones que las usan. El catálogo de Matemáticas abre las misiones de las tablas con el nivel y el total de medallas de cada una. La práctica combinada sigue en su pestaña.

La revisión del 6 de diciembre de 2026 deja las medallas sin marcos individuales. El nivel activo se distingue por un resplandor cian, los niveles bloqueados se ven desaturados con un candado y los ganados llevan una marca de verificación. El lector de pantalla recibe el paso actual y el estado de cada medalla. Las tarjetas conservan los contadores en dos columnas y el texto de lo que falta. Las acciones principales de la ruta usan rojo metalizado.

Cada medalla del ejercicio requiere seis preguntas diferentes acertadas y al menos dos rondas completas con un acierto en cada una. Una ronda puede tener tres preguntas. Al ganar una medalla se abre el siguiente nivel de ese ejercicio. La medalla de la lección se concede cuando la han ganado todos sus ejercicios. Al reunir las tres se retiran los botones de práctica de los ejercicios terminados.

En un ejercicio terminado queda visible «Ejercicio completado» con las tres medallas. La lección terminada se puede abrir para leer el contenido y consultar las medallas. El nivel global del perfil sigue el sistema de puntos descrito en la [ruta de aprendizaje](../../../README.md#ruta-de-aprendizaje).

El historial alimenta `exerciseProgress` y `lessonProgress` en `public/model.js`. Para actualizar la interfaz, reutiliza esos selectores. El chequeo `node scripts/check-medals.mjs` cubre el banco de preguntas, las rondas históricas y las medallas por nivel.

## Capturas reales de implementación

- [Meta y medallas en el mismo bloque a 390 px](../captures/06-meta-y-medallas-390.jpg) y [lección completada a 320 px](../captures/06-meta-y-medallas-completada-320.jpg).
- [Medallas conectadas a 390 px](../captures/06-medallas-conectadas-390.jpg) y [a 320 px](../captures/06-medallas-conectadas-320.jpg).
- [Nivel Avanzado y barras de avance](../captures/06-water-levels-advanced.jpg).
- [Lección terminada sin acciones de práctica](../captures/06-water-levels-complete.jpg).
- [Catálogo de misiones de Matemáticas](../captures/02-misiones-tablas.jpg) y [misión de la tabla del 6](../captures/04-mision-tabla6.jpg).
- [Misión de Lectura y comprensión](../captures/08-mision-lengua.jpg) y [misión de Bedroom](../captures/10-mision-bedroom.jpg).

Las capturas de la aplicación usan Chromium a 390 px CSS con perfiles de prueba. A 390 y 320 px se comprobaron las cuatro asignaturas y el recorrido desde una ronda inicial hasta la tercera medalla, incluida la recuperación del progreso en una sesión nueva.

## Verificación

El 5 de diciembre de 2026 se comprobó en Vercel el despliegue de producción de `28730fa` y la entrega del código nuevo en el dominio público. El perfil devolvía 503 tanto en ese despliegue como en el anterior. Los registros del despliegue `db2bb96` mostraron que Vercel Blob devolvía 403. El almacén privado del perfil estaba suspendido por superar su cuota.

Cuando el almacén vuelva a estar disponible, repite la lectura del perfil en el dominio público y verifica el guardado con un perfil aislado. Usa la [lista de comprobación de producción](../../../README.md#verificación-en-producción).
