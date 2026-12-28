import { tasks } from '../lib/discovery.mjs';

import { signals } from '../lib/signals.mjs';

const id = new URLSearchParams(location.search).get('task');
const selected = new URLSearchParams(location.search).get('opportunity');
const signal = signals.find(row => row[3] === selected);
const task = signal ? {
  title:selected, type:tasks.find(item => item.id === signal[4]).type,
  context:'Review our current process for ' + selected.toLowerCase() + '.',
  outcome:'Identify the steps we can automate and what staff should review.'
} : tasks.find(item => item.id === id);
if (task) {
  const fields = { 'app-type': task.type, 'app-name': task.title, context: task.context, outcome: task.outcome };
  for (const [name, value] of Object.entries(fields)) {
    document.getElementById(name).value = value;
  }
  document.querySelector('.contact-copy .lead').textContent =
    'We started a brief for ' + task.title.toLowerCase() + '. Edit it to fit your process before opening the email draft.';
}
