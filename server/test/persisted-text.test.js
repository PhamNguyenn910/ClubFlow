import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdir} from 'node:fs/promises';
import {fixture} from '../testing/fixture.js';
import {ready} from '../testing/schedule.js';
import {login} from '../testing/login.js';

const invalidText=['a\u0000b','a\ud800b','a\udfffb'];
const validText='Đóng góp 🎨';
function rejected(res,field) {
  assert.equal(res.status,400,field);
  assert.equal(res.body.error.code,'VALIDATION_FAILED');
  assert.ok(res.body.error.fields.some(f=>f.field===field),field);
}
test('Screening text preserves Unicode and rejects unrepresentable notes and messages',async t=>{
  const {http,pool}=await fixture(t);
  const auth=await login(http,'exec');
  const patch=body=>http.patch('/api/applications/A01').set('Authorization',auth).send(body);
  await patch({screeningStatus:'rejected',internalNote:validText,screeningMessage:validText}).expect(200);
  const query=async ()=>(await pool.query("SELECT * FROM screening WHERE application_id='A01'")).rows;
  const before=await query();
  for (const field of ['internalNote','screeningMessage']) for(const value of invalidText) {
    rejected(await patch({[field]:value}),field);
    assert.deepEqual(await query(),before);
  }
});
test('Campaign rejects unrepresentable names and nested position text before JSONB storage',async t=>{
  const {http,pool}=await fixture(t);
  const auth=await login(http,'exec');
  const path='/api/campaign/draft';
  const {body}=await http.get(path).set('Authorization',auth).expect(200);
  const save=value=>http.put(path).set('Authorization',auth).send(value);
  await save({...body,name:validText}).expect(200);
  const query=async ()=>(await pool.query('SELECT draft FROM campaigns')).rows;
  const before=await query();
  for(const value of invalidText) {
    rejected(await save({...body,name:value}),'name');
    const nested=structuredClone(body);
    nested.positions[0].description=value;
    rejected(await save(nested),'positions[0].description');
    assert.deepEqual(await query(),before);
  }
});
test('Application rejects invalid multipart text without allocating a row or writing a CV',async t=>{
  const {http,pool,config}=await fixture(t);
  const auth=await login(http,'studentb');
  function submit(fields) {
    return http.post('/api/my/applications').set('Authorization',auth)
      .field('positionId','pos-events').field('email',fields.email).field('motivation',fields.motivation)
      .field('phone',fields.phone).field('availabilityWindowIds',['win-1','win-2','win-3'])
      .attach('cv',Buffer.from('%PDF-test'),'sample.pdf');
  }
  const fields={email:'studentb@clubflow.test',motivation:validText,phone:'0901234502'};
  const files=await readdir(config.UPLOAD_DIR);
  for(const field of ['email','motivation','phone']) {
    rejected(await submit({...fields,[field]:fields[field].replace(/^./u,'a\u0000')}),field);
    assert.deepEqual(await readdir(config.UPLOAD_DIR),files);
    assert.equal((await pool.query('SELECT next_application FROM campaigns')).rows[0].next_application,10);
  }
  await submit(fields).expect(201);
});
test('Assessment and outcome reject invalid text before changing a confirmed interview',async t=>{
  const {call,http,pool}=await ready(t);
  await call('post','schedule/confirm').expect(200);
  const auth=await login(http,'int-content');
  const assess=comments=>http.post('/api/interviews/A01/assessment').set('Authorization',auth).send({comments});
  const query=async ()=>(await pool.query("SELECT details FROM interviews WHERE application_id='A01'")).rows;
  const before=await query();
  await http.get('/api/interviews/A01').set('Authorization',auth).expect(200);
  for (const value of invalidText) {
    rejected(await assess(value),'comments');
    rejected(await call('put','interviews/A01/outcome',{outcome:'completed',note:value}),'note');
    assert.equal((await pool.query('SELECT count(*)::int AS n FROM assessments')).rows[0].n,0);
    assert.deepEqual(await query(),before);
  }
  await assess(validText).expect(201);
  await call('put','interviews/A01/outcome',{outcome:'completed',note:validText}).expect(200);
});
test('Login rejects unrepresentable credential text with the same authentication denial',async t=>{
  const {http}=await fixture(t);
  await login(http,'exec');
  const post=(email,password)=>http.post('/api/auth/login').send({email,password});
  const denial=await post('exec@clubflow.test','incorrect').expect(401);
  for(const value of invalidText) {
    for (const [email,password] of [[value,'incorrect'],['exec@clubflow.test',value]]) {
      const res=await post(email,password).expect(401);
      assert.deepEqual(res.body,denial.body);
    }
  }
});
