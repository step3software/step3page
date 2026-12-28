import { activeAnswers, steps, sectors } from './questions.mjs';
import { opportunities } from './rules.mjs';

const guidance = {
  privacy: 'Start with synthetic records. Check data access, retention and vendor terms before processing any real records.',
  cost: 'Test existing software features first. Include licenses, maintenance and staff review time when comparing costs.',
  accuracy: 'Run the new process beside the original and investigate every difference before switching.',
  adoption: 'Ask one staff member to test the proposed change, document exceptions and train a backup.'
};
const systems = {
  sheets: 'Start with a saved spreadsheet query and check whether refreshed data preserves the intended totals.',
  suite: 'Check for an existing report, rule or notification in your current platform before commissioning software.',
  many: 'Compare identifiers across systems before paying for an integration.',
  paper: 'Standardize the information collected at intake before connecting any systems.'
};
const aiStage = {
  none: 'Start with a rule you can explain and test. AI can help build the tool without running inside it.',
  personal: 'Keep individual experiments separate from work that changes customer or financial records.',
  trial: 'Compare your pilot against the existing process on equivalent records before expanding it.',
  live: 'Review recurring AI costs and corrections against the time the system actually saves.'
};

export function assess(body) {
  if (typeof body?.email !== 'string' || body.email.length > 254 ||
      !/^[a-z0-9_+%-]+(?:[.'][a-z0-9_+%-]+)*@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,63}$/i.test(body.email) ||
      body.email.split('@')[0].length > 64 || typeof body.followUp !== 'boolean') return null;
  const a = activeAnswers(body.answers ?? {});
  const questions = steps(a).flatMap(([, list]) => list);
  if (questions.some(q => !a[q.id])) return null;
  const items = opportunities(a);
  const recommendations = items.map(item => {
    const q = questions.find(q => q.id === item.key);
    return { ...item, evidence: q.label + ' — ' + q.options[a[item.key]] };
  });
  const estimate = body.estimate;
  let scenario = '';
  if (estimate != null) {
    const { key, hours, remaining, rate } = estimate;
    const item = items.find(x => x.key === key);
    const valid = n => Number.isFinite(n) && n >= 0 && n <= 10000;
    if (!item || !valid(hours) || !hours || !valid(remaining) || remaining > hours ||
        (rate != null && (!valid(rate) || !rate))) return null;
    const annual = 12 * (hours - remaining);
    const fmt = n => n.toLocaleString('en-US', { maximumFractionDigits: 2 });
    scenario = item.title + ' — if monthly staff time falls from ' + fmt(hours) + ' to ' + fmt(remaining) +
      ' hours including review, that frees ' + fmt(annual) + ' hours over 12 comparable months.' +
      (rate ? ' At $' + fmt(rate) + '/hour that represents $' + fmt(annual * rate) + ' in annual staff capacity.' : '') +
      ' This is your scenario before implementation and operating costs. It does not establish cash savings.';
    recommendations.unshift(...recommendations.splice(items.indexOf(item), 1));
  }
  const label = id => questions.find(q => q.id === id).options[a[id]];
  return {
    profile: [sectors[a.sector], label('size') + (a.size === 'solo' ? '' : ' people'), label('priority')].join(' · '),
    guidance: [systems[a.tools], guidance[a.concern], aiStage[a.ai]],
    order: items.length ? (scenario ? 'Your selected process appears first. ' : '') +
      'We grouped ' + items.length + (items.length === 1 ? ' suggestion' : ' suggestions') +
      ' by fit with your priority. Verify effort and feasibility before investing.'
      : 'No specific automation gap stood out. Track exceptions for two weeks and revisit the most frequent source of rework before investing.',
    scenario, recommendations
  };
}

export function reportText(report, followUp) {
  return [
    'Step3Software | Business automation assessment', report.profile, report.order,
    report.scenario, ...report.guidance,
    ...report.recommendations.map((r,i) => [
      (i + 1) + '. ' + r.title, r.evidence, r.action,
      'First check: ' + r.check, r.ai ? 'Optional AI with review' : 'Rule-based approach'
    ].join('\n')),
    followUp ? 'You requested a conversation with Phillip about these findings.' : 'You have not requested a follow-up.',
    'Reply to discuss an implementation with Step3Software.'
  ].filter(Boolean).join('\n\n');
}
