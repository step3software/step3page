import { tasks } from '../lib/discovery.mjs';

import { signals } from '../lib/signals.mjs';

const params = new URLSearchParams(location.search);
const legacy = params.get('app');
const id = params.get('task') ?? (legacy === 'Form automation' ? 'entry' : legacy === 'Spreadsheet reconciliation' ? 'invoices' : null);
const selected = params.get('opportunity');
const signal = signals.find(row => row[3] === selected);
const task = signal ? {
  title:selected,
  context:'Review our current process for ' + selected.toLowerCase() + '.',
  outcome:'Identify the steps we can automate and what staff should review.'
} : tasks.find(item => item.id === id);
if (task) {
  const fields = { 'app-name': task.title, context: task.context, outcome: task.outcome };
  for (const [name, value] of Object.entries(fields)) {
    document.getElementById(name).value = value;
  }
  document.querySelector('.contact-copy .lead').textContent =
    'I’ve filled in a starting point for ' + task.title.toLowerCase() + '. Change anything that doesn’t fit your business.';
}
