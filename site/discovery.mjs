import { tasks, rankTasks } from './lib/discovery.mjs';

const form = document.querySelector('#discovery');
const panels = [...form.querySelectorAll('fieldset')];
const choices = document.querySelector('#task-options');
const estimates = document.querySelector('#task-hours');
const results = document.querySelector('#task-results');
const error = document.querySelector('#task-error');
const next = document.querySelector('#next-step');
const back = document.querySelector('#previous-step');
let step = 0;

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

for (const task of tasks) {
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.value = task.id;
  const choice = element('label', task.label);
  choice.prepend(box);
  choices.append(choice);

  const hours = document.createElement('input');
  Object.assign(hours, { type: 'number', min: '0.01', max: '10000', step: '0.01', inputMode: 'decimal', placeholder: 'Hours' });
  const row = element('label', task.label);
  row.append(hours);
  estimates.append(row);
  box.addEventListener('change', () => { error.hidden = true; });
}

function show(index) {
  step = index;
  panels.forEach((panel, i) => { panel.hidden = panel.disabled = i !== step; });
  document.querySelector('#step-count').textContent = 'STEP ' + (step + 1) + ' OF 3';
  next.textContent = ['Estimate time →', 'See opportunities →', 'Start over'][step];
  back.hidden = step === 0;
  const heading = panels[step].querySelector('h2');
  heading.focus({ preventScroll: true });
  if (form.getBoundingClientRect().top < 0 || form.getBoundingClientRect().bottom > innerHeight) {
    form.scrollIntoView({ block: 'start' });
  }
}

function render(entries) {
  results.replaceChildren();
  const ranked = rankTasks(entries);
  const hasHours = ranked.some(task => task.monthly !== null);
  document.querySelector('#basis').textContent = hasHours
    ? 'Ordered by current staff time, with unrated tasks last. Annual hours assume 12 similar months. Actual savings depend on the work that remains.'
    : 'Try these checks before commissioning a build. You can go back and add hours to compare effort.';
  for (const [i, task] of ranked.entries()) {
    const item = document.createElement('details');
    item.open = i === 0;
    const summary = element('summary', task.title);
    if (task.monthly !== null) {
      summary.append(element('span', task.monthly + ' h/mo'));
      item.append(element('p', 'Current effort: ' + (12 * task.monthly).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' staff hours per year.'));
    }
    item.prepend(summary);
    item.append(element('p', task.outcome), element('p', task.check));
    const request = element('a', 'Request this micro app');
    request.href = '/contact/?topic=Help%20me%20choose&task=' + task.id;
    item.append(request);
    if (task.demo) {
      const demo = element('a', 'Try the demo');
      demo.href = task.demo;
      item.append(demo);
    }
    results.append(item);
  }
}

back.addEventListener('click', () => show(step - 1));
form.addEventListener('submit', event => {
  event.preventDefault();
  if (step === 2) {
    form.reset();
    results.replaceChildren();
    show(0);
    return;
  }
  const selected = [];
  [...choices.querySelectorAll('input')].forEach((box, i) => {
    const row = estimates.children[i];
    row.hidden = !box.checked;
    const input = row.querySelector('input');
    input.disabled = !box.checked;
    if (box.checked) selected.push({ id: box.value, hours: input.value });
  });
  if (!selected.length) {
    error.hidden = false;
    choices.querySelector('input').focus();
    return;
  }
  if (step === 1) render(selected);
  show(step + 1);
});
form.hidden = false;
const start = document.querySelector('#find-tasks');
start.href = '#discovery';
start.addEventListener('click', () => {
  const target = panels[step].querySelector('input:enabled, summary');
  target?.focus({ preventScroll: true });
});
if (location.hash === '#discovery') form.scrollIntoView({ block: 'start' });
