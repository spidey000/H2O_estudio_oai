#!/usr/bin/env node
// Node 24, sin dependencias. --write-assets actualiza metadatos; no aprueba estética.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { SUBJECTS } from '../public/model.js';
import { lessonArtwork, workshopArtwork } from '../public/mission-ui.js';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const design = path.join(repo, 'docs/design');
const writeAssets = process.argv.includes('--write-assets');
const kinds = new Set(['dashboard', 'catalog', 'lesson', 'exercise', 'dialog', 'exam', 'progress']);
const statuses = new Set(['draft', 'reference-ready', 'implemented-verified']);
const imageExtension = /\.(png|jpe?g|gif|webp|avif|svg|bmp|tiff?)$/i;
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const master = 'references/00-style-master.png';
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const readJson = name => JSON.parse(fs.readFileSync(path.join(design, name), 'utf8'));

function safeFile(relative) {
  assert(typeof relative === 'string' && relative.length > 0, 'Ruta vacía o inválida.');
  assert(!path.isAbsolute(relative) && !relative.includes('\\') && !relative.includes('\0')
    && !relative.includes(':') && !relative.split('/').some(part => ['', '.', '..'].includes(part)), `Ruta no permitida: ${relative}`);
  const absolute = path.resolve(design, relative);
  const within = candidate => {
    const remainder = path.relative(fs.realpathSync(design), candidate);
    return remainder !== '' && !remainder.startsWith(`..${path.sep}`)
      && remainder !== '..' && !path.isAbsolute(remainder);
  };
  assert(within(absolute), `Ruta fuera de docs/design: ${relative}`);
  assert(fs.existsSync(absolute), `Falta ${relative}`);
  assert(within(fs.realpathSync(absolute)), `Enlace fuera de docs/design: ${relative}`);
  assert(fs.statSync(absolute).isFile(), `No es un archivo: ${relative}`);
  return absolute;
}

function scanImages(folder) {
  const absolute = path.join(design, folder);
  assert(fs.existsSync(absolute), `Falta el directorio ${folder}`);
  assert(!fs.lstatSync(absolute).isSymbolicLink(), `No se admiten enlaces en directorios: ${folder}`);
  const files = [];
  for (const entry of fs.readdirSync(absolute, { withFileTypes: true })) {
    const relative = `${folder}/${entry.name}`;
    assert(!entry.isSymbolicLink(), `No se admiten enlaces en imágenes: ${relative}`);
    if (entry.isDirectory()) files.push(...scanImages(relative));
    else if (imageExtension.test(entry.name)) files.push(relative);
  }
  return files;
}

function inspectImage(relative) {
  const bytes = fs.readFileSync(safeFile(relative));
  const extension = path.extname(relative).toLowerCase();
  const data = { bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
  if (extension === '.png') {
    assert(bytes.length >= 24 && bytes.subarray(0, 8).equals(pngSignature)
      && bytes.toString('ascii', 12, 16) === 'IHDR', `Firma PNG inválida: ${relative}`);
    data.width = bytes.readUInt32BE(16);
    data.height = bytes.readUInt32BE(20);
    assert(data.width > 0 && data.height > 0, `Dimensiones PNG inválidas: ${relative}`);
  } else {
    assert(['.jpg', '.jpeg'].includes(extension), `Formato no admitido: ${relative}`);
    assert(bytes.length >= 4 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255,
      `Firma JPEG inválida: ${relative}`);
  }
  return data;
}

function checkPalette(tokens) {
  const palette = tokens.palette;
  assert(palette && typeof palette === 'object' && !Array.isArray(palette), 'Falta tokens.palette.');
  assert(Object.keys(palette).length === 11, 'La paleta debe contener 11 colores.');
  const cssFiles = [path.join(design, 'tokens.css')];
  const publicCss = path.join(repo, 'public/stark-ui.css');
  if (fs.existsSync(publicCss)) cssFiles.push(publicCss);
  const variables = new Set();
  for (const [name, token] of Object.entries(palette)) {
    assert(token && /^#[\da-f]{6}$/i.test(token.value), `Color inválido: ${name}`);
    assert(/^--[a-z][a-z\d-]*$/i.test(token.cssVariable), `Variable CSS inválida: ${name}`);
    assert(!variables.has(token.cssVariable), `Variable CSS duplicada: ${token.cssVariable}`);
    variables.add(token.cssVariable);
    for (const cssPath of cssFiles) {
      const css = fs.readFileSync(cssPath, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      const expression = new RegExp(`(?:^|[;{}])\\s*${token.cssVariable}\\s*:\\s*([^;}]+)`, 'g');
      const values = [...css.matchAll(expression)].map(match => match[1].trim().toLowerCase());
      assert(values.length > 0 && values.every(value => value === token.value.toLowerCase()),
        `Color distinto o ausente: ${token.cssVariable} en ${path.relative(repo, cssPath)}`);
    }
  }
}

function checkLessonArtwork() {
  const illustrations = new Set();
  for (const lesson of SUBJECTS.flatMap(subject => subject.lessons)) {
    const name = lesson.table ? workshopArtwork(lesson.table) : lessonArtwork[lesson.id];
    assert(typeof name === 'string' && /^[a-z][a-z-]+$/.test(name), `Falta ilustración para ${lesson.id}`);
    assert(!illustrations.has(name), `Ilustración reutilizada en otra lección: ${name}`);
    illustrations.add(name);
    const file = path.join(repo, 'public/assets/stark', `${name}.webp`);
    assert(fs.existsSync(file), `Falta el recurso ${name}.webp para ${lesson.id}`);
    const bytes = fs.readFileSync(file);
    assert(bytes.length > 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP',
      `Formato WebP inválido para ${lesson.id}`);
  }
  return illustrations.size;
}

function main() {
  assert(process.argv.slice(2).every(arg => arg === '--write-assets'),
    'Uso: node scripts/check-design.mjs [--write-assets]');
  const manifest = readJson('screens.json');
  const tokens = readJson('tokens.json');
  const inventory = readJson('assets.json');
  if (manifest.lesson_illustrations !== undefined) safeFile(manifest.lesson_illustrations);
  assert(Array.isArray(manifest.screens) && manifest.screens.length > 0, 'screens debe ser una lista no vacía.');
  assert(Array.isArray(inventory.assets), 'assets debe ser una lista.');
  checkPalette(tokens);
  const ids = new Set();
  for (const screen of manifest.screens) {
    assert(typeof screen.id === 'string' && screen.id.length > 0 && !ids.has(screen.id),
      `ID de pantalla inválido o duplicado: ${screen.id}`);
    ids.add(screen.id);
    assert(kinds.has(screen.kind), `Tipo no admitido en ${screen.id}: ${screen.kind}`);
    assert(statuses.has(screen.status), `Estado no admitido en ${screen.id}: ${screen.status}`);
    safeFile(screen.spec);
    if (screen.image !== undefined) safeFile(screen.image);
    if (screen.current_capture !== undefined) safeFile(screen.current_capture);
    assert(screen.status !== 'implemented-verified' || screen.current_capture,
      `Falta la captura vigente de ${screen.id}.`);
    assert(screen.status !== 'reference-ready' || screen.image || screen.current_capture,
      `Falta la referencia visual de ${screen.id}.`);
  }
  safeFile(master);
  const discovered = [...scanImages('references'), ...scanImages('captures')];
  const registered = new Map();
  for (const asset of inventory.assets) {
    safeFile(asset.path);
    assert(!registered.has(asset.path), `Asset duplicado: ${asset.path}`);
    assert(typeof asset.role === 'string' && asset.role.length > 0, `Falta role: ${asset.path}`);
    registered.set(asset.path, asset);
  }
  if (!writeAssets) {
    for (const file of discovered) assert(registered.has(file), `Imagen sin registrar: ${file}`);
  }
  const paths = [...new Set([...registered.keys(), ...discovered])].sort();
  const nextAssets = paths.map(file => {
    const current = registered.get(file) ?? {
      path: file, role: file === master ? 'style-master'
        : file.startsWith('captures/') ? 'original-mobile-capture' : 'generated-visual-reference',
    };
    const actual = inspectImage(file);
    if (!writeAssets) {
      assert(current.bytes === actual.bytes, `Bytes distintos: ${file}`);
      assert(current.sha256 === actual.sha256, `SHA-256 distinto: ${file}`);
    }
    for (const dimension of ['width', 'height']) {
      if (current[dimension] !== undefined) {
        assert(Number.isInteger(current[dimension]) && current[dimension] > 0, `Dimensión inválida: ${file}`);
        if (!writeAssets && actual[dimension] !== undefined)
          assert(current[dimension] === actual[dimension], `Dimensiones PNG distintas: ${file}`);
      }
    }
    // Conserva role y metadatos JPEG; las dimensiones PNG provienen del IHDR real.
    return { ...current, ...actual };
  });
  const available = new Set(nextAssets.map(asset => asset.path));
  for (const screen of manifest.screens) {
    for (const file of [screen.image, screen.current_capture].filter(Boolean))
      assert(available.has(file), `Referencia sin asset: ${file}`);
  }
  assert(available.has(master), 'El master debe figurar en assets.json.');
  if (writeAssets) {
    fs.writeFileSync(path.join(design, 'assets.json'), JSON.stringify({ ...inventory, assets: nextAssets }, null, 2) + '\n');
    console.log('Metadatos actualizados; --write-assets no aprueba la estética ni la fidelidad del diseño.');
  }
  console.log(`OK diseño: ${ids.size} pantallas, ${nextAssets.length} imágenes de referencia, ${checkLessonArtwork()} lecciones ilustradas y 11 colores${writeAssets ? ' (assets actualizados)' : ' (solo lectura)'}.`);
}

try { main(); }
catch (error) {
  console.error(`ERROR diseño: ${error.message}`);
  process.exitCode = 1;
}
