import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const source = await readFile(new URL('../site/contact/app.mjs', import.meta.url), 'utf8');
const html = await readFile(new URL('../site/contact/index.html', import.meta.url), 'utf8');

// Exercise the real DOM adapter without launching the test machine's mail client.
function requestPage(search = '') {
  const elements = new Map();
  for (const id of ['contact-form', 'app-name', 'context', 'inputs', 'outcome', 'feedback']) {
    const listeners = {};
    elements.set(id, {
      value: '', required: ['app-name', 'context', 'outcome'].includes(id), message: '',
      addEventListener(event, handler) { listeners[event] = handler; },
      setCustomValidity(message) { this.message = message; },
      reportValidity() { this.focused = true; },
      fire(event) { listeners[event]({ preventDefault() {} }); }
    });
  }
  const location = { search, href: '' };
  const document = {
    getElementById: id => elements.get(id),
    querySelector: () => ({ getAttribute: () => 'mailto:contact@step3software.com' })
  };
  runInNewContext(source, { document, location, URLSearchParams, encodeURIComponent });
  return { elements, location, submit: () => elements.get('contact-form').fire('submit') };
}

test('contact asks about work without a product selector',()=>{
  assert.doesNotMatch(html, /<select|micro app|app level/i);
  assert.match(html,/How do you do it today/);
});

test('request email includes every requirement with correctly encoded punctuation and no data loss', () => {
  const page = requestPage();
  const values = {
    'app-name': '  Sales & targets #1  ', context: 'Compare Café sales\nwith targets.',
    inputs: 'sales.csv + targets.csv', outcome: 'Export CSV; flag totals < target?'
  };
  for (const [id, value] of Object.entries(values)) page.elements.get(id).value = value;
  page.submit();
  const draft = new URL(page.location.href);
  assert.equal(draft.protocol, 'mailto:');
  assert.equal(draft.pathname, 'contact@step3software.com');
  assert.equal(draft.searchParams.get('subject'), 'Step3Software: Sales & targets #1');
  assert.equal(draft.searchParams.get('body'), [
    'Task: Sales & targets #1',
    'Current process:\nCompare Café sales\nwith targets.', 'Tools and files:\nsales.csv + targets.csv',
    'Desired change:\nExport CSV; flag totals < target?'
  ].join('\n\n'));
  for (const [id, value] of Object.entries(values)) assert.equal(page.elements.get(id).value, value);
  assert.match(page.elements.get('feedback').textContent, /answers are still here/);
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
    assert.match(new URL(page.location.href).searchParams.get('body'), /Tools and files:\nTo be discussed/);
  }
});
