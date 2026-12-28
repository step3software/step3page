import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activeAnswers, steps, sectors, shortlist } from '../api/questions.mjs';
import { rules } from '../api/rules.mjs';
import { assess, reportText, monthlyHours } from '../api/report.mjs';
import { handle } from '../api/handler.mjs';
import { sendReport } from '../api/mail.mjs';
import { tasks } from '../site/lib/discovery.mjs';

function answers(overrides = {}) {
  const a = { sector:'field', size:'growing', priority:'cash', work:['time'], problems:['exceptions'], ...overrides };
  for (const [, list] of steps(a).slice(0,2)) for (const q of list) a[q.id] ??= Object.keys(q.options)[0];
  return activeAnswers(a);
}
const body = { answers:answers(), email:'owner@example.test', followUp:false };
const req = { method:'POST', headers:{'content-type':'application/json'}, body };

test('six industries, two dropdown steps, two multi-select steps, five recommendations maximum', () => {
  const branches = new Set();
  for (const sector of Object.keys(sectors)) {
    const a = answers({sector});
    const flow = steps(a);
    assert.deepEqual(flow.map(x=>x[1].length),[3,3,8,8]);
    branches.add(flow[1][1][0].id);
    a.work = flow[2][1].map(row=>row[0]);
    a.problems = flow[3][1].map(row=>row[0]);
    const r = assess({...body, answers:a});
    assert.equal(r.recommendations.length,5);
    assert.equal(new Set(r.recommendations.map(item=>item.title)).size,5);
    assert.equal(r.recommendations[0].title,'Billing and collections');
    assert.equal(shortlist(a,rules).length,5);
  }
  assert.equal(branches.size,6);
  for (const row of rules) assert.ok(tasks.some(t=>t.id === row[6]));
});

test('payroll grouped once, stale industry and team-specific answers ignored',()=>{
  const r=assess(body);
  assert.equal(r.recommendations.length,3);
  assert.equal(r.recommendations.filter(x=>x.title==='Payroll improvements').length,1);
  const changed=answers({sector:'health',size:'solo',dispatch:'calls'});
  assert.ok(!changed.dispatch);
  assert.deepEqual(changed.work,[]);
  assert.deepEqual(changed.problems,[]);
  assert.equal(assess({...body,answers:changed}),null);
  assert.equal(assess({...body,answers:{...body.answers,proof:'unknown'}}),null);
});

test('a task or a problem alone is enough, with relevant pilot steps for a single finding',()=>{
  for(const pick of [{work:['invoice'], problems:[]},{work:[],problems:['leads']}]) {
    const r=assess({...body,answers:answers({dispatch:'auto',proof:'clock',...pick})});
    assert.equal(r.recommendations.length,3);
    assert.equal(r.recommendations.at(-1).title,'Measure the pilot');
  }
});

test('size and revenue inform automatic estimates without visitor forecasts',()=>{
  const run = options => assess({...body, answers:answers({dispatch:'auto',proof:'clock',work:['invoice'],problems:[],...options})});
  const r = run({revenue:'medium'});
  assert.equal(r.savings.headline,'3–6 hours per month');
  assert.match(r.savings.annual,/1,080–[$]2,160/);
  assert.match(reportText(r,false),/^Potential time savings — 3–6 hours per month/);
  assert.ok(run({revenue:'major'}).recommendations[0].high > r.recommendations[0].high);
  assert.ok(run({size:'small'}).recommendations[0].high < r.recommendations[0].high);
  assert.match(run({revenue:'unknown'}).savings.basis,/tasks and team size/);
  assert.equal(assess({...body,answers:{...body.answers,revenue:'bad'}}),null);
  assert.deepEqual(assess({...body,estimate:{hours:999}}),assess(body));
  for (const [key] of rules) assert.ok(Number.isFinite(monthlyHours[key]));
});

test('bundled tasks count once and pilot checks carry no savings',()=>{
  const run = problems => assess({...body,answers:answers({dispatch:'auto',proof:'clock',problems})});
  assert.deepEqual(run([]).savings,run(['exceptions']).savings);
  assert.equal(run(['exceptions']).recommendations.filter(r=>r.value).length,1);
});

test('report endpoint requires complete answers and a plausible email even in preview', async () => {
  for (const email of [null,'','user','a@b','user@a.com\nBcc:spam','a@b.com,other@b.com']) {
    const response = await handle({...req,body:{...body,email}}, {preview:true});
    assert.equal(response.status,400);
    assert.equal(response.body.report,undefined);
  }
  assert.equal((await handle({...req,body:{...body,answers:{}}})).status,400);
  assert.equal((await handle({...req,method:'GET'})).status,405);
  assert.equal((await handle({...req,headers:{}})).status,415);
  assert.equal((await handle({...req,body:{...body,extra:'x'.repeat(9000)}})).status,413);
  const local = await handle(req, {preview:true,deliver:assert.fail});
  assert.ok(local.body.preview && local.body.report);
});

test('server controls delivery, ignores preview flags from clients and limits repeats', async () => {
  let calls = 0;
  const deliver = async (email,text) => {
    calls++;
    assert.equal(email,body.email);
    assert.ok(text.includes('have not requested'));
    assert.ok(!text.includes('untrusted'));
  };
  const res = await handle({...req,body:{...body,preview:true,text:'untrusted'}}, {deliver});
  assert.equal(res.status,200);
  assert.equal(calls,1);
  assert.equal((await handle(req,{deliver})).status,429);
  const failed=await handle({...req,body:{...body,email:'other@example.test'}},{deliver:async()=>{ throw Error('private'); }});
  assert.deepEqual(failed,{status:503,body:{error:true}});
  assert.match(reportText(assess(body),true),/requested a conversation/);
});

test('mail adapter fails closed and sends one plain text report only to the supplied address using a fake transport', async () => {
  await assert.rejects(sendReport(body.email,'report',{},assert.fail));
  const config={STEP3_TENANT:'tenant',STEP3_APP_ID:'app',STEP3_APP_SECRET:'fixture',STEP3_MAILBOX:'reports@example.test'};
  const mock = async (url,options) => {
    if(url.includes('oauth2')) return {ok:true,json:async()=>({access_token:'fixture'})};
    const data=JSON.parse(options.body);
    assert.equal(data.message.body.contentType,'Text');
    assert.deepEqual(data.message.toRecipients,[{emailAddress:{address:body.email}}]);
    assert.ok(data.saveToSentItems);
    return {status:202};
  };
  await sendReport(body.email,'report',config,mock);
});
