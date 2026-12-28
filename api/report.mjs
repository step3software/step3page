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
      key, brief, topic:title, title:combined ? group.title : title,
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

function potential(estimate) {
  const { hours, rate, percent } = estimate ?? {};
  const valid = n => Number.isFinite(n) && n >= 0.01 && n <= 10000;
  if (!valid(hours) || ![10,25,50].includes(percent) || (rate != null && !valid(rate))) return null;
  const saved = hours * percent / 100;
  const headline = saved < 1 ? fmt(saved * 60) + ' minutes' : fmt(saved) + (saved === 1 ? ' hour' : ' hours');
  return {
    headline: headline + ' per month',
    annual: fmt(saved * 12) + ' hours per year' + (rate ? ' · $' + fmt(saved * rate * 12) + ' in annual staff capacity' : ''),
    basis: 'This assumes a ' + percent + '% reduction across ' + fmt(hours) + ' staff hours per month' +
      (rate ? ' at $' + fmt(rate) + '/hour' : '') +
      ' for 12 months. Staff time recovered may not reduce payroll. Implementation costs are excluded.'
  };
}

export function assess(body) {
  if (typeof body?.email !== 'string' || body.email.length > 254 ||
      !/^[a-z0-9_+%-]+(?:[.'][a-z0-9_+%-]+)*@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,63}$/i.test(body.email) ||
      body.email.split('@')[0].length > 64 || typeof body.followUp !== 'boolean') return null;
  const a = activeAnswers(body.answers ?? {});
  const questions = steps(a).slice(0,2).flatMap(([,list])=>list);
  if (questions.some(q => !a[q.id]) || !(a.work.length || a.problems.length)) return null;
  const savings = potential(body.estimate);
  if (!savings) return null;
  return {
    profile: [sectors[a.sector], questions[1].options[a.size] + (a.size === 'solo' ? '' : ' people'),
      questions[2].options[a.priority]].join(' · '),
    savings, recommendations:recommend(a)
  };
}

export function reportText(report, followUp) {
  const {headline, annual, basis} = report.savings;
  return [
    'Potential time savings — ' + headline, annual, basis,
    'Step3Software | ' + report.profile,
    ...report.recommendations.map((r,i) => [
      (i + 1) + '. ' + r.title, r.action, 'First check: ' + r.check
    ].join('\n')),
    followUp ? 'You requested a conversation with Phillip about these findings.' : 'You have not requested a follow-up.',
    'Reply to discuss an implementation with Step3Software.'
  ].join('\n\n');
}
