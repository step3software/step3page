import { test } from 'node:test';
import assert from 'node:assert/strict';
import { profile, tasks, estimate, taskPages, problems } from '../api/questions.mjs';
import { assess, reportText } from '../api/report.mjs';
import { handle } from '../api/handler.mjs';
import { sendReport } from '../api/mail.mjs';

const answers = { sector:'field',size:'growing',revenue:'medium',hours:40,work:['time','invoice','report'] };
const body = { answers, email:'owner@example.test', followUp:false };
const req = { method:'POST', headers:{'content-type':'application/json'}, body };

test('industry, team size and revenue remain the opening profile',()=>{
  assert.deepEqual(profile.map(q=>q.id),['sector','size','revenue']);
  for(const q of profile) assert.equal(assess({...body,answers:{...answers,[q.id]:'invalid'}}),null);
  for(const sector of Object.keys(profile[0].options)) assert.ok(assess({...body,answers:{...answers,sector,revenue:'unknown'}}));
});

test('weekly workload and checklist are validated on the server',()=>{
  for(const hours of [undefined,NaN,'10',-1,0,1.1,100001]) assert.equal(assess({...body,answers:{...answers,hours}}),null);
  for(const work of [[],['time','time'],['bad'],tasks.slice(0,6).map(t=>t[0])]) assert.equal(assess({...body,answers:{...answers,work}}),null);
});

test('preview and email share one weekly workload and rank by time recovered',()=>{
  const r=assess(body);
  assert.deepEqual(r.savings,estimate(answers).savings);
  assert.equal(r.savings.headline,'6.5–13 hours a week');
  assert.equal(r.recommendations[0].key,'report');
  assert.match(reportText(r,false),/10,140–[$]20,280/);
  assert.equal(estimate({...answers,hours:80}).savings.headline,'13–26 hours a week');
});

test('all tasks have checks and pilot actions never add extra hours',()=>{
  for (const [key] of tasks) {
    const r=assess({...body,answers:{...answers,work:[key]}});
    assert.equal(r.recommendations.length,3);
    assert.ok(r.recommendations[0].check);
    assert.equal(r.recommendations.filter(i=>i.value).length,1);
  }
});

test('five selections fit the reported hours',()=>{
  const a={...answers,work:tasks.slice(0,5).map(t=>t[0])};
  assert.equal(assess({...body,answers:a}).recommendations.length,5);
  assert.ok(estimate(a).items.reduce((sum,i)=>sum+i.high,0)<a.hours);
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

test('task follow-ups paginate by two and cover all ten tasks',()=>{
  for(let i=1;i<=5;i++) {
    const work=tasks.slice(0,i).map(t=>t[0]);
    const pages=taskPages(work);
    assert.deepEqual(pages.flat(),work);
    assert.equal(pages.length,Math.ceil(i/2));
    assert.ok(pages.every(p=>p.length<=2));
  }
  for(const [key] of tasks) {
    const options=problems[key];
    assert.ok([4,5].includes(options.length));
    const ids=options.map(p=>p[0]);
    const r=assess({...body,answers:{...answers,work:[key],problems:{[key]:ids}}});
    for(const row of options) assert.ok(reportText(r,false).includes(row[2]));
  }
});

test('only active problem IDs reach the report and multiple picks do not inflate savings',()=>{
  const run=problems=>assess({...body,answers:{...answers,problems}});
  for(const bad of [{client:['missing']},{time:['duplicate']},{time:['copy','copy']},{time:'copy'},null]) assert.equal(run(bad),null);
  assert.deepEqual(run({time:['copy','missing'],invoice:['other']}).savings,assess(body).savings);
});
