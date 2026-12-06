import { sampleJobs, sampleInvoices, reconcile, money, actionCsv } from '../../lib/reconciliation.mjs';
const get = id => document.getElementById(id);
const jobs = get('jobs'), invoices = get('invoices'), feedback = get('feedback'), download = get('download');
let current = null, fresh = false;
function render() {
  const body = get('results'); body.replaceChildren();
  for (const result of current.results.filter(x => get('show-matched').checked || x.status !== 'Matched')) {
    const tr = document.createElement('tr');
    const values = [result.id, result.client, result.expected === null ? '—' : money(result.expected), money(result.invoiced), result.status, result.action];
    values.forEach((value, index) => { const td = document.createElement('td'); td.textContent = value;
      if ([2, 3].includes(index)) td.className = 'numeric';
      if (index === 4) { const badge = document.createElement('span'); badge.className = 'status ' + (result.status === 'Matched' ? 'matched' : 'attention'); badge.textContent = value; td.replaceChildren(badge); }
      tr.append(td);
    }); body.append(tr);
  }
  if (!body.children.length) { const tr = document.createElement('tr'), td = document.createElement('td'); td.colSpan = 6; td.textContent = 'All sample jobs match. Turn on Show matched jobs to inspect them.'; tr.append(td); body.append(tr); }
  get('job-count').textContent = current.jobs;
  get('attention-count').textContent = current.attention;
  get('uninvoiced').textContent = money(current.notInvoiced);
}
function run() {
  try { const result = reconcile(jobs.value, invoices.value); current = result; fresh = true; render();
    download.disabled = false; feedback.className = 'feedback'; feedback.textContent = 'Reconciled. ' + result.attention + ' items need review.';
    jobs.removeAttribute('aria-invalid'); invoices.removeAttribute('aria-invalid');
  } catch (error) { fresh = false; download.disabled = true; feedback.className = 'feedback error';
    feedback.textContent = error.message + (current ? ' Previous results remain below.' : '');
    jobs.setAttribute('aria-invalid', 'true'); invoices.setAttribute('aria-invalid', 'true');
  }
}
function reset() { jobs.value = sampleJobs; invoices.value = sampleInvoices; get('show-matched').checked = false; run(); }
for (const input of [jobs, invoices]) input.addEventListener('input', () => { fresh = false; download.disabled = true; feedback.textContent = 'Inputs changed. Reconcile samples to update the results.'; feedback.className = 'feedback'; });
get('reconcile').addEventListener('click', run); get('reset').addEventListener('click', reset);
get('show-matched').addEventListener('change', () => { if (current) render(); });
download.addEventListener('click', () => {
  if (!current || !fresh) return;
  const url = URL.createObjectURL(new Blob([actionCsv(current.results)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = 'sample-reconciliation-actions.csv'; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
reset();
