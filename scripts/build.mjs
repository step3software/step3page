import { rules } from '../api/rules.mjs';
import { tmpdir } from 'node:os';
import { cp, mkdir, readdir, readFile, writeFile, rm } from 'node:fs/promises';
import { resolve, join, relative, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export async function build({ release = false, output = join(root, 'dist') } = {}) {
  const config = JSON.parse(await readFile(join(root, 'site/site-config.json'), 'utf8'));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.email ?? '')) throw new Error('Configure a real contact email before building.');
  if (new URL(config.origin).protocol !== 'https:') throw new Error('The canonical origin must use HTTPS.');
  const header = '<a class="skip-link" href="#main">Skip to content</a><header class="site-header"><div class="wrap header-inner"><a class="brand" href="/" aria-label="Step3Software home"><img src="/assets/logo.svg" alt="" width="154" height="78"></a><nav aria-label="Main navigation"><a href="/#discovery">Assessment</a><a href="/#services">Automation</a><a href="/#demos">Demos</a><a href="/#fractional-cto">Fractional CTO</a><a class="nav-contact" href="/contact/">Contact</a></nav></div></header>';
  const footer = '<footer class="site-footer"><div class="wrap footer-inner"><a class="brand" href="/" aria-label="Step3Software home"><img src="/assets/logo.svg" alt="" width="124" height="63"></a><p>Business automation and fractional CTO services.</p><a href="mailto:' + escape(config.email) + '">' + escape(config.email) + '</a></div></footer>';
  output = resolve(output);
  const expected = join(root, 'dist');
  const testDirectory = dirname(output) === resolve(tmpdir()) && basename(output).startsWith('step3-build-');
  if (output !== expected && !testDirectory) throw new Error('Refuse to replace a directory outside the generated dist or an owned build-test directory.');
  // Resolve and restrict the generated destination before removing stale artifacts.
  await rm(output, { recursive: true, force: true });
  await mkdir(output, { recursive: true });
  await cp(join(root, 'site'), output, { recursive: true });
  await cp(join(root, 'api/questions.mjs'), join(output, 'lib/questions.mjs'));
  const signals = rules.map(([id, choices, goal, title,,, brief]) => [id, choices, goal, title, brief]);
  await writeFile(join(output, 'lib/signals.mjs'), 'export const signals = ' + JSON.stringify(signals) + ';\n');
  const files = [];
  async function walk(folder) { for (const entry of await readdir(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) await walk(path); else files.push(path);
  } }
  await walk(output);
  const manifest = [];
  for (const path of files.sort()) {
    if (path.endsWith('release-manifest.json')) continue;
    if (path.endsWith('.html')) {
      const html = (await readFile(path, 'utf8')).replaceAll('{{HEADER}}', header).replaceAll('{{FOOTER}}', footer).replaceAll('{{EMAIL}}', escape(config.email));
      if (/{{[A-Z_]+}}/.test(html)) throw new Error('Unresolved template in ' + relative(output, path));
      await writeFile(path, html);
    }
    const bytes = await readFile(path);
    manifest.push({ path: relative(output, path).replaceAll('\\', '/'), bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
  }
  await writeFile(join(output, 'release-manifest.json'), JSON.stringify({ release, files: manifest }, null, 2) + '\n');
  return manifest;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const manifest = await build({ release: process.argv.includes('--release') });
  console.log('Built ' + manifest.length + ' static files in dist. ' + manifest.reduce((n, x) => n + x.bytes, 0) + ' bytes.');
}
