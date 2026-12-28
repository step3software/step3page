import { steps, activeAnswers } from './lib/questions.mjs';
import { signals } from './lib/signals.mjs';

const get = id => document.getElementById(id);
const form = get('discovery');
const fields = get('questions');
const heading = get('section-title');
const back = get('previous-step');
const next = get('next-step');
const issue = get('assessment-error');
const output = get('full-report');
const preview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const answers = {};
const pages = steps({}).length;
let index = 0;
let pending = false;

function node(tag, text = '', className = '') {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  return el;
}

function link(label, href) {
  const a = node('a', label);
  a.href = href;
  return a;
}

function select(id, title, options, placeholder = 'Choose an answer') {
  const label = node('label', title);
  const input = node('select');
  input.id = id;
  input.required = true;
  input.add(new Option(placeholder, ''));
  for (const [value, caption] of Object.entries(options)) input.add(new Option(caption, value));
  input.value = answers[id] ?? '';
  label.append(input);
  return label;
}

function renderQuestions(changed) {
  const list = steps(answers)[index][1];
  for (const old of [...fields.querySelectorAll('select')]) {
    if (!list.some(q => q.id === old.id)) {
      delete answers[old.id];
      old.parentElement.remove();
    }
  }
  list.forEach((q, i) => {
    if (get(q.id)) return;
    const label = select(q.id, q.label, q.options);
    label.querySelector('select').addEventListener('change', event => {
      answers[q.id] = event.target.value;
      renderQuestions(true);
    });
    fields.insertBefore(label, fields.children[i] ?? null);
  });
  if (changed) issue.hidden = true;
}

function gate() {
  const matches = signals.filter(([id, choices]) => choices.split(' ').includes(answers[id]))
    .sort((a,b) => Number(b[2] === answers.priority) - Number(a[2] === answers.priority));
  const first = matches.slice(0,3).map(m => m[3]).join(' · ');
  heading.textContent = matches.length ? matches.length + (matches.length === 1 ? ' opportunity' : ' opportunities') + ' to explore' : 'Your operations review';
  fields.append(node('p', first || 'No clear gaps surfaced. Your report includes checks to run before investing in new software.', 'signal'));
  if (matches.length) {
    const details = node('details');
    details.append(node('summary', 'Estimate the value of staff time (optional)'));
    const choices = Object.fromEntries(matches.map(([id,,, title]) => [id,title]));
    const choice = select('focus-task', 'Choose one process', choices);
    const picker = choice.querySelector('select');
    picker.value = matches[0][0];
    details.append(choice);
    for (const [id, title] of [['hours','Current staff hours per month'], ['remaining','Hours per month if improved, including review'], ['rate','Hourly labor cost in USD (optional)']]) {
      const label = node('label', title);
      const input = node('input');
      Object.assign(input, { type: 'number', id, min: id === 'remaining' ? '0' : '0.01', max: '10000', step: '0.01', inputMode: 'decimal' });
      label.append(input);
      details.append(label);
    }
    picker.addEventListener('change', () => details.querySelectorAll('input').forEach(input => { input.value = ''; }));
    fields.append(details);
  }
  const address = node('label', 'Email address for the full report');
  const input = node('input');
  Object.assign(input, { id:'email', type:'email', required:true, maxLength:254, autocomplete:'email', placeholder:'you@company.com' });
  address.append(input);
  fields.append(address);
  if (!preview) {
    const label = node('label','I’d like Phillip to contact me about implementation.', 'permission');
    const opt = node('input');
    Object.assign(opt, { id:'follow-up', type:'checkbox' });
    label.prepend(opt);
    fields.append(label);
  }
  fields.append(node('p', preview ? 'Local preview. Use a fictional address. No email is sent or saved.' :
    'Submitting sends your answers and email to Step3Software for this assessment. Microsoft 365 delivers the report and keeps a copy in our sent mail. No newsletter signup.'));
}

function render(move = true) {
  fields.replaceChildren();
  issue.hidden = true;
  back.hidden = index === 0;
  get('step-count').textContent = 'STEP ' + (index + 1) + ' OF ' + (pages + 1);
  get('assessment-progress').value = index + 1;
  if (index < pages) {
    heading.textContent = steps(answers)[index][0];
    renderQuestions(false);
  } else gate();
  next.textContent = index === pages ? (preview ? 'Preview full report' : 'Email my full report') :
    index === pages - 1 ? 'Preview opportunities →' : 'Continue →';
  if (move) {
    heading.focus({ preventScroll: true });
    if (form.getBoundingClientRect().top < 0 || form.getBoundingClientRect().bottom > innerHeight) form.scrollIntoView();
  }
}

function showReport({ report, preview: local }) {
  const intro = node('div', '', 'report-intro');
  const title = node('h2', 'Your automation plan');
  title.tabIndex = -1;
  intro.append(node('p', local ? 'LOCAL PREVIEW · NO EMAIL SENT' : 'REPORT ACCEPTED FOR EMAIL DELIVERY', 'eyebrow'),
    title, node('p', report.profile, 'lead'), node('p', report.order));
  if (report.scenario) intro.append(node('p', report.scenario, 'scenario'));
  const actions = node('div', '', 'actions');
  const print = node('button', 'Print or save PDF');
  print.onclick = () => window.print();
  const restart = node('button', 'New assessment', 'secondary');
  restart.onclick = () => {
    for (const key of Object.keys(answers)) delete answers[key];
    index = 0;
    output.hidden = true;
    output.replaceChildren();
    form.closest('.hero').hidden = false;
    render();
  };
  actions.append(print, restart);
  intro.append(actions);
  const content = node('div');
  if (report.recommendations.length) {
    const first = report.recommendations[0];
    intro.insertBefore(node('p', 'Start with ' + first.title.toLowerCase() + '. ' + first.check, 'start-here'), actions);
  }
  content.append(node('h3', 'Before you invest'));
  const list = node('ul');
  for (const tip of report.guidance) list.append(node('li', tip));
  content.append(list);
  for (const [i, item] of report.recommendations.entries()) {
    const article = node('article');
    article.append(node('p', item.ai ? 'OPTIONAL AI · HUMAN REVIEW' : 'RULE-BASED AUTOMATION', 'eyebrow'),
      node('h3', (i + 1) + '. ' + item.title), node('p', item.evidence, 'evidence'),
      node('p', item.action), node('strong','First check'), node('p', item.check),
      link('Discuss this workflow', '/contact/?topic=Help%20me%20choose&opportunity=' + encodeURIComponent(item.title)));
    if (item.key === 'invoice') article.append(link('Try invoice matching', '/demos/reconciliation/'));
    if (item.key === 'transfer' && item.brief === 'entry') article.append(link('Try form automation', '/demos/form-automation/'));
    content.append(article);
  }
  output.replaceChildren(intro, content);
  form.closest('.hero').hidden = true;
  output.hidden = false;
  title.focus({ preventScroll:true });
  output.scrollIntoView();
}

function warn(message) {
  issue.textContent = message;
  issue.hidden = false;
  issue.focus();
}

back.onclick = () => { if (index && !pending) { index--; render(); } };
form.addEventListener('input', () => { issue.hidden = true; });
form.addEventListener('invalid', event => {
  const details = event.target.closest('details');
  if (details) details.open = true;
}, true);

form.onsubmit = async event => {
  event.preventDefault();
  if (pending) return;
  if (index < pages) {
    const clean = activeAnswers(answers);
    for (const key of Object.keys(answers)) if (!Object.hasOwn(clean, key)) delete answers[key];
    index++;
    render();
    return;
  }
  let estimate = null;
  if (get('hours') && ['hours','remaining','rate'].some(id => get(id).value !== '')) {
    const hours = get('hours').valueAsNumber;
    const remaining = get('remaining').valueAsNumber;
    if (!hours || !(remaining <= hours)) {
      fields.querySelector('details').open = true;
      return warn('Enter current hours and remaining hours between zero and the current total, or clear all estimates.');
    }
    estimate = { key:get('focus-task').value, hours, remaining, rate:get('rate').valueAsNumber || null };
  }
  const body = { answers:activeAnswers(answers), estimate, email:get('email').value.trim(), followUp:get('follow-up')?.checked ?? false };
  pending = next.disabled = back.disabled = fields.inert = true;
  issue.hidden = true;
  const button = next.textContent;
  next.textContent = 'Preparing report…';
  try {
    const response = await fetch('/api/assessment', { method:'POST', headers:{ 'Content-Type':'application/json' },
      body:JSON.stringify(body), signal:AbortSignal.timeout(20000) });
    if (response.status === 400) return warn('Check your email address and answers, then try again.');
    if (response.status === 429) return warn('Report requests are limited. Check your inbox or try again in an hour.');
    if (!response.ok) throw Error();
    showReport(await response.json());
    fields.replaceChildren();
  } catch {
    warn('We could not confirm delivery. Your answers are still here. Check your inbox before retrying or contact Phillip.');
  } finally {
    pending = next.disabled = back.disabled = fields.inert = false;
    next.textContent = button;
  }
};

render(false);
form.hidden = false;
get('find-tasks').href = '#discovery';
function locate() {
  if (!output.hidden) output.scrollIntoView();
  else {
    form.scrollIntoView();
    fields.querySelector('select,input')?.focus({ preventScroll: true });
  }
}
for (const anchor of document.querySelectorAll('a[href$="#discovery"]')) anchor.addEventListener('click', event => {
  event.preventDefault();
  locate();
});
if (location.hash === '#discovery') locate();
