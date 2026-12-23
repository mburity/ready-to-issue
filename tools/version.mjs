// Stamps index.html with a version for style.css and every file in src/, so a browser never mixes new files with cached old ones.
// Run `npm run version` before publishing. `npm test` fails when the stamp is out of date.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, root), 'utf8').replaceAll('\r\n', '\n');

export function stamp(html) {
  const files = readdirSync(new URL('src/', root)).filter(f => f.endsWith('.js')).sort().map(f => `src/${f}`);
  const hash = createHash('sha256');
  for (const f of ['style.css', ...files]) hash.update(f).update(read(f));
  const v = hash.digest('hex').slice(0, 10);
  const imports = { three: './vendor/three.module.js', ...Object.fromEntries(files.map(f => [`./${f}`, `./${f}?v=${v}`])) };
  return html.replace(/href="style\.css[^"]*"/, `href="style.css?v=${v}"`)
    .replace(/<script type="importmap">.*?<\/script>/s, `<script type="importmap">${JSON.stringify({ imports })}</script>`)
    .replace(/src="src\/main\.js[^"]*"/, `src="src/main.js?v=${v}"`);
}
export const page = () => read('index.html');

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) writeFileSync(new URL('index.html', root), stamp(page()));
