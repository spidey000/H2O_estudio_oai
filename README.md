# h2o_estudio_oai

Centro de estudio de Hugo. La asignatura de Matemáticas incluye las tablas del 1 al 10, con práctica y repaso rápido en cada lección. En Práctica combinada se pueden seleccionar varias tablas para resolverlas en una misma ronda.

## Desarrollo

Requiere Node.js 24.

```bash
npm ci
npm run check
npm run dev
```

La web se abre en http://localhost:3000. Sin credenciales de almacenamiento, la práctica, el progreso en curso y las estadísticas funcionan con el almacenamiento del navegador.

## Producción

El proyecto se despliega en Vercel con archivos estáticos en `public/` y la función Node.js en `api/progress.js`. Conecta un almacén **privado** de Vercel Blob al proyecto y vuelve a desplegar. La función utiliza `BLOB_READ_WRITE_TOKEN` o las credenciales OIDC de Vercel y `BLOB_STORE_ID`.

Cada navegador genera un código de recuperación aleatorio. El servidor usa su hash como identificador de almacenamiento. El código permite abrir el mismo historial desde otro navegador y se debe conservar en privado. Los ajustes y la ronda en curso se conservan en el navegador; los resultados se sincronizan con la nube cuando hay conexión.
