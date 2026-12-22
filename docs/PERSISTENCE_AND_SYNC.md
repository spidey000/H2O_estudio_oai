# Persistencia y sincronización

## Flujo y contrato

Vercel Blob conserva el perfil consolidado en `progress/v2/hugo.json`. En el navegador, `SyncManager` recibe cambios de `app.js` y los guarda en IndexedDB. El objeto de estudio combina el historial remoto con las operaciones pendientes. Una lectura de arranque, una petición manual o el regreso de la conexión puede actualizar una copia antigua. Abrir la misma app en otra pestaña reutiliza su caché. Una pestaña sin cambios deja de hacer peticiones automáticas una vez cargado el historial.

- Envía al controlador un intento con ID estable y su ronda actualizada juntos. El guardado registra los dos en una transacción. Las respuestas usan `ronda:índice`. Se consolidan las versiones sucesivas de los ajustes y de cada ronda.
- Usa `saveRound` para iniciar una ronda explícita, registrar una respuesta o avanzar tras resolverla. Usa `saveSettings` para ajustes. Marca borradores y pausas con `cloud: false`. Si un ejercicio concede una medalla por sí mismo, calcula el hito desde los intentos y solicita prioridad a través del mismo gestor.
- Carrera de refuerzos registra eventos de lógica, como resolver un portal, completar un encuentro o terminar una partida. La animación, los movimientos y la cuenta atrás se mantienen en el motor. Al pausar, el controlador registra un punto de reanudación local. Cada partida acumula un registro reproducible de eventos y el servidor vuelve a validar el recorrido y calcular los resultados. El historial de Hugo y la clasificación familiar se deduplican por partida.
- El modo Administrador mantiene un perfil de prueba en memoria. El editor «Editar progreso de Hugo» actúa sobre el perfil de estudio al pulsar «Guardar progreso». El gestor pide autorización a la API, guarda los cambios firmados en IndexedDB y los envía con prioridad al salir del modo Administrador. La autorización no consume operaciones de Blob. [Ficha y capturas del editor](design/screens/17-administrador.md)
- La interfaz del gestor es `enqueue(data, { deviceRounds, priority })`. Devuelve cuando la escritura local termina. `run({ manual, refresh })` solicita red y respeta los límites. Los callbacks reflejan el estado y la disponibilidad. Ningún juego o ejercicio puede guardar directamente en Blob ni crear su propio temporizador de sincronización.

La base `h2o-progress` tiene cuatro depósitos. `queue` conserva identificador, perfil, tipo, fecha, datos, reintentos, estado y esquema. `device` guarda las rondas locales, incluidos sus borradores. `meta` guarda el último perfil consolidado, la disponibilidad, los contadores por día y la coordinación. `confirmed` guarda identificadores confirmados durante 31 días. Las estadísticas, medallas, clasificaciones y récords que se muestran se obtienen a partir de esos datos. En el arranque se importan los puntos de guardado de Carrera de refuerzos de la antigua cola local. Para nuevas versiones, añade un paso de migración en `onupgradeneeded` y conserva las operaciones sin confirmar.

## Sincronización

El intervalo ordinario es de diez minutos con cambios. Terminar una ronda, lección, examen o partida, ganar una medalla o guardar ajustes solicita prioridad. La prioridad agrupa tras cinco segundos desde el comienzo del lote y mantiene al menos cinco minutos entre escrituras en estado normal. La petición manual comparte el mismo intervalo mínimo, la espera por fallos y los límites. Los borradores y el tiempo capturado durante una pausa se quedan en el dispositivo. Al ocultar o cerrar la pestaña se actualiza el punto local cuando corresponde. La persistencia de los resultados se inicia cuando se registra cada evento.

Web Locks coordina el envío de pestañas y BroadcastChannel difunde los cambios. Como alternativas se usan un arrendamiento en IndexedDB con caducidad y eventos de almacenamiento. Los cierres de pestañas liberan Web Locks de forma automática. Una revisión de la cola se elimina solo al confirmar su lote. Si se pierde la cookie tras un cierre forzado, la API la renueva mediante HEAD sin acceder a Blob. Un punto de guardado más reciente, generado durante el envío, permanece en la cola. Las solicitudes fallidas aplican espera exponencial con jitter y la cabecera `Retry-After`. Ante suspensión, la primera pausa es de al menos seis horas y se conserva al recargar la app.

## Fusión y compatibilidad

La API recupera y valida el historial en cada lote, añade intentos únicos, aplica los ajustes más recientes y compara el avance de las rondas. Escribe condicionalmente con ETag. Un conflicto conserva el lote para releer y volver a fusionar. La comparación canónica ignora `updated` cuando el contenido es idéntico. Un lote repetido vuelve a confirmarse aunque ya se haya integrado y no requiera escritura. Después de una escritura o una confirmación idempotente, el navegador actualiza la copia local y los identificadores confirmados en la misma transacción.

La ruta original y los identificadores permanecen. La API lee los historiales anteriores en formato de lista y objeto. Si falta el perfil original o no es válido, devuelve 503 y conserva la cola. Los clientes anteriores conservan acceso de lectura. Para enviar progreso necesitan recargar y usar el nuevo protocolo. Los registros de dos intentos con el mismo identificador se consolidan como una sola respuesta. Por cada ejercicio se muestra una ronda para continuar, y los intentos de las distintas rondas se conservan en el historial.

Cada ajuste de medallas se guarda en `medals` por identificador de ejercicio. Un ajuste de lección o asignatura abarca sus ejercicios del catálogo. Los niveles 0 a 3 fijan las medallas de partida y las respuestas posteriores permiten seguir avanzando. Un ajuste con nivel nulo restaura el progreso calculado con toda la práctica. El más reciente por ejercicio prevalece al fusionar. Los intentos y puntos mantienen su historial.

## Cuotas y contabilidad

Hobby incluye 1 GB de almacenamiento al mes, 10.000 operaciones simples, 2.000 avanzadas y 10 GB de transferencia de Blob. Una lectura privada sin caché es una operación simple. Cada escritura condicional, copia o listado se presupuesta como avanzada. Este flujo usa una lectura por petición, una escritura si hay datos efectivos y, al importar, una lectura adicional. No usa listados, copias, mantenimiento periódico ni reintentos internos del SDK. Se presupuestan conservadoramente los intentos fallidos y las respuestas perdidas. Las cabeceras internas indican el trabajo que la API llegó a intentar y los bytes de descarga del perfil. Las métricas de Observability incluyen el consumo real del proveedor y de otras herramientas. [Documentación oficial de Vercel Blob](https://vercel.com/docs/vercel-blob/usage-and-pricing)

| Escrituras estimadas | Estado | Intervalo ordinario |
| ---: | --- | ---: |
| 0–599 | Normal | 10 min |
| 600–799 | Preventivo | 15 min |
| 800–949 | Elevado | 20 min |
| 950–1.099 | Crítico | 30 min |
| 1.100 | Límite operativo | Cola local |

La actualización automática del historial al iniciar o reconectar reutiliza la copia local durante una hora. La consulta manual sin cambios puede refrescarla a partir de 15 minutos. Las lecturas simultáneas de la misma instancia comparten una petición en curso. Cada escritura sigue leyendo directamente el original antes de fusionar.

Configura los umbrales con `H2O_BLOB_TARGET`, `H2O_BLOB_PREVENTIVE`, `H2O_BLOB_CRITICAL` y `H2O_BLOB_LIMIT`. Los valores deben ser enteros positivos, ordenados y con límite de hasta 1.500 para conservar 500 de margen como mínimo. Con los valores por defecto quedan 900 operaciones avanzadas de margen. En la nube, el contador compartido y el último envío se incluyen en la escritura de progreso, con una ventana conservadora de 30 días más el día parcial. ETag hace que el límite compartido incluya las escrituras aplicadas en todos los dispositivos. Los fallos, peticiones ajenas al gestor, consumo anterior, actividad del panel y otros almacenes de la cuenta pueden consumir el margen. La función no dispone de un contador global estricto para esas operaciones. El navegador usa su propia estimación para moderar intentos, lecturas y transferencia. Las cifras del cliente y del contador incluido en el perfil son distintas de las de facturación.

## Recuperar el almacén suspendido

En producción, cada instancia que detecta la suspensión evita volver a tocar Blob durante la espera indicada, al menos seis horas. El navegador vuelve a comprobar al expirar la espera aunque tenga una copia local sin cambios. Mantén la pestaña visible o vuelve a abrirla. La cola solo se elimina tras el acuse del lote. Un perfil ausente o inválido sigue bloqueando escrituras. La espera del navegador no determina el fin de la suspensión del proveedor.

1. Conserva el almacén, las credenciales y la ruta original. Comprueba el estado en Vercel cuando se acerque el fin del periodo de cuota.
2. En cada dispositivo con cambios, abre la aplicación. El panel de nube permite exportar la cola local a JSON para conservar una copia. Mantén IndexedDB de ese origen.
3. Tras la espera persistente, el gestor verifica el acceso durante el arranque o al enviar un lote. Carga el historial, valida el formato y fusiona antes de escribir.
4. Si hay ETag concurrente, deja que reintente. Repite con los demás dispositivos cuando sea posible. Comprueba que cada uno indique la confirmación y que los resultados aparezcan una sola vez. Evita las pruebas que escriban en el perfil real.

## Pruebas y simulación

```bash
npm ci
npm run check
node scripts/check-design.mjs
node --test tests/persistence.test.mjs
node scripts/simulate-blob.mjs
PORT=3200 npm run dev
python scripts/check-persistence-browser.py --case tabs
python scripts/check-persistence-browser.py --case outage
python scripts/check-persistence-browser.py --case cached
python scripts/check-persistence-browser.py --case medal
```

Para las pruebas de navegador instala Playwright para Python y usa Chromium. Reinicia el servidor simulado entre escenarios. La prueba familiar usa `H2O_DEV_CLOCK_RATE=180 PORT=3200 node dev.mjs` y `python scripts/check-runner-family-browser.py http://localhost:3200 /tmp/h2o-runner`. Usa el mismo reloj acelerado para `python scripts/check-persistence-browser.py --case inflight`. Actúa exclusivamente en el servidor local de pruebas. Preview usa el mismo adaptador aislado en memoria. En producción, verifica primero el SHA y usa una sola lectura del perfil sin publicar respuestas de prueba.

La simulación mensual admite `--minutes 30,60,120,180`, `--days`, `--games`, `--answers`, `--devices`, `--interval`, `--priorities`, `--error-rate`, `--retries`, `--profile-bytes` y `--game-events`. El escenario predeterminado supone 30 días, dos dispositivos, dos respuestas por minuto, 50 hitos por partida y perfil de 143 KiB. La estimación anterior cuenta guardados separados por respuesta e hito. Una sesión real con varias acciones dentro del antiguo debounce puede haber consumido menos. Las cifras de transferencia son del tramo Blob a función. El tráfico de la función al navegador y de la caché se mide aparte.

| Min/día | Versión | Simples | Cuota simple | Avanzadas | Cuota avanzada | MB Blob | Cuota transferencia |
|---:|---|---:|---:|---:|---:|---:|---:|
| 30 | Anterior | 3487 | 34.9% | 3427 | 171.4% | 510.6 | 5.11% |
| 30 | Nueva | 165 | 1.7% | 105 | 5.3% | 24.2 | 0.24% |
| 60 | Anterior | 8444 | 84.4% | 8384 | 419.2% | 1236.5 | 12.37% |
| 60 | Nueva | 255 | 2.5% | 195 | 9.8% | 37.3 | 0.37% |
| 120 | Anterior | 16829 | 168.3% | 16769 | 838.4% | 2464.3 | 24.64% |
| 120 | Nueva | 435 | 4.3% | 375 | 18.8% | 63.7 | 0.64% |
| 180 | Anterior | 25213 | 252.1% | 25153 | 1257.7% | 3692.0 | 36.92% |
| 180 | Nueva | 616 | 6.2% | 556 | 27.8% | 90.2 | 0.90% |

## Límites conocidos

La app puede reabrirse sin conexión una vez instalado el service worker. Las ilustraciones, voces y recursos 3D adicionales dependen del caché disponible. En un navegador que deniega o borra el almacenamiento, el dispositivo no puede garantizar la recuperación de los datos. Mantén la aplicación abierta si el navegador avisa de un error al guardar. El JSON de respaldo sirve para conservar e inspeccionar operaciones y no se importa automáticamente.

El contenido consolidado es un documento único. Los lotes limitan el tamaño de las peticiones y se vacían gradualmente. El tamaño del perfil completo y el de una partida Sin fin están sujetos al límite de respuesta y petición de Vercel Functions. Si el historial o una partida se acercan a 4 MB, hará falta paginar la respuesta o segmentar el registro. Las escrituras de rutas de juego simultáneas conservan los resultados por identificador, mientras la interfaz presenta un único punto de reanudación por ejercicio.

## Revisión móvil

El panel de perfil se comprobó con Chromium usando el servidor simulado. Las capturas muestran [cambios pendientes a 390 × 844](capturas/persistencia/perfil-390.png) y [nube suspendida a 320 × 740](capturas/persistencia/perfil-suspendido-320.png). La captura de suspensión corresponde a un dispositivo que todavía no tiene el historial inicial.
