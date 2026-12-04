import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { fixture } from '../testing/fixture.js';
import { login } from '../testing/login.js';
import { contract } from '../testing/contract.js';

test('R2 validates submission fields, open period and applicant projections',t => contract(t,'04-applications.md'));

async function applicationFixture(t) {
  const {http,pool,config} = await fixture(t);
  const auth = await login(http,'studenta');
  const submit = data => http.post('/api/my/applications').set('Authorization',auth)
    .field('positionId','pos-events').field('availabilityWindowIds',['win-1','win-2','win-3'])
    .field('email','studenta@clubflow.test').field('phone','0901234501').field('motivation','I can help.')
    .attach('cv',data,{filename:'../../private-demo.pdf',contentType:'application/pdf'});
  return {http,pool,config,auth,submit};
}

test('R3 concurrent submissions produce one application and one duplicate linked to it',async t => {
  const {submit,pool} = await applicationFixture(t);
  const replies = await Promise.all([submit(Buffer.from('%PDF-example')),submit(Buffer.from('%PDF-example'))]);
  assert.deepEqual(replies.map(r=>r.status).sort(),[201,409]);
  const duplicate=replies.find(r=>r.status===409);
  assert.deepEqual(duplicate.body.error.details[0].ids,['A10']);
  assert.equal((await pool.query('SELECT count(*) FROM applications')).rows[0].count,'10');
});

test('S5 verifies exact file boundaries, private bytes and clean rejection; S4 enforces owner access',async t => {
  const {submit,http,auth,pool,config} = await applicationFixture(t);
  const before = await readdir(config.UPLOAD_DIR);
  const limit=5*1024*1024;
  const data=Buffer.alloc(limit+1);
  data.write('%PDF-');
  for (const bytes of [data,Buffer.from('plain text')]) {
    const reply=await submit(bytes).expect(400);
    assert.equal(reply.body.error.fields[0].field,'cv');
  }
  assert.deepEqual(await readdir(config.UPLOAD_DIR),before);
  assert.equal((await pool.query('SELECT count(*) FROM applications')).rows[0].count,'9');
  const reply=await submit(data.subarray(0,limit)).expect(201);
  const path='/api/applications/'+reply.body.id+'/cv';
  const own=await http.get(path).set('Authorization',auth).expect(200);
  assert.deepEqual(own.body,data.subarray(0,limit));
  await http.get(path).set('Authorization',await login(http,'studentb')).expect(403);
  const {rows}=await pool.query('SELECT storage_key FROM cv_files WHERE application_id=$1',[reply.body.id]);
  assert.doesNotMatch(rows[0].storage_key,/private-demo|[/\\]/);
});
