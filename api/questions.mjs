// Shared by the browser questionnaire and the server's independent validation.
// Option IDs, never free text, cross the API boundary.
const q = (id, label, options) => ({ id, label, options });
export const sectors = {
  field: 'Cleaning, trades & field services', health: 'Healthcare & therapy',
  finance: 'Accounting & bookkeeping', retail: 'Retail & distribution',
  professional: 'Professional services', other: 'Other businesses'
};
const profile = [
  q('sector', 'What kind of business do you run?', sectors),
  q('size', 'How many people work here, including you?', { solo:'Just me', small:'2–10', growing:'11–50', mid:'51–200', large:'More than 200' }),
  q('revenue', 'What’s your business’s annual revenue (USD)?', {
    micro:'Under $250,000', small:'$250,000 to under $1 million', medium:'$1 million to under $5 million',
    high:'$5 million to under $20 million', major:'$20 million or more', unknown:'Unsure or prefer not to say'
  })
];
const priority = q('priority', 'Which problem would you tackle first?', { cash:'Billing delays or missed revenue', time:'Administrative workload', quality:'Errors and rework', owner:'Too much depends on me', unknown:'I’m still figuring that out' });

const sectorQuestions = {
  field: [
    q('dispatch','How do crews receive schedule changes?', { calls:'Individual calls or texts', sheet:'A shared spreadsheet', auto:'Live dispatch system', na:'We don’t dispatch crews' }),
    q('proof','How do you know a visit was completed?', { messages:'Photos or messages', paper:'Paper job sheets', clock:'Digital check-in records', none:'We don’t check consistently', na:'We don’t make visits' })],
  health: [
    q('coverage','How do you know when a patient runs out of authorized visits?', { excel:'Spreadsheets or calendars', manual:'Staff check individual portals', auto:'Automatic alerts', none:'Not applicable' }),
    q('claims','How are rejected claims followed up?', { queue:'Tracked queue with owners', manual:'Staff review separate reports', adhoc:'As problems surface', none:'No claims' })],
  finance: [
    q('intake','How do clients supply month-end records?', { email:'Email attachments', chase:'Repeated requests across channels', portal:'Standard upload checklist', na:'We don’t collect records' }),
    q('close','How do you track what’s left to close the books?', { manual:'Personal lists or spreadsheets', email:'Email threads', auto:'Shared workflow with reminders', na:'We don’t handle month-end close' })],
  retail: [
    q('stock','How do you identify stock discrepancies?', { manual:'Compare counts and reports', late:'When orders fail', auto:'Exception alerts', none:'No inventory' }),
    q('orders','How do orders get to the team that ships them?', { copy:'Re-entered by staff', csv:'File exports', auto:'Connected systems', na:'We don’t ship orders' })],
  professional: [
    q('scope','How are estimates and proposals prepared?', { manual:'Written from scratch', copy:'Copy a previous proposal', auto:'Standard templates and pricing', na:'We don’t send estimates' }),
    q('budget','When do you notice a project has exceeded its budget?', { late:'At billing or completion', manual:'Manual periodic review', auto:'Automatic alerts', none:'Not tracked', na:'We don’t bill by project' })],
  other: [
    q('requests','Where do new requests arrive?', { scattered:'Phone, email and messages', manual:'An inbox someone sorts', auto:'Structured intake' }),
    q('handoff','How does the next person know work is ready?', { manual:'I contact them', check:'They check a list', auto:'Automatic assignment', none:'No handoff' })]
};

// A checked item points to a process and a signal in the assessment catalog.
const work = [
  ['invoice','compare','Checking that completed work gets billed'],
  ['receipts','manual','Matching payments to invoices'],
  ['time','copy','Copying hours from timesheets into payroll'],
  ['report','combine','Combining files for weekly or monthly reports'],
  ['transfer','copy','Copying data between systems'],
  ['costs','manual','Matching supplier bills to orders'],
  ['client','setup','Setting up new customers'],
  ['documents','sort','Sorting incoming documents']
];
const problems = [
  ['due','list','Overdue invoices go unnoticed'],
  ['leads','lost','Customer inquiries go unanswered'],
  ['exceptions','late','Payroll mistakes surface too late'],
  ['approval','owner','Work stops while people wait for my approval'],
  ['transfer','files','Files need fixing before we can import them'],
  ['client','info','We chase missing customer details'],
  ['documents','key','We retype details from documents'],
  ['checks','sample','We keep correcting AI-generated work']
];

export function steps(a) {
  const solo = a.size === 'solo';
  return [
    ['Your business', profile],
    ['Daily operations', [...(Object.hasOwn(sectorQuestions, a.sector) ? sectorQuestions[a.sector] : []), priority]],
    ['Which tasks involve manual work?', solo ? work.filter(([key]) => key !== 'time') : work],
    ['Where does work get stuck?', solo ? problems.filter(([key]) => key !== 'exceptions') : problems]
  ];
}

export function activeAnswers(a) {
  const clean = {};
  steps(a).forEach(([, questions], i) => {
    if (i < 2) {
      for (const q of questions) {
        if (typeof a[q.id] === 'string' && Object.hasOwn(q.options, a[q.id])) clean[q.id] = a[q.id];
      }
    } else {
      const key = i === 2 ? 'work' : 'problems';
      clean[key] = questions.map(([id]) => id).filter(id => Array.isArray(a[key]) && a[key].includes(id));
    }
  });
  return clean;
}

const categories = {
  'Payroll improvements': ['time','exceptions'],
  'Billing and collections': ['invoice','due','receipts','claims'],
  'Customer intake': ['leads','client','requests','intake'],
  'Data entry and file cleanup': ['transfer','documents','orders'],
  'Approvals and handoffs': ['approval','handoff','close'],
  'Scheduling and visit checks': ['dispatch','proof']
};

export function shortlist(a, rules) {
  const groups = new Map();
  const selected = steps(a).slice(2).flatMap(([, options], i) =>
    options.filter(([id]) => a[i ? 'problems' : 'work'].includes(id)));
  for (const [index, rule] of rules.entries()) {
    const [id, values, goal, title] = rule;
    const match = selected.find(([key, value]) => key === id && values.split(' ').includes(value));
    if (!match && !values.split(' ').includes(a[id])) continue;
    const group = Object.keys(categories).find(key => categories[key].includes(id)) ?? title;
    const entry = groups.get(group) ?? { title:group, score:0, indexes:[] };
    entry.indexes.push(index);
    entry.score += (goal === a.priority ? 5 : 0) + (match ? 2 : 1);
    groups.set(group,entry);
  }
  return [...groups.values()].map(group => ({
    ...group, title:group.indexes.length > 1 ? group.title : rules[group.indexes[0]][3]
  })).sort((x,y) => y.score - x.score).slice(0,5);
}
