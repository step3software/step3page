import { example, prepareMapping } from '../../lib/automation.mjs';
const get = id => document.getElementById(id);
const keys = Object.keys(example), form = get('source-form'), feedback = get('feedback'), fill = get('fill');
let prepared = null;
function clearErrors() { for (const key of keys) { get(key + '-error').textContent = ''; get(key).removeAttribute('aria-invalid'); } }
function clearPreview(message) {
  prepared = null; fill.disabled = true;
  const row = document.createElement('tr'), td = document.createElement('td'); td.colSpan = 3; td.textContent = message; row.append(td); get('mapping-results').replaceChildren(row);
}
form.addEventListener('input', () => { clearPreview('Source changed. Preview mapping again before filling.'); feedback.textContent = 'Source changed. The mock portal has not been updated.'; feedback.className = 'feedback'; });
form.addEventListener('submit', event => {
  event.preventDefault(); clearErrors();
  const result = prepareMapping(Object.fromEntries(keys.map(key => [key, get(key).value])));
  if (!result.valid) {
    clearPreview('Correct the highlighted fields, then preview again.');
    for (const [key, message] of Object.entries(result.errors)) { get(key + '-error').textContent = message; get(key).setAttribute('aria-invalid', 'true'); }
    feedback.textContent = 'Correct the highlighted fields. Nothing has been filled.'; feedback.className = 'feedback error';
    get(Object.keys(result.errors)[0]).focus(); return;
  }
  prepared = result; get('mapping-results').replaceChildren();
  for (const row of result.rows) {
    const tr = document.createElement('tr');
    for (const value of [row.label, row.value, row.label]) { const td = document.createElement('td'); td.textContent = value; tr.append(td); }
    get('mapping-results').append(tr);
  }
  fill.disabled = false; feedback.className = 'feedback'; feedback.textContent = '6 fields are ready. Review the values, then fill the mock form.';
});
fill.addEventListener('click', () => {
  if (!prepared) return;
  for (const key of keys) get('target-' + key).value = prepared.values[key];
  get('target-status').textContent = '6 fields populated. This is a simulation; no employee was created.';
  feedback.textContent = 'Mock form filled. No data was sent or submitted.'; fill.disabled = true;
});
function reset() {
  for (const key of keys) { get(key).value = example[key]; get('target-' + key).value = ''; }
  clearErrors(); clearPreview('Preview mapping to review the values before filling.');
  get('target-status').textContent = 'The mock portal is empty. Preview the mapping first.';
  feedback.textContent = ''; feedback.className = 'feedback';
}
get('reset').addEventListener('click', reset); reset();
