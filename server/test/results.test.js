import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ready } from '../testing/schedule.js';
import { login } from '../testing/login.js';
import { contract } from '../testing/contract.js';

test('R8 results follow the complete independent publication walkthrough',t=>contract(t,'08-results.md'));
test('R8 and S4 publication is atomic, single-success and scoped to each applicant',async t=>{
  const {call,http,pool}=await ready(t);
  const {body}=await call('post','schedule/confirm').expect(200);
  await call('post','results/publish').expect(409);
  for(const row of body.rows) {
    await call('put','interviews/'+row.applicationId+'/outcome',{outcome:'completed'}).expect(200);
    await call('put','results/'+row.applicationId,{decision:'pass'}).expect(200);
  }
  const auth=await login(http,'studenta');
  const personal=()=>http.get('/api/my/applications/A01').set('Authorization',auth).expect(200);
  assert.equal((await personal()).body.finalResult.decision,null);
  const pair=await Promise.all([call('post','results/publish'),call('post','results/publish')]);
  assert.deepEqual(pair.map(r=>r.status).sort(),[200,409]);
  assert.equal((await personal()).body.finalResult.decision,'pass');
  assert.equal((await pool.query('SELECT count(*) FROM notifications')).rows[0].count,'6');
  const notifications=await http.get('/api/notifications').set('Authorization',auth).expect(200);
  assert.deepEqual(notifications.body.items.map(n=>n.applicationId).sort(),['A01','A02']);
});
