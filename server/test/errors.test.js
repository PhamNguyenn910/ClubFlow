import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fixture } from '../testing/fixture.js';
import { login } from '../testing/login.js';

test('S4 protected mutation verifies identity before parsing the request',async t=>{
  const {http}=await fixture(t);
  const send=()=>http.patch('/api/applications/A01').type('json').send('{');
  await send().expect(401);
  const key=await login(http,'exec');
  const reply=await send().set('Authorization',key).expect(400);
  assert.equal(reply.body.error.code,'VALIDATION_FAILED');
  const valid=await http.get('/api/applications/A01').set('Authorization',key).expect(200);
  assert.equal(valid.body.id,'A01');
});

test('API errors include contract fields and details even for unknown routes',async t=>{
  const {http}=await fixture(t);
  const reply=await http.get('/api/nonexistent').expect(404);
  assert.equal(reply.body.error?.code,'NOT_FOUND');
  assert.deepEqual(reply.body.error.fields,[]);
  assert.deepEqual(reply.body.error.details,[]);
});
