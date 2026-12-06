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
| [GALLERY.md](GALLERY.md) | Capturas reales vigentes por recorrido |
| [screens.json](screens.json) | Índice de las 20 pantallas con su ficha y captura vigente |
| [screens/](screens/) | Una ficha por pantalla con su ruta, comportamiento y referencia |
| [references/](references/) | Lámina maestra de componentes |
| [captures/](captures/) | Capturas móviles vigentes de la aplicación |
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

## Uso desde Codex

El [AGENTS.md raíz](../../AGENTS.md) remite a esta documentación antes de cualquier cambio de interfaz. El [README del proyecto](../../README.md) ofrece el mismo acceso. Las imágenes están versionadas aquí, sin depender de enlaces temporales del chat ni de rutas del ordenador que creó las propuestas.

La guía raíz se mantiene breve y remite a documentación específica, siguiendo el mecanismo de [instrucciones de proyecto de Codex](https://learn.chatgpt.com/docs/agent-configuration/agents-md). Una sesión de Codex debe trabajar con una copia actualizada del repositorio para disponer de estos archivos.

```bash
node scripts/check-design.mjs
```

Esta comprobación detecta referencias rotas y cambios de archivos; la fidelidad estética y la usabilidad requieren además abrir las imágenes y revisar la implementación en móvil.
