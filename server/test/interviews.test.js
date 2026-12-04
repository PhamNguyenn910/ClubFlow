import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ready } from '../testing/schedule.js';
import { login } from '../testing/login.js';

test('R8 S4 assigned interviewer records one completed assessment while private notes remain hidden',async t=>{
  const {call,http}=await ready(t);
  await call('post','schedule/confirm').expect(200);
  const assigned=await login(http,'int-content'),other=await login(http,'int-comms');
  const path='/api/interviews/A01';
  await http.get(path).set('Authorization',other).expect(403);
  const view=await http.get(path).set('Authorization',assigned).expect(200);
  assert.ok(!view.text.includes('indigo folder 47'));
  const assess=()=>http.post(path+'/assessment').set('Authorization',assigned).send({comments:'Well prepared and engaging.'});
  const results=await Promise.all([assess(),assess()]);
  assert.deepEqual(results.map(r=>r.status).sort(),[201,409]);
  const after=await http.get(path).set('Authorization',assigned).expect(200);
  assert.equal(after.body.assessment.comments,'Well prepared and engaging.');
  assert.ok(!after.text.includes('indigo folder 47'));
});
