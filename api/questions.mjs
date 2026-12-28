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
  q('size', 'How many people work in the business?', { solo:'Just me', small:'2–10', growing:'11–50', mid:'51–200', large:'More than 200' }),
  q('priority', 'What most limits growth today?', { cash:'Billing delays or missed revenue', time:'Administrative workload', quality:'Errors and rework', owner:'Too much depends on me', unknown:'I’m still figuring that out' })
];

const sectorQuestions = {
  field: [
    q('dispatch','How do crews receive schedule changes?', { calls:'Individual calls or texts', sheet:'A shared spreadsheet', auto:'Live dispatch system' }),
    q('proof','How do you know a visit was completed?', { messages:'Photos or messages', paper:'Paper job sheets', clock:'Digital check-in records', none:'We don’t check consistently' })],
  health: [
    q('coverage','How do you track authorization limits?', { excel:'Spreadsheets or calendars', manual:'Staff check individual portals', auto:'Automatic alerts', none:'Not applicable' }),
    q('claims','How are rejected claims followed up?', { queue:'Tracked queue with owners', manual:'Staff review separate reports', adhoc:'As problems surface', none:'No claims' })],
  finance: [
    q('intake','How do clients supply month-end records?', { email:'Email attachments', chase:'Repeated requests across channels', portal:'Standard upload checklist' }),
    q('close','How do you track outstanding close tasks?', { manual:'Personal lists or spreadsheets', email:'Email threads', auto:'Shared workflow with reminders' })],
  retail: [
    q('stock','How do you identify stock discrepancies?', { manual:'Compare counts and reports', late:'When orders fail', auto:'Exception alerts', none:'No inventory' }),
    q('orders','How do orders reach fulfillment?', { copy:'Re-entered by staff', csv:'File exports', auto:'Connected systems' })],
  professional: [
    q('scope','How are estimates and proposals prepared?', { manual:'Written from scratch', copy:'Copy a previous proposal', auto:'Standard templates and pricing' }),
    q('budget','When do you notice a project has exceeded its budget?', { late:'At billing or completion', manual:'Manual periodic review', auto:'Automatic alerts', none:'Not tracked' })],
  other: [
    q('requests','Where do new requests arrive?', { scattered:'Phone, email and messages', manual:'An inbox someone sorts', auto:'Structured intake' }),
    q('handoff','How does the next person know work is ready?', { manual:'I contact them', check:'They check a list', auto:'Automatic assignment', none:'No handoff' })]
};

export function steps(a) {
  const billing = [
    q('bill','How do you charge for work?', { job:'Per job, visit or order', time:'Time or expenses', recurring:'Recurring fees', sale:'At the point of sale', none:'No direct billing' }),
    ...(a.bill && !['sale','none'].includes(a.bill) ? [
      q('invoice','How do you check that everything billable was invoiced?', { compare:'Compare reports by hand', trust:'Rely on staff to remember', alerts:'Automatic exception checks' }),
      q('due','How do you follow up on overdue balances?', { list:'Review a list and send reminders', late:'Only when cash is tight', auto:'Scheduled reminders', none:'Not applicable' })
    ] : []),
    q('costs','How are supplier bills checked?', { paper:'Read and rekey invoices', manual:'Compare orders and deliveries by hand', late:'Only after a discrepancy', auto:'Already checked automatically', none:'Not applicable' }),
    q('receipts','How do you match payments to records?', { manual:'Review line by line', export:'Compare spreadsheets', auto:'Software matches them', none:'Not applicable' })
  ];
  const staff = a.size === 'solo' ? [
    q('away','What would stall if you took a week off?', { replies:'Responding to customers', reports:'Preparing updates', deadlines:'Tracking deadlines', none:'Nothing routine' })
  ] : [
    q('time','How do work hours reach payroll?', { paper:'Paper or messages', copy:'Export and edit a file', direct:'Directly from timekeeping', none:'No hourly payroll' }),
    ...(a.time && a.time !== 'none' ? [q('exceptions','How do you detect missing or inconsistent hours?', { manual:'Compare shifts manually', late:'After payroll questions', auto:'Flagged before approval' })] : []),
    q('join','What happens when an employee starts?', { manual:'Set up access one system at a time', lists:'Manually work through a checklist', auto:'Role-based setup', none:'Rarely hire' }),
    q('admin','Which staffing issue most often needs attention?', { expiry:'Expiring credentials', coverage:'Unexpected absences', leaving:'Removing access when people leave', none:'No recurring issue' }),
    q('approval','How do routine decisions get approved?', { owner:'Everything waits for me', email:'Email or chat threads', rules:'Defined approval workflow' })
  ];
  return [
    ['Your business', profile],
    ['Daily operations', [
      ...(Object.hasOwn(sectorQuestions, a.sector) ? sectorQuestions[a.sector] : []),
      q('leads','How do new inquiries reach the right person?', { inbox:'Someone sorts messages', lost:'Some go unanswered', copy:'We copy details into a tracker', auto:'Routed automatically', none:'No inbound inquiries' }),
      q('client','What takes the most time when starting work for a customer?', { info:'Collecting missing details', setup:'Setting up records in several tools', signing:'Chasing approvals or signatures', none:'No recurring delays' })
    ]],
    ['Billing & collections', billing],
    ['People & approvals', staff],
    ['Systems & reporting', [
      q('tools','Where does most administrative work happen?', { sheets:'Excel or Google Sheets', suite:'One business system', many:'Several specialized systems', paper:'Paper and email' }),
      q('transfer','How does data move between systems?', { copy:'Rekey records', files:'Clean and import files', sync:'Automatic sync', none:'No transfers' }),
      q('report','How do you get regular management figures?', { combine:'Combine exports', repeat:'Recreate the same report', late:'Ask someone when needed', ready:'Available on demand' }),
      q('documents','What happens to incoming documents?', { key:'Staff read and type key fields', sort:'Staff sort and file by hand', auto:'Already structured', none:'Very few documents' })
    ]],
    ['AI & oversight', [
      q('ai','Where are you using AI today?', { none:'Nowhere yet', personal:'Individual writing or research', trial:'Testing a workflow', live:'Part of daily operations' }),
      ...(a.ai && a.ai !== 'none' ? [q('checks','How do you check the results?', { none:'No consistent review', sample:'Occasional spot checks', formal:'Defined review process' })] : []),
      q('concern','What matters most when choosing a solution?', { privacy:'Keeping records private', accuracy:'Reliable results', cost:'Limiting ongoing costs', adoption:'Making it easy for the team' })
    ]]
  ];
}

export function activeAnswers(a) {
  const clean = {};
  for (const [, questions] of steps(a)) {
    for (const question of questions) {
      if (typeof a[question.id] === "string" && Object.hasOwn(question.options, a[question.id])) clean[question.id] = a[question.id];
    }
  }
  return clean;
}
