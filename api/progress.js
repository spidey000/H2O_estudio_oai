import { createHash } from 'node:crypto';
import { get, put, BlobError, BlobPreconditionFailedError } from '@vercel/blob';
import { cleanAttempt, validAttempt } from '../public/model.js';

const pageSize = 1000;

async function readHistory(pathname) {
  const result = await get(pathname, {
    access: 'private',
    useCache: false,
    headers: { 'accept-encoding': 'identity' }
  });
  if (!result) return { entries: [], etag: null };
  // Conditional writes use the storage ETag, even if HTTP marks it as weak.
  return { entries: await new Response(result.stream).json(), etag: result.blob.etag.replace(/^W\//, '') };
}

function reply(res, status, value) {
  res.status(status).json(value);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const token = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization ?? '')?.[1];
  if (!token) return reply(res, 401, { error: 'Código de progreso inválido.' });
  if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) {
    return reply(res, 503, { error: 'El almacenamiento en la nube no está configurado.' });
  }
  const profile = createHash('sha256').update(token).digest('hex');
  const pathname = `progress/v1/${profile}.json`;

  try {
    if (req.method === 'GET') {
      const after = String(req.query?.after ?? '');
      if (after && !/^[a-f0-9-]{36}:\d{1,2}$/.test(after)) {
        return reply(res, 400, { error: 'Cursor inválido.' });
      }
      const { entries } = await readHistory(pathname);
      const start = after ? entries.findIndex(entry => entry.id === after) + 1 : 0;
      const page = entries.slice(start, start + pageSize);
      const next = start + page.length < entries.length ? page.at(-1).id : null;
      return reply(res, 200, { entries: page, next });
    }
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST');
      return reply(res, 405, { error: 'Método no admitido.' });
    }
    const { entries } = typeof req.body === 'string' ? JSON.parse(req.body) : req.body ?? {};
    if (!Array.isArray(entries) || entries.length < 1 || entries.length > 100 || !entries.every(validAttempt)) {
      return reply(res, 400, { error: 'Resultados inválidos.' });
    }
    for (let retry = 0; retry < 6; retry++) {
      const history = await readHistory(pathname);
      const merged = new Map(history.entries.map(entry => [entry.id, entry]));
      for (const entry of entries) {
        if (!merged.has(entry.id)) merged.set(entry.id, cleanAttempt(entry));
      }
      if (merged.size === history.entries.length) return reply(res, 200, { saved: true });
      try {
        await put(pathname, JSON.stringify([...merged.values()]), {
          access: 'private',
          contentType: 'application/json',
          addRandomSuffix: false,
          allowOverwrite: Boolean(history.etag),
          ...(history.etag ? { ifMatch: history.etag } : {})
        });
        return reply(res, 200, { saved: true });
      } catch (error) {
        if (!(error instanceof BlobPreconditionFailedError || (error instanceof BlobError && /already exists|overwrite/i.test(error.message)))) throw error;
      }
    }
    return reply(res, 409, { error: 'Guardado ocupado. Se volverá a intentar.' });
  } catch (error) {
    if (error instanceof SyntaxError) return reply(res, 400, { error: 'Formato inválido.' });
    console.error('Progress storage request failed:', error.name);
    return reply(res, 503, { error: 'Guardado en la nube temporalmente no disponible.' });
  }
}
