import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { fixture } from '../testing/fixture.js';
import { ready } from '../testing/schedule.js';
import { login } from '../testing/login.js';

test('R2 closing instant is exclusive and a rejected application leaves its ID available', async t => {
  const {http,pool} = await fixture(t);
  const submit = async account => http.post('/api/my/applications').set('Authorization',await login(http,account))
    .field('positionId','pos-events').field('email',account+'@clubflow.test').field('phone','0901234502')
    .field('availabilityWindowIds',['win-1','win-2','win-3']).field('motivation','Club events.')
    .attach('cv',Buffer.from('%PDF-example'),'cv.pdf');
  await pool.query("UPDATE campaigns SET demo_now=(settings->>'closesAt')::timestamptz - interval '1 second'");
  assert.equal((await submit('studentb')).status,201);
  await pool.query("UPDATE campaigns SET demo_now=(settings->>'closesAt')::timestamptz");
  const denial = await submit('studentempty');
  assert.equal(denial.status,409);
  assert.equal(denial.body.error.code,'CAMPAIGN_CLOSED');
  assert.equal((await pool.query('SELECT next_application FROM campaigns')).rows[0].next_application,11);
});

test('S4 every contracted GET hides A01 internal notes across three workflow stages', async t => {
  const {http,call} = await ready(t);
  const actors = [];
  for (const name of ['studenta','int-content','int-comms']) actors.push([name,await login(http,name)]);
  const ids = Array.from({length:9},(_,i)=>'A0'+(i+1));
  const paths = ['auth/me','campaign','campaign/draft','interview-setup','my/applications','applications',
    'exports/applications','schedule','exports/schedule','interviews','results','notifications',
    ...ids.flatMap(id=>['my/applications/'+id,'applications/'+id,'applications/'+id+'/cv','interviews/'+id])];
  const note = (await call('get','applications/A01').expect(200)).body.screening.internalNote;
  assert.equal(note,'Executive review only — A01 indigo folder 47.');
  for (const stage of ['draft','confirmed','assessed']) {
    if (stage==='confirmed') await call('post','schedule/confirm').expect(200);
    if (stage==='assessed') await http.post('/api/interviews/A01/assessment').set('Authorization',actors[1][1])
      .send({comments:'Good communication.'}).expect(201);
    for (const [name,auth] of actors) {
      for (const path of paths) {
        const res = await http.get('/api/'+path).set('Authorization',auth);
        assert.ok([200,403,404].includes(res.status),name+' '+path+' '+res.status);
        const content = res.text ?? Buffer.from(res.body).toString('utf8');
        assert.ok(!content.includes(note),name+' '+stage+' '+path);
      }
      await http.get('/api/auth/me').set('Authorization',auth).expect(200);
    }
  }
});

test('R8 notification storage failure rolls back publication; separate sessions serialize retry', async t => {
  const {call,pool}=await ready(t);
  const {body}=await call('post','schedule/confirm').expect(200);
  for (const row of body.rows) {
    await call('put','interviews/'+row.applicationId+'/outcome',{outcome:'completed'}).expect(200);
    await call('put','results/'+row.applicationId,{decision:'pass'}).expect(200);
  }
  await pool.query("ALTER TABLE notifications ADD CONSTRAINT simulated_storage_failure CHECK (application_id <> 'A02')");
  await call('post','results/publish').expect(500);
  assert.equal((await pool.query('SELECT published_results_at FROM campaigns')).rows[0].published_results_at,null);
  assert.equal((await pool.query('SELECT count(*)::int AS n FROM notifications')).rows[0].n,0);
  await pool.query('ALTER TABLE notifications DROP CONSTRAINT simulated_storage_failure');
  const hold = await pool.connect();
  let replies;
  try {
    await hold.query('BEGIN');
    await hold.query('SELECT id FROM campaigns FOR UPDATE');
    replies = Promise.all([call('post','results/publish'),call('post','results/publish')]);
    const deadline=Date.now()+5000;
    let waiting=0;
    do {
      const {rows}=await pool.query("SELECT count(DISTINCT pid)::int AS n FROM pg_stat_activity WHERE datname=current_database() AND wait_event_type='Lock' AND query=$1",['SELECT * FROM campaigns FOR UPDATE']);
      waiting=rows[0].n;
      if (waiting<2) await delay(10);
    } while (waiting<2 && Date.now()<deadline);
    assert.ok(waiting>=2,'two independently connected HTTP mutations must be waiting');
  } finally {
    await hold.query('ROLLBACK');
    hold.release();
  }
  assert.deepEqual((await replies).map(r=>r.status).sort(),[200,409]);
  assert.equal((await pool.query('SELECT count(*)::int AS n FROM notifications')).rows[0].n,6);
});

test('Write validators name missing fields, ignore unknown properties and preserve identity', async t => {
  const {http,call,pool}=await ready(t);
  const exec=await login(http,'exec');
  const cases=[
    ['put','campaign/draft','name'],['post','campaign/publish','name'],['put','interview-setup','slotMinutes'],
    ['post','schedule/generate','date'],['post','schedule/draft/check','rows'],['put','schedule/draft','rows']
  ];
  for (const [method,path,field] of cases) {
    const {body}=await call(method,path,{}).expect(400);
    assert.ok(body.error.fields.some(f=>f.field===field),path+' '+field);
  }
  const wrong=await call('patch','applications/A01',{internalNote:17}).expect(400);
  assert.equal(wrong.body.error.fields[0].field,'internalNote');
  const updated=await call('patch','applications/A01',{internalNote:'audit control',unexpectedField:'discard'}).expect(200);
  assert.equal(updated.body.unexpectedField,undefined);
  assert.equal((await pool.query('SELECT internal_note FROM screening WHERE application_id=$1',['A01'])).rows[0].internal_note,'audit control');
  const signed=await http.post('/api/auth/login').send({email:'studenta@clubflow.test',password:'studenta-demo',role:'executive'}).expect(200);
  assert.equal(signed.body.user.role,'applicant');
  for (const path of ['applications/missing','applications/missing/cv']) {
    await http.get('/api/'+path).set('Authorization',exec).expect(404);
  }
  await call('post','schedule/confirm').expect(200);
  const interviewer=await login(http,'int-content');
  await http.post('/api/interviews/A01/assessment').set('Authorization',interviewer).send({comments:[]}).expect(400);
  await call('put','interviews/A01/outcome',{}).expect(400);
  await call('put','interviews/A01/outcome',{outcome:'completed'}).expect(200);
  await call('put','results/A01',{decision:17}).expect(400);
});
