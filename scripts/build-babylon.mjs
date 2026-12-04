import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';

await build({ entryPoints:['public/runner-scene.js'], outfile:'public/vendor/babylon-runner.js',
  bundle:true, format:'esm', target:'es2022', minify:true, legalComments:'external',
  define:{ 'process.env.NODE_ENV':'"production"' } });
const license = await readFile('node_modules/@babylonjs/core/license.md','utf8');
await writeFile('public/vendor/babylon-LICENSE.md', license.replace(/\r\n/g,'\n').replace(/[ \t]+$/gm,''));
