import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ready } from '../testing/schedule.js';
import { fixture } from '../testing/fixture.js';
import { login } from '../testing/login.js';
import { seed } from '../src/db/seed.js';

test('R7 a concurrent schedule edit cannot modify a confirmed assignment',async t=>{
  const {call}=await ready(t);
  const change={rows:[{applicationId:'A06',startTime:'15:20',interviewerId:'u-int-comms',roomId:'room-a101'}]};
  const [confirm,edit]=await Promise.all([call('post','schedule/confirm'),call('put','schedule/draft',change)]);
  assert.equal(confirm.status,200);
  assert.ok([200,409].includes(edit.status));
  const read=await call('get','schedule').expect(200);
  assert.deepEqual(read.body.rows,confirm.body.rows);
  assert.equal(read.body.rows.find(r=>r.applicationId==='A06').startTime,edit.status===200?'15:20':'15:00');
});

test('S5 failed CV metadata write rolls back bytes and application; reseed clears only owned uploads',async t=>{
  const {pool,http,config}=await fixture(t);
  const auth=await login(http,'studentb');
  const dir=config.UPLOAD_DIR;
  await writeFile(join(dir,'unrelated.txt'),'preserve me');
  const before=(await readdir(dir)).sort();
  const send=()=>http.post('/api/my/applications').set('Authorization',auth).field('positionId','pos-events')
    .field('email','studentb@clubflow.test').field('phone','0901234502').field('motivation','Organize events.')
    .field('availabilityWindowIds',['win-1','win-2','win-3']).attach('cv',Buffer.from('%PDF-file'),'demo.pdf');
  await pool.query("ALTER TABLE cv_files ADD CHECK (display_name <> 'demo.pdf') NOT VALID");
  await send().expect(500);
  assert.deepEqual((await readdir(dir)).sort(),before);
  assert.equal((await pool.query('SELECT count(*) FROM applications')).rows[0].count,'9');
  await pool.query('ALTER TABLE cv_files DROP CONSTRAINT cv_files_display_name_check');
  await send().expect(201);
  await seed(pool,config);
  assert.deepEqual((await readdir(dir)).sort(),before);
  assert.equal(await readFile(join(dir,'unrelated.txt'),'utf8'),'preserve me');
});
