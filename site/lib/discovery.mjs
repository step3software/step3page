export const tasks = [
  {
    id: 'invoices', label: 'Checking jobs against invoices', title: 'Invoice reconciliation',
    type: 'Spreadsheet reconciliation', demo: '/demos/reconciliation/',
    context: 'Compare completed jobs with invoices.',
    outcome: 'Flag missing invoices, duplicate charges and amount differences for staff review.',
    check: 'Check whether both exports include the same job ID. If they do, test a week of jobs against the invoice register.'
  },
  {
    id: 'entry', label: 'Retyping data into forms', title: 'Form automation',
    type: 'Form automation', demo: '/demos/form-automation/',
    context: 'Transfer the same information between forms.',
    outcome: 'Map fields from the original record and let staff verify the entries before submission.',
    check: 'Check for a built-in import first. List the fields your team still has to copy.'
  },
  {
    id: 'reports', label: 'Building recurring reports', title: 'Recurring reports',
    type: 'Reporting app',
    context: 'Combine exports into a recurring report.',
    outcome: 'Produce a consistent report and flag missing columns or unusual totals for review.',
    check: 'Compare two recent reports. Identify the calculations that stay the same each time.'
  },
  {
    id: 'payroll', label: 'Reviewing timesheets for payroll', title: 'Timesheet review',
    type: 'Other micro app',
    context: 'Check time entries against scheduled shifts.',
    outcome: 'List missing shifts and hours outside agreed limits. Keep final approval with payroll staff.',
    check: 'List the exceptions that held up your last payroll. Start with one rule your team can state precisely.'
  },
  {
    id: 'cleanup', label: 'Cleaning up spreadsheet exports', title: 'File validation',
    type: 'Other micro app',
    context: 'Prepare spreadsheet exports for import into another system.',
    outcome: 'Standardize dates and column names. Set aside incomplete rows for a person to correct.',
    check: 'Compare the source file with the required import format. Identify which corrections recur every time.'
  }
];

// Monthly staff effort is a baseline, independent of any future savings.
export function rankTasks(entries) {
  return entries.map(({ id, hours }) => {
    const task = tasks.find(item => item.id === id);
    const monthly = hours === '' ? null : Number(hours);
    if (!task || (monthly !== null && (!Number.isFinite(monthly) || monthly <= 0 || monthly > 10000))) {
      throw new RangeError('Check the task and hours.');
    }
    return { ...task, monthly };
  }).sort((a, b) => (b.monthly ?? 0) - (a.monthly ?? 0));
}
