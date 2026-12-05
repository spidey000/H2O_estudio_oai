# 06 · Ruta de niveles y medallas

La referencia de trabajo es una [captura real de la versión anterior](../captures/06-water-medals-partial.jpg) en `#/ciencias/agua`. La [lámina maestra](../references/00-style-master.png) aporta los componentes Stark y la [propuesta visual anterior](../references/variants/06-water-medals.png) queda archivada.

| Lugar | Qué ve Hugo |
|---|---|
| Inicio y asignatura | Cuántas lecciones quedan y cuál puede hacer ahora |
| Cabecera | Nivel Inicial en azul, Avanzado en dorado, Experto en violeta y Completada en verde |
| Siguiente paso | La medalla que toca, los ejercicios que faltan y el botón con el nivel que se va a abrir |
| Tarjeta del ejercicio | Medallas Ganada, Ahora o Después y dos barras con el número hecho y el objetivo |
| Resultado | Medallas ganadas y el nombre del nivel de la próxima ronda |
| Pie de la lección | Una medalla por nivel y el total de ejercicios que la han ganado |
| Final | Estado de completado y acceso al contenido de la lección para consultar las medallas |

Cada medalla del ejercicio requiere seis preguntas diferentes acertadas y al menos dos rondas completas con un acierto en cada una. Una ronda puede tener tres preguntas. Al ganar una medalla se abre el siguiente nivel de ese ejercicio. La medalla de la lección se concede cuando la han ganado todos sus ejercicios. Al reunir las tres se retiran los botones de práctica de los ejercicios terminados.

## Capturas reales de implementación

- [Nivel Avanzado y barras de avance](../captures/06-water-levels-advanced.jpg).
- [Lección terminada sin acciones de práctica](../captures/06-water-levels-complete.jpg).

Las capturas de la aplicación usan Chromium a 390 px CSS con un perfil simulado. Se comprobó también a 320 px CSS, desde una ronda inicial hasta la tercera medalla y la recuperación del progreso en una sesión nueva. El ejemplo de las capturas usa el ciclo del agua, y los componentes son los mismos en Matemáticas, Ciencias, Lengua e Inglés.
