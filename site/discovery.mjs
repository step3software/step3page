import { steps, activeAnswers, shortlist } from './lib/questions.mjs';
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
const answers = {work:[], problems:[]};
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

function renderQuestions() {
  const list = steps(answers)[index][1];
  if (index < 2) {
    for (const q of list) {
      const label = select(q.id, q.label, q.options);
      label.querySelector('select').onchange = event => { answers[q.id] = event.target.value; };
      fields.append(label);
    }
    return;
  }
  const key = index === 2 ? 'work' : 'problems';
  fields.append(node('p', index === 2
    ? 'Select all that apply, or continue to the problems you see.'
    : answers.work.length ? 'Select any that apply, or continue with just your tasks.' : 'Select at least one issue, or go back to choose a task.'));
  const grid = node('div', '', 'pick-grid');
  for (const [id,,text] of list) {
    const label = node('label', text);
    const box = node('input');
    Object.assign(box, {type:'checkbox', value:id, checked:answers[key].includes(id)});
    box.onchange = () => {
      answers[key] = [...grid.querySelectorAll(':checked')].map(input => input.value);
    };
    label.prepend(box);
    grid.append(label);
  }
  fields.append(grid);
}

function gate() {
  const matches = shortlist(answers, signals);
  heading.textContent = 'What could you save?';
  fields.append(node('p', 'Your plan covers ' + matches.slice(0, 2).map(m => m.title.toLowerCase()).join(' and ') +
    (matches.length > 2 ? ', plus other opportunities.' : '.')));
  const hours = node('label','Total hours a month spent on this work');
  const time = node('input');
  Object.assign(time,{id:'hours',type:'number',min:'0.01',max:'10000',step:'0.01',required:true,inputMode:'decimal',placeholder:'Estimate across your team'});
  hours.append(time);
  const percent = node('fieldset', '', 'reduction');
  percent.append(node('legend','What if you cut that time by…'));
  for (const value of [10,25,50]) {
    const option = node('label', value + '%');
    const radio = node('input');
    Object.assign(radio,{type:'radio', name:'percent', value, checked:value === 25});
    option.prepend(radio);
    percent.append(option);
  }
  const rate = node('label','Hourly labor cost in USD (optional)');
  const cost = node('input');
  Object.assign(cost,{id:'rate',type:'number',min:'0.01',max:'10000',step:'0.01',inputMode:'decimal',placeholder:'Include to see dollar value'});
  rate.append(cost);
  fields.append(hours, percent, rate);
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
    renderQuestions();
  } else gate();
  next.textContent = index === pages ? (preview ? 'Preview full report' : 'Email my full report') :
    index === pages - 1 ? 'Estimate savings →' : 'Continue →';
  if (move) {
    heading.focus({ preventScroll: true });
    if (form.getBoundingClientRect().top < 0 || form.getBoundingClientRect().bottom > innerHeight) form.scrollIntoView();
  }
}

function showReport({ report, preview: local }) {
  const { savings, recommendations } = report;
  const intro = node('div','','report-intro');
  const title = node('h2', savings.headline);
  title.tabIndex = -1;
  intro.append(node('p','POTENTIAL TIME SAVINGS','eyebrow'), title,
    node('p',savings.annual,'annual'), node('p',savings.basis),
    node('p',local ? 'Local preview. No email sent.' : 'Report accepted for email delivery.'));
  const actions = node('div', '', 'actions');
  const print = node('button', 'Print or save PDF');
  print.onclick = () => window.print();
  const restart = node('button', 'New assessment', 'secondary');
  restart.onclick = () => {
    for (const key of Object.keys(answers)) delete answers[key];
    Object.assign(answers, { work:[], problems:[] });
    index = 0;
    output.hidden = true;
    output.replaceChildren();
    form.closest('.hero').hidden = false;
    render();
  };
  actions.append(print, restart);
  intro.append(actions);
  const content = node('div');
  content.append(node('h3', 'Your top ' + recommendations.length + ' recommendations'));
  for (const [i,item] of recommendations.entries()) {
    const article = node('article');
    article.append(node('h3', (i+1) + '. ' + item.title), node('p',item.action));
    const details = node('details');
    details.append(node('summary','First check'),node('p',item.check));
    if (item.topic) {
      details.append(link('Discuss this workflow', '/contact/?topic=Help%20me%20choose&opportunity=' + encodeURIComponent(item.topic)));
      if (item.key === 'invoice') details.append(link('Try invoice matching', '/demos/reconciliation/'));
      if (item.key === 'transfer' && item.brief === 'entry') details.append(link('Try form automation', '/demos/form-automation/'));
    }
    article.append(details);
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

form.onsubmit = async event => {
  event.preventDefault();
  if (pending) return;
  if (index < pages) {
    const clean = activeAnswers(answers);
    if (index === pages - 1 && !(clean.work.length || clean.problems.length)) {
      return warn('Choose a problem here or go back to select a task.');
    }
    Object.assign(answers, clean);
    for (const key of Object.keys(answers)) if (!Object.hasOwn(clean, key)) delete answers[key];
    index++;
    render();
    return;
  }
  const estimate = {
    hours:get('hours').valueAsNumber, percent:Number(form.elements.percent.value),
    rate:get('rate').valueAsNumber || null
  };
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

window.addEventListener('beforeprint', () => {
  for (const d of output.querySelectorAll('details:not([open])')) {
    d.dataset.print = 'true';
    d.open = true;
  }
});
window.addEventListener('afterprint', () => {
  for (const d of output.querySelectorAll('details[data-print]')) {
    d.open = false;
    delete d.dataset.print;
  }
});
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
