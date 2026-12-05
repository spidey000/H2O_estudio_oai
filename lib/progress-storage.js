import { get, put } from '@vercel/blob';

// Each application attempt gets at most one SDK attempt. The client owns retries.
process.env.VERCEL_BLOB_RETRIES = '0';

export const blobStorage = { get, put };

export class SimulatedBlob {
  files = new Map();
  count = { simple: 0, advanced: 0, bytes: 0 };
  version = 0;
  failure;
  beforePut;

  async get(pathname) {
    this.count.simple++;
    if (this.failure) throw this.failure;
    const file = this.files.get(pathname);
    if (!file) return null;
    this.count.bytes += Buffer.byteLength(file.body);
    return { stream: new Response(file.body).body, blob: { etag: file.etag } };
  }

  async put(pathname, body, { ifMatch, allowOverwrite }) {
    this.count.advanced++;
    await this.beforePut?.();
    if (this.failure) throw this.failure;
    const existing = this.files.get(pathname);
    if (existing ? !allowOverwrite || ifMatch !== existing.etag : Boolean(ifMatch)) {
      throw Object.assign(new Error('ETag conflict'), { code: 'ETAG_CONFLICT' });
    }
    const etag = 'mock-' + ++this.version;
    this.files.set(pathname, { body, etag });
    return { etag };
  }

  seed(pathname, state) {
    this.files.set(pathname, { body: JSON.stringify(state), etag: 'mock-' + ++this.version });
  }
}
