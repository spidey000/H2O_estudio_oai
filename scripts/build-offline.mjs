import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';

const root = new URL('../public/', import.meta.url);
const files = (await readdir(root)).filter(name => /^([\w-]+\.(js|css)|mark\.svg)$/.test(name) && name !== 'sw.js').sort();
const shell = ['/', ...files.map(name => '/' + name), '/assets/inter.woff2', '/assets/barlow-condensed-800.woff2'];
const sourceFile = new URL('sw.js', root);
const template = await readFile(sourceFile, 'utf8');
const contents = await Promise.all(shell.map(name => readFile(new URL(name === '/' ? 'index.html' : name.slice(1), root))));
const hash = createHash('sha256').update(template);
for (const content of contents) hash.update(content);
const output = template
  .replace('__H2O_SHELL_VERSION__', hash.digest('hex').slice(0, 20))
  .replace('/* shell:start */ [] /* shell:end */', JSON.stringify(shell));
const path = process.argv[2];
if (path) await writeFile(path, output);
else await writeFile(sourceFile, output);
