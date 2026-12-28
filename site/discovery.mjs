import { profile, tasks, estimate, problems, taskPages } from './lib/questions.mjs';

const get = id => document.getElementById(id);
const form = get('discovery');
const fields = get('questions');
const heading = get('section-title');
const back = get('previous-step');
const next = get('next-step');
const issue = get('assessment-error');
const output = get('full-report');
const preview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const answers = {work:[], problems:{}};
const headings = ['Your business','How much admin time does your business require every week?', 'Where is that time going?', 'What could you save?'];
const notes = {};
let pages;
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
  if (index === 0) {
    for (const q of profile) {
      const label = select(q.id, q.label, q.options);
      label.querySelector('select').onchange = event => { answers[q.id] = event.target.value; };
      fields.append(label);
    }
    return;
  }
  if (index === 1) {
    fields.append(node('p','Count everyone’s time, including yours. For example, three people doing two hours each adds up to six hours.'));
    const label = node('label','Total hours in a typical week');
    const input = node('input');
    Object.assign(input,{type:'number',id:'hours',required:true,min:'0.5',max:'100000',step:'0.5',inputMode:'decimal',value:answers.hours ?? ''});
    input.oninput = () => { answers.hours = input.valueAsNumber; };
    label.append(input);
    fields.append(label);
    return;
  }
  fields.append(node('p','Pick up to five tasks that take the most time.'));
  const grid = node('div','','pick-grid');
  for (const [id,text] of tasks) {
    const label = node('label',text);
    const box = node('input');
    Object.assign(box,{type:'checkbox',value:id,checked:answers.work.includes(id)});
    box.onchange = () => {
      if (box.checked && answers.work.length === 5) {
        box.checked = false;
        return warn('Choose up to five tasks. Uncheck one to add another.');
      }
      answers.work = [...grid.querySelectorAll(':checked')].map(input => input.value);
    };
    label.prepend(box);
    grid.append(label);
  }
  fields.append(grid);
}

function renderProblems(keys) {
  fields.append(node('p','Select all that apply. Skip any task that’s running smoothly.'));
  for (const key of keys) {
    const group = node('fieldset','','task-problems');
    group.append(node('legend',tasks.find(t => t[0] === key)[1]));
    const grid = node('div','','pick-grid');
    const picks = answers.problems[key] ??= [];
    for (const [id,text] of [...problems[key],['other','Other']]) {
      const label = node('label',text);
      const box = node('input');
      Object.assign(box,{type:'checkbox',value:id,name:key,checked:picks.includes(id)});
      box.onchange = () => {
        if (box.checked) picks.push(id);
        else picks.splice(picks.indexOf(id),1);
        if (id === 'other') {
          note.hidden = !box.checked;
          input.disabled = !box.checked;
          if (box.checked) input.focus();
          else { delete notes[key]; input.value = ''; }
        }
      };
      label.prepend(box);
      grid.append(label);
    }
    const note = node('label','What else happens? Leave out names and private details.');
    note.hidden = !picks.includes('other');
    const input = node('input');
    Object.assign(input,{type:'text',maxLength:180,required:true,pattern:'.*\\S.*',disabled:note.hidden,value:notes[key] ?? ''});
    input.oninput = () => { notes[key] = input.value; };
    note.append(input,node('small','Your note stays in this browser and appears on your printable report.'));
    group.append(grid,note);
    fields.append(group);
  }
}

function gate() {
  const { savings } = estimate(answers);
  fields.append(node('strong',savings.headline),node('p',savings.annual));
  const details = node('details');
  details.append(node('summary','How we estimated this'),node('p',savings.basis));
  fields.append(details, node('p','Get the breakdown by task and what to automate first.'));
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
  const groups = taskPages(answers.work);
  pages = 3 + Math.max(1,groups.length);
  get('assessment-progress').max = pages + 1;
  fields.replaceChildren();
  issue.hidden = true;
  back.hidden = index === 0;
  get('step-count').textContent = 'STEP ' + (index + 1) + ' OF ' + (pages + 1);
  get('assessment-progress').value = index + 1;
  heading.textContent = headings[index < 3 ? index : 3];
  if (index < 3) {
    renderQuestions();
  } else if (index < pages) {
    heading.textContent = 'What slows you down?';
    renderProblems(groups[index - 3]);
  } else gate();
  next.textContent = index === pages ? (preview ? 'Preview full report' : 'Email my full report') :
    index === pages - 1 ? 'See my estimate →' : 'Continue →';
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
    Object.assign(answers, { work:[], problems:{} });
    for (const key of Object.keys(notes)) delete notes[key];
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
    if (notes[item.key]) article.append(node('p','Your note — ' + notes[item.key]));
    if (item.value) article.querySelector('h3').after(node('strong',item.value));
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
    if (index === 2 && !estimate(answers)) return warn('Choose at least one task.');
    if (index === 2) {
      for (const key of Object.keys(answers.problems)) if (!answers.work.includes(key)) {
        delete answers.problems[key];
        delete notes[key];
      }
    }
    index++;
    render();
    return;
  }
  const body = { answers, email:get('email').value.trim(), followUp:get('follow-up')?.checked ?? false };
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
