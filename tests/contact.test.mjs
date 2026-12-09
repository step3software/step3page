import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const source = await readFile(new URL('../site/contact/app.mjs', import.meta.url), 'utf8');
const html = await readFile(new URL('../site/contact/index.html', import.meta.url), 'utf8');

// Exercise the real DOM adapter without launching the test machine's mail client.
function requestPage(search = '') {
  const elements = new Map();
  for (const id of ['contact-form', 'topic', 'app-type', 'app-name', 'context', 'inputs', 'outcome', 'feedback']) {
    const listeners = {};
    elements.set(id, {
      value: '', required: ['app-name', 'context', 'outcome'].includes(id), message: '',
      addEventListener(event, handler) { listeners[event] = handler; },
      setCustomValidity(message) { this.message = message; },
      reportValidity() { this.focused = true; },
      fire(event) { listeners[event]({ preventDefault() {} }); }
    });
  }
  for (const id of ['topic', 'app-type']) {
    const options = html.match(new RegExp('<select id="' + id + '"[^>]*>([\\s\\S]*?)</select>'))[1];
    const element = elements.get(id);
    element.options = [...options.matchAll(/<option>([^<]+)<\/option>/g)].map(match => ({ value: match[1] }));
    element.value = element.options[0].value;
  }
  const location = { search, href: '' };
  const document = {
    getElementById: id => elements.get(id),
    querySelector: () => ({ getAttribute: () => 'mailto:contact@step3software.com' })
  };
  runInNewContext(source, { document, location, URLSearchParams, encodeURIComponent });
  return { elements, location, submit: () => elements.get('contact-form').fire('submit') };
}

test('app links preselect known levels and examples while unknown query values keep safe defaults', () => {
  for (const level of ['Basic App', 'Moderate App', 'Complex App']) {
    const page = requestPage('?topic=' + encodeURIComponent(level) + '&app=Form%20automation');
    assert.equal(page.elements.get('topic').value, level);
    assert.equal(page.elements.get('app-type').value, 'Form automation');
  }
  const unknown = requestPage('?topic=Unexpected&app=%3Cscript%3E');
  assert.equal(unknown.elements.get('topic').value, 'Basic App');
  assert.equal(unknown.elements.get('app-type').value, 'Reporting app');
});

test('request email includes every requirement with correctly encoded punctuation and no data loss', () => {
  const page = requestPage('?topic=Moderate%20App&app=Spreadsheet%20reconciliation');
  const values = {
    'app-name': '  Sales & targets #1  ', context: 'Compare Café sales\nwith targets.',
    inputs: 'sales.csv + targets.csv', outcome: 'Export CSV; flag totals < target?'
  };
  for (const [id, value] of Object.entries(values)) page.elements.get(id).value = value;
  page.submit();
  const draft = new URL(page.location.href);
  assert.equal(draft.protocol, 'mailto:');
  assert.equal(draft.pathname, 'contact@step3software.com');
  assert.equal(draft.searchParams.get('subject'), 'Step3Software: Moderate App — Sales & targets #1');
  assert.equal(draft.searchParams.get('body'), [
    'App level: Moderate App', 'App type: Spreadsheet reconciliation', 'App name: Sales & targets #1',
    'Job to be done:\nCompare Café sales\nwith targets.', 'Inputs:\nsales.csv + targets.csv',
    'Required result and rules:\nExport CSV; flag totals < target?'
  ].join('\n\n'));
  for (const [id, value] of Object.entries(values)) assert.equal(page.elements.get(id).value, value);
  assert.match(page.elements.get('feedback').textContent, /requirements remain/);
});

test('blank requirements block composition, retain drafts and recover when edited; inputs are optional', () => {
  for (const invalid of ['app-name', 'context', 'outcome']) {
    const page = requestPage();
    for (const id of ['app-name', 'context', 'outcome']) page.elements.get(id).value = 'A requirement';
    const field = page.elements.get(invalid);
    field.value = '   ';
    page.submit();
    assert.equal(page.location.href, '');
    assert.equal(field.focused, true);
    assert.ok(field.message);
    assert.equal(field.value, '   ');
    field.value = 'Corrected requirement';
    field.fire('input');
    assert.equal(field.message, '');
    page.submit();
    assert.match(new URL(page.location.href).searchParams.get('body'), /Inputs:\nTo be discussed/);
  }
});
