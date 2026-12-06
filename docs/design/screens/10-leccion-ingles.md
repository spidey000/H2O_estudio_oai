# 10 · Lección de Inglés: Bedroom

[Captura vigente](../captures/stark-aeace35/10-bedroom.jpg) · [Galería actual](../GALLERY.md#capturas-vigentes)

| Campo | Valor |
| --- | --- |
| ID | 10 |
| Título | Lección de Inglés: Bedroom |
| Ruta web observada | [https://h2oestudiooai.vercel.app/#/ingles/bedroom](https://h2oestudiooai.vercel.app/#/ingles/bedroom) |
| Tipo | lesson |
| Estado del catálogo | reference-ready |
| Datos de ejemplo | fixture_only: true |

![Referencia visual propuesta: Lección de Inglés: Bedroom](../references/10-leccion-ingles.png)

**Captura original histórica:** [Ver la captura móvil real 10](../captures/10-leccion-ingles.jpg). El JPEG conserva evidencia del estado anterior; no determina el estilo a implementar. La propuesta anterior, la guía y los tokens definen la dirección visual, con prioridad para la guía canónica.

> La imagen es una referencia de diseño, no la interfaz implementada. Esta ficha describe el ejemplo observado y la reorganización propuesta. La guía canónica prevalece sobre la imagen y el prompt.

## Objetivo

Separar aprendizaje, práctica e historia de Bedroom conservando el vocabulario, el ejemplo y la sesión de escucha pendiente.

## Orden de los bloques

1. Cabecera HUGO y regreso a Inglés.
2. Título Bedroom con subtítulo Vocabulario.
3. Niveles e hitos actuales.
4. Pestañas Aprender, Ejercicios · 5 y Progreso.
5. Ocho palabras con pictogramas dentro de Aprende con JARVIS.
6. Ejemplo y respuestas modelo.
7. Acceso a la escucha pendiente y al resto de ejercicios.

## Contenido y estado del snapshot: solo ejemplo

Estos valores pertenecen a un momento concreto de la web. No son constantes, requisitos de negocio nuevos ni datos que deban sembrarse en la aplicación.

- Nivel Inicial, con Avanzado y Experto como otras opciones; 0/6 preguntas y 0/2 rondas en los hitos observados.
- Vocabulario: bed, rug, alarm clock, guitar, photos, speaker, cushions, lights.
- Ejemplo: «Have you got an alarm clock?». Respuestas modelo: «Yes, I have.» y «No, I haven’t.».
- Misión del contenido: preguntar por dos objetos del dormitorio.
- La sesión Reconoce el inventario está pendiente con 0/3 respondidas; hay cinco ejercicios en la lección.
- Estado de guardado observado: Guardando…. Aprender como pestaña seleccionada es una propuesta de presentación.

## Interacciones

### Ya existentes: conservar

- Consultar la lección, el ejemplo y la misión; acceder a los cinco ejercicios, sus ajustes y al progreso.
- Continuar la ronda pendiente de Reconoce el inventario.

### Propuestas de organización o presentación

- Organizar el contenido mediante Aprender, Ejercicios y Progreso.
- Presentar las ocho palabras en tarjetas y llevar la sesión pendiente a un acceso directo llamado Continuar escucha.

## Tres mejoras

1. La ficha se divide en Aprender, Ejercicios y Progreso para separar tareas.
2. El vocabulario se presenta en ocho tarjetas visuales y un ejemplo destacado.
3. Los niveles e hitos se conservan; la ronda de escucha pendiente 0/3 dispone de un acceso directo para continuar.

## Adaptaciones canónicas

- La autoridad de implementación es [STYLE_GUIDE.md](../STYLE_GUIDE.md). Si la imagen o el prompt heredado discrepan, prevalece la guía; las reglas de negocio y los datos reales siguen viniendo de la aplicación.
- Usar siempre la cabecera común HUGO, con una única jerarquía de navegación. El estado de nube debe reflejar el estado real: guardando, guardado u otra situación, sin fijarlo al texto del ejemplo.
- Diseñar los objetivos táctiles con 44–48 CSS px como mínimo operativo por control, priorizando 48 CSS px. Mantener tipografía legible y permitir desplazamiento antes de comprimir contenido para calcar el encuadre.
- Tomar la referencia de 390 × 844 CSS px como base móvil, no como una imagen de fondo ni como dimensiones rígidas. Adaptar columnas, saltos de línea, áreas seguras y altura al contenido y al dispositivo.
- No copiar literalmente resplandores, bordes gruesos, miniaturas o textos rasterizados. Aplicar los tokens y componentes de la guía; los adornos son secundarios y no transmiten por sí solos un estado.
- Leer perfil, métricas, catálogo, selección, preguntas, fechas y estados desde las fuentes reales. Todas las cifras y estados descritos en el snapshot son ejemplos de documentación; no se deben hardcodear ni cargar como datos iniciales.
- No perder el resto del material didáctico al condensar la vista; debe permanecer accesible en la sección de aprendizaje.
- Los pictogramas deben corresponder al término exacto; las palabras y frases son texto real, no parte de una imagen.

## Prompt heredado: trazabilidad de la referencia

Procedencia del texto: hugo_prompts_07_11.json, entrada 10. Se conserva el prompt original de esa entrada como ejemplo de la generación visual. El JSON de trabajo no forma parte de este catálogo; la captura real de origen queda enlazada al principio como evidencia histórica.

**Este prompt no es un contrato de implementación.** [STYLE_GUIDE.md](../STYLE_GUIDE.md) manda en caso de discrepancia. Las exigencias de encuadre, miniaturas, brillo y texto exacto del prompt describen aquella imagen; no justifican reducir controles, sustituir componentes por píxeles ni fijar datos dinámicos.

<details>
<summary>Ver prompt original heredado</summary>

```text
The source reference is a real mobile screenshot at 390 CSS pixels wide (DPR 2). Redesign the mobile interface itself. Create a polished mobile redesign of the existing "Bedroom · vocabulario" lesson detail screen using the shared Stark console style. Reorganize the long source page into a compact lesson with three clearly labelled tabs: "Aprender", "Ejercicios · 5", "Progreso". Show "Aprender" as the selected cyan-accented tab in this screenshot. The other tabs remain visible so exercises and progress are clearly retained.

Below the common header place the small breadcrumb "Inglés", then the title "Bedroom" and gold subtitle "VOCABULARIO". Under it, show three small level chips in one row: "Inicial", "Avanzado", "Experto". Inicial is current; the others are neutral, not padlocked. Add the subtle progress text "0/6 preguntas · 0/2 rondas" without suggesting any completed work.

The main learning card has a burgundy chamfered armor frame, fine gold border, dark navy interior and a small plaque "APRENDE CON J.A.R.V.I.S.". Its first section says "8 palabras del dormitorio". Display exactly eight crisp vocabulary tiles in a two-column, four-row arrangement, each with a small tasteful object pictogram and a large correctly spelled English label:
"bed", "rug", "alarm clock", "guitar", "photos", "speaker", "cushions", "lights".
Use genuinely different object illustrations, all subordinate to the words. Keep tiles compact enough to leave room for the example and action. This is a vocabulary interface, not a diagram or infographic.

Below the tiles, include one clear example card with gold label "EJEMPLO" and exact English sentence "Have you got an alarm clock?". Under it, show the model responses on two restrained lines: "Yes, I have." and "No, I haven’t." A quiet secondary line may say "Pregunta por dos objetos del dormitorio."

At the bottom, show the existing pending listening session as "Reconoce el inventario · 0/3" and a wide crimson button "Continuar escucha". Under it place a quiet "Ver los 5 ejercicios" link to the exercises tab. This preserves the observed unfinished session without implying that any answer is complete. Fit the layout into one mobile frame with readable labels, clean spacing and no desktop sidebar. Preserve the lesson's beginning state. Avoid huge bedroom artwork, dense paragraphs, fabricated audio controls, scores or rewards. Preserve the observed small cloud sync status as "Guardando…", overriding a generic saved label in the shared header.
```

</details>

## Verificación en Vercel

[Captura del rediseño a 390 px CSS](../captures/deploy-f32408a/10-bedroom.jpg) con datos de prueba.
