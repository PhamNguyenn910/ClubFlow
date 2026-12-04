import { test } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { randomBytes } from 'node:crypto';
import { fixture } from '../testing/fixture.js';
import { login } from '../testing/login.js';

test('S1 login treats credentials as data and preserves identical denial responses', async t => {
  const {http,pool} = await fixture(t);
  const count = async () => (await pool.query('SELECT count(*) FROM accounts')).rows[0].count;
  const before = await count();
  const post = (email,password) => http.post('/api/auth/login').send({email,password});
  const wrong = await post('studenta@clubflow.test',"O'Brien").expect(401);
  const unknown = await post("O'Brien@clubflow.test",'unlisted').expect(401);
  assert.deepEqual(wrong.body,unknown.body);
  assert.equal(unknown.body.error.code,'INVALID_CREDENTIALS');
  await post(['studenta@clubflow.test'],'demo').expect(400);
  assert.equal(await count(),before);
  await login(http,'studenta');
});

test('S4 verified bearer identifies only its signed account and expires on real time', async t => {
  const {http,config} = await fixture(t);
  await http.get('/api/auth/me').expect(401);
  const auth = await login(http,'studenta');
  const token = auth.slice(7);
  const key = config.JWT_SECRET;
  const claims = jwt.verify(token,key,{algorithms:['HS256']});
  const now = Math.floor(Date.now()/1000);
  assert.ok(claims.exp > now && claims.exp <= now+86400);
  const me = await http.get('/api/auth/me').set('Authorization',auth).expect(200);
  assert.equal(me.body.id,'u-studenta');
  assert.equal(me.body.role,'applicant');
  assert.equal(me.body.password_hash,undefined);
  const [header,,sig] = token.split('.');
  const altered = Buffer.from(JSON.stringify({...claims,sub:'u-exec'})).toString('base64url');
  for (const bad of ['invalid',header+'.'+altered+'.'+sig,jwt.sign({sub:claims.sub},randomBytes(48)),
    jwt.sign({sub:claims.sub,exp:now-1},key),jwt.sign({sub:claims.sub},null,{algorithm:'none'})]) {
    await http.get('/api/auth/me').set('Authorization','Bearer '+bad).expect(401);
  }
});

test('S3 successful login and rejected login do not allow arbitrary origins', async t => {
  const {http} = await fixture(t);
  for (const [password,status] of [['exec-demo',200],['incorrect',401]]) {
    const res = await http.post('/api/auth/login').set('Origin','https://untrusted.example')
      .send({email:'exec@clubflow.test',password}).expect(status);
    assert.equal(res.headers['access-control-allow-origin'],undefined);
  }
});
