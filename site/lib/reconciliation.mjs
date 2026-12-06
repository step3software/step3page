export const sampleJobs = `job_id,client,amount
J-101,Northside Studio,450.00
J-102,Maple Workshop,320.00
J-103,Cedar & Co,275.50
J-104,Lakeview Design,600.00
J-105,Oak Street Office,180.00
J-106,Juniper Team,240.00`;
export const sampleInvoices = `job_id,invoice_id,amount
J-101,INV-201,450.00
J-103,INV-203,250.50
J-104,INV-204,600.00
J-104,INV-205,600.00
J-105,INV-206,180.00
J-999,INV-209,90.00`;

/** Strict CSV intake, including quoted commas, doubled quotes and CRLF. */
export function parseCsv(text, required) {
  if (text.length > 30000) throw new Error('Use a sample under 30,000 characters.');
  const rows = []; let row = [], cell = '', quoted = false, closed = false;
  const input = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  for (let i = 0; i <= input.length; i++) {
    const ch = i === input.length ? '\n' : input[i];
    if (quoted) {
      if (ch === '"') { if (input[i + 1] === '"') { cell += '"'; i++; } else { quoted = false; closed = true; } }
      else { if (i === input.length) throw new Error('Close the quoted CSV field.'); cell += ch; }
    } else if (ch === ',' || ch === '\n') {
      row.push(cell.trim()); cell = ''; closed = false;
      if (ch === '\n') { if (row.some(Boolean)) rows.push(row); row = []; }
    } else if (ch === '"' && !cell && !closed) quoted = true;
    else { if (closed || ch === '"') throw new Error('Put quotes around the complete CSV field.'); cell += ch; }
  }
  const headers = rows.shift();
  if (!headers || new Set(headers).size !== headers.length || required.some(key => !headers.includes(key)))
    throw new Error('Required columns: ' + required.join(', ') + '.');
  if (!rows.length) throw new Error('Add at least one data row.');
  if (rows.length > 100) throw new Error('Use up to 100 sample rows.');
  return rows.map((cells, index) => {
    if (cells.length !== headers.length) throw new Error('Row ' + (index + 2) + ' has the wrong number of columns.');
    const record = Object.fromEntries(headers.map((name, n) => [name, cells[n]]));
    if (required.some(key => !record[key])) throw new Error('Complete every required value on row ' + (index + 2) + '.');
    return record;
  });
}

export function cents(value) {
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(value)) throw new Error('Use a nonnegative amount with up to two decimal places, such as 275.50.');
  const [whole, part = ''] = value.split('.');
  return Number(whole) * 100 + Number(part.padEnd(2, '0'));
}

export const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value / 100);

export function reconcile(jobsText, invoicesText) {
  const jobs = parseCsv(jobsText, ['job_id', 'client', 'amount']).map(x => ({ ...x, cents: cents(x.amount) }));
  const invoices = parseCsv(invoicesText, ['job_id', 'invoice_id', 'amount']).map(x => ({ ...x, cents: cents(x.amount) }));
  if (new Set(jobs.map(x => x.job_id)).size !== jobs.length) throw new Error('Each completed job needs a unique job_id.');
  if (new Set(invoices.map(x => x.invoice_id)).size !== invoices.length) throw new Error('Each invoice needs a unique invoice_id.');
  const grouped = Map.groupBy(invoices, x => x.job_id);
  const results = jobs.map(job => {
    const matches = grouped.get(job.job_id) ?? [];
    let status = 'Matched', action = 'No action needed.', amount = 0;
    if (!matches.length) { status = 'Not invoiced'; action = 'Prepare an invoice after checking the job.'; amount = job.cents; }
    else if (matches.length > 1) { status = 'Multiple invoices'; action = 'Review both invoices before making changes.'; }
    else if (matches[0].cents !== job.cents) { status = 'Amount differs'; action = 'Compare the job and invoice amounts.'; amount = job.cents - matches[0].cents; }
    return { id: job.job_id, client: job.client, expected: job.cents, invoiced: matches.reduce((n, x) => n + x.cents, 0), status, action, amount };
  });
  for (const invoice of invoices.filter(x => !jobs.some(job => job.job_id === x.job_id))) {
    results.push({ id: invoice.job_id, client: invoice.invoice_id, expected: null, invoiced: invoice.cents,
      status: 'Job not found', action: 'Locate the source job; do not assume it was completed.', amount: 0 });
  }
  return { results, jobs: jobs.length, matched: results.filter(x => x.status === 'Matched').length,
    attention: results.filter(x => x.status !== 'Matched').length,
    notInvoiced: results.filter(x => x.status === 'Not invoiced').reduce((n, x) => n + x.expected, 0) };
}

export function actionCsv(results) {
  const encode = value => {
    const text = String(value ?? '');
    // Spreadsheet formula injection protection applies to every exported text field.
    const safe = /^[\s]*[=+\-@]/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  return ['Job,Client or invoice,Status,Next action', ...results.filter(x => x.status !== 'Matched')
    .map(x => [x.id, x.client, x.status, x.action].map(encode).join(','))].join('\r\n') + '\r\n';
}
