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

class CsvParseError extends Error {
  constructor(message, row = null) {
    super(message);
    this.row = row;
  }
}

/** Input and physical source row let the UI identify the editor to repair. */
export class ReconciliationInputError extends Error {
  constructor(message, input, row = null) {
    super(message);
    this.name = 'ReconciliationInputError';
    this.input = input;
    this.row = row;
  }
}

function parseCsvRecords(text, required) {
  if (text.length > 30000) throw new CsvParseError('Use a sample under 30,000 characters.');
  const rows = [];
  let cells = [];
  let cell = '';
  let quoted = false;
  let closed = false;
  let sourceRow = 1;
  let recordStartRow = 1;
  const input = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');

  for (let index = 0; index <= input.length; index++) {
    const character = index === input.length ? '\n' : input[index];
    if (quoted) {
      if (character === '"') {
        if (input[index + 1] === '"') {
          cell += '"';
          index++;
        } else {
          quoted = false;
          closed = true;
        }
      } else {
        if (index === input.length) throw new CsvParseError('Close the quoted CSV field.', recordStartRow);
        cell += character;
        if (character === '\n') sourceRow++;
      }
      continue;
    }

    if (character === ',' || character === '\n') {
      cells.push(cell.trim());
      cell = '';
      closed = false;
      if (character === '\n') {
        if (cells.some(Boolean)) rows.push({ cells, row: recordStartRow });
        cells = [];
        sourceRow++;
        recordStartRow = sourceRow;
      }
    } else if (character === '"' && !cell && !closed) {
      quoted = true;
    } else {
      if (closed || character === '"') {
        throw new CsvParseError('Put quotes around the complete CSV field.', recordStartRow);
      }
      cell += character;
    }
  }

  const header = rows.shift();
  const headers = header?.cells;
  if (!headers || new Set(headers).size !== headers.length || required.some(key => !headers.includes(key))) {
    throw new CsvParseError('Required columns: ' + required.join(', ') + '.', header?.row ?? 1);
  }
  if (!rows.length) throw new CsvParseError('Add at least one data row.');
  if (rows.length > 100) throw new CsvParseError('Use up to 100 sample rows.');

  return rows.map(({ cells, row }) => {
    if (cells.length !== headers.length) throw new CsvParseError('This row has the wrong number of columns.', row);
    const values = Object.fromEntries(headers.map((name, index) => [name, cells[index]]));
    if (required.some(key => !values[key])) throw new CsvParseError('Complete every required value in this row.', row);
    return { values, row };
  });
}

/** Strict CSV intake; source-row metadata stays private to reconciliation. */
export function parseCsv(text, required) {
  return parseCsvRecords(text, required).map(record => record.values);
}

export function cents(value) {
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(value)) {
    throw new Error('Use a nonnegative amount with up to two decimal places.');
  }
  const [whole, part = ''] = value.split('.');
  return Number(whole) * 100 + Number(part.padEnd(2, '0'));
}

export const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value / 100);

function readDataset(text, input, required, identity) {
  let records;
  try {
    records = parseCsvRecords(text, required);
  } catch (error) {
    throw new ReconciliationInputError(error.message, input, error.row);
  }

  const seen = new Set();
  return records.map(({ values, row }) => {
    if (seen.has(values[identity])) {
      const message = input === 'jobs'
        ? 'Each completed job needs a unique job_id.'
        : 'Each invoice needs a unique invoice_id.';
      throw new ReconciliationInputError(message, input, row);
    }
    seen.add(values[identity]);
    try {
      return { ...values, cents: cents(values.amount) };
    } catch (error) {
      throw new ReconciliationInputError(error.message, input, row);
    }
  });
}

export function reconcile(jobsText, invoicesText) {
  const jobs = readDataset(jobsText, 'jobs', ['job_id', 'client', 'amount'], 'job_id');
  const invoices = readDataset(invoicesText, 'invoices', ['job_id', 'invoice_id', 'amount'], 'invoice_id');
  const grouped = Map.groupBy(invoices, invoice => invoice.job_id);
  const results = jobs.map(job => {
    const matches = grouped.get(job.job_id) ?? [];
    let status = 'Matched';
    let action = 'No action needed.';
    let amount = 0;
    if (!matches.length) {
      status = 'Not invoiced';
      action = 'Prepare an invoice after checking the job.';
      amount = job.cents;
    } else if (matches.length > 1) {
      status = 'Multiple invoices';
      action = 'Review the invoices before making changes.';
    } else if (matches[0].cents !== job.cents) {
      status = 'Amount differs';
      action = 'Compare the job and invoice amounts.';
      amount = job.cents - matches[0].cents;
    }
    return {
      id: job.job_id, client: job.client, expected: job.cents,
      invoiced: matches.reduce((sum, invoice) => sum + invoice.cents, 0),
      status, action, amount
    };
  });

  const knownJobs = new Set(jobs.map(job => job.job_id));
  for (const invoice of invoices.filter(invoice => !knownJobs.has(invoice.job_id))) {
    results.push({
      id: invoice.job_id, client: invoice.invoice_id, expected: null, invoiced: invoice.cents,
      status: 'Job not found', action: 'Locate the source job; do not assume it was completed.', amount: 0
    });
  }
  return {
    results,
    jobs: jobs.length,
    matched: results.filter(result => result.status === 'Matched').length,
    attention: results.filter(result => result.status !== 'Matched').length,
    notInvoiced: results.filter(result => result.status === 'Not invoiced').reduce((sum, result) => sum + result.expected, 0)
  };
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
