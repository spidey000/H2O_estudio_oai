import { access, cp, lstat, mkdtemp, open, readFile, rename, rm } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const input = resolve(process.argv[2] ?? fileURLToPath(new URL('../BuildWeb', import.meta.url)));
const publicDir = fileURLToPath(new URL('../../../public/', import.meta.url));
const destination = join(publicDir, 'carrera-unity');

async function checkFile(directory, name, gzip = false) {
  const path = join(directory, name);
  const file = await lstat(path);
  if (!file.isFile() || !file.size) throw new Error(`Archivo web inválido: ${name}`);
  if (!gzip) return;
  const handle = await open(path, 'r');
  try {
    const magic = Buffer.alloc(2);
    await handle.read(magic);
    if (magic[0] !== 0x1f || magic[1] !== 0x8b) throw new Error(`Falta la compresión Gzip en ${name}`);
  } finally {
    await handle.close();
  }
}

async function stage() {
  if (input === destination || input.startsWith(destination + sep) || destination.startsWith(input + sep))
    throw new Error('Elige como entrada la carpeta independiente que exportó Unity.');
  const release = JSON.parse(await readFile(join(input, 'runner-release.json'), 'utf8'));
  if (release.target !== 'public') throw new Error('Exporta con H2O → Exportar juego web para preparar el despliegue.');
  const html = await readFile(join(input, 'index.html'), 'utf8');
  for (const [field, suffix] of Object.entries({
    loader: '.loader.js', dataUrl: '.data.unityweb', frameworkUrl: '.framework.js.unityweb', codeUrl: '.wasm.unityweb',
  })) {
    const match = html.match(new RegExp(`\\b${field}\\s*:\\s*['"]Build/([^'"/\\\\]+)['"]`));
    if (!match?.[1].endsWith(suffix)) throw new Error(`El HTML de Unity no contiene un archivo válido para ${field}.`);
    await checkFile(input, join('Build', match[1]), suffix.endsWith('.unityweb'));
  }
  for (const file of ['runner.css', 'runner.js', 'inter.woff2', 'barlow-condensed-800.woff2']) await checkFile(input, file);

  const transaction = await mkdtemp(join(publicDir, '.carrera-unity-'));
  const next = join(transaction, 'next');
  const previous = join(transaction, 'previous');
  let preserveBackup = false;
  try {
    await cp(input, next, { recursive: true });
    const existed = await access(destination).then(() => true, error => {
      if (error.code !== 'ENOENT') throw error;
      return false;
    });
    if (existed) await rename(destination, previous);
    try {
      await rename(next, destination);
    } catch (error) {
      if (existed) {
        preserveBackup = true;
        await rename(previous, destination);
        preserveBackup = false;
      }
      throw error;
    }
  } finally {
    if (!preserveBackup) await rm(transaction, { recursive: true, force: true });
  }
  console.log('Exportación lista en public/carrera-unity/index.html');
}

stage().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
