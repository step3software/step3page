import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activeAnswers, steps, sectors } from '../api/questions.mjs';
import { rules, opportunities } from '../api/rules.mjs';
import { assess, reportText } from '../api/report.mjs';
import { handle } from '../api/handler.mjs';
import { sendReport } from '../api/mail.mjs';
import { tasks } from '../site/lib/discovery.mjs';

function answers(overrides = {}) {
  const a = { size:'growing', ...overrides };
  for (let i=0; i<3; i++) for (const [, list] of steps(a)) {
    for (const q of list) a[q.id] ??= Object.keys(q.options)[0];
  }
  return activeAnswers(a);
}
const body = { answers: answers(), email:'owner@example.test', followUp:false };
const req = { method:'POST', headers:{'content-type':'application/json'}, body };

test('every industry takes a distinct path and every selected signal has a brief', () => {
  const branches = new Set();
  for (const sector of Object.keys(sectors)) {
    const a = answers({sector});
    branches.add(steps(a)[1][1][0].id);
    assert.ok(assess({...body, answers:a}).recommendations.length);
  }
  assert.equal(branches.size, 6);
  for (const [key, choices,,,action,check,brief] of rules) {
    assert.ok(action && check && tasks.some(t=>t.id === brief));
    for (const choice of choices.split(' ')) assert.ok(opportunities({[key]:choice}).length);
  }
});

test('inactive branches and stale choices do not contribute to the report', () => {
  const a = answers({ size:'solo', sector:'health', bill:'sale', ai:'none', time:'copy', invoice:'compare', dispatch:'sheet', checks:'none' });
  for (const key of ['time','invoice','dispatch','checks','exceptions']) assert.ok(!(key in a));
  assert.ok(a.coverage && a.away);
  const report = assess({...body,answers:{ ...a, invoice:'trust' }});
  assert.ok(!report.recommendations.some(r=>r.key==='invoice'));
  assert.equal(assess({...body,answers:{ ...a, coverage:'bogus' }}),null);
});

test('no matched gaps does not invent an opportunity', () => {
  const a = answers({leads:'auto',client:'none',admin:'none',costs:'auto',sector:'field',dispatch:'auto',proof:'clock',bill:'sale',receipts:'auto',time:'none',
    join:'auto',approval:'rules',report:'ready',transfer:'none',documents:'none',ai:'none'});
  assert.equal(assess({...body, answers:a}).recommendations.length, 0);
});

test('optional economics only use a relevant workflow and owner inputs', () => {
  const estimate = { key:'dispatch', hours:20, remaining:5, rate:30 };
  const r = assess({...body,estimate});
  assert.match(r.scenario,/180 hours/);
  assert.match(r.scenario,/5,400/);
  assert.equal(r.recommendations[0].key, 'dispatch');
  assert.equal(assess(body).scenario,'');
  for (const invalid of [{key:'intake'},{remaining:21},{rate:-1},{hours:null},{remaining:NaN}]) {
    assert.equal(assess({...body,estimate:{...estimate,...invalid}}),null);
  }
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
