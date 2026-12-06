import { sampleJobs, sampleInvoices, reconcile, money, actionCsv } from '../../lib/reconciliation.mjs';

const get = id => document.getElementById(id);
const jobs = get('jobs');
const invoices = get('invoices');
const feedback = get('feedback');
const download = get('download');
const addInvoice = get('add-invoice');
const sampleInvoice = '\nJ-102,INV-202,320.00';
let current = null;
let fresh = false;

function statusBadge(status) {
  const badge = document.createElement('span');
  badge.className = 'status ' + (status === 'Matched' ? 'matched' : 'attention');
  badge.textContent = status;
  return badge;
}

function resultCard(result) {
  const card = document.createElement('li');
  const heading = document.createElement('div');
  heading.className = 'result-card-heading';
  const title = document.createElement('h3');
  title.textContent = result.id;
  heading.append(title, statusBadge(result.status));
  const client = document.createElement('p');
  client.className = 'result-card-client';
  client.textContent = result.client;
  const amounts = document.createElement('dl');
  amounts.className = 'result-amounts';
  for (const [label, value] of [['Job amount', result.expected], ['Invoiced', result.invoiced]]) {
    const group = document.createElement('div');
    const term = document.createElement('dt');
    const amount = document.createElement('dd');
    term.textContent = label;
    amount.textContent = value === null ? '—' : money(value);
    group.append(term, amount);
    amounts.append(group);
  }
  const action = document.createElement('p');
  action.className = 'result-card-action';
  action.textContent = result.action;
  card.append(heading, client, amounts, action);
  return card;
}

function render() {
  const body = get('results');
  const cards = get('result-cards');
  body.replaceChildren();
  cards.replaceChildren();
  const visibleResults = current.results.filter(result => get('show-matched').checked || result.status !== 'Matched');
  for (const result of visibleResults) {
    const row = document.createElement('tr');
    const values = [result.id, result.client, result.expected === null ? '—' : money(result.expected), money(result.invoiced), result.status, result.action];
    values.forEach((value, index) => {
      const cell = document.createElement('td');
      cell.textContent = value;
      if (index === 2 || index === 3) cell.className = 'numeric';
      if (index === 4) cell.replaceChildren(statusBadge(result.status));
      row.append(cell);
    });
    body.append(row);
    cards.append(resultCard(result));
  }
  if (!visibleResults.length) {
    const message = 'All sample jobs match. Turn on Show matched jobs to inspect them.';
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 6;
    cell.textContent = message;
    row.append(cell);
    body.append(row);
    const card = document.createElement('li');
    card.textContent = message;
    cards.append(card);
  }
  get('job-count').textContent = current.jobs;
  get('attention-count').textContent = current.attention;
  get('uninvoiced').textContent = money(current.notInvoiced);
}

function updateScenario() {
  const original = jobs.value === sampleJobs && invoices.value === sampleInvoices;
  const applied = jobs.value === sampleJobs && invoices.value === sampleInvoices + sampleInvoice;
  addInvoice.disabled = !original;
  if (original) addInvoice.textContent = 'Add $320 sample invoice';
  else if (applied) addInvoice.textContent = 'Sample invoice added';
  else addInvoice.textContent = 'Reset for sample';
}

function clearErrors() {
  for (const input of [jobs, invoices]) {
    input.removeAttribute('aria-invalid');
    get(input.id + '-error').textContent = '';
  }
}

function run() {
  clearErrors();
  try {
    const result = reconcile(jobs.value, invoices.value);
    current = result;
    fresh = true;
    render();
    download.disabled = false;
    feedback.className = 'feedback';
    feedback.textContent = 'Reconciled. ' + result.attention + ' items need review.';
  } catch (error) {
    fresh = false;
    download.disabled = true;
    feedback.className = 'feedback error';
    let input = null;
    if (error.input === 'jobs') input = jobs;
    else if (error.input === 'invoices') input = invoices;
    if (input) {
      const label = input === jobs ? 'Completed jobs' : 'Invoices';
      const row = error.row ? ', row ' + error.row : '';
      feedback.textContent = 'Check ' + label + row + '. Previous results remain.';
      get(input.id + '-error').textContent = (error.row ? 'Row ' + error.row + ': ' : '') + error.message;
      input.setAttribute('aria-invalid', 'true');
      get('sample-editor').open = true;
      input.focus();
    } else {
      feedback.textContent = error.message;
    }
  }
  updateScenario();
}

function reset() {
  jobs.value = sampleJobs;
  invoices.value = sampleInvoices;
  get('show-matched').checked = false;
  run();
}

for (const input of [jobs, invoices]) {
  input.addEventListener('input', () => {
    fresh = false;
    download.disabled = true;
    input.removeAttribute('aria-invalid');
    get(input.id + '-error').textContent = '';
    feedback.textContent = 'Inputs changed. Reconcile edited samples to update the results.';
    feedback.className = 'feedback';
    updateScenario();
  });
}
get('reconcile').addEventListener('click', run);
get('reset').addEventListener('click', reset);
get('show-matched').addEventListener('change', () => { if (current) render(); });
addInvoice.addEventListener('click', () => {
  if (addInvoice.disabled) return;
  invoices.value += sampleInvoice;
  run();
});

download.addEventListener('click', () => {
  if (!current || !fresh) return;
  const url = URL.createObjectURL(new Blob([actionCsv(current.results)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'sample-reconciliation-actions.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
reset();
