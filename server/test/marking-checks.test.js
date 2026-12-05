import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {fixture} from '../testing/fixture.js';
import {ready} from '../testing/schedule.js';
import {login} from '../testing/login.js';

test('S1 credentials, searches, filters and sorts treat SQL-like text as data',async t=>{
  const {http,pool}=await fixture(t);
  const key=await login(http,'exec');
  const literal="O'Brien; SELECT 'clubflow-canary'";
  const credentials={email:'exec@clubflow.test',password:'exec-demo'};
  for(const field of ['email','password']) {
    const res=await http.post('/api/auth/login').send({...credentials,[field]:literal}).expect(401);
    assert.equal(res.body.error.code,'INVALID_CREDENTIALS');
  }
  for(const path of ['/api/applications','/api/exports/applications']) {
    for(const field of ['q','positionId','status','sort']) {
      const valid=['q','positionId'].includes(field);
      const res=await http.get(path).set('Authorization',key).query({[field]:literal}).expect(valid?200:400);
      if (!valid) assert.equal(res.body.error.fields[0].field,field);
      else if(path.endsWith('/exports/applications')) assert.equal(res.text.trim().split('\n').length,1);
      else assert.deepEqual(res.body.items,[]);
    }
  }
  assert.equal((await pool.query('SELECT count(*) FROM applications')).rows[0].count,'9');
  await http.get('/api/applications/A01').set('Authorization',key).expect(200);
});

test('S4 ownership denies wrong-role mutations and other participants’ records',async t=>{
  const {http,call,pool}=await ready(t);
  await call('post','schedule/confirm').expect(200);
  const a=await login(http,'studenta'),b=await login(http,'studentb'),other=await login(http,'int-comms');
  const detail='/api/my/applications/A01',cv='/api/applications/A01/cv',interview='/api/interviews/A01';
  await http.get(detail).set('Authorization',a).expect(200);
  await http.get(cv).set('Authorization',a).expect(200);
  for(const path of [detail,cv,'/api/applications']) await http.get(path).set('Authorization',b).expect(403);
  await http.get(cv).expect(401);
  for(const path of [interview,cv]) await http.get(path).set('Authorization',other).expect(403);
  await http.post(interview+'/assessment').set('Authorization',other).send({comments:'Prepared.'}).expect(403);
  for(const state of ['shortlisted','rejected']) {
    await http.patch('/api/applications/A01').set('Authorization',a).send({screeningStatus:state}).expect(403);
  }
  await http.put('/api/schedule/draft').set('Authorization',a).send({rows:[]}).expect(403);
  await http.post('/api/schedule/confirm').set('Authorization',a).expect(403);
  await http.put('/api/results/A01').set('Authorization',a).send({decision:'pass'}).expect(403);
  assert.equal((await pool.query('SELECT count(*) FROM assessments')).rows[0].count,'0');
  assert.equal((await pool.query('SELECT count(*) FROM decisions')).rows[0].count,'0');
});

test('S5 a valid PDF with an untrusted filename uses private generated storage',async t=>{
  const {http,pool,config}=await fixture(t);
  const auth=await login(http,'studentb');
  const pdf=await readFile(new URL('../src/fixtures/cv/A09-CV.pdf',import.meta.url));
  const files=await readdir(config.UPLOAD_DIR);
  function send(bytes,name) {
    return http.post('/api/my/applications').set('Authorization',auth)
      .field('positionId','pos-events').field('email','studentb@clubflow.test').field('phone','0901234502')
      .field('motivation','Help organize events.').field('availabilityWindowIds',['win-1','win-2','win-3'])
      .attach('cv',bytes,{filename:name,contentType:'application/pdf'});
  }
  for(const bytes of [Buffer.concat([pdf,Buffer.alloc(5242881-pdf.length)]),Buffer.from('<html>sample</html>')]) {
    const res=await send(bytes,'cv.pdf').expect(400);
    assert.equal(res.body.error.fields[0].field,'cv');
    assert.deepEqual(await readdir(config.UPLOAD_DIR),files);
  }
  const {body}=await send(pdf,'../../index.js').expect(201);
  const {rows}=await pool.query('SELECT storage_key FROM cv_files WHERE application_id=$1',[body.id]);
  assert.match(rows[0].storage_key,/^[0-9a-f-]{36}\.pdf$/);
  const cv=await http.get('/api/applications/'+body.id+'/cv').set('Authorization',auth).expect(200);
  assert.match(cv.headers['content-type'],/^application\/pdf/);
  assert.deepEqual(cv.body,pdf);
});
