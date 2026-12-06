# Referencia visual de HUGO · Laboratorio Stark

**Entrada principal para Codex y para cualquier persona que diseñe o implemente la interfaz.** Este directorio conserva la estética móvil de Iron Man/Stark y la convierte en reglas, imágenes y fichas reutilizables dentro del propio repositorio.

## Empieza aquí

1. Lee la [guía canónica](STYLE_GUIDE.md) y los [tokens de diseño](tokens.json).
2. Usa la [lámina visual maestra](references/00-style-master.png) para los componentes y las [capturas vigentes](GALLERY.md#capturas-vigentes) para ver cómo se usan en la aplicación.
3. Consulta la ficha y el campo `current_capture` de la pantalla en [screens.json](screens.json).
4. Para una pantalla o contenido nuevo, sigue [GENERATION.md](GENERATION.md) y usa [SCREEN_TEMPLATE.md](SCREEN_TEMPLATE.md). Genera su imagen específica antes de dar por terminado el trabajo.

Para revisar el avance y las medallas, usa la [ficha vigente de la ruta de niveles](variants/06-water-medals.md) y sus capturas reales. La ficha reúne el patrón compartido de Inicio, catálogos, lecciones, tarjetas de ejercicio y resultados.

![Lámina maestra de componentes de HUGO](references/00-style-master.png)

## Qué hay aquí

| Recurso | Uso |
|---|---|
| [STYLE_GUIDE.md](STYLE_GUIDE.md) | Identidad, jerarquía, componentes, adaptación móvil y estados |
| [tokens.json](tokens.json) / [tokens.css](tokens.css) | Valores exactos; las variables existentes se reutilizan, no se duplica la paleta |
| [GALLERY.md](GALLERY.md) | Capturas reales vigentes por recorrido, con archivo de propuestas y revisiones anteriores |
| [screens.json](screens.json) | Índice de las 20 pantallas y sus capturas vigentes, fichas y referencias anteriores |
| [screens/](screens/) | Una ficha por pantalla: contenido, orden, estado, cambios y prompt de origen |
| [Variantes A/B del ciclo del agua](variants/06-water-information-actions.md) | Comparación de información y controles: dorado suave o texto sin cajas; propuestas sin aprobar ni implementar |
| [references/](references/) | Lámina maestra, dirección visual inicial y 16 imágenes de rediseño, con nombres estables |
| [captures/](captures/) | Capturas móviles de la aplicación agrupadas por revisión y originales aportados por el usuario |
| [REVIEW.md](REVIEW.md) | Variaciones detectadas en las maquetas y cómo normalizarlas |
| [GENERATION.md](GENERATION.md) / [SCREEN_TEMPLATE.md](SCREEN_TEMPLATE.md) | Procedimiento y plantilla para ampliar el conjunto |
| [assets.json](assets.json) | Inventario con tamaños y SHA-256 para comprobar integridad |
| [check-design.mjs](../../scripts/check-design.mjs) | Comprobación de manifiesto, referencias, hashes y tokens |

## Reglas que se mantienen en todas las pantallas

- Fondo grafito y paneles azul oscuro; rojo/burdeos, dorado y reactor cian como identidad.
- Cabecera **HUGO** común y un solo título de página debajo.
- Inter y Barlow Condensed 800 ya disponibles en el proyecto; sin añadir fuentes por pantalla.
- Una acción principal por tarea y controles de 44 px CSS como mínimo, habitualmente 48 px.
- Marcos finos y brillo selectivo. El botón desactivado se distingue del habilitado.
- Teclado integrado en la práctica numérica: tres columnas, cero de doble ancho y borrar.
- Estados y valores procedentes de la aplicación, nunca fijados a partir de las imágenes.
- Una referencia visual específica y una ficha para cada pantalla y nuevo contenido incorporado.

## Qué copiar y qué adaptar

Las propuestas muestran una dirección de diseño. No son implementaciones terminadas ni una afirmación de que todos sus detalles hayan sido aprobados. Se conservan sin retocarlas para mantener la trazabilidad; [REVIEW.md](REVIEW.md) identifica los detalles que deben normalizarse.

Para presentación, aplica la guía y los tokens, y consulta la captura vigente y la ficha de la pantalla. Para contenido y comportamiento, consulta los datos y controladores reales. Los prompts heredados documentan la evolución de las propuestas.

Las 16 capturas numeradas proceden de `https://h2oestudiooai.vercel.app/`, a 390 × 844 CSS px y DPR 2, con página completa cuando era necesario. La captura inicial aportada por el usuario conserva su resolución original. Sus cifras pertenecen a momentos distintos. El conjunto inicial cubre las **16 vistas inspeccionadas**, incluidas dos ventanas de diálogo, y sirve de base para registrar las siguientes.

## Uso desde Codex

El [AGENTS.md raíz](../../AGENTS.md) remite a esta documentación antes de cualquier cambio de interfaz. El [README del proyecto](../../README.md) ofrece el mismo acceso. Las imágenes están versionadas aquí, sin depender de enlaces temporales del chat ni de rutas del ordenador que creó las propuestas.

La guía raíz se mantiene breve y remite a documentación específica, siguiendo el mecanismo de [instrucciones de proyecto de Codex](https://learn.chatgpt.com/docs/agent-configuration/agents-md). Una sesión de Codex debe trabajar con una copia actualizada del repositorio para disponer de estos archivos.

```bash
node scripts/check-design.mjs
```

Esta comprobación detecta referencias rotas y cambios de archivos; la fidelidad estética y la usabilidad requieren además abrir las imágenes y revisar la implementación en móvil.
