import { activeAnswers, steps, sectors, shortlist } from './questions.mjs';
import { rules } from './rules.mjs';

const bundles = {
  'Payroll improvements': 'Combine time entries into a payroll file. Flag missed shifts and unusual hours for a reviewer before export.',
  'Billing and collections': 'Match work, invoices and payments. Give billing staff a single list of discrepancies to review before follow-up.',
  'Customer intake': 'Keep requests, missing information and next steps together. Give each outstanding item an owner.',
  'Data entry and file cleanup': 'Standardize incoming records once, validate required fields and route ambiguous entries to a reviewer.',
  'Approvals and handoffs': 'Assign each outstanding item a reviewer and flag delays. Keep an approval record.',
  'Scheduling and visit checks': 'Track changes and completion against each scheduled visit. Flag unconfirmed work for dispatch.'
};

function recommend(a) {
  const items = shortlist(a, rules).map(group => {
    const matches = group.indexes.map(i => rules[i]);
    const [key,,, title, action, check, brief] = matches[0];
    const combined = matches.length > 1;
    return {
      ...estimateGroup(a, matches), key, brief, topic:title, title:combined ? group.title : title,
      action:combined ? bundles[group.title] : action, check,
      ai:matches.some(r => r[7]) && !combined
    };
  });
  // If there is only one clear opportunity, recommend validation steps
  // within that scope instead of inventing unrelated business problems.
  if (!items.length) return [];
  const first = items[0];
  if (items.length === 1) {
    items.push({ title:'Check your existing tools', action:first.check,
      check:'Try one representative example before paying for a custom build.' });
    first.check = 'Write down the exact rule and the exceptions a person must handle.';
  }
  if (items.length === 2) {
    items.push({ title:'Measure the pilot', action:'Time one cycle of ' + first.title.toLowerCase() +
      ' before and after the change, including corrections and review.',
      check:'Compare similar volumes. Confirm the time saved is worth the ongoing cost.' });
  }
  return items;
}

const fmt = n => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

// Planning assumptions for a 2–10 person business, not measured benchmarks.
// Example upper bounds per month include four 30-minute reports, four
// one-hour payroll reviews or twenty 15-minute schedule updates.
// Use the largest component in each bundle so overlapping tasks count once.
export const monthlyHours = {
  dispatch:5, proof:3, coverage:5, claims:6, intake:4, close:3, stock:4,
  orders:6, scope:4, budget:2, requests:3, handoff:2, leads:2, client:3,
  costs:3, invoice:3, due:2, receipts:4, time:4, exceptions:2, approval:2,
  transfer:5, report:2, documents:4, checks:2
};
const hourlyValue = 30;
function estimateGroup(a, matches) {
  const team = { solo:0.5, small:1, growing:2, mid:4, large:6 }[a.size];
  // Revenue is a weak volume signal. Payroll depends on headcount alone.
  const volume = { micro:0.8, small:0.9, medium:1, high:1.1, major:1.2, unknown:1 }[a.revenue];
  const base = Math.max(...matches.map(([key]) =>
    monthlyHours[key] * (['time','exceptions'].includes(key) ? 1 : volume)));
  const low = Math.max(0.5, Math.round(base * team) / 2);
  const high = Math.round(base * team * 2) / 2;
  return { low, high, value:range(low, high) };
}

function range(low, high) {
  return fmt(low) + '–' + fmt(high) + ' hrs/month · $' +
    fmt(low * 12 * hourlyValue) + '–$' + fmt(high * 12 * hourlyValue) + '/year';
}

function potential(a, items) {
  const sum = field => items.reduce((total,item) => total + (item[field] ?? 0), 0);
  const [time, dollars] = range(sum('low'), sum('high')).split(' · ');
  const factors = a.revenue === 'unknown' || items.every(i => !i.key || ['time','exceptions'].includes(i.key))
    ? 'tasks and team size' : 'tasks, team size and revenue range';
  return {
    headline: time.replace('hrs/month','hours per month'),
    annual: dollars + ' in staff time',
    basis: 'Rough estimate based on your ' + factors + '. We count related tasks once and value time at $' +
      hourlyValue + '/hour. Actual savings depend on volume and review time. Setup costs are excluded.'
  };
}

export function assess(body) {
  if (typeof body?.email !== 'string' || body.email.length > 254 ||
      !/^[a-z0-9_+%-]+(?:[.'][a-z0-9_+%-]+)*@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,63}$/i.test(body.email) ||
      body.email.split('@')[0].length > 64 || typeof body.followUp !== 'boolean') return null;
  const a = activeAnswers(body.answers ?? {});
  const questions = steps(a).slice(0,2).flatMap(([,list])=>list);
  if (questions.some(q => !a[q.id]) || !(a.work.length || a.problems.length)) return null;
  const recommendations = recommend(a);
  return {
    profile: [sectors[a.sector], questions[1].options[a.size] + (a.size === 'solo' ? '' : ' people'),
      questions.find(q => q.id === 'priority').options[a.priority]].join(' · '),
    savings:potential(a, recommendations), recommendations
  };
}

export function reportText(report, followUp) {
  const {headline, annual, basis} = report.savings;
  return [
    'Potential time savings — ' + headline, annual, basis,
    'Step3Software | ' + report.profile,
    ...report.recommendations.map((r,i) => [
      (i + 1) + '. ' + r.title, ...(r.value ? [r.value] : []), r.action, 'First check: ' + r.check
    ].join('\n')),
    followUp ? 'You requested a conversation with Phillip about these findings.' : 'You have not requested a follow-up.',
    'Reply to discuss an implementation with Step3Software.'
  ].join('\n\n');
}
