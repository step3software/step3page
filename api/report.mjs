import { estimate, profile, weekly, tasks, problems } from './questions.mjs';
import { rules } from './rules.mjs';

function recommend(items) {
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

export function assess(body) {
  if (typeof body?.email !== 'string' || body.email.length > 254 ||
      !/^[a-z0-9_+%-]+(?:[.'][a-z0-9_+%-]+)*@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,63}$/i.test(body.email) ||
      body.email.split('@')[0].length > 64 || typeof body.followUp !== 'boolean') return null;
  const a = body.answers;
  const result = estimate(a);
  if (!result || profile.some(q => typeof a[q.id] !== 'string' || !Object.hasOwn(q.options,a[q.id]))) return null;
  const selected = a.problems === undefined ? {} : a.problems;
  if (!selected || typeof selected !== 'object' || Array.isArray(selected) ||
      Object.keys(selected).some(key => !a.work.includes(key))) return null;
  for (const [key, ids] of Object.entries(selected)) {
    if (!Array.isArray(ids) || new Set(ids).size !== ids.length ||
        ids.some(id => id !== 'other' && !problems[key].some(row => row[0] === id))) return null;
  }
  const items = result.items.map(({key, low, high}) => {
    const [,,,title,action,check,brief] = rules.find(row => row[0] === key && (key !== 'documents' || row[1] === 'sort'));
    const [,,min,max] = tasks.find(row => row[0] === key);
    const picks = selected[key] ?? [];
    const changes = problems[key].filter(([id])=>picks.includes(id)).map(row=>row[2]);
    return {key, topic:title, title, action:changes.join(' ') || action,
      check:picks.includes('other') ? 'Walk through one example of the additional problem before deciding what to automate.' : check, brief,
      value: weekly(low,high) + ' (' + min + '–' + max + '% of task time)'};
  });
  return {
    profile: [profile[0].options[a.sector], a.size === 'solo' ? 'Solo' : profile[1].options[a.size] + ' people',
      a.revenue === 'unknown' ? '' : profile[2].options[a.revenue] + ' annual revenue'].filter(Boolean).join(' · '),
    savings:result.savings, recommendations:recommend(items)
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
