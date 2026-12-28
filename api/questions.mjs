// Shared by the browser questionnaire and the server's independent validation.
// Option IDs, never free text, cross the API boundary.
const q = (id, label, options) => ({ id, label, options });
export const sectors = {
  field: 'Cleaning, trades & field services', health: 'Healthcare & therapy',
  finance: 'Accounting & bookkeeping', retail: 'Retail & distribution',
  professional: 'Professional services', other: 'Other businesses'
};
export const profile = [
  q('sector', 'What kind of business do you run?', sectors),
  q('size', 'How many people work here, including you?', { solo:'Just me', small:'2–10', growing:'11–50', mid:'51–200', large:'More than 200' }),
  q('revenue', 'What’s your business’s annual revenue (USD)?', {
    micro:'Under $250,000', small:'$250,000 to under $1 million', medium:'$1 million to under $5 million',
    high:'$5 million to under $20 million', major:'$20 million or more', unknown:'Unsure or prefer not to say'
  })
];

// Fractions of time spent on each activity that might be recoverable.
// These planning scenarios are not measured outcomes.
export const tasks = [
  ['time','Checking timesheets and running payroll',20,40],
  ['invoice','Preparing and checking invoices',20,40],
  ['receipts','Matching payments to invoices',25,50],
  ['due','Following up on unpaid bills',15,30],
  ['dispatch','Scheduling work and handling changes',10,25],
  ['client','Collecting information from new customers',15,30],
  ['transfer','Copying data between systems',30,60],
  ['report','Putting reports together',25,50],
  ['approval','Chasing approvals',10,20],
  ['documents','Sorting email attachments and files',20,40]
];

const fmt = n => n.toLocaleString('en-US',{maximumFractionDigits:1});
const rate = 30;
export function estimate(a) {
  const hours = a?.hours;
  if (!Number.isFinite(hours) || hours < 0.5 || hours > 100000 || !Number.isInteger(hours * 2)) return null;
  if (!Array.isArray(a.work) || !a.work.length || a.work.length > 5) return null;
  const selected = tasks.filter(([key]) => a.work.includes(key));
  if (selected.length !== a.work.length) return null;
  // Count each hour just once. Leave a share for work outside the shortlist.
  const share = hours * 0.75 / selected.length;
  const items = selected.map(([key,,min,max]) => ({
    key, low: share * min / 100, high: share * max / 100
  })).sort((x,y) => y.low + y.high - x.low - x.high);
  const total = field => items.reduce((sum,item) => sum + item[field],0);
  const low = total('low'), high = total('high');
  const dollars = n => Math.round(n * rate * 52).toLocaleString('en-US');
  return {
    items,
    savings: {
      headline: weekly(low, high),
      annual: '$' + dollars(low) + '–$' + dollars(high) + ' a year in staff time',
      basis: 'We split 75% of your ' + fmt(hours) + ' weekly admin hours evenly across the tasks you picked and leave the rest untouched. We value time at $30/hour for 52 weeks. Actual savings depend on the work involved and exclude setup costs.'
    }
  };
}

export function weekly(low, high) {
  if (low < 1) return Math.round(low * 60) + '–' + Math.round(high * 60) + ' minutes a week';
  return fmt(low) + '–' + fmt(high) + ' hours a week';
}
