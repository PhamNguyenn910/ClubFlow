import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { ready } from '../testing/schedule.js';
import { fixture } from '../testing/fixture.js';
import { login } from '../testing/login.js';

test('R2 accepts exactly 300 words and preserves all selected windows',async t=>{
  const {http}=await fixture(t);
  const auth=await login(http,'studentb');
  const words=Array(300).fill('design').join(' ');
  const {body}=await http.post('/api/my/applications').set('Authorization',auth)
    .field('positionId','pos-content').field('email','studentb@clubflow.test')
    .field('phone','0901234502').field('motivation',words)
    .field('availabilityWindowIds',['win-1','win-2','win-3'])
    .attach('cv',Buffer.from('%PDF-example'),'sample.pdf').expect(201);
  assert.equal(body.motivation,words);
  assert.deepEqual(body.availabilityWindowIds,['win-1','win-2','win-3']);
});

test('R8 fixed demonstration time keeps unfinished interviews closed; real clock ignores the demo timestamp',async t=>{
  const {config,pool}=await ready(t);
  const http=request(createApp({pool,config:{...config,DEMO_CLOCK:'fixed'}}));
  const exec=await login(http,'exec');
  await http.post('/api/schedule/confirm').set('Authorization',exec).expect(200);
  const assigned=await login(http,'int-content');
  const response=await http.post('/api/interviews/A01/assessment').set('Authorization',assigned)
    .send({comments:'Valid comments.'}).expect(409);
  assert.equal(response.body.error.code,'INTERVIEW_NOT_FINISHED');
  assert.equal((await pool.query('SELECT demo_now FROM campaigns')).rows[0].demo_now.getTime(),Date.parse(config.DEMO_NOW));
  const real=request(createApp({pool,config:{...config,DEMO_NOW:undefined}}));
  const {body}=await real.get('/api/campaign').expect(200);
  assert.ok(Math.abs(Date.now()-Date.parse(body.serverTime))<5000);
});
