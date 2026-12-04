import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reviewed, ready, generation } from '../testing/schedule.js';

test('R5 first-fit schedules shortlisted applicants deterministically and explains A06',async t=>{
  const {call}=await reviewed(t);
  const first=await call('post','schedule/generate',generation).expect(200);
  const second=await call('post','schedule/generate',generation).expect(200);
  assert.deepEqual(first.body.rows,second.body.rows);
  assert.equal(first.body.rows.length,6);
  assert.equal(first.body.rows.filter(r=>r.status==='conflict').length,0);
  assert.equal(first.body.rows.find(r=>r.applicationId==='A06').reasonCode,'NO_COMMON_TIME');
});

test('R6 preview reports symmetric conflicts without changing draft rows',async t=>{
  const {call}=await reviewed(t);
  const original=await call('get','schedule').expect(200);
  const request={rows:[
    {applicationId:'A01',startTime:'09:00',interviewerId:'u-int-content',roomId:'room-a101'},
    {applicationId:'A02',startTime:'09:00',interviewerId:'u-int-comms',roomId:'room-a101'}]};
  const preview=await call('post','schedule/draft/check',request).expect(200);
  const reread=await call('get','schedule').expect(200);
  assert.deepEqual(reread.body.rows,original.body.rows);
  for(const [id,other] of [['A01','A02'],['A02','A01']]) {
    const row=preview.body.rows.find(r=>r.applicationId===id);
    assert.ok(row.conflicts.some(c=>c.type==='applicant' && c.withApplicationId===other));
    assert.ok(row.conflicts.some(c=>c.type==='room' && c.withApplicationId===other));
  }
  const saved=await call('put','schedule/draft',request).expect(200);
  assert.deepEqual(saved.body.rows,preview.body.rows);
});

test('R7 open campaign blocks confirmation; two eligible confirmations succeed exactly once',async t=>{
  const pending=await reviewed(t);
  const denied=await pending.call('post','schedule/confirm').expect(409);
  assert.ok(denied.body.error.details.length);
  const {call,pool}=await ready(t);
  const pair=await Promise.all([call('post','schedule/confirm'),call('post','schedule/confirm')]);
  assert.deepEqual(pair.map(r=>r.status).sort(),[200,409]);
  const confirmed=pair.find(r=>r.status===200).body;
  assert.equal(confirmed.rows.length,6);
  await call('patch','applications/A01',{screeningStatus:'rejected'}).expect(409);
  assert.equal((await pool.query('SELECT count(*) FROM interviews')).rows[0].count,'6');
  const clock=(await pool.query('SELECT demo_now FROM campaigns')).rows[0].demo_now;
  assert.ok(clock.getTime()>Date.parse(confirmed.confirmedAt));
});
