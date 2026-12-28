import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rankTasks, tasks } from '../site/lib/discovery.mjs';

test('shortlist ranks effort, keeps ties stable and leaves unknown effort unpriced', () => {
  const ranked = rankTasks([{id:'reports', hours:''}, {id:'entry', hours:'0.25'}, {id:'cleanup', hours:'8'}, {id:'invoices', hours:'8'}]);
  assert.deepEqual(ranked.map(t => [t.id,t.monthly]), [['cleanup',8],['invoices',8],['entry',0.25],['reports',null]]);
  assert.equal(new Set(tasks.map(t=>t.id)).size, tasks.length);
});

test('invalid task and out of range effort do not produce recommendations', () => {
  for (const hours of ['-1','0','10001','abc','Infinity']) {
    assert.throws(() => rankTasks([{id:'entry', hours}]), RangeError);
  }
  assert.throws(() => rankTasks([{id:'unknown', hours:'1'}]), RangeError);
});
