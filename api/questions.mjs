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

// A problem maps to a concrete change within the existing task estimate.
export const problems = {
  time: [
    ['missing','People forget to submit hours','Remind only people whose timesheets are missing before payroll closes.'],
    ['shifts','Hours don’t match shifts','Compare punches with scheduled shifts and flag differences.'],
    ['copy','We retype hours into payroll','Build a payroll import from approved timesheets.'],
    ['rates','Pay rates vary by job','Match each shift to the approved rate and flag exceptions for review.']
  ],
  invoice: [
    ['missed','Completed jobs go unbilled','Match completed jobs against invoice lines and list missing charges.'],
    ['rates','We look up prices by hand','Fill draft invoices from the customer’s agreed rates.'],
    ['copy','We retype job details','Turn completed job records into draft invoices.'],
    ['duplicate','We catch duplicate charges late','Flag repeated job numbers before sending invoices.']
  ],
  receipts: [
    ['split','One payment covers several bills','Suggest groups of invoices that add up to each deposit.'],
    ['partial','Customers pay in installments','Track partial payments against the remaining balance.'],
    ['fees','Fees change deposit amounts','Compare deposits to sales less processor fees.'],
    ['unknown','We can’t tell who paid','Match bank references to customer records and set uncertain matches aside.']
  ],
  due: [
    ['late','We miss overdue invoices','Build a daily list of past-due balances.'],
    ['email','We write each reminder by hand','Draft reminders with the balance and due date filled in.'],
    ['paid','Paid customers get reminders','Check recent payments before releasing reminders.'],
    ['dispute','Disputes get lost in email','Pause reminders on disputed invoices and assign a follow-up date.']
  ],
  dispatch: [
    ['changes','We text changes one by one','Notify just the people affected by a schedule change.'],
    ['clash','We double-book people','Check for overlapping assignments before booking.'],
    ['confirm','We chase confirmations','List unconfirmed appointments and send one reminder.'],
    ['gaps','Cancellations leave gaps','Match open slots to customers on the waiting list.']
  ],
  client: [
    ['missing','Forms come back incomplete','Check for missing fields before accepting a form.'],
    ['copy','We enter the same details twice','Use one approved intake record to populate the other systems.'],
    ['files','We chase missing documents','Send a checklist showing only the documents still needed.'],
    ['status','Nobody knows who’s ready','Show which customers have completed every intake step.']
  ],
  transfer: [
    ['copy','We copy fields one at a time','Map shared fields and prepare a batch import.'],
    ['format','Files need reformatting','Convert dates and column names to the receiving system’s format.'],
    ['duplicate','We create duplicate records','Check customer IDs before inserting new records.'],
    ['errors','Imports fail without explanation','Flag the rows and fields that will block an import.']
  ],
  report: [
    ['combine','We merge multiple exports','Join exports by a shared ID and flag missing records.'],
    ['formulas','Spreadsheet formulas break','Run the calculations from a saved template and check totals.'],
    ['late','We wait on missing numbers','Identify missing inputs and remind the people responsible.'],
    ['versions','We rebuild reports for each team','Generate each team’s view from one checked set of figures.']
  ],
  approval: [
    ['owner','Requests go to the wrong person','Route each request by amount and department.'],
    ['lost','Requests get buried in email','Put outstanding requests in a shared queue.'],
    ['late','We keep sending reminders','Prompt the assigned reviewer when a decision is overdue.'],
    ['history','We can’t tell who approved what','Record the reviewer, decision and date against each request.']
  ],
  documents: [
    ['save','We save attachments by hand','File attachments from known senders using agreed rules.'],
    ['names','Files need renaming','Name files from the date, sender and reference number.'],
    ['find','We can’t find the right version','Index documents by reference and mark the latest approved version.'],
    ['route','We forward files to different teams','Route files by document type and hold uncertain cases for review.']
  ]
};

export function taskPages(work) {
  return Array.from({length:Math.ceil(work.length / 2)}, (_,i)=>work.slice(i*2,i*2+2));
}
