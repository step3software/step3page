import { tasks } from '../lib/discovery.mjs';

const id = new URLSearchParams(location.search).get('task');
const task = tasks.find(item => item.id === id);
if (task) {
  const fields = { 'app-type': task.type, 'app-name': task.title, context: task.context, outcome: task.outcome };
  for (const [name, value] of Object.entries(fields)) {
    document.getElementById(name).value = value;
  }
  document.querySelector('.contact-copy .lead').textContent =
    'We started a brief for ' + task.title.toLowerCase() + '. Edit it to fit your process before opening the email draft.';
}
