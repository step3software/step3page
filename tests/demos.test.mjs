import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { reconcile, cents, parseCsv, actionCsv, sampleJobs, sampleInvoices } from '../site/lib/reconciliation.mjs';
import { example, prepareMapping } from '../site/lib/automation.mjs';
import { build } from '../scripts/build.mjs';

test('sample reconciliation has five review items and exactly $560 of jobs with no invoice', () => {
  const result = reconcile(sampleJobs, sampleInvoices);
  assert.equal(result.jobs, 6); assert.equal(result.matched, 2); assert.equal(result.attention, 5); assert.equal(result.notInvoiced, 56000);
  assert.deepEqual(result.results.map(x => [x.id, x.status]), [
    ['J-101', 'Matched'], ['J-102', 'Not invoiced'], ['J-103', 'Amount differs'], ['J-104', 'Multiple invoices'],
    ['J-105', 'Matched'], ['J-106', 'Not invoiced'], ['J-999', 'Job not found']
  ]);
  assert.equal(result.results.find(x => x.id === 'J-103').amount, 2500);
});
test('adding the missing invoice updates the independent missing-work total', () => {
  const result = reconcile(sampleJobs, sampleInvoices + '\nJ-102,INV-202,320.00');
  assert.equal(result.notInvoiced, 24000); assert.equal(result.matched, 3); assert.equal(result.attention, 4);
});
test('money is exact in integer cents and rejects fractional cents, signs and ambiguous formatting', () => {
  assert.equal(cents('0'), 0); assert.equal(cents('0.1'), 10); assert.equal(cents('275.50'), 27550);
  for (const value of ['-2', '2.001', '1,000', '', 'NaN', '1e3', '100000000']) assert.throws(() => cents(value));
});
test('CSV handles quoted commas, doubled quotes, CRLF and embedded newlines', () => {
  const rows = parseCsv('id,name\r\n1,"A, B"\r\n2,"A ""quoted"" name"\r\n3,"Two\nlines"', ['id', 'name']);
  assert.deepEqual(rows.map(x => x.name), ['A, B', 'A "quoted" name', 'Two\nlines']);
});
test('malformed, duplicate and empty identifiers stop reconciliation instead of inventing a match', () => {
  assert.throws(() => parseCsv('id,name\n1,"unclosed', ['id', 'name']), /quoted/);
  assert.throws(() => parseCsv('id,id\n1,2', ['id']), /Required columns/);
  assert.throws(() => parseCsv('id,name\n1,Two,Three', ['id', 'name']), /number of columns/);
  assert.throws(() => parseCsv('id,name\n1,', ['id', 'name']), /required value/);
  assert.throws(() => reconcile(sampleJobs + '\nJ-101,Duplicate,10', sampleInvoices), /unique job_id/);
  assert.throws(() => reconcile(sampleJobs, sampleInvoices + '\nJ-101,INV-201,10'), /unique invoice_id/);
});
test('duplicate invoice amounts are never classified as a unique match or missing revenue', () => {
  const result = reconcile('job_id,client,amount\nX,Example,100.00', 'job_id,invoice_id,amount\nX,A,50\nX,B,50');
  assert.equal(result.results[0].status, 'Multiple invoices'); assert.equal(result.notInvoiced, 0);
});
test('action CSV exports only exceptions and neutralizes spreadsheet formula prefixes', () => {
  const result = reconcile('job_id,client,amount\n=TEST,@Example,10', 'job_id,invoice_id,amount\nOTHER,One,5');
  const csv = actionCsv(result.results);
  assert.match(csv, /"'=TEST"/); assert.match(csv, /"'@Example"/);
  assert.equal(actionCsv(reconcile(sampleJobs, sampleInvoices).results).split('\r\n').filter(Boolean).length, 6);
});
test('form preparation trims source values and maps exactly six explicit fields', () => {
  const result = prepareMapping({ ...example, firstName: '  Taylor  ', unexpected: 'must not map' });
  assert.equal(result.valid, true); assert.equal(result.values.firstName, 'Taylor'); assert.equal(result.rows.length, 6);
  assert.equal(Object.hasOwn(result.values, 'unexpected'), false);
});
test('form preparation rejects incomplete fields, malformed email and impossible calendar dates', () => {
  for (const patch of [{ firstName: '' }, { email: 'invalid' }, { startDate: '2027-02-30' }, { startDate: 'not-a-date' }, { role: 'x'.repeat(81) }])
    assert.equal(prepareMapping({ ...example, ...patch }).valid, false);
  assert.equal(prepareMapping({ ...example, startDate: '2028-02-29' }).valid, true);
});
test('production build resolves templates, links every local resource and produces a complete hash manifest', async () => {
  const output = await mkdtemp(join(tmpdir(), 'step3-build-'));
  try {
    const manifest = await build({ release: true, output });
    const paths = new Set(manifest.map(x => x.path));
    assert.ok(manifest.every(x => x.sha256.length === 64));
    assert.ok(paths.has('index.html')); assert.ok(paths.has('demos/reconciliation/app.mjs'));
    for (const item of manifest.filter(x => x.path.endsWith('.html'))) {
      const html = await readFile(join(output, item.path), 'utf8');
      assert.ok(html.includes('href="/#fractional-cto"'));
      assert.doesNotMatch(html.replace(/<[^>]*>/g," "), /\bapps?\b|microsoftware/i);
      assert.doesNotMatch(html, /{{[A-Z_]+}}/); assert.match(html, /<main id="main"/);
      assert.match(html, /contact@step3software.com/); assert.doesNotMatch(html, /birding|knowledge-assistant/i);
      for (const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
        let target = match[1].slice(1); if (!target || target.endsWith('/')) target += 'index.html';
        assert.ok(paths.has(target), item.path + ' links to missing ' + target);
      }
    }
    const homepage = await readFile(join(output, 'index.html'), 'utf8');
    const sample = reconcile(sampleJobs, sampleInvoices);
    assert.ok(homepage.includes('id="discovery"'));
    assert.ok(paths.has('discovery.mjs') && paths.has('contact/discovery.mjs') && paths.has('lib/discovery.mjs'));
    assert.ok(homepage.includes('$' + (sample.notInvoiced / 100).toFixed(2)));
    assert.ok(homepage.includes('href="/contact/"'));
    const cto = homepage.match(/<section [^>]*id="fractional-cto"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(cto);
    assert.match(cto, /equity in your business/);
    assert.doesNotMatch(cto, /micro app|app level|\/contact\//i);
    assert.ok(homepage.includes('<h1>All the efficiency.<br><em>None of the slop.</em></h1>'));
    assert.ok(homepage.includes('id="find-tasks">Start my assessment'));
    assert.ok(homepage.includes('href="#services">See what we automate'));
    assert.match(homepage, /id="apps"[\s\S]*id="demos"[\s\S]*id="fractional-cto"/);
    assert.ok(cto.includes('mailto:contact@step3software.com?subject=Fractional%20CTO%20inquiry'));
    assert.doesNotMatch(homepage, /https?:\/\/[^"]+\.(?:js|css)/);
    const receipt = JSON.parse(await readFile(join(output, 'release-manifest.json')));
    assert.equal(receipt.release, true); assert.equal(receipt.files.length, manifest.length);
  } finally { await rm(output, { recursive: true, force: true }); }
});

test('Azure candidate stays on Free and configures static modules with a same-origin assessment endpoint', async () => {
  const template = JSON.parse(await readFile(new URL('../infra/azure-static-web-app.json', import.meta.url)));
  assert.equal(template.resources.length, 1);
  assert.equal(template.resources[0].type, 'Microsoft.Web/staticSites');
  assert.deepEqual(template.resources[0].sku, { name: 'Free', tier: 'Free' });
  const config = JSON.parse(await readFile(new URL('../site/staticwebapp.config.json', import.meta.url)));
  assert.equal(config.mimeTypes['.mjs'], 'text/javascript');
  assert.match(config.globalHeaders['Content-Security-Policy'], /connect-src 'self'/);
  assert.equal(config.platform.apiRuntime, 'node:22');
  const deployment = await readFile(new URL('../.github/workflows/deploy-azure.yml', import.meta.url), 'utf8');
  assert.match(deployment, /workflow_dispatch/);
  assert.match(deployment, /api_location: api/);
  assert.doesNotMatch(deployment, /^\s+(push|pull_request):/m);
  assert.match(deployment, /github.ref == 'refs\/heads\/master'/);
});
test('build removes stale generated files and refuses unrelated output directories', async () => {
  const output = await mkdtemp(join(tmpdir(), 'step3-build-'));
  try {
    const { writeFile } = await import('node:fs/promises');
    await writeFile(join(output, 'obsolete.html'), 'obsolete release');
    const manifest = await build({ release: true, output });
    assert.ok(!manifest.some(x => x.path === 'obsolete.html'));
    assert.ok(!(await readdir(output)).includes('obsolete.html'));
    await assert.rejects(() => build({ output: tmpdir() }), /Refuse to replace/);
  } finally { await rm(output, { recursive: true, force: true }); }
});

test('directory pages resolve the same module with or without a trailing slash', async () => {
  const origin = 'https://example.test';
  for (const route of ['/contact', '/demos/reconciliation', '/demos/form-automation']) {
    const html = await readFile(new URL('../site' + route + '/index.html', import.meta.url), 'utf8');
    const moduleSource = html.match(/<script type="module" src="([^"]+)"/)[1];
    assert.equal(new URL(moduleSource, origin + route).pathname, route + '/app.mjs');
    assert.equal(new URL(moduleSource, origin + route + '/').pathname, route + '/app.mjs');
  }
});
