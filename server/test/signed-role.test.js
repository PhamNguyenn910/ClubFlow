import { test } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { fixture } from '../testing/fixture.js';
import { login } from '../testing/login.js';

test('S4 the verified role claim matches the current account, including after a role change', async t => {
  const {http,pool,config}=await fixture(t);
  const old=await login(http,'studenta');
  const claims=jwt.verify(old.slice(7),config.JWT_SECRET,{algorithms:['HS256']});
  await http.get('/api/my/applications').set('Authorization',old).expect(200);
  assert.equal(claims.role,'applicant');
  await pool.query('UPDATE accounts SET role=$1 WHERE id=$2',['executive',claims.sub]);
  await http.get('/api/campaign/draft').set('Authorization',old).expect(401);
  const current=await login(http,'studenta');
  await http.get('/api/campaign/draft').set('Authorization',current).expect(200);
});
